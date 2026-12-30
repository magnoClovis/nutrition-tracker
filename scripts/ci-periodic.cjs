'use strict';
const independent=require('./ci-independent-jobs.cjs');
// Schedule events only. Insufficient history is not proof of a missed deadline.
const day=86400000;
function check(ok){if(!ok)throw Error('Incomplete schedule history');}
function deadline(end,count){
  check(Number.isSafeInteger(end)&&end>0&&Number.isSafeInteger(count)&&count>=0);
  return end+(count>=10?15:30)*day;
}
function shortIntegration(run,page){
  if(run.event!=='push'||run.run_attempt!==1||run.conclusion!=='success'||page.total_count!==page.jobs.length)return false;
  const pass=['plan',page.jobs.some(j=>j.name==='Main - verified integration')?
    'Main - verified integration':'Main - verified title integration'];
  const skip=['Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral',...independent.expected(page.jobs)];
  const names=new Set(page.jobs.map(j=>j.name));
  const optional=['Draft - preflight and unit tests (partial)','Draft - affected Playwright specs (partial)'];
  return names.size===page.jobs.length&&[...pass,...skip].every(name=>names.has(name))&&
    page.jobs.every(j=>[...pass,...skip,...optional].includes(j.name))&&
    page.jobs.every(j=>j.run_id===run.id&&j.run_attempt===1&&j.head_sha===run.head_sha&&
      j.status==='completed'&&j.conclusion===(pass.includes(j.name)?'success':'skipped'));
}
const required=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral'];
function partialRetry(run,page){
  check(page.total_count===page.jobs.length);
  if(run.run_attempt<=1)return false;
  const start=Date.parse(run.run_started_at);
  // GitHub can reissue a successful job under the new attempt number
  // without running it again. Its original timestamps survive.
  return [...required,...independent.expected(page.jobs)].some(name=>!page.jobs.some(j=>j.name===name) ||
    page.jobs.some(j=>j.name===name && Date.parse(j.started_at)<start &&
      Date.parse(j.completed_at)<=start));
}
function decide(now,repo,sha,records,readJobs,changes,stage=()=>{}){
  check(Number.isSafeInteger(now)&&now>0&&/^[a-f0-9]{40}$/.test(sha));
  const recent=records.filter(r=>['push','schedule'].includes(r.event)&&
    r.head_branch==='main'&&r.repository.full_name===repo&&r.head_repository.full_name===repo&&
    r.path==='.github/workflows/ci.yml');
  if(recent.some(r=>r.status!=='completed'))return 'busy';
  for(const run of recent.sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at))){
    check(Number.isSafeInteger(run.id)&&run.id>0&&Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0);
    if(run.conclusion!=='success'){stage('previous-not-green');return 'review';}
    const jobs=readJobs(run);
    check(jobs.total_count===jobs.jobs.length);
    if(shortIntegration(run,jobs))continue;
    // A rerun of an individual job must not reset or permanently block the
    // calendar. Only look back past successful, identifiable partial reruns.
    if(run.run_attempt>1&&jobs.jobs.length&&jobs.jobs.every(j=>j.run_id===run.id&&
       j.head_sha===run.head_sha&&j.run_attempt===run.run_attempt&&j.status==='completed'&&
       ['success','skipped'].includes(j.conclusion))&&
       partialRetry(run,jobs))continue;
    if(run.event==='schedule'&&jobs.jobs.some(j=>j.name==='Trofia - integral'&&j.conclusion==='skipped')){
      const names=new Set(jobs.jobs.map(j=>j.name));
      check(names.size===jobs.jobs.length&&required.every(n=>names.has(n))&&
        jobs.jobs.every(j=>j.run_id===run.id&&j.head_sha===run.head_sha&&j.run_attempt===run.run_attempt&&
          j.status==='completed'&&j.conclusion===(j.name==='plan'?'success':'skipped')));
      continue;
    }
    const end=Date.parse(run.updated_at);
    check(end<=now);
    for(const name of [...required,...independent.expected(jobs.jobs)]){
      const matches=jobs.jobs.filter(j=>j.name===name),j=matches[0];
      check(matches.length===1&&j.run_id===run.id&&j.run_attempt===run.run_attempt&&
        j.head_sha===run.head_sha&&j.status==='completed'&&j.conclusion==='success'&&
        Date.parse(j.started_at)>=Date.parse(run.run_started_at)&&
        Date.parse(j.started_at)<=Date.parse(j.completed_at)&&Date.parse(j.completed_at)<=end);
    }
    if(require('./ci-legacy-minimum.cjs').reduced(jobs))continue;
    const age=now-end;
    if(age<15*day)return 'recent';
    check(/^[a-f0-9]{40}$/.test(run.head_sha));
    const count=changes(end,run.head_sha);
    return now>=deadline(end,count)?'full':'recent';
  }
  stage('no-complete-baseline');
  return 'review';
}
// Count first-parent changes with one Git traversal. Stop once the shorter
// deadline is certain. Exclusions match the workflow's root-only text globs.
function activity(exec,end,ref){
  check(/^[a-f0-9]{40}$/.test(ref)&&Number.isSafeInteger(end));
  const ids=exec('git','rev-list','--first-parent','--max-count=10',
    '--since=@'+Math.floor((end-15*day)/1000),'--until=@'+Math.floor(end/1000),
    ref,'--','.',':(top,exclude)documentation/',':(top,glob,exclude)*.md',':(top,glob,exclude)*.txt')
    .trim().split(/\r?\n/).filter(Boolean);
  check(ids.length<=10&&new Set(ids).size===ids.length&&ids.every(id=>/^[a-f0-9]{40}$/.test(id)));
  return ids.length;
}
function schedule(env,now=Date.now(),execute,stage=()=>{}){
  stage('context');
  const repo=env.GITHUB_REPOSITORY,sha=env.GITHUB_SHA;
  check(env.GITHUB_EVENT_NAME==='schedule'&&env.GITHUB_REF==='refs/heads/main'&&
    /^[\w-]+\/[\w.-]+$/.test(repo)&&/^[1-9]\d*$/.test(env.GITHUB_RUN_ID));
  const exec=execute||((cmd,...args)=>require('node:child_process').execFileSync(cmd,args,
    {encoding:'utf8',timeout:15000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']}));
  const api=path=>JSON.parse(exec('gh','api','repos/'+repo+'/'+path));
  stage('checkout');
  check(api('branches/main').commit.sha===sha&&exec('git','rev-parse','HEAD').trim()===sha);
  stage('history');
  const runs=api('actions/workflows/ci.yml/runs?branch=main&per_page=100').workflow_runs
    .filter(r=>String(r.id)!==env.GITHUB_RUN_ID);
  stage('decision');
  const action=decide(now,repo,sha,runs,r=>{
    stage('jobs');
    const jobs=api('actions/runs/'+r.id+'/attempts/'+r.run_attempt+'/jobs?per_page=100');
    stage('verify-jobs');
    return jobs;
  },
    (end,ref)=>{
      stage('activity');
      // Fix the shorter deadline at the original validation, not after a quiet fortnight.
      return activity(exec,end,ref);
    },stage);
  if(action!=='full')return action;
  stage('queue');
  for(const state of ['in_progress','queued','waiting','pending','requested']){
    const page=api('actions/runs?status='+state+'&per_page=100');
    if(page.total_count!==page.workflow_runs.length||page.workflow_runs.some(r=>String(r.id)!==env.GITHUB_RUN_ID))
      return 'busy';
  }
  stage('recheck');
  return api('branches/main').commit.sha===sha?'full':'busy';
}
function audit(env,now,execute){
  let phase='context';
  try{
    const action=schedule(env,now,execute,value=>{phase=value;});
    return {action,phase,exception:false};
  }catch{return {action:'review',phase,exception:true};}
}
if(require.main===module){
  const fs=require('node:fs');
  const decision=audit(process.env);
  const {action}=decision;
  console.log('CI_OPT_PERIODIC '+JSON.stringify(decision));
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'### Periodic CI: '+action+'\n');
  fs.appendFileSync(process.env.GITHUB_OUTPUT,'mode='+(action==='full'?'full':'defer')+'\nspecs=[]\n');
  if(action==='review')console.log('::warning::Review full CI history. No authenticated tests started.');
}
module.exports={decide,schedule,activity,shortIntegration,deadline,partialRetry,audit};
