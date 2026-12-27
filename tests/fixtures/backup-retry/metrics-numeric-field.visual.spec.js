// Offline first boot: no application, test account or external requests.
const {test,expect}=require('../../smoke/app-check-fixture');
const {AUTH_STATE_PATH}=require('../../smoke/test-credentials');
const retry=require('../../smoke/auth-retry.cjs');
const {openApp}=require('../../smoke/test-helpers');
test.use({baseURL:'http://127.0.0.1:39102/',storageState:AUTH_STATE_PATH});
test.describe('authenticated bootstrap rehearsal',()=>{
  retry.configureAuthenticated(test);
  test('recovers only before the first interaction',async ({page},info)=>{
    expect(await page.context().cookies()).toEqual([]);
    await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:
      '<html data-bootstrap-phase="preferences"><body><div id="root"><p>probe</p></div>'+
      (info.retry?'':'<div id="loading"></div>')+
      '</body></html>'}));
    if (!info.retry) page.once('domcontentloaded',()=>page.emit('response',{
      url:()=> 'https://firestore.googleapis.com/probe',status:()=>503,request:()=>({method:()=>'GET'})
    }));
    await openApp(page);
    expect(info.retry).toBe(1);
  });
});
