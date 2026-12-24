'use strict';

const {analyze, propose, reconcile} = require('./ci-smoke-report.cjs');
const {isDeepStrictEqual} = require('node:util');

// Use only the independently collected --list report to build a filter.
// Never interpolate failure logs, attachments or user-controlled shell commands.
function indexList(list) {
  const {rows, globalErrors} = analyze(list);
  if (globalErrors || rows.some(row => row.outcomes.length)) throw Error('Invalid list');
  const entries = new Map();
  function visit(suite, parents) {
    const path = [...parents, suite.title];
    for (const spec of suite.specs) {
      for (const test of spec.tests) {
        const parts = [test.projectId, ...path, spec.title];
        if (parts.some(x => typeof x !== 'string' || !x.trim() || /[\x00-\x1f]/.test(x)) ||
            test.projectId !== test.projectName) throw Error('Ambiguous selector');
        const text = parts.join(' ');
        entries.set(rows[entries.size].id, text);
      }
    }
    for (const child of suite.suites || []) visit(child, path);
  }
  for (const suite of list.suites) visit(suite, []);
  return entries;
}

function sameIds(entries, ids) {
  return entries.size === ids.length && ids.every(id => entries.has(id));
}

// Shadow mode: verify the exact Playwright discovery result, including setup.
// Caller supplies a trusted inventory and a --list-only adapter; no execution here.
function preview(report, evidence, target, list, discover) {
  return verifyFilter(propose(report,evidence,target),target,list,discover);
}

function verifyFilter(plan,target,list,discover) {
  const full = {mode:'full'};
  try {
    if (plan.mode !== 'candidate') return full;
    const entries = indexList(list);
    if (!sameIds(entries, target.ids)) return full;
    const patterns = plan.ids.map(id => entries.get(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const grep = '^(?:' + patterns.join('|') + ')$';
    if (grep.length > 7000) return full;
    const selected = indexList(discover(['--list','--reporter=json','--grep',grep]));
    if (!sameIds(selected, plan.ids) || plan.ids.some(id => entries.get(id) !== selected.get(id))) return full;
    return plan;
  } catch {
    return full;
  }
}

// The coordinator owns the lease, provenance and runner. A failed execution
// must not silently launch another suite or count as an approval.
async function retrySelection(original, request, adapter) {
  const full = {mode:'full'};
  const failed = {mode:'unresolved'};
  let started = false;
  try {
    const {suite,run,attempt} = structuredClone(request);
    if (!['legacy','vite'].includes(suite) || !Number.isSafeInteger(run) || run <= 0 ||
        !Number.isSafeInteger(attempt) || attempt < 2) return full;
    const config = suite === 'vite' ? 'playwright.vite.config.js' : 'playwright.config.js';
    const args = ['test','--config',config];
    const report = structuredClone(original);
    const snapshot = () => structuredClone(adapter.current({suite,run,attempt}));
    const state = snapshot();
    const {first,target} = state;
    if (state.lease !== true || first.run !== run || first.attempt !== attempt-1 ||
        first.suite !== suite || target.suite !== suite) return full;
    const list = adapter.list([...args,'--list','--reporter=json']);
    let filter;
    const plan = preview(report,first,target,list, flags => {
      filter = flags.slice(1);
      return adapter.list([...args,...flags]);
    });
    if (plan.mode !== 'candidate' || !isDeepStrictEqual(state,snapshot())) return full;
    started = true;
    const result = structuredClone(await adapter.execute([...args,...filter]));
    if (result.code !== 0 || !isDeepStrictEqual(state,snapshot())) return failed;
    const next = await adapter.receipt({suite,run,attempt});
    if (next?.suite !== suite || !isDeepStrictEqual(state,snapshot())) return failed;
    const outcome = reconcile(report,result.report,target,()=>({first,next}));
    return outcome.mode === 'review' ? outcome : failed;
  } catch {
    return started ? failed : full;
  }
}

module.exports = {preview,retrySelection,verifyFilter};
