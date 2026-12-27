// Standalone offline contract: no web server, storage state, real account or GitHub calls.
process.env.TROFIA_PUBLIC_SMOKE='1';
for (const key of ['NUTRITION_TEST_EMAIL','NUTRITION_TEST_PASSWORD','FIREBASE_APPCHECK_DEBUG_TOKEN',
  'TROFIA_CI_APP_CHECK_TOKEN']) delete process.env[key];
require('../../smoke/test-credentials').AUTH_STATE_PATH=require.resolve('./empty.json');
module.exports = {
  testDir: __dirname,
  outputDir: '../../../test-results/backup-retry-contract',
  workers: 1,
  reporter: [['../../smoke/auth-retry.cjs'], ['list']],
  projects: [{name:'desktop-chromium'}]
};
