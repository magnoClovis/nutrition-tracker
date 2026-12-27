const {test:base,expect}=require('@playwright/test');
const retry=require('../../smoke/backup-retry.cjs');
const test=base.extend({
  state: async ({}, use, info)=>{
    await use({});
    if (process.env.BACKUP_PROBE==='dirty') throw Error('simulated cleanup failure');
    if (info.status==='timedOut') info.annotations.push({type:'backup-export-timeout-restored'});
  }
});
test('unrelated case',async ({},info)=>{expect(info.retry).toBe(0);});
test.describe(()=>{
  test.describe.configure({retries:retry.enabled()?1:0,timeout:250});
  test('exports, previews, imports, and verifies a real backup round trip',async ({state},info)=>{
    retry.consume(info);
    if(process.env.BACKUP_PROBE==='assert') expect(false).toBe(true);
    if(!info.retry || process.env.BACKUP_PROBE==='repeat') await new Promise(()=>{});
    expect(state).toEqual({});
  });
});
