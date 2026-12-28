'use strict';
// A same-tree PR is necessary, never sufficient. Keep the scope closed.
const {execFileSync}=require('node:child_process');
const {source}=require('./ci-job-proof.cjs');
const {comparePair}=require('./ci-integrated-review.cjs');
const {structuralProof}=require('./ci-merge-evidence.cjs');
const {activity,decide}=require('./ci-periodic.cjs');
const {fromGit,titleScope,boundedScreen}=require('./ci-impact.cjs');
function reusableScope(paths,impact){
  if(titleScope(paths))return impact.risk==='R1';
  const code=paths.filter(p=>p!=='README.md'&&!/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
  if(!code.length||impact.mode!=='advisory')return false;
  // Only test-only changes to known local specs, never harnesses or fixtures.
  if(impact.risk==='R2')return code.every(p=>/^tests\/smoke\/[a-z0-9.-]+\.spec\.js$/.test(p)&&impact.specs.includes(p));
  return boundedScreen(impact)&&code.includes(impact.screen);
}
const check=value=>{if(!value)throw Error('Full matrix required');};
function candidate({repo,sha,before,now,api,log,git,inputs,recent,diagnose=()=>{}}){
  let phase='scope';
  try{
    check(/^[\w-]+\/[\w.-]+$/.test(repo)&&[sha,before].every(s=>/^[a-f0-9]{40}$/.test(s)));
    const [tree,parent,head,...extra]=git('show','-s','--format=%T %P',sha).trim().split(' ');
    check(!extra.length&&parent===before&&/^[a-f0-9]{40}$/.test(head)&&git('rev-parse','HEAD').trim()===sha);
    for(const ref of [sha,head]){
      const paths=git('diff','--no-renames','--name-only','-z',before,ref).split('\0');
      check(paths.pop()===''&&reusableScope(paths,fromGit(before,ref,git)));
    }
    check(git('merge-base','--all',before,head).trim()===before);
    phase='pull-request';
    const prs=api('commits/'+sha+'/pulls');
    check(prs.length===1&&prs[0].merge_commit_sha===sha&&prs[0].head.sha===head&&prs[0].base.sha===before);
    const pr=prs[0],history=api('actions/workflows/ci.yml/runs?event=pull_request&per_page=100&head_sha='+head);
    check(history.total_count===history.workflow_runs.length);
    const run=history.workflow_runs.filter(r=>r.head_sha===head&&r.head_branch===pr.head.ref).sort((a,b)=>b.id-a.id)[0];
    check(run.run_attempt===1&&run.conclusion==='success'&&Date.parse(run.run_started_at)>=now-86400000&&
      Date.parse(run.run_started_at)<=Date.parse(run.updated_at)&&
      Date.parse(run.updated_at)<=now&&api('pulls/'+pr.number).merge_commit_sha===sha);
    const pair=['legacy','vite'].map(runtime=>source(repo,run,runtime,api,log,'success',
      step=>{phase='pr-'+runtime+'-'+step;}));
    phase='structure';
    const checkout=pair[0].checkout;
    const proof=structuralProof(repo,pr.number,run.id,checkout,api,(_,id)=>{
      const c=api('commits/'+id);
      return [c.sha,c.commit.tree.sha,...c.parents.map(p=>p.sha)];
    });
    check(proof.mode==='structural-match'&&!proof.carried&&proof.tree===tree&&proof.base===before&&proof.head===head);
    phase='inventory';
    check(comparePair(pair,tree,checkout)&&pair.every(item=>item.missing===0&&item.globalErrors===0&&
      Number.isSafeInteger(item.expected)&&Number.isSafeInteger(item.clean)));
    phase='steps';
    const jobs=api('actions/runs/'+run.id+'/attempts/1/jobs?per_page=100').jobs;
    for(const [name,steps] of [
      ['Preflight, unit and legacy Playwright',['Run preflight','Run unit tests','Run Worker tests',
        'Run Functions emulator tests','Run legacy Playwright smoke tests','Fail job when a verification failed']],
      ['Vite Playwright and CSP',['Run Vite Playwright smoke tests and CSP']]
    ]){
      const job=jobs.find(j=>j.name===name);
      check(job.runner_name&&job.labels.includes('windows-2022')&&
        Date.parse(job.started_at)<=Date.parse(job.completed_at));
      for(const stepName of steps){
        const matches=job.steps.filter(s=>s.name===stepName);
        const step=matches[0];
        check(matches.length===1&&step.status==='completed'&&step.conclusion==='success'&&
          Date.parse(job.started_at)<=Date.parse(step.started_at)&&
          Date.parse(step.started_at)<=Date.parse(step.completed_at)&&
          Date.parse(step.completed_at)<=Date.parse(job.completed_at));
      }
    }
    const keys=['environment','dependencies','workflow','suiteSources','buildInputs'];
    for(const key of keys){
      phase=key;
      check(pair.every(item=>item[key]===inputs[key]));
    }
    phase='cadence';
    check(recent());
    phase='current-main';
    check(api('branches/main').commit.sha===sha);
    return {mode:'integration',pr:pr.number,run:run.id};
  }catch{diagnose(phase);return {mode:'full'};}
}
function inspect(env){
  const fs=require('node:fs'),repo=env.GITHUB_REPOSITORY,sha=env.GITHUB_SHA;
  const event=JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH,'utf8'));
  check(env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REF==='refs/heads/main'&&
    env.GITHUB_RUN_ATTEMPT==='1'&&event.after===sha&&event.forced===false&&
    event.repository.full_name===repo&&env.TROFIA_FORCE_FULL!=='1');
  const exec=(cmd,...args)=>execFileSync(cmd,args,{encoding:'utf8',timeout:12000,maxBuffer:32000000,
    stdio:['ignore','pipe','pipe']});
  const git=(...args)=>exec('git',...args);
  const cache=new Map();
  const api=path=>{
    if(!cache.has(path))cache.set(path,JSON.parse(exec('gh','api','repos/'+repo+'/'+path)));
    return cache.get(path);
  };
  const inputs=require('./ci-smoke-observation.cjs').fingerprint(env,fs.readFileSync,
    ref=>git('rev-parse','--verify',ref).trim());
  const now=Date.now();
  return candidate({repo,sha,before:event.before,now,git,api,inputs,
    diagnose:phase=>console.log('CI_OPT_INTEGRATION_FALLBACK '+phase),
    log:id=>exec('gh','api','repos/'+repo+'/actions/jobs/'+id+'/logs'),
    recent:()=>{
      const history=api('actions/workflows/ci.yml/runs?branch=main&per_page=100').workflow_runs
        .filter(r=>String(r.id)!==env.GITHUB_RUN_ID);
      return decide(now,repo,sha,history,r=>api('actions/runs/'+r.id+'/attempts/'+r.run_attempt+'/jobs?per_page=100'),
        (end,ref)=>activity(exec,end,ref))==='recent';
    }});
}
if(require.main===module){
  let result={mode:'full'};
  try{result=inspect(process.env);}catch{/* missing evidence always retains the full matrix */}
  const fs=require('node:fs');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'### Main: '+JSON.stringify(result)+'\n');
  fs.appendFileSync(process.env.GITHUB_OUTPUT,'mode='+result.mode+'\n');
}
module.exports={candidate};
