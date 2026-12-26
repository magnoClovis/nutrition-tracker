'use strict';
module.exports={
  metadata:{trofiaRuntime:'legacy'},
  outputDir:require('node:path').join(__dirname,'test-results'),
  testDir:__dirname, testMatch:'retry.demo.js', workers:1,retries:0,
  projects:[{name:'offline'}]
};
