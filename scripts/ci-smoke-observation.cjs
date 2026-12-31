'use strict';
// Diagnostic only. Neither a report nor a PR job can attest its own trust.
const {createHash}=require('node:crypto');
const {readFileSync,statSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {analyze}=require('./ci-smoke-report.cjs');
const digest=value=>createHash('sha256').update(value).digest('hex');
function discover(runtime,minimum=false) {
  if (!['legacy','vite'].includes(runtime)) throw Error('runtime');
  const config=runtime==='vite'?'playwright.vite.config.js':'playwright.config.js';
  const env={...process.env};
  for(const key of Object.keys(env))
    if (/^PLAYWRIGHT_JSON|^NUTRITION_TEST_|APPCHECK|APP_CHECK/.test(key)) delete env[key];
  return JSON.parse(execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),
    'test','--config',config,...(minimum?['--grep',require('./ci-legacy-minimum.cjs').pattern]:[]),'--list','--reporter=json'],
    {env,timeout:30000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']}));
}
// Keep real run accounting separate from fixtures. No names or exception text.
function retries(report){
  const {rows,globalErrors}=analyze(report);
  const repeated=rows.filter(r=>r.retries>0);
  const recovered=repeated.filter(r=>r.status==='flaky'&&r.retries===1&&
    ['failed','timedOut'].includes(r.outcomes[0])&&r.outcomes[1]==='passed');
  const clean=rows.filter(r=>r.clean);
  // Playwright reports a retry even when the permit guard stops it before
  // the scenario. Count only explicit denials; do not infer execution by time.
  let blockedAttempts=0;
  function countBlocked(suite){
    for(const spec of suite.specs)for(const test of spec.tests){
      for(const result of test.results.slice(1)){
        if(result.status==='failed'&&[result.error,...(result.errors||[])].some(error=>
          /^(?:Error: )?ci-retry-not-authorized: missing or consumed permit; inspect original failure(?:$|\r?\n)/.test(error?.message)))
          blockedAttempts++;
      }
    }
    for(const child of suite.suites||[])countBlocked(child);
  }
  report.suites.forEach(countBlocked);
  return {total:rows.length,cleanOnce:clean.length,repeatedCases:repeated.length,
    extraAttempts:repeated.reduce((n,r)=>n+r.retries,0),blockedAttempts,recovered:recovered.length,
    unresolvedRepeats:repeated.length-recovered.length,globalErrors};
}
function coverage(runtime,list,report) {
  if (!['legacy','vite'].includes(runtime) ||
      [list,report].some(item=>item.config.metadata.trofiaRuntime!==runtime)) throw Error('runtime');
  const expected=analyze(list), actual=analyze(report);
  if(expected.globalErrors || expected.rows.some(r=>r.outcomes.length)) throw Error('discovery');
  const ids=expected.rows.map(r=>r.id).sort();
  const pending=new Set(ids);
  for(const row of actual.rows) if(!pending.delete(row.id)) throw Error('foreign case');
  const clean=actual.rows.filter(r=>r.clean).length;
  return {inventoryDigest:digest(JSON.stringify(ids)),expected:ids.length,missing:pending.size,
    pending:ids.length-clean,allClean:!actual.globalErrors && clean===ids.length};
}
function observe(runtime,report,env,read,git,list) {
  if (!['legacy','vite'].includes(runtime) || report.config.metadata.trofiaRuntime!==runtime)
    throw Error('runtime');
  const values=keys=>keys.map(k=>{
    const v=env[k];
    if(typeof v!=='string'||!v.trim()) throw Error('missing input');
    return [k,v];
  });
  const checkout=git('HEAD'),tree=git('HEAD^{tree}');
  if (![checkout,tree].every(x=>/^[0-9a-f]{40}$/.test(x)) || checkout!==env.GITHUB_SHA)
    throw Error('checkout');
  const {rows,globalErrors}=analyze(report);
  const inventory=rows.map(r=>r.id).sort();
  return {version:2,runtime,checkout,tree,trusted:false,...coverage(runtime,list,report),
    ...fingerprint(env,read,git),
    job:digest(JSON.stringify(values(['GITHUB_REPOSITORY','GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT','GITHUB_JOB']))),
    observedIds:digest(JSON.stringify(inventory)),reportDigest:digest(JSON.stringify(report)),
    observed:rows.length,clean:rows.filter(r=>r.clean).length,globalErrors};
}
function fingerprint(env,read,git){
  const values=keys=>keys.map(k=>{
    if(typeof env[k]!=='string'||!env[k].trim())throw Error('missing input');
    return [k,env[k]];
  });
  const files=paths=>digest(JSON.stringify(paths.map(path=>[path,digest(read(path))])));
  // IDs can remain identical when assertions, fixtures or shared setup change.
  const sources=['tests','scripts','playwright.config.js','playwright.vite.config.js','package.json']
    .map(path=>git('HEAD:'+path));
  if(!sources.every(id=>typeof id==='string' && /^[a-f0-9]{40}$/.test(id))) throw Error('sources');
  return {
    suiteSources:digest(JSON.stringify(sources)),
    workflow:files(['.github/workflows/ci.yml']),
    dependencies:files(['package-lock.json','worker/package-lock.json','functions/package-lock.json']),
    environment:digest(JSON.stringify([process.version,values(['RUNNER_OS','RUNNER_ARCH','ImageOS','ImageVersion'])])),
    buildInputs:digest(JSON.stringify(values(['VITE_FIREBASE_WEB_APP_ID','VITE_RECAPTCHA_ENTERPRISE_SITE_KEY'])))};
}
if(require.main===module){
  try {
    const runtime=process.argv[2];
    const path=runtime==='vite'?'test-results/vite-playwright-results.json':'test-results/playwright-results.json';
    if(statSync(path).size>32000000) throw Error('size');
    const report=JSON.parse(readFileSync(path,'utf8'));
    const git=ref=>execFileSync('git',['rev-parse','--verify',ref],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
    const minimum=runtime==='legacy'&&process.env.TROFIA_LEGACY_POLICY==='minimum';
    const list=discover(runtime,minimum);
    const item=observe(runtime,report,process.env,readFileSync,git,list);
    if(minimum){
      require('./ci-legacy-minimum.cjs').verify(report);
      item.legacyPolicy='minimum';
      item.reviewedSkips=[];
    }else if(!item.missing){
      try { item.reviewedSkips=require('./ci-auth-parity.cjs').partition(runtime,report,runtime==='legacy'&&report.stats.unexpected>0); }
      catch { item.reviewedSkips=null; }
    }
    console.log('CI_OPT_OBSERVATION '+JSON.stringify(item));
    console.log('CI_OPT_RETRY_COUNTS '+JSON.stringify(retries(report)));
    try {
      console.log('CI_OPT_TEMPORAL '+JSON.stringify(require('./ci-temporal-timing.cjs').timing(report)));
    } catch { console.log('CI_OPT_TEMPORAL unavailable'); }
    try {
      const hints=require('./ci-legacy-review.cjs').maintenance(list,
        file=>readFileSync('tests/smoke/'+file,'utf8'));
      console.log('CI_OPT_MAINTENANCE '+JSON.stringify(hints));
    } catch { console.log('CI_OPT_MAINTENANCE unavailable'); }
    if(process.env.GITHUB_OUTPUT && !item.globalErrors && !item.missing){
      const {diagnosticSnapshot}=require('./ci-efficiency.cjs');
      const data=diagnosticSnapshot(item,report,Number(process.env.GITHUB_RUN_ID),Date.now());
      require('node:fs').writeFileSync('ci-duration-'+runtime+'.json',JSON.stringify(data),{flag:'wx'});
      require('node:fs').appendFileSync(process.env.GITHUB_OUTPUT,'durations=ready\n');
    }
    if(!item.globalErrors && analyze(report).rows.some(row=>row.status==='unexpected')){
      const preview=require('./ci-retry-preview.cjs').previewLocal(runtime,report,list);
      console.log('CI_OPT_PREVIEW '+JSON.stringify(preview));
    }
  } catch {console.log('CI_OPT_OBSERVATION unavailable; retain all checks'); process.exitCode=1;}
}
// Compare two observations against independently supplied run and checkout data.
// Matching inputs do not prove the provenance of the artifacts or authorize reuse.
function compareAttempts(first,next,context) {
  const fallback={mode:'full',reuse:false};
  try {
    const {repository,run,attempt,job,runtime,checkout,tree}=context;
    if(!['legacy','vite'].includes(runtime) || !/^[\w-]+\/[\w.-]+$/.test(repository) ||
       ![run,attempt].every(n=>Number.isSafeInteger(n)&&n>0) || attempt<2 ||
       job!==(runtime==='vite'?'vite-smoke':'test') ||
       ![checkout,tree].every(v=>typeof v==='string' && /^[a-f0-9]{40}$/.test(v))) return fallback;
    const shared=['workflow','dependencies','environment','buildInputs','inventoryDigest','suiteSources'];
    for(const [item,number] of [[first,attempt-1],[next,attempt]]) {
      const expectedJob=digest(JSON.stringify([['GITHUB_REPOSITORY',repository],['GITHUB_RUN_ID',String(run)],
        ['GITHUB_RUN_ATTEMPT',String(number)],['GITHUB_JOB',job]]));
      if(item.version!==2 || item.trusted!==false || item.runtime!==runtime || item.job!==expectedJob ||
         item.checkout!==checkout || item.tree!==tree || item.globalErrors!==0 ||
         ![...shared,'observedIds','reportDigest'].every(k=>typeof item[k]==='string' && /^[a-f0-9]{64}$/.test(item[k])) ||
         ![item.expected,item.observed,item.clean].every(n=>Number.isSafeInteger(n)&&n>=0) ||
         !item.observed || item.observed>item.expected || item.clean>item.observed ||
         item.missing!==item.expected-item.observed || item.pending!==item.expected-item.clean ||
         item.allClean!==(item.pending===0) ||
         (item.missing===0)!==(item.inventoryDigest===item.observedIds)) return fallback;
    }
    if(shared.some(k=>first[k]!==next[k]) || first.expected!==next.expected ||
       !first.pending || !first.clean || next.clean!==next.observed || next.observed<first.pending) return fallback;
    return {mode:'compare-reports',reuse:false};
  } catch {return fallback;}
}
// Reject a passing subset with the right count but the wrong IDs. The independent
// receipts and dependency graph are still mandatory, even for matching reports.
function reviewAttempts(context,target,list,first,next,original,repeat,lookup) {
  const full={mode:'full'};
  try {
    if(compareAttempts(first,next,context).mode!=='compare-reports' ||
       target.suite!==context.runtime || typeof lookup!=='function') return full;
    const ids=digest(JSON.stringify([...target.ids].sort()));
    if(ids!==first.inventoryDigest) return full;
    const proof=structuredClone(lookup(target.fingerprint));
    for(const [item,report,receipt,number] of [
      [first,original,proof.first,context.attempt-1],[next,repeat,proof.next,context.attempt]
    ]) {
      if(receipt.run!==context.run || receipt.attempt!==number || receipt.suite!==target.suite ||
         receipt.reportDigest!==item.reportDigest || digest(JSON.stringify(report))!==item.reportDigest)
        return full;
      const observed=coverage(context.runtime,list,report);
      if(Object.keys(observed).some(k=>observed[k]!==item[k])) return full;
      const {rows}=analyze(report);
      if(digest(JSON.stringify(rows.map(r=>r.id).sort()))!==item.observedIds) return full;
    }
    return require('./ci-smoke-report.cjs').reconcile(original,repeat,target,()=>proof);
  } catch {return full;}
}
module.exports={observe,discover,coverage,compareAttempts,reviewAttempts,fingerprint,retries};
