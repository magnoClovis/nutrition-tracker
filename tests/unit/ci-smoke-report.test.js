const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {analyze, propose} = require('../../scripts/ci-smoke-report.cjs');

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
