const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync(require.resolve('../smoke/app-check-global-setup'), 'utf8');

function fixture(env, hasCredentials=true, fail=false) {
  const calls = [];
  const modules = {
    './test-credentials': {hasCredentials},
    './app-check-ci': {
      readCiAppCheckConfig: () => require('../smoke/app-check-ci').readCiAppCheckConfig(env),
      exchangeDebugToken: async () => {
        calls.push('exchange');
        if (fail) throw Error('exchange failed');
        return 'synthetic';
      }
    },
    './authenticated-suite-coordinator': {
      coordinateAuthenticatedSuite: async () => {
        calls.push('reserve');
        return async () => calls.push('release');
      }
    }
  };
  const sandbox = {module:{},require:name=>modules[name],process:{env}};
  runInNewContext(source,sandbox);
  return {setup:sandbox.module.exports,calls};
}

test('public runs and invalid local App Check inputs never acquire a lease',async()=>{
  const publicRun=fixture({},false);
  await publicRun.setup();
  assert.deepEqual(publicRun.calls,[]);
  for(const env of [{},{VITE_FIREBASE_WEB_APP_ID:'demo'},
    {VITE_FIREBASE_WEB_APP_ID:' ',FIREBASE_APPCHECK_DEBUG_TOKEN:'demo'}]){
    const {setup,calls}=fixture(env);
    await assert.rejects(setup(),/app-check-ci-debug-token-missing/);
    assert.deepEqual(calls,[]);
  }
});
test('exchange stays inside the reservation and failed setup releases it',async()=>{
  for(const fail of [false,true]){
    const env={VITE_FIREBASE_WEB_APP_ID:'demo',FIREBASE_APPCHECK_DEBUG_TOKEN:'demo'};
    const {setup,calls}=fixture(env,true,fail);
    if(fail) await assert.rejects(setup(),/exchange failed/);
    else {
      const release=await setup();
      assert.deepEqual(calls,['reserve','exchange']);
      await release();
    }
    assert.deepEqual(calls,['reserve','exchange','release']);
    assert.equal(env.TROFIA_CI_APP_CHECK_TOKEN,fail?undefined:'synthetic');
  }
});
