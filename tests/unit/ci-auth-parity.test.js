const test=require('node:test');
const assert=require('node:assert/strict');
const {compare}=require('../../scripts/ci-auth-parity.cjs');
const {collect}=require('../../scripts/ci-auth-parity.cjs');
const {locations}=require('../../scripts/ci-auth-parity.cjs');
const targets=locations();

test('reviewed scenario lines follow edits but missing or ambiguous titles stop selection',()=>{
  const read=f=>require('node:fs').readFileSync('tests/smoke/'+f,'utf8');
  const moved=locations(f=>'\n'+read(f));
  for(const [key,value] of targets){
    const [file,line]=key.split(':');
    assert.deepEqual(moved.get(file+':'+(Number(line)+1)),value);
  }
  assert.throws(()=>locations(()=>''),/Incomplete/);
  assert.throws(()=>locations(f=>read(f)+'\n'+read(f)),/Incomplete/);
});

test('compact parity requires exact inventories and never claims skip reasons',()=>{
  const {compareCompact}=require('../../scripts/ci-auth-parity.cjs');
  const {analyze}=require('../../scripts/ci-smoke-report.cjs');
  const pair={};
  const lists=['legacy','vite'].map(runtime=>{
    const report=fixture(runtime);
    pair[runtime]={runId:123,cases:analyze(report).rows.map(r=>({id:r.id,kind:r.clean?'clean':'other'}))};
    for(const spec of report.suites[0].specs)spec.tests[0].results=[];
    return report;
  });
  assert.deepEqual(compareCompact(pair,...lists),{matched:13,commonClean:3,modularOnly:10,
    skipReasonsVerified:false,retire:false});
  for(const mutate of [p=>p.vite.runId++,p=>p.legacy.cases.pop(),p=>p.vite.cases[2].id='other',
    p=>p.legacy.cases[0].kind='other',p=>p.legacy.cases[1].kind='failure']){
    const copy=structuredClone(pair);mutate(copy);
    assert.throws(()=>compareCompact(copy,...lists));
  }
});

test('capture Vite in memory before legacy clears the shared directory',()=>{
  const calls=[];
  let output;
  assert.equal(collect(runtime=>{
    calls.push(runtime);
    output=JSON.stringify(fixture(runtime));
    return JSON.parse(output);
  }).matched,13);
  assert.deepEqual(calls,['vite','legacy']);
  assert.throws(()=>collect(()=>fixture('legacy')));
});

function fixture(runtime) {
  const specs=[];
  function add(file,line,projectId,description) {
    const skip=runtime==='legacy' && description;
    specs.push({file,line,title:targets.get(file+':'+line)?.title,id:file+line,tests:[{projectId,
      annotations:skip?[{type:'skip',description}]:[],
      status:skip?'skipped':'expected',expectedStatus:skip?'skipped':'passed',
      results:[{status:skip?'skipped':'passed',duration:1}]}]});
  }
  add('auth.setup.js',20,'auth-setup');
  for (const p of ['desktop-chromium','mobile-chromium']) {
    for (const [location,{reason}] of targets) {
      const [file,line]=location.split(':');
      add(file,Number(line),p,reason);
    }
  }
  return {config:{metadata:{trofiaRuntime:runtime}},errors:[],suites:[{specs}]};
}

test('paired authenticated reports require reviewed legacy skips, setup and both projects',()=>{
  assert.equal(compare(fixture('legacy'),fixture('vite')).retire,false);
  for (const mutate of [
    (a,b)=>a[1].tests[0].annotations[0].description='missing credentials',
    (a,b)=>b[1].tests[0].results[0].status='skipped',
    (a,b)=>b[2].id='changed',
    (a,b)=>a[1].tests[0].results.unshift({status:'failed',duration:1}),
    (a,b)=>a.shift(),
    (a,b)=>b[6].tests[0].projectId='desktop',
    (a,b)=>a[6].line++,
    (a,b)=>a[6].title='wrong'
  ]) {
    const a=fixture('legacy'),b=fixture('vite');
    mutate(a.suites[0].specs,b.suites[0].specs);
    assert.throws(()=>compare(a,b));
  }
});
