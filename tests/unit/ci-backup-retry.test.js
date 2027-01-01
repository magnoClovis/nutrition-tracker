const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const retry = require('../smoke/auth-retry.cjs');
const env = {TROFIA_AUTH_RETRY:'1', GITHUB_ACTIONS:'true', GITHUB_JOB:'test',
  GITHUB_RUN_ID:'123', GITHUB_RUN_ATTEMPT:'1', GITHUB_SHA:'a'.repeat(40)};
const project = {name:'desktop-chromium'};
test('real smoke accounting separates clean cases, unresolved retries and skips',()=>{
  const {retries}=require('../../scripts/ci-smoke-observation.cjs');
  const data=[['expected','passed'],['flaky','failed','passed'],['unexpected','failed','failed'],
    ['skipped','skipped'],['unexpected','failed'],['flaky','failed','failed','passed']];
  const specs=data.map(([status,...attempts],i)=>({id:String(i),title:'private',tests:[
    {status,expectedStatus:'passed',projectId:'desktop-chromium',
      results:attempts.map((status,retry)=>({status,retry,duration:1}))}]}));
  assert.deepEqual(retries({errors:[],suites:[{specs}]}),{total:6,cleanOnce:1,repeatedCases:3,
    extraAttempts:4,blockedAttempts:0,recovered:1,unresolvedRepeats:2,globalErrors:0});
});
test('B5 counts a denied permit once without treating it as recovery or emitting error details',()=>{
  const {retries}=require('../../scripts/ci-smoke-observation.cjs');
  const error={message:'Error: ci-retry-not-authorized: missing or consumed permit; inspect original failure\nprivate'};
  const failed={status:'failed',duration:1,error,errors:[error]};
  const specs=[{id:'one',tests:[{projectId:'desktop',status:'unexpected',expectedStatus:'passed',
    results:[failed,{...failed,retry:1}]}]}];
  const count=()=>retries({errors:[],suites:[{specs:[],suites:[{specs}]}]});
  assert.deepEqual(count(),{total:1,cleanOnce:0,repeatedCases:1,extraAttempts:1,blockedAttempts:1,
    recovered:0,unresolvedRepeats:1,globalErrors:0});
  error.message='unrelated failure';
  assert.equal(count().blockedAttempts,0);
});
test('isolated initial session deadline requires teardown proof and a full clean retry',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'trofia-session-'));
  t.after(()=>fs.rmdirSync(dir));
  const runtime={...project,outputDir:dir};
  for(const [key,value] of Object.entries(env)){
    const old=process.env[key];
    t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old;});
    process.env[key]=value;
  }
  t.mock.method(console,'log',()=>{});
  for(const [file,timeout] of [['authenticated-flows.spec.js',30000],['metrics-numeric-field.visual.spec.js',150000],['i4-create-menu.visual.spec.js',60000]]){
    const item={...scenario,timeout,location:{file},title:'session',parent:{project:()=>runtime}};
    const page={isClosed:()=>false},info={timeout,annotations:[{type:'ci-authenticated-scope'}]};
    const deadline='Test timeout of '+timeout+'ms exceeded.';
    const errors=[{message:deadline},{message:'Error: page.waitForFunction: '+deadline}];
    const failure={retry:0,status:'timedOut',errors,annotations:info.annotations};
    retry.openedForSession(page,info,Object.assign([],{diagnostics:[]}));
    await retry.initialSession(page,async()=>{});
    assert.equal(retry.authorize(item,failure,env),false);
    retry.openedForSession(page,info,Object.assign([],{diagnostics:[]}));
    await assert.rejects(retry.initialSession(page,async()=>{throw Error(errors[1].message);}));
    assert.equal(retry.authorize(item,failure,env),false);
    retry.finishSession(page,info);
    for (const message of ['i4-login-visible-before-language','expect(locator).toBeVisible() failed']) {
      assert.equal(retry.authorize(item,{...failure,status:'failed',errors:[{message}]},env),false);
    }
    assert.equal(retry.authorize(item,{...failure,errors:[errors[1],{message:'cleanup'}]},env),false);
    const reporter=new retry();
    reporter.notify=()=>{};
    reporter.onTestEnd(item,failure);
    assert.deepEqual(reporter.onEnd({status:'passed'}),{status:'failed'});
    retry.consume({project:runtime,testId:item.id,retry:1},env);
    reporter.onTestEnd(item,{retry:1,status:'passed',errors:[]});
    assert.equal(reporter.onEnd({status:'passed'}),undefined);
  }
});
test('one permission per case, four per job; a fifth incident blocks approval', t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'trofia-auth-permit-'));
  t.after(()=>fs.rmdirSync(dir));
  const runtime={...project,outputDir:dir};
  const reporter=new retry();
  // Synthetic permissions must not look like live recoveries in CI logs.
  const output=t.mock.method(console,'log',()=>{});
  for(const [key,value] of Object.entries(env)){
    const old=process.env[key];
    t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old;});
    process.env[key]=value;
  }
  const notices=[];
  reporter.notify=note=>notices.push(note);
  for(let n=0;n<5;n++){
    const item={...scenario,id:'case'+n,parent:{project:()=>runtime}};
    const info={testId:item.id,project:runtime,retry:1};
    reporter.onTestEnd(item,result);
    if(n===4)assert.throws(()=>retry.consume(info,env));
    else {
      retry.consume(info,env);
      reporter.onTestEnd(item,{retry:1,status:'passed',errors:[]});
      assert.equal(reporter.onEnd({status:'passed'}),undefined);
    }
  }
  assert.equal(notices.length,4);
  const decisions=output.mock.calls.map(c=>c.arguments[0]).filter(line=>line.startsWith('CI_OPT_AUTH_DECISION '))
    .map(line=>JSON.parse(line.slice('CI_OPT_AUTH_DECISION '.length)));
  assert.deepEqual(decisions.map(([,code])=>code),['backup','backup','backup','backup','budget-exhausted']);
  assert.ok(decisions.every(([id])=>/^[a-f0-9]{64}$/.test(id)));
  assert.equal(new Set(decisions.map(([id])=>id)).size,5);
  assert.equal(output.mock.calls.filter(c=>c.arguments[0]==='CI_OPT_AUTH selective retry permitted').length,4);
  assert.deepEqual(reporter.onEnd({status:'passed'}),{status:'failed'});
});
test('transient startup requires a single visible overlay and bounded evidence',()=>{
  const boot='bootstrap-dom loading=true hidden=false hide-requested=true app-main=true root-content=true document=complete phase=';
  const faults=Object.assign([],{diagnostics:[]});
  const fade={running:true,elapsed:1250,end:2240};
  assert.equal(retry.transient(boot+'splash-hide',faults,fade),true);
  for(const patch of [{running:false},{elapsed:-1},{elapsed:2240},{end:3000},{end:NaN}])
    assert.equal(retry.transient(boot+'splash-hide',faults,{...fade,...patch}),false);
  const response='phase=bootstrap source=response kind=http-error domain=firestore.googleapis.com path=/ method=GET status=';
  for(const status of [401,403,429,500,502,503,504]){
    faults.diagnostics=[response+status];
    for(const phase of ['preferences','daily-hydration'])
      assert.equal(retry.transient(boot+phase,faults,null),[502,503,504].includes(status));
    for(const phase of ['profile-error','bootstrap-error','app-check-error','auth-restore'])
      assert.equal(retry.transient(boot+phase,faults,fade),false);
  }
  faults.diagnostics.push(response+403);
  assert.equal(retry.transient(boot+'preferences',faults,null),false);
  for(const other of [response+500,response.replace('firestore.googleapis.com','external-host')+503,
    'phase=bootstrap source=requestfailed']){
    faults.diagnostics=[response+503,other];
    assert.equal(retry.transient(boot+'preferences',faults,null),false);
    assert.equal(retry.transient(boot+'splash-hide',faults,fade),false);
  }
  faults.push('critical');
  assert.equal(retry.transient(boot+'splash-hide',faults,fade),false);
});
test('reject missing proof, foreign cases, retries and additional teardown errors',()=>{
  const attempt={retry:0,status:'failed',errors:[{message:'app-bootstrap-failed; sanitized diagnostics:'}],
    annotations:[{type:'ci-initial-transient'},{type:'ci-authenticated-scope'}]};
  for(const bad of [{retry:1},{status:'timedOut'},{errors:[...attempt.errors,{}]},
    {annotations:attempt.annotations.slice(0,1)},{annotations:attempt.annotations.slice(1)},
    {errors:[{message:'assertion failed'}]}])
    assert.equal(retry.authorize(scenario,{...attempt,...bad},env),false);
  assert.equal(retry.authorize({...scenario,location:{file:'auth.setup.js'}},attempt,env),false);
  assert.equal(retry.decision(scenario,attempt,env),'bootstrap');
  assert.equal(retry.decision(scenario,{...attempt,errors:[{message:'private'}]},env),'no-transient-proof');
  assert.equal(retry.decision(scenario,{...attempt,annotations:[{type:'ci-session-waiting'}]},env),'isolation-unproven');
  assert.equal(retry.decision(scenario,{...attempt,retry:1},env),'outside-scope');
  assert.equal(retry.decision(scenario,{...attempt,errors:[]},env),'error-count');
  assert.equal(retry.decision({...scenario,location:{file:'auth.setup.js'}},attempt,env),'unreviewed');
  const reporter=new retry();
  reporter.pending.add('missing');
  assert.deepEqual(reporter.onEnd({status:'passed'}),{status:'failed'});
});
const scenario = {parent:{project:()=>project},id:'backup',expectedStatus:'passed',retries:1,
  timeout:90000,location:{file:'authenticated-flows.spec.js'},
  title:'exports, previews, imports, and verifies a real backup round trip'};
const result = {status:'timedOut',retry:0,errors:[{message:'Test timeout of 90000ms exceeded.'}],
  annotations:[{type:'backup-export-timeout-restored'}]};

test('RV-36 checks both writes with one hydration barrier and never retries a failed persistence assertion',async()=>{
  const file=fs.readFileSync(path.join(__dirname,'../smoke/authenticated-flows.spec.js'),'utf8');
  const body=file.slice(file.indexOf('async function replaceStorage('),file.indexOf('async function restoreStorage('));
  const events=[];
  const page={waitForTimeout:async ms=>events.push(ms)};
  const {replaceStorage,writeAndVerifyStorage}=Function('writeStorage','readStorage','expect',
    body+'; return {replaceStorage,writeAndVerifyStorage}')(
    async (_,key)=>events.push('write:'+key),
    async (_,key)=>{events.push('read:'+key);return {exists:true,value:key};},
    {poll:read=>({toBe:async expected=>assert.equal(await read(),expected)})});
  await replaceStorage(page,'pantry_v2','pantry_v2');
  await writeAndVerifyStorage(page,'mealTemplates','mealTemplates');
  assert.deepEqual(events,[1000,'write:pantry_v2','read:pantry_v2','write:mealTemplates','read:mealTemplates']);
  await assert.rejects(writeAndVerifyStorage(page,'mealTemplates','mismatch'),assert.AssertionError);
  const item={...scenario,title:'RV-36 saves and reopens a mixed legacy template on a past day',timeout:30000};
  for(const phase of ['before','after']){
    const message='RV-36: verify both diary entries '+phase+' reload';
    assert.ok(file.includes(message));
    const attempt={status:'timedOut',retry:0,errors:[{message:'Test timeout of 30000ms exceeded.'},{message}],
      annotations:[{type:'ci-authenticated-scope'}]};
    assert.equal(retry.decision(item,attempt,env),'no-transient-proof');
    assert.equal(retry.authorize(item,attempt,env),false);
  }
});
test('backup replay requires scoped CI, exact timeout and confirmed restoration',()=>{
  for (const change of [{GITHUB_JOB:'quick'},{GITHUB_ACTIONS:''},{GITHUB_RUN_ATTEMPT:'2'},
    {TROFIA_AUTH_RETRY:''},{GITHUB_SHA:''},{GITHUB_RUN_ID:''}])
    assert.equal(retry.enabled({...env,...change}),false);
  for (const change of [{status:'failed'},{retry:1},{annotations:[]},{errors:[]},
    {errors:[...result.errors,{}]},{errors:[{message:'Timeout waiting for assertion'}]}])
    assert.equal(retry.authorize(scenario,{...result,...change},env),false);
  for (const change of [{title:'other'},{expectedStatus:'failed'},{retries:2},{timeout:200}])
    assert.equal(retry.authorize({...scenario,...change},result,env),false);
});
test('permit is single-use, bound to the exact case, job, project, revision and run',t=>{
  project.outputDir=fs.mkdtempSync(path.join(os.tmpdir(),'trofia-permit-'));
  t.after(()=>fs.rmdirSync(project.outputDir));
  const info={testId:scenario.id,project,retry:1};
  assert.equal(retry.authorize(scenario,result,env),true);
  for(const change of [{GITHUB_JOB:'vite-smoke'},{GITHUB_SHA:'b'.repeat(40)},{GITHUB_RUN_ID:'456'}])
    assert.throws(()=>retry.consume(info,{...env,...change}));
  for(const change of [{retry:2},{testId:'foreign'},{project:{...project,name:'mobile-chromium'}}])
    assert.throws(()=>retry.consume({...info,...change},env));
  retry.consume(info,env);
  assert.throws(()=>retry.consume(info,env),{
    message:'ci-retry-not-authorized: missing or consumed permit; inspect original failure'
  });
});
