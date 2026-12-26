const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {analyze, propose, reconcile, repeatCost} = require('../../scripts/ci-smoke-report.cjs');
const {preview,retrySelection} = require('../../scripts/ci-smoke-selection.cjs');

const fingerprint = 'a'.repeat(64);
function scenario(projectId, status, ...results) {
  return {projectId, expectedStatus:'passed', status,
    results:results.map(status => ({status,duration:25,stdout:['PRIVATE']}))};
}
function sample() {
  const tests = [scenario('PRIVATE desktop','expected','passed'),
    scenario('mobile','unexpected','timedOut'),
    scenario('tablet','flaky','failed','passed'), scenario('other','skipped','skipped')];
  const report = {errors:[], suites:[{specs:[], suites:[{specs:[{id:'PRIVATE', tests}]}]}]};
  const inventory = analyze(report).rows.map(({id,project}) => ({id,project,serial:null,requires:[]}));
  const ids = inventory.map(row => row.id);
  return {report, tests, target:{fingerprint,ids,inventory}};
}
function attest(report) {
  return {trusted:true,fingerprint,reportDigest:createHash('sha256').update(JSON.stringify(report)).digest('hex')};
}

test('nested suites preserve project boundaries, retries, durations and no raw identifiers', () => {
  const result = analyze(sample().report);
  assert.equal(new Set(result.rows.map(row => row.project)).size,4);
  assert.equal(result.rows[2].durationMs,50);
  assert.equal(result.rows[2].retries,1);
  assert.deepEqual(result.rows[2].outcomes,['failed','passed']);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
});

test('missing, skipped, flaky and failed obligations remain pending', () => {
  const {report,target} = sample();
  target.ids.push('b'.repeat(64));
  target.inventory.push({...target.inventory[0],id:target.ids.at(-1)});
  assert.deepEqual(propose(report,attest(report),target),{mode:'candidate',ids:target.ids.slice(1)});
});

test('require trusted matching evidence and reject altered or ambiguous reports', () => {
  const {report,target,tests} = sample();
  const proof = attest(report);
  for (const bad of [null, {...proof,trusted:false},{...proof,fingerprint:'c'.repeat(64)}]) {
    assert.equal(propose(report,bad,target).mode,'full');
  }
  tests.pop();
  assert.equal(propose(report,proof,target).mode,'full');
  tests.push(tests[0]);
  assert.equal(propose(report,attest(report),target).mode,'full');
});

test('global errors, unknown results, foreign or empty inventory require full validation', () => {
  const {report,target,tests} = sample();
  for (const ids of [[],target.ids.slice(1),[...target.ids,target.ids[0]]]) {
    assert.equal(propose(report,attest(report),{...target,ids}).mode,'full');
  }
  report.errors.push('PRIVATE');
  assert.equal(propose(report,attest(report),target).mode,'full');
  report.errors = [];
  tests[1].results[0].status = 'PRIVATE';
  assert.equal(propose(report,attest(report),target).mode,'full');
});

function graph() {
  const specs = ['setup','auth','mobile','mobile','mobile','desktop','other'].map((project,i) => ({
    id:String(i), tests:[scenario(project, i === 2 ? 'unexpected' : 'expected', i === 2 ? 'failed' : 'passed')]
  }));
  const report = {errors:[], suites:[{specs}]};
  const rows = analyze(report).rows;
  const ids = rows.map(row => row.id);
  const inventory = rows.map(({id,project},i) => ({
    id,project,serial:[2,3,5].includes(i) ? 'd'.repeat(64) : null,
    requires:i === 1 ? [rows[0].project] : i >= 2 && i <= 5 ? [rows[1].project] : []
  }));
  return {report,specs,target:{fingerprint,ids,inventory}};
}

function discovery() {
  const {report,target} = graph();
  const list = structuredClone(report);
  list.suites[0].title = 'example.spec.js';
  for (const spec of list.suites[0].specs) {
    spec.title = 'case [' + spec.id + '] (PT|EN) + .*';
    const t = spec.tests[0];
    t.projectName = t.projectId;
    t.results = [];
    t.status = 'skipped';
  }
  const run = discover => preview(report,attest(report),target,list,discover);
  return {list,target,run};
}

test('diagnostic filter expands setup, accounts for missing cases and never grants reuse',()=>{
  const {rehearsal}=require('../../scripts/ci-retry-preview.cjs');
  const {report}=graph(), {list}=discovery();
  const config={metadata:{trofiaRuntime:'vite'},projects:['setup','auth','mobile','desktop','other']
    .map(name=>({name,dependencies:name==='mobile'?['auth']:name==='auth'?['setup']:[]}))};
  report.config=list.config=config;
  const attempt=(file='',wrong=false)=>rehearsal('vite',report,config,flags=>{
    assert.equal(flags[0],'--list');
    const filtered=structuredClone(list);
    if(flags.length>2 && !wrong) filtered.suites[0].specs=filtered.suites[0].specs.filter(s=>
      new RegExp(flags[3]).test([s.tests[0].projectId,'example.spec.js',s.title].join(' ')));
    return filtered;
  },()=>file);
  assert.deepEqual(attempt(),{mode:'diagnostic',reuse:false,expected:7,selected:3,
    missing:0,notClean:1,cleanIncluded:2,outsideFilter:4,outsideCaseMs:100,savingsMs:null});
  for(const result of [attempt('test.describe.serial'),attempt('',true)])assert.equal(result.mode,'full');
  report.suites[0].specs.pop();
  assert.equal(attempt().selected,4);
  assert.equal(attempt().missing,1);
  report.errors.push({});
  assert.equal(attempt().mode,'full');
});

test('after a fix include clean affected cases alongside failures, missing cases and setup',()=>{
  const {rehearsal}=require('../../scripts/ci-retry-preview.cjs');
  const {report}=graph(), {list}=discovery();
  const config={metadata:{trofiaRuntime:'vite'},projects:['setup','auth','mobile','desktop','other']
    .map(name=>({name,dependencies:name==='mobile'?['auth']:name==='auth'?['setup']:[]}))};
  report.config=list.config=config;
  list.suites.push({title:'changed.spec.js',specs:list.suites[0].specs.splice(5,1)});
  report.suites[0].specs.pop();
  const saved=structuredClone(report);
  const preview=affected=>rehearsal('vite',report,config,flags=>{
    const filtered=structuredClone(list);
    if(flags.length>2)for(const suite of filtered.suites)suite.specs=suite.specs.filter(s=>
      new RegExp(flags[3]).test([s.tests[0].projectId,suite.title,s.title].join(' ')));
    return filtered;
  },()=>'',undefined,affected);
  const plan=preview(['tests/smoke/changed.spec.js']);
  assert.equal(plan.selected,5);
  assert.equal(plan.missing,1);
  assert.equal(plan.notClean,1);
  assert.equal(plan.reuse,false);
  assert.deepEqual(report,saved);
  assert.equal(preview(['tests/smoke/example.spec.js','tests/smoke/changed.spec.js']).mode,'full');
  for(const file of ['tests/smoke/absent.spec.js','../changed.spec.js'])
    assert.equal(preview([file]).mode,'full');
});

function pair() {
  const {report,target} = graph();
  const repeat = structuredClone(report);
  repeat.suites[0].specs.length = 4;
  repeat.suites[0].specs[2].tests = [scenario('mobile','expected','passed')];
  const lookup = () => ({first:{...attest(report),run:11,attempt:1},
    next:{...attest(repeat),run:11,attempt:2}});
  return {report,target,repeat,lookup};
}

function retryFixture() {
  const {report,target,repeat,lookup} = pair();
  const {list} = discovery();
  const request = {suite:'vite',run:11,attempt:2};
  const state = {lease:true,first:{...lookup().first,suite:'vite'},target:{...target,suite:'vite'}};
  const calls = [];
  const adapter = {
    current:()=>state,
    list(args) {
      const copy = structuredClone(list);
      if (args.includes('--grep')) copy.suites[0].specs.length = 4;
      return copy;
    },
    execute(args) { calls.push(args); return {code:0,report:repeat}; },
    receipt:()=>({...lookup().next,suite:'vite'})
  };
  return {state,adapter,calls,run:()=>retrySelection(report,request,adapter)};
}

test('retry runs exactly the discovered filter and retains incident history', async () => {
  const f = retryFixture();
  const result = await f.run();
  assert.equal(result.mode,'review');
  assert.equal(result.repeated,4);
  assert.equal(result.carried,3);
  assert.equal(result.recovered.length,1);
  assert.equal(f.calls.length,1);
  assert.deepEqual(f.calls[0].slice(0,-1),['test','--config','playwright.vite.config.js','--reporter=json','--grep']);
  assert.ok(new RegExp(f.calls[0].at(-1)).test('mobile example.spec.js case [2] (PT|EN) + .*'));
});

test('stale attempt, lost lease or drift during discovery never start a retry', async () => {
  for (const change of [f=>f.state.first.run++,f=>f.state.first.attempt++,f=>f.state.lease=false,
    f=>f.state.first.suite='legacy',f=>f.state.target.fingerprint='b'.repeat(64),
    f=>{const list=f.adapter.list; f.adapter.list=args=>{f.state.lease=false;return list(args);};}]) {
    const f = retryFixture();
    change(f);
    assert.equal((await f.run()).mode,'full');
    assert.equal(f.calls.length,0);
  }
});

test('lease loss while fetching a receipt invalidates the selective repeat',async()=>{
  const f=retryFixture();
  const lookup=f.adapter.receipt;
  f.adapter.receipt=async()=>{f.state.lease=false;return lookup();};
  assert.equal((await f.run()).mode,'unresolved');
  assert.equal(f.calls.length,1);
});

test('execution failure or missing proof stays unresolved without a second run', async () => {
  for (const change of [r=>r.code=1,r=>r.report.suites[0].specs.pop(),
    (r,f)=>f.state.lease=false,(r,f)=>f.adapter.receipt=()=>null,()=>{throw Error('offline');}]) {
    const f = retryFixture();
    const execute=f.adapter.execute;
    f.adapter.execute=args=>{const result=execute(args);change(result,f);return result;};
    assert.equal((await f.run()).mode,'unresolved');
    assert.equal(f.calls.length,1);
  }
});

test('extra cases are measured without bypassing strict reconciliation', () => {
  const {report,target,repeat,lookup} = pair();
  const specs = repeat.suites[0].specs;
  specs.push(...structuredClone(report.suites[0].specs.slice(4)));
  specs[5].tests = [scenario('desktop','flaky','failed','passed')];
  assert.deepEqual(repeatCost(report,repeat,target,lookup),
    {required:4,requiredMs:100,extra:3,extraMs:100,extraNotClean:1,savingsMs:null});
  assert.deepEqual(reconcile(report,repeat,target,lookup),{mode:'full'});
  specs.shift();
  assert.equal(repeatCost(report,repeat,target,lookup),null);
});

test('reject foreign attempts, invalid case totals and mismatched project on missing case', () => {
  const {report,target,repeat,lookup} = pair();
  const proof = lookup();
  proof.next.run++;
  assert.equal(repeatCost(report,repeat,target,()=>proof),null);
  report.suites[0].specs.splice(2,2);
  for (const row of target.inventory.slice(2,4)) row.project = 'e'.repeat(64);
  assert.deepEqual(new Set(propose(report,attest(report),target).ids),new Set(target.ids.slice(0,4)));
  assert.equal(repeatCost(report,repeat,target,lookup),null);
  assert.deepEqual(reconcile(report,repeat,target,lookup),{mode:'full'});
  const {tests,report:bad} = sample();
  tests[2].results[0].duration = Number.MAX_SAFE_INTEGER;
  assert.throws(()=>analyze(bad));
});

test('a passed label cannot conceal a retry or attached failure',()=>{
  for (const patch of [{retry:1},{error:{}},{errors:[{}]},{errors:'invalid'}]) {
    const {report,target,repeat,lookup}=pair();
    Object.assign(repeat.suites[0].specs[0].tests[0].results[0],patch);
    assert.deepEqual(reconcile(report,repeat,target,lookup),{mode:'full'});
  }
});

test('complete repeat retains initial incidents and counts setup only once', () => {
  const {report,target,repeat,lookup} = pair();
  assert.deepEqual(reconcile(report,repeat,target,lookup),
    {mode:'review',repeated:4,absent:0,recovered:[target.ids[2]],carried:3});
  report.suites[0].specs.splice(2,1);
  assert.deepEqual(reconcile(report,repeat,target,lookup),
    {mode:'review',repeated:4,absent:1,recovered:[],carried:3});
});

test('refuse stale, foreign or user-provided receipts and tampered repeats', () => {
  const {report,target,repeat,lookup} = pair();
  const proof = lookup();
  for (const patch of [{run:12},{attempt:1},{attempt:3},{fingerprint:'b'.repeat(64)},{trusted:false}])
    assert.deepEqual(reconcile(report,repeat,target,()=>({...proof,next:{...proof.next,...patch}})),{mode:'full'});
  assert.deepEqual(reconcile(report,repeat,target,proof),{mode:'full'});
  repeat.suites[0].specs[0].tests[0].results[0].duration++;
  assert.deepEqual(reconcile(report,repeat,target,()=>proof),{mode:'full'});
});

test('partial repeats, retries, foreign IDs and global errors never close obligations', () => {
  for (const mutate of [s=>s.pop(), s=>s[1].id='other', s=>s[2].tests[0].results.push({duration:2,status:'passed'}),
    s=>s[2].tests[0].results[0].status='skipped', (s,r)=>r.errors.push('private')]) {
    const {report,target,repeat,lookup} = pair();
    mutate(repeat.suites[0].specs,repeat);
    assert.deepEqual(reconcile(report,repeat,target,lookup),{mode:'full'});
  }
});

test('discovery selects exact project, dependencies and serial siblings with literal punctuation', () => {
  const {list,target,run} = discovery();
  const plan = run(args => {
    assert.deepEqual(args.slice(0,3),['--list','--reporter=json','--grep']);
    const matches = new RegExp(args[3]);
    const copy = structuredClone(list);
    const suite = copy.suites[0];
    suite.specs = suite.specs.filter(s => matches.test(s.tests[0].projectId+' '+suite.title+' '+s.title));
    return copy;
  });
  assert.equal(plan.mode,'candidate');
  assert.deepEqual(new Set(plan.ids),new Set(target.ids.slice(0,4)));
  assert.ok(!JSON.stringify(plan).includes('example.spec'));
});

test('extra, missing, renamed, executed or unavailable discovery falls back to full', () => {
  const {list,run} = discovery();
  assert.deepEqual(run(()=>list),{mode:'full'});
  for (const mutate of [s=>s.pop(), s=>s[1].title='changed',
    s=>s[0].tests[0].results.push({status:'passed',duration:1}), s=>{throw Error('offline');}]) {
    const copy = structuredClone(list);
    copy.suites[0].specs.length = 4;
    assert.deepEqual(run(()=>{mutate(copy.suites[0].specs);return copy;}),{mode:'full'});
  }
});

test('reruns the serial group and transitive prerequisites but not unrelated projects', () => {
  const {report,target} = graph();
  const plan = propose(report,attest(report),target);
  assert.equal(plan.mode,'candidate');
  assert.deepEqual(new Set(plan.ids),new Set(target.ids.slice(0,4)));
});

test('missing or flaky setup invalidates all dependent projects', () => {
  for (const missing of [true,false]) {
    const {report,specs,target} = graph();
    if (missing) specs.shift();
    else specs[0].tests = [scenario('setup','flaky','failed','passed')];
    const plan = propose(report,attest(report),target);
    assert.equal(plan.mode,'candidate');
    assert.deepEqual(new Set(plan.ids),new Set(target.ids.slice(0,6)));
  }
});

test('ambiguous inventory, dangling dependencies and cycles always require full validation', () => {
  for (const mutate of [
    t => delete t.inventory,
    t => t.inventory.pop(),
    t => t.inventory[0].requires.push('a'.repeat(64)),
    t => t.inventory[0].requires.push(t.inventory[2].project),
    t => t.inventory[3].requires = [],
    t => delete t.inventory[3].serial,
    t => t.inventory[6].project = 'a'.repeat(64),
    t => t.inventory[5].id = t.inventory[0].id
  ]) {
    const {report,target} = graph();
    mutate(target);
    assert.deepEqual(propose(report,attest(report),target),{mode:'full'});
  }
});
