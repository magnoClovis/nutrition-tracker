'use strict';
// Read-only: never schedule, cancel, approve or publish from this report.
const {execFileSync}=require('node:child_process');
const {deadline,partialRetry}=require('./ci-periodic.cjs');
const check=value=>{if(!value)throw Error('Incomplete cadence evidence');};
const day=86400000;
const required=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral'];
function cadence(now,repo,run,jobs,commits){
  check(!require('./ci-legacy-minimum.cjs').reduced(jobs));
  check(!partialRetry(run,jobs));
  check(/^[\w.-]+\/[\w.-]+$/.test(repo)&&run.repository.full_name===repo&&
    run.head_repository.full_name===repo&&run.path==='.github/workflows/ci.yml'&&
    run.head_branch==='main'&&run.event==='push'&&run.status==='completed'&&run.conclusion==='success'&&
    Number.isSafeInteger(run.id)&&run.id>0&&Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0&&
    jobs.total_count===jobs.jobs.length&&run.head_sha===commits[0].sha);
  for(const name of [...required,...require('./ci-independent-jobs.cjs').expected(jobs.jobs)]){
    const matches=jobs.jobs.filter(job=>job.name===name);
    const j=matches[0];
    check(matches.length===1&&j.head_sha===run.head_sha&&j.run_id===run.id&&
      j.run_attempt===run.run_attempt&&j.status==='completed'&&j.conclusion==='success');
  }
  const last=Date.parse(run.updated_at);
  check(last>=commits[0].at&&last<=now);
  const seen=new Map();
  for(const {sha,at,files} of commits){
    check(/^[a-f0-9]{40}$/.test(sha)&&Number.isSafeInteger(at)&&at>0&&at<=last);
    check(Array.isArray(files)&&files.every(f=>typeof f==='string'&&f.length));
    const technical=files.some(f=>!(/^(documentation\/.+|[^/]+\.(md|txt))$/.test(f)));
    const previous=seen.get(sha);
    check(!previous||(previous.at===at&&previous.technical===technical));
    seen.set(sha,{at,technical});
  }
  const technicalChanges=[...seen.values()].filter(c=>c.technical&&last-c.at<=15*day).length;
  const reference=deadline(last,technicalChanges);
  return {run:run.id,technicalChanges,days:(reference-last)/day,due:now>=reference,
    referenceDeadline:new Date(reference).toISOString(),advisory:true};
}
if(require.main===module){
  try{
    const options={encoding:'utf8',timeout:20000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']};
    const git=(...args)=>execFileSync('git',['-c','core.commitGraph=false',...args],options);
    const api=path=>JSON.parse(execFileSync('gh',['api','repos/{owner}/{repo}/'+path],options));
    const id=process.argv[2],now=Date.now();
    check(/^[1-9]\d*$/.test(id)&&git('rev-parse','--is-shallow-repository').trim()==='false');
    const repo=JSON.parse(execFileSync('gh',['api','repos/{owner}/{repo}'],options)).full_name;
    const run=api('actions/runs/'+id);
    check(run.id===Number(id));
    if(api('branches/main').commit.sha!==run.head_sha){
      console.log('Main advanced; no current cadence derived from this run.');
      return;
    }
    check(git('rev-parse','origin/main').trim()===run.head_sha);
    const jobs=api('actions/runs/'+id+'/attempts/'+run.run_attempt+'/jobs?per_page=100');
    if(require('./ci-periodic.cjs').shortIntegration(run,jobs)){
      console.log('Integration only: preserving last full validation date.');
      return;
    }
    if(require('./ci-legacy-minimum.cjs').reduced(jobs)){
      console.log('Legacy minimum: preserving the full audit date.');
      return;
    }
    if(partialRetry(run,jobs)){
      const notice='Partial retry: no new full validation date. Review the previous cadence.';
      console.log(notice);
      if(process.env.GITHUB_STEP_SUMMARY)require('node:fs').appendFileSync(process.env.GITHUB_STEP_SUMMARY,notice+'\n');
      return;
    }
    const log=git('log','--first-parent','--format=%H %ct','origin/main').trim().split('\n');
    const commits=[];
    for(const entry of log){
      const [sha,time]=entry.split(' ');
      if(commits.length&&Date.parse(run.updated_at)-Number(time)*1000>15*day)continue;
      const files=git('show','--format=','--diff-merges=first-parent','--no-renames','--name-only','-z',sha);
      commits.push({sha,at:Number(time)*1000,files:files.split('\0').filter(Boolean)});
    }
    const result=cadence(now,repo,run,jobs,commits);
    console.log(JSON.stringify(result));
    if(process.env.GITHUB_STEP_SUMMARY)require('node:fs').appendFileSync(process.env.GITHUB_STEP_SUMMARY,
      '### Cadência integral (consultiva)\n'+result.technicalChanges+' alterações técnicas nos últimos 15 dias. '+
      'Intervalo: '+result.days+' dias. Referência: '+result.referenceDeadline+'. Sem disparo automático.\n');
  }catch{console.error('Cadence unavailable: review main and the full gate.');process.exitCode=1;}
}
module.exports={cadence,partialRetry};
