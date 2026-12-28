// Isolated CSS experiment. No app scripts, credentials, shared ports or auth setup.
const {devices}=require('@playwright/test');
const runtime=process.env.TROFIA_CSS_PROBE;
if(!['legacy','vite'].includes(runtime))throw Error('Missing CSS runtime');
module.exports={
  testDir:'../../smoke',
  testMatch:/[\\/](embedded-camera-hotfix|manual-meal-result|meal-result-sheet)\.visual\.spec\.js$/,
  outputDir:'../../../test-results/css-control-'+runtime,
  workers:2,retries:0,
  reporter:[['./reporter.cjs']],
  use:{baseURL:process.env.TROFIA_CSS_URL,serviceWorkers:'block'},
  projects:[{name:'desktop-chromium',use:devices['Desktop Chrome']},
    {name:'mobile-chromium',use:devices['Pixel 5']}]
};
