'use strict';
// openTab reads tutorialSeen_metricas asynchronously. The first-visit overlay
// can mount after navigation and before the browser actually dispatches a click.
module.exports=async function handleMetricsTutorial(page){
  const overlay=page.locator('[data-tutorial-overlay="true"]:visible');
  await page.addLocatorHandler(overlay,async()=>{
    await overlay.getByRole('button',{name:/^(Pular|Skip|Saltar)$/}).click();
    console.log('CI_OPT_METRICS dismissed first-visit tutorial');
  });
};
