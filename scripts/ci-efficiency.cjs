'use strict';
const {analyze} = require('./ci-smoke-report.cjs');
const median = values => {
  const v = [...values].sort((a,b) => a-b);
  return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;
};

function summarize(run, history = []) {
  const {queuedAt,startedAt,endedAt,environment,report} = run;
  if (![queuedAt,startedAt,endedAt].every(t => Number.isSafeInteger(t) && t >= 0) ||
      queuedAt > startedAt || startedAt > endedAt || typeof environment !== 'string' ||
      !/^[a-f0-9]{64}$/.test(environment)) throw new Error('Invalid run metadata');
  const current = analyze(report);
  const samples = new Map(), dates = new Set();
  for (const prior of history) {
    if (prior.environment !== environment || !Number.isSafeInteger(prior.endedAt) ||
        prior.endedAt < 0 || prior.endedAt > queuedAt || dates.has(prior.endedAt)) continue;
    const past = analyze(prior.report);
    if (past.globalErrors) continue;
    dates.add(prior.endedAt);
    for (const row of past.rows) {
      if (!samples.has(row.id)) samples.set(row.id,[]);
      samples.get(row.id).push(row);
    }
  }
  const cases = current.rows.map(row => {
    const past = samples.get(row.id) || [];
    const clean = past.filter(r => r.clean).map(r => r.durationMs);
    const baselineMs = clean.length >= 5 ? median(clean) : null;
    const delta = baselineMs === null ? null : row.durationMs-baselineMs;
    return {...row,baselineMs, historyCount:past.length,
      priorFailures:past.filter(r => r.status === 'unexpected' || r.status === 'flaky').length,
      regression:row.clean && baselineMs !== null && delta >= Math.max(1000,baselineMs*0.5)};
  });
  return {queueMs:startedAt-queuedAt,elapsedMs:endedAt-startedAt,globalErrors:current.globalErrors,
    caseMs:cases.reduce((sum,r) => sum+r.durationMs,0),
    retries:cases.reduce((sum,r) => sum+r.retries,0),
    skipped:cases.filter(r => r.status === 'skipped').length,
    unstable:cases.filter(r => r.status === 'flaky').length,
    failures:cases.filter(r => r.status === 'unexpected').length,
    regressions:cases.filter(r => r.regression).length, savingsMs:null, cases};
}

// Review hints only: a common identity is not proof of equivalent assertions.
function review(legacy, vite) {
  const left = analyze(legacy), right = analyze(vite);
  if (left.globalErrors || right.globalErrors) throw new Error('Incomplete comparison');
  const a = new Map(left.rows.map(row => [row.id,row]));
  const b = new Map(right.rows.map(row => [row.id,row]));
  return [...new Set([...a.keys(),...b.keys()])].map(id => {
    const first = a.get(id), second = b.get(id);
    const reason = !first ? 'vite-only' : !second ? 'legacy-only' :
      !first.clean || !second.clean ? 'check-outcomes' : 'compare-assertions';
    return {id,reason};
  });
}

if (require.main === module) {
  try {
    const read = file => JSON.parse(require('node:fs').readFileSync(file,'utf8'));
    const [current,...previous] = process.argv.slice(2).map(read);
    console.log(JSON.stringify(summarize(current,previous)));
  } catch {
    console.error('Efficiency report unavailable; review input locally.');
    process.exitCode = 1;
  }
}
module.exports = {summarize,review};
