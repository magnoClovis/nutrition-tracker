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

// Measure only the named steps of full jobs, excluding carried jobs.
// Vite includes build and CSP. Missing steps must not become zero-cost samples.
function stepBudget(attempts) {
  timing(attempts);
  const stages=new Map([
    ['Preflight, unit and legacy Playwright',['legacy','Run legacy Playwright smoke tests']],
    ['Vite Playwright and CSP',['vite','Run Vite Playwright smoke tests and CSP']]
  ]);
  const samples=[];
  for(const {run,jobs} of attempts){
    const start=time(run.run_attempt===1?run.created_at:run.run_started_at);
    const seen=new Set();
    for(const job of jobs.jobs){
      if(!stages.has(job.name)||job.conclusion==='skipped'||time(job.started_at)<start)continue;
      const [runtime,smoke]=stages.get(job.name);
      requireValid(!seen.has(runtime)&&Array.isArray(job.steps));
      seen.add(runtime);
      const browserSteps=job.steps.filter(s=>['Install Playwright Chromium',smoke].includes(s.name));
      if(runtime==='legacy'&&job.conclusion==='failure'&&browserSteps.length===2&&
        new Set(browserSteps.map(s=>s.name)).size===2&&browserSteps.every(s=>
          s.status==='completed'&&s.conclusion==='skipped')&&job.steps.some(s=>
          ['Run preflight','Run unit tests','Run Worker tests','Run Functions emulator tests'].includes(s.name)&&
          s.status==='completed'&&s.conclusion==='failure')){
        samples.push({runtime,attempt:run.run_attempt,conclusion:'failure',blockedBeforeBrowser:true,
          chromiumInstallMs:null,smokeStepMs:null});
        continue;
      }
      let end=time(job.started_at);
      const duration=(name,success)=>{
        const matches=job.steps.filter(s=>s.name===name);
        requireValid(matches.length===1);
        const step=matches[0];
        requireValid(step.status==='completed' && (step.conclusion==='success' ||
          (!success && step.conclusion==='failure')));
        const a=time(step.started_at),b=time(step.completed_at);
        requireValid(a>=end&&b>=a&&b<=time(job.completed_at));
        end=b;
        return b-a;
      };
      samples.push({runtime,attempt:run.run_attempt,conclusion:job.conclusion,
        ...(require('./ci-legacy-minimum.cjs').reduced({jobs:[job]})?{minimum:true}:{}),
        chromiumInstallMs:duration('Install Playwright Chromium',true),
        smokeStepMs:duration(smoke,false)});
    }
  }
  requireValid(samples.length>0);
  return samples;
}

// Read completed runs only. Never fetch logs, credentials or test artifacts.
function readRun(id,read,withSteps=false) {
  requireValid(Number.isSafeInteger(id) && id>0);
  const root='actions/runs/'+id;
  const top=read(root);
  requireValid(top.id===id && top.status==='completed' && Number.isSafeInteger(top.run_attempt) &&
    top.run_attempt>0 && top.run_attempt<=100);
  const attempts=[];
  for (let n=1;n<=top.run_attempt;n++) {
    const url=root+'/attempts/'+n;
    const run=read(url);
    requireValid(run.id===id && run.head_sha===top.head_sha && run.path===top.path &&
      run.event===top.event && (n!==1 || run.created_at===top.created_at));
    attempts.push({run,jobs:read(url+'/jobs?per_page=100')});
  }
  const result=timing(attempts);
  const sum=key=>result.rows.reduce((total,row)=>total+row[key],0);
  return {id,sha:top.head_sha,...result,...(withSteps?{steps:stepBudget(attempts)}:{}),
    jobMs:sum('jobMs'),activeMs:sum('activeMs'),
    beforeFirstJobMs:sum('beforeFirstJobMs'),betweenAttemptsMs:sum('betweenAttemptsMs')};
}

// Interval union across runs, excluding pauses between attempts. Never billing.
function consolidate(ids,read) {
  requireValid(Array.isArray(ids) && ids.length>0 && ids.length<=20 && new Set(ids).size===ids.length);
  const intervals=[];
  const runs=ids.map(id=>readRun(id,path=>{
    const data=read(path);
    if (/\/attempts\/\d+$/.test(path)) {
      intervals.push([time(data.run_attempt===1?data.created_at:data.run_started_at),time(data.updated_at)]);
    }
    return data;
  }));
  intervals.sort((a,b)=>a[0]-b[0]);
  let unionMs=0,end=0;
  for (const [a,b] of intervals) {
    unionMs+=Math.max(0,b-Math.max(end,a));
    end=Math.max(end,b);
  }
  const sum=field=>runs.reduce((total,row)=>total+row[field],0);
  return {runs:runs.length,attempts:intervals.length,spanMs:end-intervals[0][0],
    unionMs,overlapMs:sum('elapsedMs')-unionMs,attemptMs:sum('elapsedMs'),
    repeatedAttemptMs:sum('repeatedAttemptMs'),jobMs:sum('jobMs'),
    carried:runs.flatMap(r=>r.rows).reduce((n,r)=>n+r.carried,0),savingsMs:null};
}

// Compare completed, single-attempt integral runs. These are counts of
// step-seconds, not wall-clock savings or evidence of equivalent inputs.
function budget(runs) {
  requireValid(Array.isArray(runs) && runs.length && new Set(runs.map(r=>r.id)).size===runs.length);
  const rows=runs.map(run=>{
    requireValid(run.rows.length===1 && run.steps.length===2 && run.steps.every(s=>
      !s.minimum && s.attempt===1 && s.conclusion==='success' && [s.chromiumInstallMs,s.smokeStepMs]
        .every(n=>Number.isSafeInteger(n)&&n>0)));
    const pair=['legacy','vite'].map(name=>run.steps.find(s=>s.runtime===name));
    requireValid(pair.every(Boolean));
    return {id:run.id,sha:run.sha,elapsedMs:run.elapsedMs,beforeFirstJobMs:run.beforeFirstJobMs,
      installMs:pair.map(s=>s.chromiumInstallMs),smokeMs:pair.map(s=>s.smokeStepMs)};
  });
  const installs=rows.flatMap(row=>row.installMs).sort((a,b)=>a-b);
  return {rows,medianInstallMs:(installs[rows.length-1]+installs[rows.length])/2,
    totalInstallMs:installs.reduce((a,b)=>a+b,0),
    totalSmokeMs:rows.flatMap(row=>row.smokeMs).reduce((a,b)=>a+b,0),savingsMs:null};
}

if (require.main===module) {
  try {
    const {execFileSync}=require('node:child_process');
    const summary=process.argv[2]==='--summary';
    const steps=process.argv[2]==='--steps';
    const compare=process.argv[2]==='--budget';
    const ids=process.argv.slice(summary||steps||compare?3:2).map(Number);
    requireValid(ids.length>0 && ids.length<=20 && new Set(ids).size===ids.length);
    const read=path=>JSON.parse(execFileSync('gh',['api','repos/{owner}/{repo}/'+path],
      {encoding:'utf8',timeout:20000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']}));
    const result=summary?consolidate(ids,read):ids.map(id=>readRun(id,read,steps||compare));
    console.log(JSON.stringify(compare?budget(result):result));
  } catch {
    console.error('Incomplete run metadata; no timing totals emitted.');
    process.exitCode=1;
  }
}
module.exports = {timing,readRun,consolidate,stepBudget,budget};
