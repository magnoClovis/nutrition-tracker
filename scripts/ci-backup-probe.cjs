'use strict';
// Offline startup experiment. Real HTML/CSS, simulated authenticated tab and preference storage.
const {chromium}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const {prepareBackup}=require('../tests/smoke/ci-preparation.cjs');

async function probe() {
  const browser=await chromium.launch();
  try {
    for (const width of [390,1280]) {
      for (const mode of ['normal','reduced']) {
        const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'no-preference',serviceWorkers:'block'});
        await page.route('**/*',route=>route.request().url()==='https://trofia.invalid/' ?
          route.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8')}) : route.abort());
        const helpers={
          async openApp(p) {
            await p.goto('https://trofia.invalid/',{waitUntil:'domcontentloaded'});
            await p.evaluate(()=>{
              localStorage.setItem('appLang','pt');
              window.storage={get:async()=>({value:'pt'})};
              for (const hidden of [true,false]) {
                const button=document.createElement('button');
                button.hidden=hidden;
                button.dataset.tutorial='tab-diario';
                button.textContent='Diário';
                document.body.append(button);
              }
              window.hideInitialLoading();
            });
            await p.locator('#loading').waitFor({state:'detached',timeout:15000});
            return [];
          },
          async setAppLanguage(){throw Error('Unexpected reload');},
          async dismissTutorialIfVisible(){}
        };
        const result=await prepareBackup(page,helpers,mode);
        assert.equal(result.reloads,0);
        assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),false);
        console.log(JSON.stringify({width,mode,ms:result.durationMs,reloads:result.reloads}));
        await page.close();
      }
    }
  } finally {await browser.close();}
}
probe().catch(e=>{console.error(e.message.slice(0,160));process.exitCode=1;});
