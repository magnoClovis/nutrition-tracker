module.exports={
  testDir:__dirname,workers:1,outputDir:'../../../test-results/parity-probe',
  projects:[{name:'desktop-chromium'}],
  reporter:[['./reporter.cjs']]
};
