process.env.TROFIA_PUBLIC_SMOKE='1';
for(const key of ['NUTRITION_TEST_EMAIL','NUTRITION_TEST_PASSWORD','FIREBASE_APPCHECK_DEBUG_TOKEN',
  'TROFIA_CI_APP_CHECK_TOKEN'])delete process.env[key];
require('../../smoke/test-credentials').AUTH_STATE_PATH={cookies:[],origins:[]};
module.exports={
  testDir:__dirname,workers:1,outputDir:'../../../test-results/session-retry',
  reporter:[['../../smoke/auth-retry.cjs'],['json',{outputFile:'test-results/session-contract.json'}]],
  projects:[{name:'desktop-chromium'}]
};
