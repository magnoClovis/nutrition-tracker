'use strict';
// A single diagnostic, never a substitute for the failed step or a green receipt.
const {readFileSync,statSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {analyze}=require('./ci-smoke-report.cjs');
const {replay}=require('./ci-retry-local.cjs');
const {previewLocal}=require('./ci-retry-preview.cjs');
const reportPath='test-results/vite-playwright-results.json';

function eligible(report){
  try{
    const {rows,globalErrors}=analyze(report);
    if(globalErrors||report.config.metadata.trofiaRuntime!=='vite'||
       report.stats.unexpected!==1||report.stats.expected!==rows.length-1||
       report.stats.skipped!==0||report.stats.flaky!==0||
       rows.filter(row=>!row.clean).length!==1)return false;
    const failed=[];
    function visit(s){
      for(const spec of s.specs)for(const test of spec.tests){
        if(test.status==='unexpected')failed.push({spec,test});
      }
      for(const child of s.suites||[])visit(child);
    }
    report.suites.forEach(visit);
    if(failed.length!==1)return false;
    const {spec,test}=failed[0],result=test.results[0];
    // Only the read-only geometry matrix. No auth, business or mutation flows.
    if(spec.file!=='desktop-shell.visual.spec.js'||test.expectedStatus!=='passed'||
       !['desktop-chromium','mobile-chromium'].includes(test.projectName)||
       test.results.length!==1||result.status!=='failed'||result.retry!==0||
       result.errors.length!==1)return false;
    const message=result.error.message.replace(/\x1b\[[0-9;]*m/g,'');
    const critical=message.split('\n').filter(line=>line.startsWith('phase=')&&
      /source=(console|pageerror) /.test(line));
    return message.includes('critical browser errors; sanitized diagnostics:')&&
      critical.length===1&&/^phase=scenario source=console kind=http-error domain=external-host path=\S+ method=GET status=503$/.test(critical[0]);
  }catch{return false;}
}

function countercheck(report,adapter){
  const stop={mode:'retain-failure',approved:false};
  if(!eligible(report))return stop;
  const result=replay('vite',report,{
    ...adapter,
    preview:(runtime,original,list,cb)=>{
      const plan=adapter.preview(runtime,original,list,cb);
      return plan.missing===0&&plan.selected===2&&plan.cleanIncluded===1&&plan.notClean===1
        ? plan : {mode:'full'};
    }
  });
  return result.mode==='checked'?result:stop;
}

function main(){
  const env={...process.env};
  if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_JOB!=='vite-smoke'||env.GITHUB_RUN_ATTEMPT!=='1'||
     !env.NUTRITION_TEST_EMAIL||!env.NUTRITION_TEST_PASSWORD||!env.FIREBASE_APPCHECK_DEBUG_TOKEN||
     env.TROFIA_PUBLIC_SMOKE||statSync(reportPath).size>32000000)throw Error('context');
  for(const key of Object.keys(env))if(/^PLAYWRIGHT_JSON/i.test(key))delete env[key];
  const options={stdio:['ignore','pipe','pipe'],maxBuffer:32000000,timeout:180000,env};
  const git=(...args)=>execFileSync('git',args,options).toString().trim();
  const result=countercheck(JSON.parse(readFileSync(reportPath,'utf8')),{
    tree:()=>{
      if(git('rev-parse','HEAD')!==env.GITHUB_SHA||git('status','--porcelain','--untracked-files=no'))
        throw Error('drift');
      return env.GITHUB_SHA;
    },
    preview:previewLocal,
    execute:args=>({
      code:0, // execFileSync throws on nonzero exit; never consume a previous report.
      report:JSON.parse(execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),
        ...args,'--trace=off','--output','test-results/countercheck'],options))
    })
  });
  console.log('CI_OPT_COUNTERCHECK '+JSON.stringify(result));
}
if(require.main===module){
  try{main();}catch{console.log('CI_OPT_COUNTERCHECK unavailable; retain original failure');}
}
module.exports={eligible,countercheck};
