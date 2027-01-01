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
    const {checkout,jobs,run,attempt} = proof.receipt;
    if (!completeJobs(jobs) || ![run,attempt].every(n=>Number.isSafeInteger(n)&&n>0) ||
        new Set(jobs.map(j=>j.id)).size!==jobs.length ||
        jobs.some(j=>!Number.isSafeInteger(j.id) || j.id<=0 || j.run_id!==run ||
          j.run_attempt!==attempt || j.head_sha!==target.head || j.status!=='completed')) return full;
    for (const job of jobs) {
      if (job.conclusion!=='success') continue;
      if (job.checkout!==checkout || job.repository!==target.repository ||
          ['environment','workflow','dependencies','suite','buildInputs']
            .some(field=>job[field]!==target[field])) return full;
    }
    const evidence = compare(target.repository,target.merge,checkout,read);
    return evidence && Object.keys(evidence).every(key=>target[key] === evidence[key]) ? candidate : full;
  } catch { return full; }
}

function completeJobs(jobs) {
  const required=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral'];
  if(!Array.isArray(jobs))return false;
  required.push(...require('./ci-independent-jobs.cjs').expected(jobs));
  const draft=['Draft - preflight and unit tests (partial)','Draft - affected Playwright specs (partial)',
    'Main - verified title integration','Main - verified integration'];
  return Array.isArray(jobs) && new Set(jobs.map(j=>j.name)).size===jobs.length &&
    jobs.filter(j=>draft.slice(2).includes(j.name)).length<=1 &&
    required.every(name=>jobs.some(j=>j.name===name && j.conclusion==='success')) &&
    jobs.every(j=>required.includes(j.name) || (draft.includes(j.name) && j.conclusion==='skipped'));
}

// The run API may omit pull_requests after merge. Do not infer checkout from head_sha.
function structuralProof(repo,prId,runId,checkout,api,read=githubCommit,ready=false) {
  const full={mode:'full',publish:false};
  try {
    if (![prId,runId].every(n=>Number.isSafeInteger(n)&&n>0) ||
        !/^[\w-]+\/[\w.-]+$/.test(repo) || !sha(checkout)) return full;
    const pr=api('pulls/'+prId);
    const run=api('actions/runs/'+runId);
    if (pr.number!==prId || (ready ? pr.merged!==false||pr.state!=='open'||pr.draft!==false : pr.merged!==true) || pr.base.ref!=='main' ||
        [pr.base.repo,pr.head.repo,run.repository,run.head_repository].some(r=>r.full_name!==repo) ||
        run.id!==runId || run.event!=='pull_request' || run.path!=='.github/workflows/ci.yml' ||
        run.status!=='completed' || run.conclusion!=='success' || run.head_sha!==pr.head.sha ||
        run.head_branch!==pr.head.ref || !Number.isSafeInteger(run.run_attempt) || run.run_attempt<1 ||
        (!ready&&!(Date.parse(run.updated_at)<=Date.parse(pr.merged_at)))) return full;
    const data=api('actions/runs/'+runId+'/attempts/'+run.run_attempt+'/jobs?per_page=100');
    const jobs=data.jobs;
    if (!completeJobs(jobs) || jobs.length!==data.total_count ||
        new Set(jobs.map(j=>j.id)).size!==jobs.length ||
        jobs.some(j=>!Number.isSafeInteger(j.id)||j.id<=0) ||
        jobs.some(j=>j.run_id!==runId || j.head_sha!==run.head_sha ||
          j.run_attempt!==run.run_attempt || j.status!=='completed')) return full;
    let evidence;
    if(ready&&pr.merge_commit_sha===checkout){
      const row=read(repo,checkout);
      if(row.length!==4||!row.every(sha)||row[0]!==checkout||row[2]===row[3])return full;
      evidence={tree:row[1],base:row[2],head:row[3]};
    }else evidence=compare(repo,pr.merge_commit_sha,checkout,read);
    if (!evidence || evidence.base!==pr.base.sha || evidence.head!==pr.head.sha) return full;
    // Reruns can present earlier successful jobs under new IDs. Require separate
    // provenance for those jobs instead of treating them as freshly executed.
    const start=Date.parse(run.run_started_at), end=Date.parse(run.updated_at);
    if (!(start<=end)) return full;
    let carried=0;
    let previous;
    for (const job of jobs.filter(j=>j.conclusion==='success')) {
      const from=Date.parse(job.started_at),to=Date.parse(job.completed_at);
      if (!(from<=to && to<=end)) return full;
      if (from<start) {
        if (run.run_attempt===1 || to>start) return full;
        // Check continuity against the preceding attempt, not the new job ID.
        // This is corroboration, not an attestation of the original environment.
        previous ??= api('actions/runs/'+runId+'/attempts/'+(run.run_attempt-1)+'/jobs?per_page=100');
        if (!Array.isArray(previous.jobs) || previous.jobs.length!==previous.total_count) return full;
        const matches=previous.jobs.filter(j=>j.name===job.name);
        if (matches.length!==1 || matches[0].run_attempt!==run.run_attempt-1 ||
            !Number.isSafeInteger(matches[0].id) || matches[0].id<=0 ||
            ['run_id','head_sha','status','conclusion','started_at','completed_at']
              .some(key=>matches[0][key]!==job[key])) return full;
        carried++;
      }
    }
    return {mode:'structural-match',attempt:run.run_attempt,carried,...evidence,reuse:false,publish:false};
  } catch {return full;}
}

if (require.main===module) {
  const [repo,pr,run,checkout]=process.argv.slice(2);
  const proof=structuralProof(repo,Number(pr),Number(run),checkout,path=>JSON.parse(execFileSync('gh',
    ['api','--hostname','github.com','repos/'+repo+'/'+path],
    {encoding:'utf8',timeout:15000,maxBuffer:8000000,stdio:['ignore','pipe','pipe']})));
  console.log(JSON.stringify(proof));
  if (proof.mode==='full') process.exitCode=1;
}
module.exports = {compare,assess,structuralProof};
