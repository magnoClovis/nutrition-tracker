'use strict';
const {identity} = require('../../scripts/ci-auth-lanes.cjs');

// Playwright serializes an entire IndexedDB record as valueEncoded if even
// one optional field is undefined. Read only the identity, never tokens.
function encodedField(node, name) {
  const entries = node.o.filter(entry => entry.k === name);
  if (entries.length !== 1) throw Error('ambiguous auth record');
  return entries[0].v;
}

function projectAuthRows(state, origin) {
  for (const entry of state.origins) {
    if (entry.origin !== origin) continue;
    for (const db of entry.indexedDB || []) {
      if (db.name !== 'firebaseLocalStorageDb') continue;
      for (const store of db.stores) {
        if (store.name !== 'firebaseLocalStorage') continue;
        for (const row of store.records) {
          if (!('valueEncoded' in row)) continue;
          if ('value' in row) throw Error('ambiguous auth encoding');
          const key = encodedField(row.valueEncoded, 'fbase_key');
          if (typeof key !== 'string') throw Error('invalid auth key');
          if (!key.startsWith('firebase:authUser:')) continue;
          const user = encodedField(row.valueEncoded, 'value');
          row.value = {fbase_key:key, value:{
            uid:encodedField(user,'uid'), email:encodedField(user,'email')
          }};
        }
      }
    }
  }
}

async function account(context, origin, email) {
  try {
    const state = await context.storageState({indexedDB: true});
    projectAuthRows(state, origin);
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
