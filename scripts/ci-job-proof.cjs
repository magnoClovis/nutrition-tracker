'use strict';
// A scoped observation corroborates the API; it never grants permission to publish.
const {createHash}=require('node:crypto');
const {fromInterval}=require('./ci-observation-summary.cjs');
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
function check(ok){if(!ok)throw Error('Insufficient job provenance');}
function observation(repo,run,runtime,jobs,log,conclusion,stage=()=>{}){
  stage('job-check');
  check(['legacy','vite'].includes(runtime)&&['success','failure'].includes(conclusion));
  const name=runtime==='vite'?'Vite Playwright and CSP':'Preflight, unit and legacy Playwright';
  check(jobs.total_count===jobs.jobs.length);
  const hits=jobs.jobs.filter(j=>j.name===name),j=hits[0];
  check(hits.length===1&&Number.isSafeInteger(j.id)&&j.id>0&&j.run_id===run.id&&
    j.run_attempt===run.run_attempt&&j.head_sha===run.head_sha&&j.status==='completed'&&
    j.conclusion===conclusion&&Date.parse(j.started_at)>=Date.parse(run.run_started_at)&&
    Date.parse(j.completed_at)<=Date.parse(run.updated_at));
  stage('log-read');
  const text=log(j.id,run,j.name);
  stage('log-check');
  check(fromInterval(text,runtime,j).mode==='diagnostic');
  const line=text.split(/\r?\n/).find(s=>/^[\dT:.Z-]+ CI_OPT_OBSERVATION /.test(s));
  const item=JSON.parse(line.split('CI_OPT_OBSERVATION ')[1]);
  check(item.job===digest([['GITHUB_REPOSITORY',repo],['GITHUB_RUN_ID',String(run.id)],
    ['GITHUB_RUN_ATTEMPT',String(run.run_attempt)],['GITHUB_JOB',runtime==='vite'?'vite-smoke':'test']])&&
    [item.tree,item.checkout].every(x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x))&&
    !item.globalErrors&&/^[a-f0-9]{64}$/.test(item.reportDigest));
  return item;
}

function source(repo,run,runtime,api,log,conclusion,stage=()=>{}){
  stage('run-check');
  check(run.repository.full_name===repo&&run.head_repository.full_name===repo&&
    run.event==='pull_request'&&run.path==='.github/workflows/ci.yml'&&
    run.status==='completed'&&run.conclusion===conclusion&&
    Number.isSafeInteger(run.id)&&run.id>0&&Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0);
  stage('jobs-read');
  const jobs=api('actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs?per_page=100');
  const item=observation(repo,run,runtime,jobs,log,conclusion,stage);
  stage('commit-read');
  const commit=api('commits/'+item.checkout);
  stage('commit-check');
  check(commit.sha===item.checkout&&commit.parents.length===2&&
    commit.parents[1].sha===run.head_sha&&commit.commit.tree.sha===item.tree);
  return item;
}
// Never forward stderr, signed redirects, response bodies or command arguments.
function logFailure(error){
  if(error?.code==='ETIMEDOUT')return 'timeout';
  if(error?.code==='ENOBUFS')return 'size';
  if(error?.code==='ENOENT')return 'client';
  const status=String(error?.stderr||'').match(/\(HTTP (\d{3})\)/)?.[1];
  if(['401','403','404','410','429'].includes(status))return 'http-'+status;
  return /^5\d\d$/.test(status)?'http-5xx':'unknown';
}
// The job endpoint and the run archive are separate transport paths.
// Retry a transport error only, never replace incomplete or contradictory evidence.
function jobLog(repo,id,run,name,exec,notify=()=>{}){
  check(/^[\w-]+\/[\w.-]+$/.test(repo)&&[id,run.id,run.run_attempt].every(n=>Number.isSafeInteger(n)&&n>0));
  check(['Preflight, unit and legacy Playwright','Vite Playwright and CSP'].includes(name));
  try{return exec('gh','api','repos/'+repo+'/actions/jobs/'+id+'/logs');}
  catch(error){
    const reason=logFailure(error);
    notify(reason);
    if(!['unknown','timeout','http-5xx'].includes(reason))throw Error('Job unavailable');
  }
  const archive=exec('gh','run','view',String(run.id),'--repo',repo,'--attempt',String(run.run_attempt),
    '--job',String(id),'--log');
  const lines=[];
  for(const line of archive.split(/\r?\n/)){
    if(!line)continue;
    const [job,step,...content]=line.split('\t');
    check(job===name&&step&&content.length);
    const raw=content.join('\t').replace(/^\uFEFF/,'');
    if(raw.includes('CI_OPT_OBSERVATION '))check(step==='UNKNOWN STEP'||
      step==='Observe '+(name.startsWith('Vite')?'Vite':'legacy')+' smoke evidence (advisory)');
    lines.push(raw);
  }
  check(lines.length>0);
  notify('archive-read');
  return lines.join('\n');
}
module.exports={source,digest,observation,jobLog,logFailure};
