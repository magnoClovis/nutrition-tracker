'use strict';
const {identity} = require('../../scripts/ci-auth-lanes.cjs');

async function account(context, origin, email) {
  try {
    const state = await context.storageState({indexedDB: true});
    return identity(state, origin, email.trim().toLowerCase());
  } catch {
    throw new Error('meal-cleanup-session-unverified');
  }
}

// Keep the setup session separate from localStorage/IndexedDB of the scenario.
// Never persist an additional copy or open a second page during the test.
async function isolateCleanup({browser, context, baseURL, email, storageState, use, closePage, prepare}) {
  const origin = new URL(baseURL).origin;
  const expected = await account(context, origin, email);
  const isolated = await browser.newContext({baseURL, storageState, serviceWorkers:'block'});
  let restore;
  async function verify() {
    if (await account(isolated, origin, email) !== expected) throw Error('meal-cleanup-account-changed');
  }
  try {
    await verify();
    try {
      await use(async callback => {
        if (restore || typeof callback !== 'function') throw Error('meal-cleanup-registration-invalid');
        if (await account(context, origin, email) !== expected) throw Error('meal-test-account-changed');
        restore = callback;
      });
    } finally {
      if (restore) {
        await closePage();
        const cleanup = await isolated.newPage();
        await prepare(cleanup);
        await verify();
        await restore(cleanup);
        await verify();
      }
    }
  } finally {
    await isolated.close();
  }
}
module.exports = {isolateCleanup};
