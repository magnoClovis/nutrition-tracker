const test=require('node:test');
const assert=require('node:assert/strict');
const {observe}=require('../../scripts/ci-smoke-observation.cjs');
const {compareAttempts}=require('../../scripts/ci-smoke-observation.cjs');
test('duration alerts never pool Vite and legacy IDs or accept incomplete observations',()=>{
  const {fromObservation,snapshot,alerts}=require('../../scripts/ci-efficiency.cjs');
  const discoveryOnly=observe('vite',list,env,()=>'',()=>env.GITHUB_SHA,list);
  assert.throws(()=>fromObservation(discoveryOnly,list,{runId:1,queuedAt:0,startedAt:1,endedAt:2}),
    /Incomplete observation/);
  function sample(runtime,n,ms,patch={}) {
    const data=structuredClone(report), discovery=structuredClone(list);
    data.config.metadata.trofiaRuntime=discovery.config.metadata.trofiaRuntime=runtime;
    const t=data.suites[0].specs[0].tests[0];
    t.status='expected';
    t.results=[{status:'passed',duration:ms}];
    const item=observe(runtime,data,env,()=>'',()=>env.GITHUB_SHA,discovery);
    return fromObservation({...item,...patch},data,{runId:n,queuedAt:n*10000,
      startedAt:n*10000,endedAt:n*10000+ms});
  }
  const past=[1,2,3,4,5].map(i=>snapshot(sample('legacy',i,1000)));
  assert.equal(alerts(sample('legacy',6,3000),past).length,1);
  assert.deepEqual(alerts(sample('vite',6,3000),past),[]);
  assert.deepEqual(alerts(sample('legacy',6,3000,{dependencies:'a'.repeat(64)}),past),[]);
  assert.deepEqual(alerts(sample('legacy',6,3000,{suiteSources:'b'.repeat(64)}),past),[]);
  assert.throws(()=>sample('legacy',6,3000,{suiteSources:undefined}));
  for(const patch of [{missing:1},{reportDigest:'a'.repeat(64)},{expected:2},{clean:0}])
    assert.throws(()=>sample('vite',6,3000,patch));
});
const env=Object.fromEntries(('GITHUB_REPOSITORY GITHUB_RUN_ID GITHUB_RUN_ATTEMPT GITHUB_JOB RUNNER_OS RUNNER_ARCH ImageOS ImageVersion VITE_FIREBASE_WEB_APP_ID VITE_RECAPTCHA_ENTERPRISE_SITE_KEY').split(' ').map(k=>[k,'PRIVATE']));
env.GITHUB_SHA='a'.repeat(40);
const report={stats:{startTime:new Date(1).toISOString()},config:{metadata:{trofiaRuntime:'vite'}},errors:[],suites:[{specs:[{id:'PRIVATE',tests:[
  {projectId:'PRIVATE',expectedStatus:'passed',status:'unexpected',results:[{status:'failed',duration:2}]}
]}]}]};
const list=structuredClone(report);
list.suites[0].specs[0].tests[0].results=[];
const run=(input=env,read=()=> 'PRIVATE')=>observe('vite',report,input,read,()=>env.GITHUB_SHA,list);
test('duration exports omit private input, raw reports and unrelated metadata',()=>{
  const {diagnosticSnapshot}=require('../../scripts/ci-efficiency.cjs');
  const data=diagnosticSnapshot(run(),report,7,100);
  assert.deepEqual(Object.keys(data).sort(),['cases','endedAt','environment','runId','suiteDigest','version']);
  assert.deepEqual(Object.keys(data.cases[0]).sort(),['durationMs','id','kind']);
  assert.equal(data.cases[0].kind,'failure');
  assert.equal(data.cases[0].durationMs,2);
  assert.ok(!JSON.stringify(data).includes('PRIVATE'));
  assert.throws(()=>diagnosticSnapshot(run(),report,NaN,100));
  assert.throws(()=>diagnosticSnapshot(run(),list,7,100));
});

test('attempt observations only permit further inspection, never reuse',()=>{
  const config={...env,GITHUB_REPOSITORY:'owner/repo',GITHUB_RUN_ID:'5',GITHUB_JOB:'vite-smoke'};
  const context={repository:'owner/repo',run:5,attempt:2,job:'vite-smoke',runtime:'vite',
    checkout:env.GITHUB_SHA,tree:env.GITHUB_SHA};
  const full=structuredClone(list);
  full.suites[0].specs.push({...full.suites[0].specs[0],id:'other'});
  const actual=structuredClone(report);
  const t=actual.suites[0].specs[0].tests[0];
  t.status='expected';
  t.results[0].status='passed';
  const capture=n=>observe('vite',actual,{...config,GITHUB_RUN_ATTEMPT:String(n)},()=>'',()=>env.GITHUB_SHA,full);
  const a=capture(1);
  actual.suites[0].specs[0].id='other';
  const b=capture(2);
  assert.deepEqual(compareAttempts(a,b,context),{mode:'compare-reports',reuse:false});
  for(const key of Object.keys(b))
    assert.equal(compareAttempts(a,{...b,[key]:null},context).mode,'full',key);
  for(const key of ['environment','dependencies','workflow','buildInputs','inventoryDigest','job','suiteSources'])
    assert.equal(compareAttempts(a,{...b,[key]:'b'.repeat(64)},context).mode,'full',key);
  for(const patch of [{run:6},{attempt:3},{job:'legacy'},{runtime:'legacy'},{repository:'fork/repo'}])
    assert.equal(compareAttempts(a,b,{...context,...patch}).mode,'full');
});
test('discovery distinguishes omitted, failed, foreign and clean cases',()=>{
  const {coverage}=require('../../scripts/ci-smoke-observation.cjs');
  const extra=structuredClone(list);
  extra.suites[0].specs.push({...extra.suites[0].specs[0],id:'second'});
  const partial=coverage('vite',extra,report);
  assert.equal(partial.missing,1);
  assert.equal(partial.pending,2);
  assert.equal(partial.allClean,false);
  const done=structuredClone(report);
  const t=done.suites[0].specs[0].tests[0];
  t.status='expected';
  t.results[0].status='passed';
  assert.equal(coverage('vite',list,done).allClean,true);
  done.errors.push({});
  assert.equal(coverage('vite',list,done).allClean,false);
  assert.throws(()=>coverage('vite',report,report));
  assert.throws(()=>coverage('legacy',list,report));
  done.suites[0].specs[0].id='other';
  assert.throws(()=>coverage('vite',list,done));
});
test('advisory evidence is scoped to the job, checkout, inputs and runtime, without raw identifiers',()=>{
  const result=run();
  assert.equal(result.trusted,false);
  assert.equal(result.clean,0);
  assert.equal(result.observed,1);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
  for(const key of Object.keys(env)) assert.throws(()=>run({...env,[key]:undefined}));
  assert.throws(()=>run({...env,GITHUB_SHA:'b'.repeat(40)}));
  assert.throws(()=>observe('legacy',report,env));
  const changed=observe('vite',report,env,()=> 'PRIVATE',ref=>
    ref==='HEAD:tests'?'b'.repeat(40):env.GITHUB_SHA,list);
  assert.equal(changed.inventoryDigest,result.inventoryDigest);
  assert.notEqual(changed.suiteSources,result.suiteSources);
  assert.deepEqual(run({...env,FIREBASE_APPCHECK_DEBUG_TOKEN:'changed'}),result);
  for(const [key,field] of [['ImageVersion','environment'],['GITHUB_RUN_ATTEMPT','job'],['VITE_FIREBASE_WEB_APP_ID','buildInputs']])
    assert.notEqual(run({...env,[key]:'changed'})[field],result[field]);
  assert.notEqual(run(env,path=>path).dependencies,result.dependencies);
});
