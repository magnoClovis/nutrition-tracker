'use strict';

function requireValid(value) {
  if (!value) throw Error('Incomplete or inconsistent CI history');
}
function time(value) {
  requireValid(typeof value === 'string' && value.endsWith('Z') && Number.isFinite(Date.parse(value)));
  return Date.parse(value);
}

// GitHub can copy previously successful jobs into a new attempt with new IDs.
// Compare completed intervals, not just run_attempt. Never count skipped jobs.
function timing(attempts) {
  requireValid(Array.isArray(attempts) && attempts.length);
  const first = attempts[0].run;
  requireValid(Number.isSafeInteger(first.id) && first.id > 0 && /^[a-f0-9]{40}$/.test(first.head_sha));
  const prior = new Set();
  let end = time(first.created_at);
  const rows = attempts.map(({run,jobs},i) => {
    requireValid(run.id === first.id && run.head_sha === first.head_sha &&
      run.status === 'completed' && run.run_attempt === i+1 &&
      jobs.total_count === jobs.jobs.length);
    const start = i ? time(run.run_started_at) : time(run.created_at);
    const finish = time(run.updated_at);
    requireValid(start >= end && finish >= start);
    const betweenAttemptsMs = start-end;
    end = finish;
    const current = [], seen = new Set();
    let skipped = 0, carried = 0;
    for (const job of jobs.jobs) {
      requireValid(job.run_id === first.id && job.run_attempt === i+1 &&
        job.status === 'completed' && typeof job.name === 'string' && job.name.trim());
      if (job.conclusion === 'skipped') { skipped++; continue; }
      const a = time(job.started_at), b = time(job.completed_at);
      const key = JSON.stringify([job.name,a,b,job.conclusion]);
      requireValid(!seen.has(key) && b >= a && b <= finish);
      seen.add(key);
      if (a < start) {
        requireValid(prior.has(key) && job.conclusion === 'success');
        carried++;
      } else current.push([a,b]);
    }
    requireValid(current.length);
    for (const key of seen) prior.add(key);
    current.sort((a,b)=>a[0]-b[0]);
    let jobMs = 0, activeMs = 0, cursor = start;
    for (const [a,b] of current) {
      jobMs += b-a;
      activeMs += Math.max(0,b-Math.max(a,cursor));
      cursor = Math.max(cursor,b);
    }
    return {attempt:i+1, elapsedMs:finish-start, beforeFirstJobMs:current[0][0]-start,
      betweenAttemptsMs, activeMs, jobMs, carried, skipped, executed:current.length};
  });
  return {rows,elapsedMs:rows.reduce((n,r)=>n+r.elapsedMs,0),
    repeatedAttemptMs:rows.slice(1).reduce((n,r)=>n+r.elapsedMs,0),savingsMs:null};
}

module.exports = {timing};
