'use strict';
const {projects}=require('../../playwright.config.js');
// Do not inherit auth, global setup, web server, reporters or session state.
module.exports={
  testDir:__dirname,testMatch:'device.probe.js',workers:1,retries:0,
  outputDir:require('node:path').resolve(__dirname,'../../test-results/device-probe'),
  projects:projects.filter(p=>['desktop-chromium','mobile-chromium'].includes(p.name))
    .map(({name,use})=>({name,use:{...use,offline:true}}))
};
