'use strict';
const {analyze} = require('./ci-smoke-report.cjs');
const median = values => {
  const v = [...values].sort((a,b) => a-b);
  return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;
};

const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const natural = value => Number.isSafeInteger(value) && value >= 0;
function inspect(run) {
  const {queuedAt,startedAt,endedAt,environment,suiteDigest,runId,report} = run;
  if (![queuedAt,startedAt,endedAt].every(t => Number.isSafeInteger(t) && t >= 0) ||
      queuedAt > startedAt || startedAt > endedAt || !digest(environment) ||
      !digest(suiteDigest) || !natural(runId) || !runId) throw new Error('Invalid run metadata');
  return analyze(report);
}

// Legacy and Vite share case IDs. Never mix their baselines, even on one runner.
function fromObservation(item,report,timing) {
  const hash=v=>require('node:crypto').createHash('sha256').update(JSON.stringify(v)).digest('hex');
  const {rows,globalErrors}=analyze(report);
  const ids=hash(rows.map(r=>r.id).sort());
  if(rows.some(row=>!row.outcomes.length) ||
     item?.version!==2 || item.trusted!==false || !['legacy','vite'].includes(item.runtime) ||
     report.config?.metadata?.trofiaRuntime!==item.runtime || globalErrors || item.globalErrors!==0 ||
     item.reportDigest!==hash(report) || item.inventoryDigest!==ids || item.observedIds!==ids ||
     item.missing!==0 || item.expected!==rows.length || item.observed!==rows.length ||
     item.clean!==rows.filter(r=>r.clean).length || item.pending!==rows.length-item.clean ||
     item.allClean!==(item.pending===0) ||
     ![item.environment,item.dependencies,item.workflow,item.buildInputs,item.suiteSources].every(digest))
    throw Error('Incomplete observation');
  const {queuedAt,startedAt,endedAt,runId}=timing;
  const run={queuedAt,startedAt,endedAt,runId,report,
    environment:hash([item.environment,item.dependencies,item.buildInputs]),
    suiteDigest:hash([item.runtime,item.workflow,item.suiteSources,ids])};
  inspect(run);
  return run;
}

// Persist only opaque identifiers and durations. Runner timestamps are not
// available here; the collector must independently check the run metadata.
function diagnosticSnapshot(item,report,runId,endedAt) {
  const startedAt=Date.parse(report.stats?.startTime);
  // The snapshot discards queue data; use only the Playwright start as lower bound.
  const run=fromObservation(item,report,{runId,endedAt,startedAt,queuedAt:startedAt});
  return snapshot(run);
}

function snapshot(run) {
  const {rows,globalErrors} = inspect(run);
  if (globalErrors) throw new Error('Incomplete run');
  const {runId,environment,suiteDigest,endedAt} = run;
  return {version:1,runId,environment,suiteDigest,endedAt,
    cases:rows.map(({id,durationMs,clean,status}) => ({id,durationMs,
      kind:clean ? 'clean' : ['unexpected','flaky'].includes(status) ? 'failure' : 'other'}))};
}

function comparable(prior,run) {
  if (prior?.version !== 1 || Object.keys(prior).length !== 6 ||
      prior.environment !== run.environment || prior.suiteDigest !== run.suiteDigest ||
      !natural(prior.runId) || !prior.runId || !natural(prior.endedAt) ||
      prior.endedAt > run.queuedAt || !Array.isArray(prior.cases) || !prior.cases.length) return false;
  const ids = new Set();
  for (const row of prior.cases) {
    if (!digest(row?.id) || Object.keys(row).length !== 3 || ids.has(row.id) ||
        !natural(row.durationMs) || !['clean','failure','other'].includes(row.kind)) return false;
    ids.add(row.id);
  }
  return true;
}

function compareRows(run,current,history) {
  const samples = new Map(), dates = new Set(), runs = new Set([run.runId]);
  for (const prior of history) {
    if (!comparable(prior,run) || runs.has(prior.runId) || dates.has(prior.endedAt)) continue;
    runs.add(prior.runId);
    dates.add(prior.endedAt);
    for (const row of prior.cases) {
      if (!samples.has(row.id)) samples.set(row.id,[]);
      samples.get(row.id).push(row);
    }
  }
  const cases = current.rows.map(row => {
    const past = samples.get(row.id) || [];
    const clean = past.filter(r => r.kind === 'clean').map(r => r.durationMs);
    const baselineMs = clean.length >= 5 ? median(clean) : null;
    const delta = baselineMs === null ? null : row.durationMs-baselineMs;
    return {...row,baselineMs, historyCount:past.length,
      priorFailures:past.filter(r => r.kind === 'failure').length,
      regression:!current.globalErrors && row.clean && baselineMs !== null && delta >= Math.max(1000,baselineMs*0.5)};
  });
  return cases;
}

// Offline triage of the compact CI artifacts. No trust, no gate decisions.
function rankSnapshots(latest,history=[]) {
  const context={...latest,queuedAt:latest?.endedAt};
  if(!digest(context.environment)||!digest(context.suiteDigest)||!comparable(latest,context)||
     !Array.isArray(history))throw Error('Invalid duration input');
  const ids=new Set(latest.cases.map(r=>r.id));
  const current={rows:latest.cases.map(r=>({...r,clean:r.kind==='clean'})),globalErrors:0};
  const valid=history.filter(h=>comparable(h,context)&&h.cases.length===ids.size&&
    h.cases.every(row=>ids.has(row.id))&&h.endedAt<latest.endedAt);
  const rows=compareRows(context,current,valid);
  const clean=rows.filter(r=>r.clean).sort((a,b)=>b.durationMs-a.durationMs||a.id.localeCompare(b.id));
  const caseMs=clean.reduce((total,row)=>total+row.durationMs,0);
  if(!natural(caseMs))throw Error('Invalid duration total');
  return {clean:clean.length,other:rows.length-clean.length,cleanCaseMs:caseMs,
    comparableRuns:rows[0].historyCount,withBaseline:clean.filter(r=>r.baselineMs!==null).length,
    regressions:clean.filter(r=>r.regression).map(r=>r.id),
    slowest:clean.slice(0,10).map(({id,durationMs,baselineMs})=>({id,durationMs,baselineMs})),
    reuse:false,savingsMs:null};
}

function summarize(run, history = []) {
  const {queuedAt,startedAt,endedAt} = run;
  const current = inspect(run);
  const cases=compareRows(run,current,history);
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

function alerts(run,history) {
  const result = summarize(run,history);
  if (result.globalErrors) return null;
  return result.cases.filter(c=>c.regression)
    .map(c=>'::warning title=CI duration::'+c.id+' '+c.baselineMs+'ms -> '+c.durationMs+'ms');
}

if (require.main === module) {
  try {
    const read = file => JSON.parse(require('node:fs').readFileSync(file,'utf8'));
    const args = process.argv.slice(2);
    const compact = args[0] === '--snapshot';
    if (compact && args.length !== 2) throw new Error('Expected one run');
    const warn = args[0] === '--alerts';
    const rank=args[0]==='--rank';
    const [current,...previous] = args.slice(compact || warn || rank ? 1 : 0).map(read);
    if(rank)console.log(JSON.stringify(rankSnapshots(current,previous)));
    else if (warn) {
      const warnings = alerts(current,previous);
      if (!warnings) throw Error('Partial run');
      for (const warning of warnings) console.log(warning);
      console.log(JSON.stringify({regressions:warnings.length,historyFiles:previous.length}));
    } else console.log(JSON.stringify(compact ? snapshot(current) : summarize(current,previous)));
  } catch {
    console.error('Efficiency report unavailable; review input locally.');
    process.exitCode = 1;
  }
}
module.exports = {summarize,review,snapshot,alerts,fromObservation,diagnosticSnapshot,rankSnapshots};
