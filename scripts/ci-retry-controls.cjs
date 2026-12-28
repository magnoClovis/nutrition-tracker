'use strict';
// Run only isolated fixtures. A test failure is required in every negative
// control; a missing browser, setup failure or no tests cannot count as proof.
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
for(const mode of ['ok','dirty','assert','repeat']){
  const env={TROFIA_AUTH_RETRY:'1',GITHUB_ACTIONS:'true',GITHUB_JOB:'test',
    GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:'a'.repeat(40),
    BACKUP_PROBE:mode,FORCE_COLOR:'0',TROFIA_PUBLIC_SMOKE:'1'};
  for(const key of ['PATH','SystemRoot','TEMP','TMP','USERPROFILE','HOME','PLAYWRIGHT_BROWSERS_PATH'])
    if(process.env[key])env[key]=process.env[key];
  const result=spawnSync(process.execPath,[require.resolve('@playwright/test/cli'),'test',
    '--config=tests/fixtures/backup-retry/playwright.config.cjs',
    ...(mode==='ok'?[]:['authenticated-flows.spec.js'])],{env,encoding:'utf8'});
  const lines=result.stdout||'';
  const permits=lines.match(/CI_OPT_AUTH selective retry permitted/g)?.length||0;
  assert.equal(result.status,mode==='ok'?0:1);
  assert.equal(permits,mode==='ok'?2:mode==='repeat'?1:0);
  assert.ok(/\b1 passed\b/.test(lines));
  assert.ok((mode==='ok'?/\b2 flaky\b/:/\b1 failed\b/).test(lines));
  assert.ok(lines.includes('unrelated case'));
  console.log('Isolated control:',mode,'permissions:',permits,'expected exit:',result.status);
}
