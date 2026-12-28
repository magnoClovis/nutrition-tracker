// Standalone Chromium, no server, user profile, app or remote login.
const {test:base,expect}=require('../../smoke/app-check-fixture');
const {openApp}=require('../../smoke/test-helpers');
const {AUTH_STATE_PATH}=require('../../smoke/test-credentials');
const retry=require('../../smoke/auth-retry.cjs');
const test=base.extend({
  page:async({page},use,info)=>{
    await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<div id="root">local</div>'}));
    const errors=await openApp(page);
    if(process.env.B5_CONTROL==='forbidden')errors.diagnostics.push('status=403');
    try { await use(page); } finally {
      if(process.env.B5_CONTROL==='cleanup')throw Error('cleanup');
    }
  }
});
for(let i=0;i<219;i++)test('clean '+i,async({},info)=>expect(info.retry).toBe(0));
test.describe('session',()=>{
  test.use({baseURL:'http://127.0.0.1:39102/',storageState:AUTH_STATE_PATH});
  retry.configureAuthenticated(test);
  for(const kind of ['deadline','wait'])test(kind,async({page},info)=>{
    if(process.env.B5_CONTROL==='assert')expect(false).toBe(true);
    const fail=!info.retry || process.env.B5_CONTROL==='repeat';
    if(kind==='deadline' && fail)test.setTimeout(2500);
    await retry.initialSession(page,p=>p.waitForFunction(ok=>ok,!fail,{timeout:kind==='wait'?150:0}));
    expect(await page.evaluate(()=>document.readyState)).toBe('complete');
  });
});
