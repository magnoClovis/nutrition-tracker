// Standalone offline contract: no web server, storage state, real account or GitHub calls.
module.exports = {
  testDir: __dirname,
  outputDir: '../../../test-results/backup-retry-contract',
  workers: 1,
  reporter: [['../../smoke/backup-retry.cjs'], ['list']],
  projects: [{name:'desktop-chromium'}]
};
