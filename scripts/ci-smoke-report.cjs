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
          check(['passed','failed','skipped','timedOut','interrupted'].includes(result.status));
          check(Number.isSafeInteger(result.duration) && result.duration >= 0);
          durationMs += result.duration;
          return result.status;
        });
        check(['expected','unexpected','flaky','skipped'].includes(test.status));
        const clean = test.expectedStatus === 'passed' && test.status === 'expected' &&
          outcomes.length === 1 && outcomes[0] === 'passed';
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

// Advisory only. The caller must independently verify provenance, the complete
// expected inventory, and fingerprints covering tree, base, runtime and gates.
function propose(report, evidence, target) {
  const full = {mode:'full'};
  try {
    if (evidence?.trusted !== true ||
        evidence.reportDigest !== createHash('sha256').update(JSON.stringify(report)).digest('hex') ||
        typeof target?.fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(target.fingerprint) ||
        evidence.fingerprint !== target.fingerprint || !Array.isArray(target.ids) ||
        !target.ids.length || target.ids.some(id => typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id))) return full;
    const pending = new Set(target.ids);
    if (pending.size !== target.ids.length) return full;
    const {globalErrors, rows} = analyze(report);
    if (globalErrors) return full;
    for (const row of rows) {
      if (!pending.has(row.id)) return full;
      if (row.clean) pending.delete(row.id);
    }
    // Missing, skipped, retried and expected-failure cases are never counted as clean.
    if (!pending.size || pending.size === target.ids.length) return full;
    return {mode:'candidate', ids:[...pending]};
  } catch {
    return full;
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
module.exports = {analyze, propose};
