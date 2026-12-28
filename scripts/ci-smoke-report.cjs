'use strict';

const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');

function check(valid) {
  if (!valid) throw new Error('Invalid Playwright evidence');
}

// Opaque identifiers only: titles, paths, errors and attachments may contain private data.
function key(...parts) {
  check(parts.every(part => typeof part === 'string' && part.trim()));
  return createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}

function analyze(report) {
  check(Array.isArray(report.errors) && Array.isArray(report.suites));
  const rows = [];
  const seen = new Set();
  function visit(suite) {
    check(Array.isArray(suite.specs) && Array.isArray(suite.suites ?? []));
    for (const spec of suite.specs) {
      check(Array.isArray(spec.tests) && spec.tests.length);
      for (const test of spec.tests) {
        const project = key(test.projectId || test.projectName);
        const id = key(project, spec.id);
        check(!seen.has(id) && Array.isArray(test.results));
        seen.add(id);
        let durationMs = 0;
        const outcomes = test.results.map(result => {
          check(result.errors === undefined || Array.isArray(result.errors));
          if (result.status === 'passed') check(!result.error && !result.errors?.length);
          check(['passed','failed','skipped','timedOut','interrupted'].includes(result.status));
          check(Number.isSafeInteger(result.duration) && result.duration >= 0);
          durationMs += result.duration;
          check(Number.isSafeInteger(durationMs));
          return result.status;
        });
        check(['expected','unexpected','flaky','skipped'].includes(test.status));
        const clean = test.expectedStatus === 'passed' && test.status === 'expected' &&
          outcomes.length === 1 && outcomes[0] === 'passed' &&
          (test.results[0].retry === undefined || test.results[0].retry === 0);
        rows.push({project, id, durationMs, outcomes, status:test.status,
          retries:Math.max(0, outcomes.length - 1), clean});
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  for (const suite of report.suites) visit(suite);
  check(rows.length);
  return {globalErrors:report.errors.length, rows};
}

// Explicit graph from an independent inventory, never inferred from successful cases.
function expand(target, rows, pending) {
  const cases = new Map(), projects = new Map(), groups = new Map();
  check(Array.isArray(target.inventory) && target.inventory.length === target.ids.length);
  const valid = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  for (const {id, project, serial, requires} of target.inventory) {
    check(valid(id) && valid(project) && !cases.has(id));
    check(serial === null || valid(serial));
    check(Array.isArray(requires) && new Set(requires).size === requires.length);
    const signature = JSON.stringify([...requires].sort());
    if (!projects.has(project)) projects.set(project, {signature, requires, ids:[]});
    check(projects.get(project).signature === signature);
    projects.get(project).ids.push(id);
    const group = serial === null ? null : project + ':' + serial;
    if (group) {
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(id);
    }
    cases.set(id, {project, group});
  }
  check(target.ids.every(id => cases.has(id)));
  check(rows.every(row => cases.get(row.id)?.project === row.project));
  const visited = new Set(), visiting = new Set(), consumers = new Map();
  function visit(project) {
    if (visited.has(project)) return;
    check(projects.has(project) && !visiting.has(project));
    visiting.add(project);
    for (const dependency of projects.get(project).requires) {
      visit(dependency);
      if (!consumers.has(dependency)) consumers.set(dependency, []);
      consumers.get(dependency).push(project);
    }
    visiting.delete(project);
    visited.add(project);
  }
  for (const project of projects.keys()) visit(project);

  // A missing or failed prerequisite invalidates even apparently green consumers.
  const affected = new Set([...pending].map(id => cases.get(id).project));
  for (const project of affected) {
    for (const consumer of consumers.get(project) || []) {
      affected.add(consumer);
      projects.get(consumer).ids.forEach(id => pending.add(id));
    }
  }
  // Add prerequisites for execution, without invalidating unrelated siblings.
  const expanded = new Set();
  for (const id of pending) {
    const {project, group} = cases.get(id);
    if (group && !expanded.has(group)) {
      expanded.add(group);
      groups.get(group).forEach(member => pending.add(member));
    }
    if (expanded.has(project)) continue;
    expanded.add(project);
    for (const dependency of projects.get(project).requires) {
      projects.get(dependency).ids.forEach(member => pending.add(member));
    }
  }
}

function matches(report, evidence, target) {
  return evidence?.trusted === true && typeof target?.fingerprint === 'string' &&
    /^[a-f0-9]{64}$/.test(target.fingerprint) && evidence.fingerprint === target.fingerprint &&
    evidence.reportDigest === createHash('sha256').update(JSON.stringify(report)).digest('hex');
}

// Advisory only. The caller must independently verify provenance, the complete
// expected inventory, and fingerprints covering tree, base, runtime and gates.
function propose(report, evidence, target) {
  try {
    if (matches(report,evidence,target)) return diagnosticPlan(report,target);
  } catch { /* malformed evidence */ }
  return {mode:'full'};
}

// No evidence check here. Only for discovery diagnostics, never execution.
function diagnosticPlan(report,target,invalidate=new Set()) {
  const full = {mode:'full'};
  try {
    if (!Array.isArray(target.ids) ||
        !target.ids.length || target.ids.some(id => typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id))) return full;
    const pending = new Set(target.ids);
    if (pending.size !== target.ids.length) return full;
    const {globalErrors, rows} = analyze(report);
    if (globalErrors) return full;
    for (const row of rows) {
      if (!pending.has(row.id)) return full;
      if (row.clean && !invalidate.has(row.id)) pending.delete(row.id);
    }
    // Missing, skipped, retried and expected-failure cases are never counted as clean.
    expand(target, rows, pending);
    if (!pending.size || pending.size === target.ids.length) return full;
    return {mode:'candidate', ids:[...pending]};
  } catch {
    return full;
  }
}

// Recompute obligations instead of trusting a submitted list of selected cases.
// Never authorize a merge, even when every pending case passed on the next run.
function inspectRepeat(original, repeat, target, lookup) {
  const {first,next} = lookup(target.fingerprint);
  check(Number.isSafeInteger(first.attempt) && first.attempt > 0 &&
    Number.isSafeInteger(next.attempt) && next.attempt === first.attempt+1);
  check(Number.isSafeInteger(first.run) && first.run > 0 &&
    first.run === next.run && matches(repeat,next,target));
  const plan = propose(original,first,target);
  check(plan.mode === 'candidate');
  const expected = new Set(plan.ids);
  const second = analyze(repeat);
  const projects = new Map(target.inventory.map(r => [r.id,r.project]));
  check(!second.globalErrors && second.rows.every(r=>projects.get(r.id) === r.project));
  return {expected,second};
}

// Advisory cost of extra cases, never wall-clock savings or permission to merge.
function repeatCost(original, repeat, target, lookup) {
  try {
    const {expected,second} = inspectRepeat(original,repeat,target,lookup);
    const cost = {required:0,requiredMs:0,extra:0,extraMs:0,extraNotClean:0,savingsMs:null};
    for (const row of second.rows) {
      const kind = expected.delete(row.id) ? 'required' : 'extra';
      cost[kind]++;
      cost[kind+'Ms'] += row.durationMs;
      check(Number.isSafeInteger(cost[kind+'Ms']));
      if (kind === 'extra' && !row.clean) cost.extraNotClean++;
    }
    return expected.size ? null : cost;
  } catch { return null; }
}

function reconcile(original, repeat, target, lookup) {
  const fallback = {mode:'full'};
  try {
    const {expected,second} = inspectRepeat(original,repeat,target,lookup);
    check(second.rows.length === expected.size);
    for (const row of second.rows) check(row.clean && expected.delete(row.id));
    check(!expected.size);
    const first = analyze(original).rows;
    // Reconstruct the union explicitly; no untested item may be counted by subtraction.
    const coverage = new Map(second.rows.map(row=>[row.id,row.project]));
    const repeated = coverage.size;
    for (const row of first) {
      if (coverage.has(row.id)) continue;
      check(row.clean);
      coverage.set(row.id,row.project);
    }
    check(coverage.size === target.ids.length &&
      target.inventory.every(row=>coverage.get(row.id)===row.project));
    const recovered = first.filter(r => !r.clean).map(r => r.id);
    const absent = target.ids.length - first.length;
    return {mode:'review',repeated:second.rows.length,absent,recovered,
      carried:coverage.size-repeated};
  } catch {
    return fallback;
  }
}

if (require.main === module) {
  try {
    console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8')))));
  } catch {
    console.error('Cannot analyze Playwright report; full validation required.');
    process.exitCode = 1;
  }
}
module.exports = {analyze, propose, diagnosticPlan, reconcile, repeatCost};
