'use strict';

const {execFileSync} = require('node:child_process');
const {postMerge} = require('./ci-operations.cjs');
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

// Read immutable commits, not the current PR ref (which moves or disappears).
function githubCommit(repository, id) {
  if (!/^[\w-]+\/[\w.-]+$/.test(repository) || !sha(id)) throw Error('Invalid revision');
  const raw = execFileSync('gh',['api','--hostname','github.com',
    'repos/'+repository+'/commits/'+id,'--jq','[.sha,.commit.tree.sha,.parents[].sha]'],
    {encoding:'utf8',timeout:15000,stdio:['ignore','pipe','pipe']});
  return JSON.parse(raw);
}

function compare(repository, merge, checkout, read=githubCommit) {
  if (!sha(merge) || !sha(checkout) || checkout === merge) return null;
  const a = read(repository,merge);
  const b = read(repository,checkout);
  if (![a,b].every(row=>Array.isArray(row) && row.length === 4 && row.every(sha)) ||
      a[0] !== merge || b[0] !== checkout || a[2] === a[3] ||
      !a.slice(1).every((value,i)=>value === b[i+1])) return null;
  return {tree:a[1],base:a[2],head:a[3]};
}

// Caller must independently attest the checkout, job provenance and effective inputs.
// Equal Git trees alone never justify skipping a job.
function assess(target, lookup, read=githubCommit) {
  const full = {mode:'full',publish:false};
  try {
    const proof = structuredClone(lookup(target.merge));
    const candidate = postMerge(target,()=>proof);
    if (candidate.mode !== 'integration-candidate') return full;
    const {checkout,jobs} = proof.receipt;
    const required = ['plan','Preflight, unit and legacy Playwright',
      'Vite Playwright and CSP','Trofia - integral'];
    if (!Array.isArray(jobs) || !required.every(name=>{
      const matches = jobs.filter(job=>job.name === name);
      return matches.length === 1 && matches[0].conclusion === 'success';
    }) || jobs.some(job=>!required.includes(job.name) &&
      (!['Draft - preflight and unit tests (partial)','Draft - affected Playwright specs (partial)'].includes(job.name) ||
       job.conclusion !== 'skipped'))) return full;
    const evidence = compare(target.repository,target.merge,checkout,read);
    return evidence && Object.keys(evidence).every(key=>target[key] === evidence[key]) ? candidate : full;
  } catch { return full; }
}

module.exports = {compare,assess};
