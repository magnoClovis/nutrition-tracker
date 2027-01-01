const test=require('node:test');
const assert=require('node:assert/strict');
const {scope,verify,marker}=require('../../scripts/ci-legacy-minimum.cjs');
test('real prepare CLI exposes the minimum pattern before discovery',()=>{
  const fs=require('node:fs');
  const path=require('node:path');
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'trofia-inventory-'));
  const output=path.join(dir,'output');
  try{
    const env={...process.env,GITHUB_OUTPUT:output};
    for(const key of Object.keys(env))
      if(/^NUTRITION_TEST_|APPCHECK|APP_CHECK/.test(key))delete env[key];
    require('node:child_process').execFileSync(process.execPath,
      [require.resolve('../../scripts/ci-legacy-minimum.cjs'),'prepare'],{env,stdio:'pipe'});
    assert.equal(fs.readFileSync(output,'utf8').trim(),'legacy=minimum');
  }finally{
    fs.rmSync(output,{force:true});
    fs.rmdirSync(dir);
  }
});
test('minimum requires independent Vite verification and no credentials for discovery',()=>{
  const {yaml}=require('playwright-core/lib/utilsBundle');
  const jobs=yaml.parse(require('node:fs').readFileSync('.github/workflows/ci.yml','utf8')).jobs;
  assert.match(jobs.plan.steps.find(s=>s.id==='legacy_policy').if,/!= 'schedule'/);
  const selection=jobs.checks.steps.find(s=>s.id==='selection');
  assert.equal(selection.env,undefined);
  assert.equal(selection.run,'node scripts/ci-legacy-minimum.cjs prepare');
  assert.equal(jobs.checks.concurrency,undefined);
  assert.match(jobs.checks.outputs.legacy,/selection.outputs.legacy/);
  assert.match(jobs.test.outputs.legacy,/needs.checks.outputs.legacy/);
  assert.match(jobs.test.steps.find(s=>s.name===marker).if,/needs.checks.outputs.legacy/);
  const vite=jobs['vite-smoke'].steps;
  const check=vite.find(s=>s.run==='node scripts/ci-legacy-minimum.cjs verify-vite');
  assert.match(check.if,/needs.test.outputs.legacy == 'minimum'/);
  assert.equal(check['continue-on-error'],undefined);
  assert.ok(vite.indexOf(check)>vite.findIndex(s=>s.id==='vite_smoke'));
});
const base='a'.repeat(40),head='b'.repeat(40),sha='c'.repeat(40);
test('classic logout is mandatory; a flaky pass alone never authorizes B5',()=>{
  const {pattern,checkRecoveries}=require('../../scripts/ci-legacy-minimum.cjs');
  const title='signs out and returns to the login screen';
  for(const project of ['desktop-chromium','mobile-chromium'])
    assert.match(project+' app.smoke.spec.js authenticated app smoke tests '+title,new RegExp(pattern));
  const auth={TROFIA_AUTH_RETRY:'1',GITHUB_ACTIONS:'true',GITHUB_JOB:'test',
    GITHUB_RUN_ID:'123',GITHUB_SHA:sha,GITHUB_RUN_ATTEMPT:'1'};
  const first={retry:0,status:'failed',errors:[{message:'app-bootstrap-failed; sanitized diagnostics:'}],
    annotations:[{type:'ci-initial-transient'},{type:'ci-authenticated-scope'}]};
  const second={retry:1,status:'passed',errors:[],annotations:[{type:'ci-authenticated-scope'}]};
  const item={status:'flaky',projectId:'mobile-chromium',expectedStatus:'passed',results:[first,second]};
  const spec={file:'app.smoke.spec.js',title,tests:[item]};
  const check=()=>checkRecoveries({suites:[{specs:[spec]}]},auth);
  assert.throws(check,/Unconfirmed/);
  second.annotations.push({type:'ci-retry-permit-consumed'});
  check();
  spec.tests=Array(5).fill(item);
  assert.throws(check,/Unconfirmed/);
  spec.tests=[item];
  first.errors[0].message='logout-precondition-login-visible:before-settings';
  assert.throws(check,/Unconfirmed/);
});
const env={GITHUB_SHA:sha,GITHUB_EVENT_NAME:'pull_request',GITHUB_REPOSITORY:'owner/repo',GITHUB_RUN_ATTEMPT:'1'};
test('JSON replay requires matching backup timeout, restoration and project',()=>{
  const {checkRecoveries}=require('../../scripts/ci-legacy-minimum.cjs');
  const first={retry:0,status:'timedOut',errors:[{message:'Test timeout of 90000ms exceeded.'}],
    annotations:[{type:'backup-export-timeout-restored'}]};
  const second={retry:1,status:'passed',errors:[],annotations:[
    {type:'ci-authenticated-scope'},{type:'ci-retry-permit-consumed'}]};
  const item={status:'flaky',projectId:'desktop-chromium',expectedStatus:'passed',timeout:90000,results:[first,second]};
  const spec={file:'authenticated-flows.spec.js',title:'exports, previews, imports, and verifies a real backup round trip',tests:[item]};
  const check=()=>checkRecoveries({suites:[{specs:[spec]}]},{...env,TROFIA_AUTH_RETRY:'1',GITHUB_ACTIONS:'true',
    GITHUB_JOB:'vite-smoke',GITHUB_RUN_ID:'123'});
  check();
  item.timeout=30000;
  assert.throws(check,/Unconfirmed/);
  item.timeout=90000;
  item.projectId='auth-setup';
  assert.throws(check,/Unconfirmed/);
  item.projectId='desktop-chromium';
  first.annotations=[];
  assert.throws(check,/Unconfirmed/);
});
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
    'tests/smoke/i4b-add-sheet.visual.spec.js','tests/smoke/temporal-field.visual.spec.js',
    'package.json','tests/fixtures/index.legacy.html','.github/workflows/ci.yml','src/App.jsx'])
    assert.equal(scope(env,event,git([file])),'full');
  assert.throws(()=>verify({errors:[],suites:[]}));
});
test('screen contracts alone and with CSS use minimum, never mixed runtime changes',()=>{
  const tests=['metrics','diary','pantry'].map(s=>'tests/unit/'+s+'-screen.test.js');
  for(const files of [tests,...tests.map(f=>[f]),['one-ui.css',...tests],
      ['src/components/metrics-screen.js'],['src/components/diary-screen.js',tests[1]],['src/components/pantry-screen.js',tests[2]]]){
    assert.equal(scope(env,event,git(files)),'minimum');
    for(const extra of ['app.js','tests/unit/app-entry.test.js','tests/smoke/test-helpers.js','src/App.jsx'])
      assert.equal(scope(env,event,git(files,[extra])),'full');
  }
  for(const other of ['src/components/diary-screen.js','src/leaf/read-legacy-namespace.js','pantry-screen.js'])
    assert.equal(scope(env,event,git(['src/components/pantry-screen.js',other])),'full');
  for(const file of ['metrics-screen.js','pantry-screen.js','diary-screen.js'])
    assert.equal(scope(env,event,git(['one-ui.css',file])),'full');
});
test('only an isolated reviewed Vite adapter with its own tests can use the minimum',()=>{
  for(const name of ['app-header-navigation','ga-result-card','saved-meal-card','week-screen',
    'generic-dialog','meal-result-sheet','manual-meal-result','selection-controls']){
    const adapter='src/components/'+name+'.js';
    const files=[adapter,'tests/unit/'+name+'.test.js','documentation/estado-atual/RESUMO-STATUS.md'];
    assert.equal(scope(env,event,git(files)),'minimum');
    for(const extra of [name+'.js','tests/unit/app-entry.test.js','one-ui.css','src/App.jsx',
      'tests/smoke/app.smoke.spec.js','src/components/login-screen.js'])
      assert.equal(scope(env,event,git(files,[extra])),'full');
  }
});
test('a new legacyDish branch cannot be left outside the reviewed pair',()=>{
  const {checkTransport}=require('../../scripts/ci-legacy-minimum.cjs');
  const list=projects=>({errors:[],suites:[{specs:[{file:'example.spec.js',id:'case',line:2,
    tests:projects.map(projectId=>({projectId,status:'skipped',results:[]}))}]}]});
  const both=list(['mobile-chromium','desktop-chromium']);
  const read=()=>'\ntest\nlegacyDish: true';
  checkTransport(both,both,read);
  assert.throws(()=>checkTransport(both,list(['desktop-chromium']),read),/Uncovered/);
  assert.throws(()=>checkTransport(both,both,()=> 'legacyDish'),/Uncovered/);
});
test('same IDs cannot hide changed metadata or new runtime branches',()=>{
  const {compareDiscovery}=require('../../scripts/ci-legacy-minimum.cjs');
  const file='example.spec.js';
  const list={errors:[],suites:[{title:file,specs:[{file,id:'id',title:'name',line:1,column:1,
    tests:[{projectId:'desktop-chromium',timeout:100,status:'skipped',annotations:[],results:[]}]}]}]};
  assert.deepEqual(compareDiscovery(list,list,()=> 'test()'),{common:1,runtimeFiles:0,equivalenceProven:false});
  assert.throws(()=>compareDiscovery(list,list,()=> 'usesModularRuntime'),/Unreviewed/);
  const changed=structuredClone(list);
  changed.suites[0].specs[0].tests[0].timeout++;
  assert.throws(()=>compareDiscovery(list,changed,()=> 'test()'),/drift/);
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
