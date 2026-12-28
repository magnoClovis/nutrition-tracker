'use strict';
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const file='tests/fixtures/session-retry/test-results/session-contract.json';
for(const mode of ['ok','forbidden','cleanup','assert','repeat']){
  const env={TROFIA_AUTH_RETRY:'1',GITHUB_ACTIONS:'true',GITHUB_JOB:'vite-smoke',
    GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:'a'.repeat(40),
    B5_CONTROL:mode,FORCE_COLOR:'0'};
  for(const key of ['PATH','SystemRoot','TEMP','TMP','USERPROFILE','HOME','PLAYWRIGHT_BROWSERS_PATH'])
    if(process.env[key])env[key]=process.env[key];
  fs.rmSync(file,{force:true});
  const result=spawnSync(process.execPath,[require.resolve('@playwright/test/cli'),'test',
    '--config=tests/fixtures/session-retry/playwright.config.cjs',...(mode==='ok'?[]:['--grep','session (deadline|wait)$'])],
    {env,encoding:'utf8',timeout:45000});
  const report=JSON.parse(fs.readFileSync(file,'utf8'));
  if(mode==='repeat')assert.equal(require('./ci-session-resume.cjs').safeFailures(report),2);
  const {rows,globalErrors}=require('./ci-smoke-report.cjs').analyze(report);
  const counts=require('./ci-smoke-observation.cjs').retries(report);
  assert.equal(counts.recovered,mode==='ok'?2:0);
  assert.equal(counts.unresolvedRepeats,mode==='ok'?0:2);
  assert.equal(counts.cleanOnce,mode==='ok'?219:0);
  const permits=(result.stdout.match(/CI_OPT_AUTH selective retry permitted/g)||[]).length;
  console.log({mode,code:result.status,permits,...report.stats});
  assert.equal(globalErrors,0);
  assert.equal(result.status,mode==='ok'?0:1);
  assert.equal(permits,['ok','repeat'].includes(mode)?2:0);
  assert.equal(rows.filter(r=>r.clean).length,mode==='ok'?219:0);
  assert.equal(rows.filter(r=>r.retries===1).length,2);
  assert.equal(report.stats[mode==='ok'?'flaky':'unexpected'],2);
}
