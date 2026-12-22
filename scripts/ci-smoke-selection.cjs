'use strict';

const {analyze, propose} = require('./ci-smoke-report.cjs');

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
  const full = {mode:'full'};
  try {
    const plan = propose(report, evidence, target);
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

module.exports = {preview};
