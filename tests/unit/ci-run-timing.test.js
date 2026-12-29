const test = require('node:test');
const assert = require('node:assert/strict');
const {timing,readRun,consolidate} = require('../../scripts/ci-run-timing.cjs');
const iso = n => new Date(n*1000).toISOString();
test('budget separates browser cost, smoke and elapsed time without claiming savings',()=>{
  const {budget}=require('../../scripts/ci-run-timing.cjs');
  const row={id:1,rows:[{}],steps:['vite','legacy'].map((runtime,i)=>({
    runtime,attempt:1,conclusion:'success',chromiumInstallMs:9000-i*2000,smokeStepMs:100000
  }))};
  const result=budget([row]);
  assert.deepEqual(result.rows[0].installMs,[7000,9000]);
  assert.equal(result.medianInstallMs,8000);
  assert.equal(result.totalSmokeMs,200000);
  assert.equal(result.savingsMs,null);
  for(const input of [[],[row,row],[{...row,rows:[{},{}]}],[{...row,steps:row.steps.slice(1)}],
    ...[{runtime:'legacy'},{minimum:true},{attempt:2},{conclusion:'failure'},{smokeStepMs:0}]
      .map(change=>[{...row,steps:[{...row.steps[0],...change},row.steps[1]]}])])
    assert.throws(()=>budget(input));
});
function fixture() {
  const job = (name,a,b,conclusion='success') => ({name,run_id:42,run_attempt:1,
    status:'completed',started_at:iso(a),completed_at:iso(b),conclusion});
  const run = {id:42,head_sha:'a'.repeat(40),created_at:iso(0),run_attempt:1,
    run_started_at:iso(1),updated_at:iso(15),status:'completed'};
  const carried = job('private',2,10);
  return [{run,jobs:{total_count:2,jobs:[carried,job('vite',6,14,'failure')]}},
    {run:{...run,run_attempt:2,run_started_at:iso(40),updated_at:iso(52)},
      jobs:{total_count:3,jobs:[carried,job('vite',42,51),job('skip',42,1,'skipped')]
        .map(j=>({...j,run_attempt:2}))}}];
}

test('parallel job time, pre-job delay, previous successes and idle gaps remain distinct',()=>{
  const result = timing(fixture());
  assert.equal(result.elapsedMs,27000);
  assert.equal(result.repeatedAttemptMs,12000);
  assert.equal(result.rows[0].activeMs,12000);
  assert.equal(result.rows[0].jobMs,16000);
  assert.deepEqual(result.rows[1],{attempt:2,elapsedMs:12000,beforeFirstJobMs:2000,
    betweenAttemptsMs:25000,activeMs:9000,jobMs:9000,carried:1,skipped:1,executed:1});
  assert.equal(result.savingsMs,null);
  assert.ok(!JSON.stringify(result).includes('private'));
});

test('browser installation and smoke costs exclude carried jobs and reject ambiguous timings',()=>{
  const {stepBudget}=require('../../scripts/ci-run-timing.cjs');
  const data=fixture();
  for(const {jobs} of data)for(const job of jobs.jobs.slice(0,2)){
    const legacy=job.name==='private';
    const start=Date.parse(job.started_at)/1000;
    job.name=legacy?'Preflight, unit and legacy Playwright':'Vite Playwright and CSP';
    job.steps=['Install Playwright Chromium',legacy?'Run legacy Playwright smoke tests':
      'Run Vite Playwright smoke tests and CSP'].map((name,i)=>({name,status:'completed',
        conclusion:i?job.conclusion:'success',started_at:iso(start+2*i),completed_at:iso(start+2*i+1+i)}));
  }
  const samples=stepBudget(data);
  const blocked=structuredClone(data);
  const legacy=blocked[0].jobs.jobs[0];
  legacy.conclusion='failure';
  legacy.steps.forEach(step=>step.conclusion='skipped');
  blocked.length=1;
  assert.throws(()=>stepBudget(blocked));
  legacy.steps.unshift({name:'Run unit tests',status:'completed',conclusion:'failure'});
  const row=stepBudget(blocked)[0];
  assert.equal(row.blockedBeforeBrowser,true);
  assert.equal(row.smokeStepMs,null);
  assert.deepEqual(samples.map(s=>s.runtime),['legacy','vite','vite']);
  assert.ok(samples.every(s=>s.chromiumInstallMs===1000&&s.smokeStepMs===2000));
  const steps=data[1].jobs.jobs[1].steps;
  steps.push(steps[0]);
  assert.throws(()=>stepBudget(data));
  steps.pop();
  steps[1].started_at=steps[0].started_at;
  assert.throws(()=>stepBudget(data));
  steps.pop();
  assert.throws(()=>stepBudget(data));
});

test('reader accounts for every completed attempt once and excludes idle time',()=>{
  const data=fixture();
  const top={...data[1].run};
  data[1].run.created_at=iso(42); // attempt creation can differ from original creation
  const read=url=>{
    if(url==='actions/runs/42') return top;
    const index=url.includes('/attempts/1')?0:1;
    return url.includes('/jobs?')?data[index].jobs:data[index].run;
  };
  const result=readRun(42,read);
  assert.equal(result.jobMs,25000);
  assert.equal(result.activeMs,21000);
  assert.equal(result.beforeFirstJobMs,4000);
  assert.equal(result.betweenAttemptsMs,25000);
  assert.equal(result.repeatedAttemptMs,12000);
  assert.throws(()=>readRun(43,read));
  data[0].run.path='other';
  assert.throws(()=>readRun(42,read));
});

test('summary excludes retry gaps and counts concurrent workflows once',()=>{
  const read=url=>{
    const id=Number(url.split('/')[2]);
    const data=fixture();
    const row=data[url.includes('/attempts/1')?0:1];
    row.run.id=id;
    for (const j of row.jobs.jobs) j.run_id=id;
    return url.includes('/jobs?')?row.jobs:row.run;
  };
  assert.deepEqual(consolidate([42,43],read),{runs:2,attempts:4,spanMs:52000,
    unionMs:27000,overlapMs:27000,attemptMs:54000,repeatedAttemptMs:24000,
    jobMs:50000,carried:2,savingsMs:null});
  assert.throws(()=>consolidate([42,42],read));
});

test('reject truncated, foreign, unfinished, duplicated or unexplained job history',()=>{
  for (const change of [x=>x.jobs.total_count++, x=>x.run.id++, x=>x.run.run_attempt++,
    x=>x.run.head_sha='b'.repeat(40),x=>x.run.status='queued',
    x=>x.jobs.jobs[1].run_id++,x=>x.jobs.jobs[0].name='other',
    x=>x.jobs.jobs[1].completed_at=iso(39),x=>x.jobs.jobs[2]=x.jobs.jobs[1]]) {
    const data=fixture();
    change(data[1]);
    assert.throws(()=>timing(data),/inconsistent/);
  }
});
