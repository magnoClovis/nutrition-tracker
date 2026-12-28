const { hasCredentials } = require('./test-credentials');
const { exchangeDebugToken, readCiAppCheckConfig } = require('./app-check-ci');
const { coordinateAuthenticatedSuite } = require('./authenticated-suite-coordinator');

module.exports = async function prepareAppCheckForAuthenticatedSmoke() {
  if (!hasCredentials) return;

  // Local checks need no account. Keep every network operation inside the lease.
  const config = readCiAppCheckConfig();
  if (!config.debugToken || !config.appId) {
    throw new Error('app-check-ci-debug-token-missing');
  }
  const releaseSuite = await coordinateAuthenticatedSuite();
  try {
    process.env.TROFIA_CI_APP_CHECK_TOKEN = await exchangeDebugToken(config);
    return releaseSuite;
  } catch (error) {
    await releaseSuite();
    throw error;
  }
};
