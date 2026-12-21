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
  const ids = analyze(report).rows.map(row => row.id);
  return {report, tests, target:{fingerprint,ids}};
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
    assert.equal(propose(report,attest(report),{fingerprint,ids}).mode,'full');
  }
  report.errors.push('PRIVATE');
  assert.equal(propose(report,attest(report),target).mode,'full');
  report.errors = [];
  tests[1].results[0].status = 'PRIVATE';
  assert.equal(propose(report,attest(report),target).mode,'full');
});
