'use strict';
const {observation}=require('./ci-job-proof.cjs');
const independent=require('./ci-independent-jobs.cjs');
const legacy='Preflight, unit and legacy Playwright';
const vite='Vite Playwright and CSP';
const gate='Trofia - integral';
const inherited=['plan',...independent.names,legacy];
function check(ok){if(!ok)throw Error('Incomplete retry chain');}

// GitHub copies successful jobs into a new attempt under new IDs. Only
// follow Vite-only reruns of one PR run. Read evidence at the original IDs.
function retryChain(repo,run,api,log,now){
  const count=run.run_attempt;
  check(Number.isSafeInteger(count)&&count>=2&&count<=5);
  const prefix='actions/runs/'+run.id+'/attempts/';
  let first,initial,last,previousEnd=0;
  for(let n=1;n<=count;n++){
    const final=n===count;
    const attempt=final?run:api(prefix+n);
    check(attempt.id===run.id&&attempt.run_attempt===n&&attempt.head_sha===run.head_sha&&
      attempt.head_branch===run.head_branch&&attempt.event==='pull_request'&&
      attempt.path==='.github/workflows/ci.yml'&&attempt.repository.full_name===repo&&
      attempt.head_repository.full_name===repo&&attempt.status==='completed'&&
      attempt.conclusion===(final?'success':'failure'));
    const start=Date.parse(attempt.run_started_at),end=Date.parse(attempt.updated_at);
    check(start>=now-86400000&&start>=previousEnd&&start<=end&&end<=now);
    previousEnd=end;
    const page=api(prefix+n+'/jobs?per_page=100');
    const jobs=page.jobs;
    check(page.total_count===jobs.length&&new Set(jobs.map(j=>j.id)).size===jobs.length&&
      jobs.every(j=>Number.isSafeInteger(j.id)&&j.id>0&&j.run_id===run.id&&j.run_attempt===n&&
        j.head_sha===run.head_sha&&j.status==='completed'));
    const byName=new Map(jobs.map(j=>[j.name,j]));
    check(byName.size===jobs.length&&inherited.every(name=>byName.get(name)?.conclusion==='success'));
    for(const name of [vite,gate]){
      const job=byName.get(name);
      check(job?.conclusion===(final?'success':'failure')&&start<=Date.parse(job.started_at)&&
        Date.parse(job.started_at)<=Date.parse(job.completed_at)&&Date.parse(job.completed_at)<=end);
    }
    check(Date.parse(byName.get(vite).completed_at)<=Date.parse(byName.get(gate).started_at));
    if(n===1){
      first=page;
      initial=attempt;
      for(const name of inherited){
        const job=byName.get(name);
        check(start<=Date.parse(job.started_at)&&Date.parse(job.started_at)<=Date.parse(job.completed_at)&&
          Date.parse(job.completed_at)<=end);
      }
    }else{
      check(first.jobs.length===jobs.length);
      for(const original of first.jobs){
        const j=byName.get(original.name);
        check(j);
        if(inherited.includes(j.name)){
          check(j.started_at===original.started_at&&j.completed_at===original.completed_at&&
            Date.parse(j.completed_at)<=start);
        }else if(j.name!==vite&&j.name!==gate)check(original.conclusion==='skipped'&&j.conclusion==='skipped');
      }
    }
    if(final)check(byName.get(gate).steps.filter(s=>s.name==='Require both complete jobs on this revision'&&
      s.status==='completed'&&s.conclusion==='success').length===1);
    last=page;
  }
  // structuralProof independently checks the entire final job set, including
  // the skipped draft and integration jobs, before granting reuse.
  check(last.jobs.every(j=>inherited.includes(j.name)||[vite,gate].includes(j.name)||j.conclusion==='skipped'));
  const jobs=[...first.jobs.filter(j=>inherited.includes(j.name)),...last.jobs.filter(j=>[vite,gate].includes(j.name))];
  return {jobs,carried:inherited.length,pair:[
    observation(repo,initial,'legacy',first,log,'success'),
    observation(repo,run,'vite',last,log,'success')
  ]};
}
module.exports={retryChain};
