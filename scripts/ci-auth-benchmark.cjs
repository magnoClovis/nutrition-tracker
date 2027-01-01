'use strict';
const assert = require('node:assert/strict');

async function benchmark(source, run = require('./ci-auth-lanes.cjs').parallel) {
  const results = [];
  let reference;
  for (const setting of ['baseline', '1']) {
    let evidence;
    const result = await run(['tests/smoke/metrics-choice-field.visual.spec.js'],
      {...source, TROFIA_AUTH_PARALLEL: setting},undefined,undefined,value=>{evidence=value;});
    assert.equal(result.mode, setting === 'baseline' ? 'serial' : 'parallel');
    assert.equal(result.common, 4);
    assert.ok([result.wallMs,result.setupMs].every(Number.isSafeInteger) &&
      result.wallMs > result.setupMs && result.setupMs >= 0);
    assert.ok(evidence?.restored===true && evidence.ids?.length===4&&new Set(evidence.ids).size===4);
    if(setting==='baseline'){
      assert.equal(evidence.overlapMs,0);
      reference=evidence.ids.slice();
    }else{
      assert.deepEqual(evidence.ids,reference);
      assert.ok(Number.isSafeInteger(evidence.overlapMs)&&evidence.overlapMs>0&&
        evidence.overlapMs<=result.wallMs-result.setupMs);
    }
    results.push({...result,overlapMs:evidence.overlapMs});
  }
  return results;
}

function delta([serial,parallel]){
  const scenarios=r=>r.wallMs-r.setupMs;
  return {wallSavedMs:serial.wallMs-parallel.wallMs,
    scenariosSavedMs:scenarios(serial)-scenarios(parallel),promote:false};
}

if (require.main === module) {
  const full=process.argv[2]==='full';
  let overlap;
  const measure=full?require('./ci-auth-lanes.cjs').parallel(null,process.env,undefined,undefined,
    evidence=>{assert.equal(evidence.restored,true);overlap=evidence.overlapMs;}):benchmark(process.env);
  measure.then(results => {
    if(full){
      assert.ok(Number.isSafeInteger(overlap)&&overlap>0&&overlap<=results.wallMs-results.setupMs);
      results.overlapMs=overlap;
    }
    console.log(full?'CI_OPT_FULL_PAIR':'CI_OPT_AB', JSON.stringify(results));
    if(!full)console.log('CI_OPT_DELTA',JSON.stringify(delta(results)));
  })
    .catch(() => {
      console.error('Authenticated comparison incomplete; no valid measurement');
      process.exitCode = 1;
    });
}
module.exports = {benchmark,delta};
