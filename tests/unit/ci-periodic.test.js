const {decide}=require('../../scripts/ci-periodic.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
test('calendar separates unavailable API from a real review without logging data',()=>{
  const {audit}=require('../../scripts/ci-periodic.cjs');
  const sha='a'.repeat(40);
  const env={GITHUB_EVENT_NAME:'schedule',GITHUB_REF:'refs/heads/main',GITHUB_REPOSITORY:'owner/repo',
    GITHUB_SHA:sha,GITHUB_RUN_ID:'22'};
  const inspect=history=>audit(env,now,(cmd,arg,path)=>{
    if(cmd==='git')return sha;
    if(path.endsWith('branches/main'))return JSON.stringify({commit:{sha}});
    if(history)return JSON.stringify({workflow_runs:history});
    throw Error('private');
  });
  assert.deepEqual(inspect(),{action:'review',phase:'history',exception:true});
  assert.deepEqual(inspect([]),{action:'review',phase:'no-complete-baseline',exception:false});
  const repository={full_name:env.GITHUB_REPOSITORY};
  const failed={id:1,run_attempt:1,event:'push',head_branch:'main',repository,head_repository:repository,
    status:'completed',path:'.github/workflows/ci.yml',conclusion:'failure'};
  assert.deepEqual(inspect([failed]),{action:'review',phase:'previous-not-green',exception:false});
  assert.deepEqual(inspect([{...failed,conclusion:'success'}]),
    {action:'review',phase:'verify-jobs',exception:true});
});
test('calendar checks live branch again and defers concurrent or incomplete queues',()=>{
  const {schedule}=require('../../scripts/ci-periodic.cjs');
  const repo='org/repo',sha='a'.repeat(40),repository={full_name:repo};
  const env={GITHUB_EVENT_NAME:'schedule',GITHUB_REF:'refs/heads/main',GITHUB_REPOSITORY:repo,
    GITHUB_SHA:sha,GITHUB_RUN_ID:'22'};
  const at=new Date(now-16*day).toISOString();
  const run={id:1,run_attempt:1,event:'push',head_branch:'main',head_sha:sha,repository,
    head_repository:repository,path:'.github/workflows/ci.yml',status:'completed',conclusion:'success',
    run_started_at:at,updated_at:at};
  const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map(name=>({name,run_id:1,head_sha:sha,status:'completed',conclusion:'success',run_attempt:1,
      started_at:at,completed_at:at}));
  function runAt(state,count=10){
    let reads=0;
    return schedule(env,now,(cmd,arg,path)=>{
      if(cmd==='git')return arg==='rev-parse'?sha:Array.from({length:count},(_,i)=>String(i).repeat(40)).join('\n');
      if(path.endsWith('branches/main'))return JSON.stringify({commit:{sha:++reads>1&&state==='changed'?'b'.repeat(40):sha}});
      if(path.includes('workflows/ci.yml'))return JSON.stringify({workflow_runs:[run,{id:22}]});
      if(path.includes('/jobs?'))return JSON.stringify({total_count:4,jobs});
      const active=path.includes('status='+state+'&');
      return JSON.stringify({total_count:active||state==='incomplete'?1:0,workflow_runs:active?[{id:7}]:[]});
    });
  }
  assert.equal(runAt('free',9),'recent');
  assert.equal(runAt('free'),'full');
  for(const state of ['changed','incomplete','in_progress','queued','pending','waiting','requested'])
    assert.equal(runAt(state),'busy');
});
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
test('calendar turns due at the exact instant, not midnight or the next local day',()=>{
  const {deadline}=require('../../scripts/ci-periodic.cjs');
  for(const [changes,days] of [[9,30],[10,15]]){
    const end=now-days*day;
    assert.equal(deadline(end,changes),now);
    for(const delta of [-1,0,1]){
      const time=new Date(end+delta).toISOString();
      const outcome=check(days,changes,{run_started_at:time,updated_at:time},jobs=>{
        for(const job of jobs)job.started_at=job.completed_at=time;
      });
      assert.equal(outcome,delta>0?'recent':'full');
    }
  }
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
test('a later successful partial retry does not freeze or renew the previous full deadline',()=>{
  const repo='org/repo',repository={full_name:repo},sha='a'.repeat(40);
  const run={id:1,head_sha:sha,run_attempt:1,event:'push',head_branch:'main',repository,head_repository:repository,
    status:'completed',conclusion:'success',path:'.github/workflows/ci.yml',updated_at:new Date(now-31*day).toISOString()};
  run.run_started_at=run.updated_at;
  const retry={...run,id:2,run_attempt:2,updated_at:new Date(now).toISOString()};
  const jobs=r=>{
    const names=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral'].slice(r.id===2?2:0);
    return {total_count:names.length,jobs:names.map(name=>({name,run_id:r.id,head_sha:sha,status:'completed',
      conclusion:'success',run_attempt:r.run_attempt,started_at:r.updated_at,completed_at:r.updated_at}))};
  };
  assert.equal(decide(now,repo,sha,[retry,run],jobs,()=>0),'full');
  assert.equal(decide(now,repo,sha,[retry],jobs,()=>0),'review');
  const carried={...retry,run_started_at:new Date(now-1000).toISOString()};
  const mixed=r=>{
    const page=jobs(run);
    if(r.id===2)page.jobs.forEach((j,i)=>Object.assign(j,{run_id:2,run_attempt:2},
      i<2?{}:{started_at:r.run_started_at,completed_at:r.updated_at}));
    return page;
  };
  assert.equal(decide(now,repo,sha,[carried,run],mixed,()=>0),'full');
  assert.equal(decide(now,repo,sha,[carried],mixed,()=>0),'review');
  assert.equal(decide(now,repo,sha,[carried],r=>{
    const page=mixed(r);
    for(const j of page.jobs)j.started_at=j.completed_at=r.updated_at;
    return page;
  },()=>0),'recent');
});
test('a deferred schedule needs the right attempt, tree and unique jobs',()=>{
  const repository={full_name:'org/repo'},sha='a'.repeat(40);
  const run={id:3,head_sha:sha,run_attempt:1,event:'schedule',head_branch:'main',repository,head_repository:repository,
    status:'completed',conclusion:'success',path:'.github/workflows/ci.yml',updated_at:new Date(now).toISOString()};
  const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map((name,i)=>({name,run_id:3,head_sha:sha,status:'completed',run_attempt:1,conclusion:i?'skipped':'success'}));
  const read=items=>decide(now,repository.full_name,sha,[run],()=>({total_count:items.length,jobs:items}),()=>0);
  assert.equal(read(jobs),'review');
  for(const patch of [{run_id:4},{run_attempt:2},{head_sha:'b'.repeat(40)},{status:'queued'}])
    assert.throws(()=>read([{...jobs[0],...patch},...jobs.slice(1)]));
  assert.throws(()=>read([...jobs,jobs[0]]));
});
test('a successful integration is never a new full baseline',()=>{
  const {shortIntegration}=require('../../scripts/ci-periodic.cjs');
  const run={id:9,head_sha:'a'.repeat(40),run_attempt:1,event:'push',conclusion:'success'};
  const jobs=['plan','Main - verified title integration','Trofia - integral',
    'Preflight, unit and legacy Playwright','Vite Playwright and CSP'].map((name,i)=>({
      name,run_id:9,head_sha:run.head_sha,run_attempt:1,status:'completed',conclusion:i<2?'success':'skipped'}));
  assert.ok(shortIntegration(run,{jobs,total_count:5}));
  const renamed={...jobs[1],name:'Main - verified integration'};
  assert.ok(shortIntegration(run,{jobs:jobs.map((j,i)=>i===1?renamed:j),total_count:5}));
  assert.ok(!shortIntegration(run,{jobs:[...jobs,renamed],total_count:6}));
  assert.equal(shortIntegration(run,{jobs:[...jobs,{...jobs[2],name:'new gate'}],total_count:6}),false);
  jobs[1].conclusion='failure';
  assert.ok(!shortIntegration(run,{jobs,total_count:5}));
});
test('schedule is not a Pages push and cannot approve a deferred run',()=>{
  const read=f=>require('node:fs').readFileSync('.github/workflows/'+f+'.yml','utf8');
  assert.match(read('ci'),/if: github.event_name == 'schedule'[\s\S]+run: node scripts\/ci-periodic.cjs/);
  assert.match(read('ci'),/github.event_name == 'pull_request' && github.event.pull_request.draft != true/);
  assert.match(read('pages'),/github.event.workflow_run.event == 'push'/);
});
