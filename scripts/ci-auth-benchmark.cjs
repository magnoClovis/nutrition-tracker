'use strict';
const assert = require('node:assert/strict');

async function benchmark(source, run = require('./ci-auth-lanes.cjs').parallel) {
  const results = [];
  for (const setting of ['baseline', '1']) {
    const result = await run(['tests/smoke/metrics-choice-field.visual.spec.js'],
      {...source, TROFIA_AUTH_PARALLEL: setting});
    assert.equal(result.mode, setting === 'baseline' ? 'serial' : 'parallel');
    assert.equal(result.common, 4);
    assert.ok(result.wallMs > result.setupMs && result.setupMs >= 0);
    results.push(result);
  }
  return results;
}

if (require.main === module) {
  const full=process.argv[2]==='full';
  const measure=full?require('./ci-auth-lanes.cjs').parallel(null,process.env):benchmark(process.env);
  measure.then(results => console.log(full?'CI_OPT_FULL_PAIR':'CI_OPT_AB', JSON.stringify(results)))
    .catch(() => {
      console.error('Authenticated comparison incomplete; no valid measurement');
      process.exitCode = 1;
    });
}
module.exports = {benchmark};
