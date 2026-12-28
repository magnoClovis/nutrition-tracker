'use strict';
// Separate runs are counterchecks, not a way to turn an earlier red gate green.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const {readArtifact,exact}=require('./ci-retry-local.cjs');
const {discover,observe}=require('./ci-smoke-observation.cjs');
const {analyze}=require('./ci-smoke-report.cjs');
const {previewLocal}=require('./ci-retry-preview.cjs');
function check(ok){if(!ok)throw Error('Invalid session replay');}
function verify(first,current,run,now){
  const age=now-Date.parse(run.run_started_at);
  check(age>=0 && age<=86400000 && run.head_sha===current.checkout &&
    run.event==='push' && run.head_branch==='main' && run.conclusion==='failure' &&
    run.run_attempt===1 && first.missing===0 && !first.globalErrors &&
    first.expected>first.clean && first.clean>0 &&
    ['checkout','tree','workflow','environment','dependencies','suiteSources','buildInputs',
     'runtime','inventoryDigest','observedIds','reportDigest','expected','observed','clean']
      .every(key=>first[key]!==undefined && first[key]===current[key]));
}
function safeFailures(report){
  const {rows,globalErrors}=analyze(report);
  check(!globalErrors);
  let index=0,failed=0;
  function visit(s){
    for(const spec of s.specs)for(const test of spec.tests){
      const row=rows[index++];
      if(row.clean || row.status==='skipped')continue;
      const [r]=test.results;
      check(row.status==='unexpected' && test.expectedStatus==='passed' &&
        ['desktop-chromium','mobile-chromium'].includes(test.projectId) &&
        ['authenticated-flows.spec.js','metrics-numeric-field.visual.spec.js','i4-create-menu.visual.spec.js'].includes(spec.file) &&
        ['ci-session-isolated','ci-session-waiting','ci-authenticated-scope'].every(type=>
          r.annotations.some(a=>a.type===type)) &&
        require('../tests/smoke/auth-retry.cjs').sessionFailure(spec.file,r));
      const second=test.results[1];
      check(test.results.length===1 || (test.results.length===2 && second.retry===1 &&
        require('../tests/smoke/auth-retry.cjs').sessionFailure(spec.file,second,1)));
      failed++;
    }
    for(const child of s.suites||[])visit(child);
  }
  report.suites.forEach(visit);
  check(failed>0 && failed<=4);
  return failed;
}
function main(env){
  const runtime=env.B5_RUNTIME,sha=env.GITHUB_SHA;
  check(env.GITHUB_EVENT_NAME==='workflow_dispatch' && env.GITHUB_REF==='refs/heads/main' &&
    env.GITHUB_JOB==='countercheck' && ['legacy','vite'].includes(runtime) &&
    /^[1-9]\d+$/.test(env.B5_ARTIFACT) && env.GH_TOKEN);
  const opts={stdio:['ignore','pipe','pipe'],encoding:'utf8',maxBuffer:32000000};
  const git=ref=>execFileSync('git',['rev-parse','--verify',ref],opts).trim();
  let first,run;
  const original=readArtifact(runtime,Number(env.B5_ARTIFACT),1,sha,{
    observeMain(item,source){first=item;run=source;}
  });
  delete env.GH_TOKEN;
  const list=discover(runtime);
  const current=observe(runtime,original,env,fs.readFileSync,git,list);
  verify(first,current,run,Date.now());
  const failed=safeFailures(original);
  let selection;
  const plan=previewLocal(runtime,original,list,s=>{selection=s;});
  check(plan.mode==='diagnostic' && !plan.missing && plan.selected===failed+1 &&
    plan.cleanIncluded===1 && plan.notClean===failed+(plan.reviewedExclusions||0));
  check(require('../tests/smoke/test-credentials').hasCredentials && env.FIREBASE_APPCHECK_DEBUG_TOKEN);
  const config=runtime==='vite'?'playwright.vite.config.js':'playwright.config.js';
  const result=JSON.parse(execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),
    'test','--config',config,'--reporter=json','--trace=off','--workers=1',...selection.filter],opts));
  const repeatedMs=exact(runtime,selection.ids,result);
  check(git('HEAD')===sha);
  console.log('CI_OPT_COUNTERCHECK '+JSON.stringify({failed,setup:1,repeatedMs,
    preserved:plan.outsideFilter,approved:false}));
}
if(require.main===module){
  try{main(process.env);}catch{console.error('B5: evidência insuficiente ou repetição falhou. Gate original preservado.');process.exitCode=1;}
}
module.exports={verify,safeFailures};
