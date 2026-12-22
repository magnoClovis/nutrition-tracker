const test = require('node:test');
const assert = require('node:assert/strict');
const {timing} = require('../../scripts/ci-run-timing.cjs');
const iso = n => new Date(n*1000).toISOString();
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
