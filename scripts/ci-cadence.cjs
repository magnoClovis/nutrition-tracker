'use strict';
// Read-only: never schedule, cancel, approve or publish from this report.
const {execFileSync}=require('node:child_process');
const {periodic}=require('./ci-pilot.cjs');
const check=value=>{if(!value)throw Error('Incomplete cadence evidence');};
const day=86400000;
function cadence(now,repo,run,jobs,commits){
  check(/^[\w.-]+\/[\w.-]+$/.test(repo)&&run.repository.full_name===repo&&
    run.head_repository.full_name===repo&&run.path==='.github/workflows/ci.yml'&&
    run.head_branch==='main'&&run.event==='push'&&run.status==='completed'&&run.conclusion==='success'&&
    Number.isSafeInteger(run.id)&&run.id>0&&Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0&&
    jobs.total_count===jobs.jobs.length&&run.head_sha===commits[0].sha);
  for(const name of ['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']){
    const matches=jobs.jobs.filter(job=>job.name===name);
    const j=matches[0];
    check(matches.length===1&&j.head_sha===run.head_sha&&j.run_id===run.id&&
      j.run_attempt===run.run_attempt&&j.status==='completed'&&j.conclusion==='success');
  }
  const last=Date.parse(run.updated_at);
  check(last>=commits[0].at&&last<=now);
  const history=commits.map(({sha,at,files})=>{
    check(Array.isArray(files)&&files.every(f=>typeof f==='string'&&f.length));
    const technical=files.some(f=>!(/^(documentation\/.+|[^/]+\.(md|txt))$/.test(f)));
    return {sha,at,technical,type:'merge',branch:'main'};
  });
  history.push({type:'validation',sha:run.head_sha,at:last,branch:'main',
    integral:true,verified:true,conclusion:'success'});
  const result=periodic({now,complete:true,critical:false,release:false,incident:false,free:false},history);
  check(result.action!=='review');
  const days=result.technicalMerges>=10?15:30;
  return {run:run.id,technicalChanges:result.technicalMerges,days,due:result.due,
    referenceDeadline:new Date(last+days*day).toISOString(),advisory:true};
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
    check(run.id===Number(id)&&api('branches/main').commit.sha===run.head_sha&&
      git('rev-parse','origin/main').trim()===run.head_sha);
    const jobs=api('actions/runs/'+id+'/attempts/'+run.run_attempt+'/jobs?per_page=100');
    const log=git('log','--first-parent','--format=%H %ct','origin/main').trim().split('\n');
    const commits=[];
    for(const entry of log){
      const [sha,time]=entry.split(' ');
      if(commits.length&&now-Number(time)*1000>=15*day)continue;
      const files=git('show','--format=','--diff-merges=first-parent','--no-renames','--name-only','-z',sha);
      commits.push({sha,at:Number(time)*1000,files:files.split('\0').filter(Boolean)});
    }
    console.log(JSON.stringify(cadence(now,repo,run,jobs,commits)));
  }catch{console.error('Cadence unavailable: review main and the full gate.');process.exitCode=1;}
}
module.exports={cadence};
