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
  const {digest}=require('../../scripts/ci-job-proof.cjs');
  pair.sha='a'.repeat(40);
  const inventory=digest(pair.legacy.cases.map(c=>c.id).sort());
  const jobs=['legacy','vite'].map(runtime=>({
    runtime,checkout:pair.sha,tree:'b'.repeat(40),inventoryDigest:inventory,observedIds:inventory,
    expected:13,observed:13,clean:runtime==='vite'?13:3,pending:runtime==='vite'?0:10,
    allClean:runtime==='vite',reviewedSkips:pair[runtime].cases.filter(c=>c.kind==='other').map(c=>c.id).sort(),
    environment:inventory,dependencies:inventory,suiteSources:inventory,workflow:inventory,buildInputs:inventory
  }));
  const real=compareCompact(pair,...lists,jobs);
  assert.ok(real.skipReasonsVerified&&!real.retire);
  for(const change of [j=>j[0].reviewedSkips[0]=digest('unexpected'),j=>j[1].tree='x',
    j=>j[1].checkout='x',j=>j[0].missing=1,j=>j[1].observedIds=digest('other')]){
    const copy=structuredClone(jobs);change(copy);
    assert.throws(()=>compareCompact(pair,...lists,copy));
  }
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

test('complete observations classify only exact annotated legacy exceptions',()=>{
  const {partition}=require('../../scripts/ci-auth-parity.cjs');
  assert.equal(partition('legacy',fixture('legacy')).length,10);
  assert.deepEqual(partition('vite',fixture('vite')),[]);
  for(const mutate of [s=>s[1].tests[0].annotations[0].description='other',
    s=>s[1].tests[0].annotations[0].type='fixme',s=>s.shift(),s=>s.splice(1,1),
    s=>s[1].tests[0].results.push({duration:2,status:'skipped'}),
    s=>s[0].tests[0].status='skipped',s=>s[1].title='other']){
    const r=fixture('legacy');mutate(r.suites[0].specs);
    assert.throws(()=>partition('legacy',r));
  }
});

test('diagnostic legacy replay separates reviewed exceptions from passes, always includes setup',()=>{
  const {rehearsal}=require('../../scripts/ci-retry-preview.cjs');
  const report=fixture('legacy'),specs=report.suites[0].specs;
  for(const s of specs)s.tests[0].projectName=s.tests[0].projectId;
  const failed=specs[6].tests[0];
  failed.status='unexpected';failed.results[0].status='failed';
  const config={metadata:report.config.metadata,projects:['auth-setup','desktop-chromium','mobile-chromium']
    .map(name=>({name,dependencies:name==='auth-setup'?[]:['auth-setup']}))};
  function discover(flags){
    const list=structuredClone(report);
    list.suites[0].title='sample.spec.js';
    for(const s of list.suites[0].specs){
      s.tests[0].results=[];s.title??='setup';
    }
    if(flags.length>2)list.suites[0].specs=list.suites[0].specs.filter(s=>
      new RegExp(flags[3]).test([s.tests[0].projectId,'sample.spec.js',s.title].join(' ')));
    return list;
  }
  const run=()=>rehearsal('legacy',report,config,discover,()=>'',undefined);
  const out=run();
  assert.equal(out.selected,2);
  assert.equal(out.reviewedExclusions,10);
  assert.equal(out.outsideFilter,1);
  assert.equal(out.reuse,false);
  specs[1].tests[0].annotations[0].description='not reviewed';
  assert.equal(run().selected,12);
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

test('full parallel inventory binds setup, discovery and the exact reviewed skips',()=>{
  const {fullInventory}=require('../../scripts/ci-auth-lanes.cjs');
  const pair=['legacy','vite'].map(runtime=>{
    const report=fixture(runtime),list=structuredClone(report);
    for(const spec of list.suites[0].specs)spec.tests[0].results=[];
    const setup={...report,suites:[{specs:[report.suites[0].specs.shift()]}]};
    const check=r=>fullInventory(runtime,setup,r,()=>list);
    for(const change of [s=>s.pop(),s=>s.push(s[0]),s=>s[0].tests[0].status='unexpected',
      s=>s[0].tests[0].results[0].status='failed']){
      const copy=structuredClone(report);
      change(copy.suites[0].specs);
      assert.throws(()=>check(copy));
    }
    if(runtime==='legacy'){
      const copy=structuredClone(report);
      copy.suites[0].specs[0].tests[0].annotations=[];
      assert.throws(()=>check(copy));
    }
    return check(report);
  });
  assert.equal(pair[0].length,13);
  assert.deepEqual(...pair);
});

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
