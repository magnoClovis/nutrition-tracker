const test = require('node:test');
const assert = require('node:assert/strict');

async function loadGate() {
  return import('../../src/leaf/authenticated-profile-gate.js');
}

test('waits for a real App Check token before the protected profile read', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  const calls = [];
  let releaseToken;
  const token = new Promise(resolve => { releaseToken = resolve; });
  const pending = resolveAuthenticatedProfileGate({
    isNewAccount: false,
    getAppCheckToken: async () => { calls.push('token:start'); await token; calls.push('token:ready'); },
    readServerProfile: async () => { calls.push('profile'); return {complete: true}; },
    hasRequiredProfileData: profile => profile.complete,
  });

  await Promise.resolve();
  assert.deepEqual(calls, ['token:start']);
  releaseToken('real-token');
  assert.equal((await pending).status, 'complete');
  assert.deepEqual(calls, ['token:start', 'token:ready', 'profile']);
});

test('fails closed on invalid token or unavailable server without reading cache', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  let reads = 0;
  const tokenError = Object.assign(new Error('dummy token'), {code: 'app-check-token-invalid'});
  await assert.rejects(resolveAuthenticatedProfileGate({
    isNewAccount: false,
    getAppCheckToken: async () => { throw tokenError; },
    readServerProfile: async () => { reads++; return {}; },
    hasRequiredProfileData: () => false,
  }), error => error === tokenError);
  assert.equal(reads, 0);

  const networkError = Object.assign(new Error('offline'), {code: 'unavailable'});
  await assert.rejects(resolveAuthenticatedProfileGate({
    isNewAccount: false,
    getAppCheckToken: async () => 'token',
    readServerProfile: async () => { throw networkError; },
    hasRequiredProfileData: () => false,
  }), error => error === networkError);
});

test('explicit recovery rechecks the server and never replaces an already completed profile', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  const calls = [];
  const run = profile => resolveAuthenticatedProfileGate({
    isNewAccount: false, resume: true,
    getAppCheckToken: async () => calls.push('token'),
    readServerProfile: async () => { calls.push('server'); return profile; },
    hasRequiredProfileData: data => !!data?.complete,
  });
  const partial = {gender: 'male'};
  assert.deepEqual(await run(partial), {status: 'requires-completion', profile: partial});
  assert.equal((await run({complete: true})).status, 'complete');
  assert.equal((await run(null)).status, 'incomplete-existing');
  await assert.rejects(run(Promise.reject(new Error('offline'))), /offline/);
  assert.deepEqual(calls, Array(4).fill(['token', 'server']).flat());
});

test('only a confirmed new account can reach profile completion', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  const resolve = isNewAccount => resolveAuthenticatedProfileGate({
    isNewAccount,
    getAppCheckToken: async () => 'token',
    readServerProfile: async () => ({birthDate: ''}),
    hasRequiredProfileData: () => false,
  });

  assert.equal((await resolve(true)).status, 'requires-completion');
  assert.equal((await resolve(false)).status, 'incomplete-existing');
});

test('reload of an existing account stays out of the creation-only modal', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  let serverProfile = {complete: false};
  const runAfterReload = () => resolveAuthenticatedProfileGate({
    isNewAccount: false,
    getAppCheckToken: async () => 'token',
    readServerProfile: async () => serverProfile,
    hasRequiredProfileData: profile => profile.complete,
  });

  assert.equal((await runAfterReload()).status, 'incomplete-existing');
  serverProfile = {complete: true};
  assert.equal((await runAfterReload()).status, 'complete');
});

test('returns a sanitized diagnostic only for an incomplete existing account', async () => {
  const {resolveAuthenticatedProfileGate} = await loadGate();
  const diagnostic = Object.freeze({
    code: 'profile-incomplete-existing-account-rsssszzn-nsssszzn-psssszzs-v01111',
    validation: Object.freeze({birthDate: false, gender: true}),
  });
  const result = await resolveAuthenticatedProfileGate({
    isNewAccount: false,
    getAppCheckToken: async () => 'token',
    readServerProfile: async () => ({birthDate: ''}),
    hasRequiredProfileData: () => false,
    inspectRequiredProfileData: () => diagnostic,
  });

  assert.equal(result.status, 'incomplete-existing');
  assert.equal(result.profile, null);
  assert.equal(result.diagnostic, diagnostic);
});
