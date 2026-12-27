'use strict';
// Offline shell only: no Firebase, app bundle, server or authenticated storage.
const {chromium}=require('@playwright/test');
const {prepareTemporal,openNavigation}=require('../tests/smoke/ci-preparation.cjs');
const {setAppLanguage}=require('../tests/smoke/test-helpers');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../index.html'),'utf8');
const url='https://trofia.invalid/';

async function sample(browser,width,mode){
  const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'no-preference',serviceWorkers:'block'});
  const info={annotations:[]};
  let loads=0;
  try{
    await page.route('**/*',route=>{
      if(route.request().url()!==url)return route.abort();
      loads++;
      return route.fulfill({contentType:'text/html',body:html});
    });
    await page.addInitScript(()=>{
      window.storage={set:async(k,v)=>localStorage.setItem(k,v)};
      window.addEventListener('DOMContentLoaded',()=>window.hideInitialLoading());
    });
    const open=async()=>{
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.locator('#loading').waitFor({state:'detached',timeout:15000});
    };
    if(process.argv[2]==='--navigation'){
      await openNavigation(page,open,info,mode);
      assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),false);
      assert.equal(loads,1);
      return {width,mode,loads,ms:JSON.parse(info.annotations[0].description).ms};
    }
    await prepareTemporal(page,info,'open',open,mode);
    for(const lang of ['pt','en','es']){
      await prepareTemporal(page,info,lang,()=>setAppLanguage(page,lang),mode);
      assert.deepEqual(await page.evaluate(()=>[localStorage.appLang,localStorage.language,
        matchMedia('(prefers-reduced-motion: reduce)').matches]),[lang,lang,false]);
    }
    assert.equal(loads,4);
    const ms=info.annotations.map(x=>JSON.parse(x.description).ms);
    assert.equal(ms.length,4);
    assert.ok(ms.every(n=>Number.isFinite(n)&&n>=0));
    return {width,mode,loads,ms,totalMs:ms.reduce((a,b)=>a+b,0)};
  }finally{await page.close();}
}

async function main(){
  const browser=await chromium.launch();
  try{
    const rows=await Promise.all([390,1280].map(async width=>[
      await sample(browser,width,'baseline'),await sample(browser,width,'reduced')
    ]));
    console.log(JSON.stringify(rows.flat()));
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
