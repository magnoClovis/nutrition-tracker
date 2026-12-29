const test=require('node:test');
const assert=require('node:assert/strict');
const {scope,verify,marker}=require('../../scripts/ci-legacy-minimum.cjs');
test('minimum requires independent Vite verification and no credentials for discovery',()=>{
  const {yaml}=require('playwright-core/lib/utilsBundle');
  const jobs=yaml.parse(require('node:fs').readFileSync('.github/workflows/ci.yml','utf8')).jobs;
  assert.match(jobs.plan.steps.find(s=>s.id==='legacy_policy').if,/!= 'schedule'/);
  assert.equal(jobs.test.steps.find(s=>s.id==='selection').env,undefined);
  assert.match(jobs.test.outputs.legacy,/selection.outputs.legacy/);
  assert.match(jobs.test.steps.find(s=>s.name===marker).if,/selection.outputs.legacy/);
  const vite=jobs['vite-smoke'].steps;
  const check=vite.find(s=>s.run==='node scripts/ci-legacy-minimum.cjs verify-vite');
  assert.match(check.if,/needs.test.outputs.legacy == 'minimum'/);
  assert.equal(check['continue-on-error'],undefined);
  assert.ok(vite.indexOf(check)>vite.findIndex(s=>s.id==='vite_smoke'));
});
const base='a'.repeat(40),head='b'.repeat(40),sha='c'.repeat(40);
const env={GITHUB_SHA:sha,GITHUB_EVENT_NAME:'pull_request',GITHUB_REPOSITORY:'owner/repo',GITHUB_RUN_ATTEMPT:'1'};
const event={pull_request:{base:{sha:base,ref:'main'},head:{sha:head,repo:{full_name:'owner/repo'}}}};
function git(files,extra=[]){
  return (cmd,...args)=>{
    if(cmd==='rev-parse')return sha;
    if(cmd==='show')return base+' '+head;
    if(cmd==='merge-base')return base;
    assert.equal(cmd,'diff');
    const list=args.at(-1)===head?[...files,...extra]:files;
    return list.map(f=>(args.includes('--raw')?':100644 100644 '+base+' '+head+' M\0':'')+f+'\0').join('');
  };
}
test('ordinary PR and exact integration can use minimum; shared contracts stay full',()=>{
  for(const file of ['one-ui.css','pantry-screen.js','metrics-screen.js','diary-screen.js']){
    const read=git([file,'documentation/estado-atual/RESUMO-STATUS.md']);
    assert.equal(scope(env,event,read),'minimum');
    assert.equal(scope({...env,GITHUB_EVENT_NAME:'push',GITHUB_REF:'refs/heads/main'},
      {after:sha,before:base,forced:false},read),'minimum');
    for(const delta of [{GITHUB_EVENT_NAME:'schedule'},{TROFIA_FORCE_FULL:'1'},{GITHUB_RUN_ATTEMPT:'2'}])
      assert.equal(scope({...env,...delta},event,read),'full');
    assert.equal(scope(env,event,git([file],['app.js'])),'full');
  }
  for(const file of ['index.html','app.js','tests/smoke/app.smoke.spec.js','firestore.rules',
    'package.json','tests/fixtures/index.legacy.html','.github/workflows/ci.yml','src/App.jsx'])
    assert.equal(scope(env,event,git([file])),'full');
  assert.throws(()=>verify({errors:[],suites:[]}));
});
test('minimum does not refresh the audit deadline',()=>{
  const {decide}=require('../../scripts/ci-periodic.cjs');
  const now=Date.now(),repo='owner/repo',repository={full_name:repo};
  function run(id,days){
    const at=new Date(now-days*86400000).toISOString();
    return {id,event:'push',head_branch:'main',head_sha:sha,repository,head_repository:repository,
      run_attempt:1,status:'completed',conclusion:'success',updated_at:at,run_started_at:at,path:'.github/workflows/ci.yml'};
  }
  const jobs=r=>({total_count:4,jobs:['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map(name=>({name,run_id:r.id,head_sha:sha,run_attempt:1,status:'completed',conclusion:'success',
      started_at:r.updated_at,completed_at:r.updated_at,steps:[{name:marker,conclusion:r.id===1?'success':'skipped'}]}))});
  assert.equal(decide(now,repo,sha,[run(1,1)],jobs,()=>0),'review');
  assert.equal(decide(now,repo,sha,[run(1,1),run(2,31)],jobs,()=>0),'full');
  assert.equal(decide(now,repo,sha,[run(1,1),run(2,16)],jobs,()=>10),'full');
  assert.equal(decide(now,repo,sha,[run(1,1),run(2,2)],jobs,()=>0),'recent');
});
