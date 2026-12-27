const test=require('node:test');
const assert=require('node:assert/strict');
const {cadence,partialRetry}=require('../../scripts/ci-cadence.cjs');
test('a partial Vite rerun cannot reset the full validation clock',()=>{
  const {run,jobs}=fixture();
  const partial={total_count:2,jobs:jobs.slice(2)};
  assert.equal(partialRetry(run,partial),true);
  assert.equal(partialRetry(run,{total_count:4,jobs}),false);
  assert.equal(partialRetry({...run,run_attempt:1},partial),false);
  assert.throws(()=>partialRetry(run,{...partial,total_count:4}));
});
const day=86400000,now=Date.parse('2026-12-26T00:00:00Z');
function fixture(age=1,count=10){
  const commits=Array.from({length:count},(_,i)=>({sha:(i+1).toString(16).padStart(40,'0'),
    at:now-age*day-i,files:['src/a.js']}));
  const repo='org/repo',repository={full_name:repo};
  const run={id:123,run_attempt:3,head_sha:commits[0].sha,repository,head_repository:repository,
    head_branch:'main',event:'push',path:'.github/workflows/ci.yml',status:'completed',conclusion:'success',
    updated_at:new Date(commits[0].at).toISOString()};
  const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map(name=>({name,run_id:123,run_attempt:3,head_sha:run.head_sha,status:'completed',conclusion:'success'}));
  return {commits,run,jobs,read:()=>cadence(now,repo,run,{total_count:4,jobs},commits)};
}
test('only recent technical changes shorten cadence, no launch or implicit approval',()=>{
  const sample=fixture();
  assert.equal(sample.read().days,15);
  sample.commits[1].files=['README.md','documentation/notes.md'];
  assert.equal(sample.read().days,30);
  sample.commits[1].files.push('worker/config.js');
  assert.equal(sample.read().days,15);
  sample.commits[1].at=Date.parse(sample.run.updated_at)-15*day;
  assert.equal(sample.read().days,15);
  sample.commits[1].at--;
  assert.equal(sample.read().days,30);
  assert.equal(fixture(29,9).read().due,false);
  assert.equal(fixture(15,10).read().due,true);
  assert.equal(fixture(30,9).read().due,true);
  const delayed=fixture(16);
  const at=Date.parse(delayed.run.updated_at);
  assert.equal(delayed.read().referenceDeadline,new Date(at+15*day).toISOString());
  delayed.commits[1].at=at+1;
  assert.throws(delayed.read);
  assert.equal(fixture(30).read().due,true);
  assert.equal(fixture().read().advisory,true);
});
test('refuse partial, mismatched and untrusted main evidence',()=>{
  for(const change of [s=>s.jobs.pop(),s=>s.jobs[0].run_attempt--,s=>s.jobs[2].conclusion='skipped',
    s=>s.jobs[1].head_sha='b'.repeat(40),s=>s.run.event='pull_request',s=>s.run.head_branch='dev',
    s=>s.run.conclusion='failure',s=>s.run.head_repository={full_name:'x/y'},s=>s.run.updated_at='invalid']){
    const sample=fixture();change(sample);assert.throws(sample.read);
  }
});
