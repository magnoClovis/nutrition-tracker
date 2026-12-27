const {decide}=require('../../scripts/ci-periodic.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const now=Date.parse('2026-12-26T17:00:00Z'),day=86400000;
function check(age,count,patch={},modify=()=>{}){
  const at=new Date(now-age*day).toISOString();
  const repo='org/repo',repository={full_name:repo},sha='a'.repeat(40);
  const run={id:1,run_attempt:1,event:'push',head_branch:'main',head_sha:sha,repository,
    head_repository:repository,path:'.github/workflows/ci.yml',status:'completed',conclusion:'success',
    run_started_at:at,updated_at:at,...patch};
  const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map(name=>({name,run_id:1,head_sha:sha,status:'completed',conclusion:'success',run_attempt:1,
      started_at:at,completed_at:at}));
  modify(jobs);
  const recent={...run,id:2,event:'schedule',updated_at:new Date(now).toISOString()};
  return decide(now,repo,sha,[run,recent],r=>({total_count:4,jobs:r.id===1?jobs:
    jobs.map(j=>({...j,run_id:2,conclusion:j.name==='plan'?'success':'skipped'}))}),()=>count);
}
test('activity uses one bounded traversal and preserves nested text changes',()=>{
  const {activity}=require('../../scripts/ci-periodic.cjs');
  let calls=0;
  const sha='a'.repeat(40);
  assert.equal(activity((...args)=>{
    calls++;
    for(const flag of ['--first-parent','--max-count=10',':(top,exclude)documentation/',
      ':(top,glob,exclude)*.md',':(top,glob,exclude)*.txt'])assert.ok(args.includes(flag));
    return sha+'\r\n'+'b'.repeat(40)+'\r\n';
  },now,sha),2);
  assert.equal(calls,1);
  for(const result of ['invalid',sha+'\n'+sha])assert.throws(()=>activity(()=>result,now,sha));
});
test('light daily checks never reset 15/30-day deadlines',()=>{
  assert.equal(check(14,10),'recent');
  assert.equal(check(15,10),'full');
  assert.equal(check(29,9),'recent');
  assert.equal(check(30,9),'full');
  assert.equal(check(30,9,{event:'schedule'}),'full');
  assert.equal(check(31,11,{status:'in_progress'}),'busy');
  assert.equal(check(31,11,{conclusion:'failure'}),'review');
  assert.throws(()=>check(31,11,{},jobs=>jobs[1].head_sha='b'.repeat(40)));
  assert.throws(()=>check(31,11,{run_attempt:2}));
});
test('schedule is not a Pages push and cannot approve a deferred run',()=>{
  const read=f=>require('node:fs').readFileSync('.github/workflows/'+f+'.yml','utf8');
  assert.match(read('ci'),/if: github.event_name == 'schedule'[\s\S]+run: node scripts\/ci-periodic.cjs/);
  assert.match(read('ci'),/github.event_name == 'pull_request' && github.event.pull_request.draft != true/);
  assert.match(read('pages'),/github.event.workflow_run.event == 'push'/);
});
