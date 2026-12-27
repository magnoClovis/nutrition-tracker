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
  const text=log(j.id);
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
module.exports={source,digest,observation};
