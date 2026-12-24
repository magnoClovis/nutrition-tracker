'use strict';
const {test,expect}=require('@playwright/test');
test('check manual contexts at fixed Diary widths without network',async({browser},info)=>{
  const context=await browser.newContext({offline:true});
  try{
    const page=await context.newPage();
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1">');
    for(const width of [1280,1440,1920]){
      await page.setViewportSize({width,height:1000});
      const state=await page.evaluate(()=>({
        width:innerWidth,touch:navigator.maxTouchPoints>0,
        coarse:matchMedia('(pointer:coarse)').matches,
        mobile:/Mobile/.test(navigator.userAgent),scale:devicePixelRatio
      }));
      console.log(info.project.name,JSON.stringify(state));
      const mobile=info.project.name==='mobile-chromium';
      // Touch-capable PCs also expose maxTouchPoints. The primary pointer
      // and the selected device scale identify the emulated profile.
      expect(state).toMatchObject({width,mobile,coarse:mobile,scale:info.project.use.deviceScaleFactor});
      if(mobile)expect(state.touch).toBe(true);
    }
  }finally{await context.close();}
});
