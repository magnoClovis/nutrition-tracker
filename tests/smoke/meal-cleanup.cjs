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

// Prepare an independent writer before permitting fixture mutations. A splash
// failure in the scenario or in the final reader cannot prevent the writes.
async function isolateCleanup({browser, context, baseURL, email, storageState, use, closePage, prepare}) {
  const origin = new URL(baseURL).origin;
  const expected = await account(context, origin, email);
  const open = () => browser.newContext({baseURL, storageState, serviceWorkers:'block'});
  async function verify(target) {
    if (await account(target, origin, email) !== expected) throw Error('meal-cleanup-account-changed');
  }
  async function ready(target) {
    await verify(target);
    const page = await target.newPage();
    await prepare(page);
    await verify(target);
    return page;
  }
  async function confirmRestoration(confirm) {
    const reader = await open();
    try {
      await confirm(await ready(reader));
      await verify(reader);
    } finally {
      await reader.close();
    }
  }
  const isolated = await open();
  let recovery;
  let finished = false;
  try {
    await verify(isolated);
    let registering = false;
    try {
      await use(async (restore, confirm, afterVerified) => {
        if (finished || registering || typeof restore !== 'function' || typeof confirm !== 'function' ||
            (afterVerified !== undefined && typeof afterVerified !== 'function'))
          throw Error('meal-cleanup-registration-invalid');
        registering = true;
        const writer = await ready(isolated);
        // Check snapshots from the independently authenticated writer. If
        // they disagree, never overwrite either version with a stale snapshot.
        await confirm(writer);
        await verify(isolated);
        await verify(context);
        if (finished || writer.isClosed()) throw Error('meal-cleanup-writer-unavailable');
        recovery = {writer, restore, confirm, afterVerified};
      });
    } finally {
      finished = true;
      if (recovery) {
        try {
          await closePage();
        } finally {
          await verify(isolated);
          if (recovery.writer.isClosed()) throw Error('meal-cleanup-writer-unavailable');
          await recovery.restore(recovery.writer);
          await verify(isolated);
          await confirmRestoration(recovery.confirm);
        }
        // A backup retry permit must never precede independent verification.
        await recovery.afterVerified?.();
      }
    }
  } finally {
    await isolated.close();
  }
}
module.exports = {isolateCleanup};
