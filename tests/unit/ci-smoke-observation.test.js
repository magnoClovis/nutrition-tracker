const test=require('node:test');
const assert=require('node:assert/strict');
const {observe}=require('../../scripts/ci-smoke-observation.cjs');
const env=Object.fromEntries(('GITHUB_REPOSITORY GITHUB_RUN_ID GITHUB_RUN_ATTEMPT GITHUB_JOB RUNNER_OS RUNNER_ARCH ImageOS ImageVersion VITE_FIREBASE_WEB_APP_ID VITE_RECAPTCHA_ENTERPRISE_SITE_KEY').split(' ').map(k=>[k,'PRIVATE']));
env.GITHUB_SHA='a'.repeat(40);
const report={config:{metadata:{trofiaRuntime:'vite'}},errors:[],suites:[{specs:[{id:'PRIVATE',tests:[
  {projectId:'PRIVATE',expectedStatus:'passed',status:'unexpected',results:[{status:'failed',duration:2}]}
]}]}]};
const list=structuredClone(report);
list.suites[0].specs[0].tests[0].results=[];
const run=(input=env,read=()=> 'PRIVATE')=>observe('vite',report,input,read,()=>env.GITHUB_SHA,list);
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
  assert.deepEqual(run({...env,FIREBASE_APPCHECK_DEBUG_TOKEN:'changed'}),result);
  for(const [key,field] of [['ImageVersion','environment'],['GITHUB_RUN_ATTEMPT','job'],['VITE_FIREBASE_WEB_APP_ID','buildInputs']])
    assert.notEqual(run({...env,[key]:'changed'})[field],result[field]);
  assert.notEqual(run(env,path=>path).dependencies,result.dependencies);
});
