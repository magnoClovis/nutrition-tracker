'use strict';
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const install=require('../tests/smoke/metrics-first-visit.cjs');
async function check(){
  const browser=await chromium.launch();
  try{
    for(const width of [390,1280]){
      for(const label of ['Pular','Skip','Saltar',null,'unknown']){
        const page=await browser.newPage({viewport:{width,height:800}});
        try{
          await install(page);
          await page.setContent('<button role="tab" disabled onclick="window.clicked=true">Metas</button>');
          await page.evaluate(label=>{
            setTimeout(()=>{
              if(label){
                const block=document.createElement('div');
                block.style.cssText='position:fixed;inset:0;z-index:100001';
                document.body.append(block);
                if(label!=='unknown'){
                  const tip=document.createElement('div');
                  tip.dataset.tutorialOverlay='true';
                  tip.style.cssText='position:fixed;top:100px;z-index:100002';
                  const button=document.createElement('button');
                  button.textContent=label;
                  button.onclick=()=>{block.remove();tip.remove();};
                  tip.append(button);
                  document.body.append(tip);
                }
              }
              document.querySelector('[role=tab]').disabled=false;
            },120);
          },label);
          const tab=page.getByRole('tab',{name:'Metas',exact:true});
          if(label==='unknown'){
            await assert.rejects(tab.click({timeout:1200}),/intercepts pointer events/);
            assert.equal(await page.evaluate(()=>window.clicked),undefined);
          }else{
            await tab.click({timeout:4500});
            assert.equal(await page.evaluate(()=>window.clicked),true);
          }
        }finally{await page.close();}
      }
    }
    console.log('10/10 offline Metrics controls');
  }finally{await browser.close();}
}
check().catch(error=>{console.error(error);process.exitCode=1;});
