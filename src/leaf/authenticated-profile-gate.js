/**
 * Resolves the required-profile gate after App Check and a server-confirmed
 * Firestore read. Existing users must explicitly request completion; a
 * missing response, stale cache or automatic retry never opens the form.
 */
async function resolveAuthenticatedProfileGate({
  isNewAccount,
  resume = false,
  getAppCheckToken,
  readServerProfile,
  hasRequiredProfileData,
  inspectRequiredProfileData,
}) {
  if (typeof getAppCheckToken !== 'function' || typeof readServerProfile !== 'function' ||
      typeof hasRequiredProfileData !== 'function') {
    throw new TypeError('AuthenticatedProfileGate requires token and profile readers');
  }

  await getAppCheckToken();
  const profile = await readServerProfile();
  if (hasRequiredProfileData(profile)) {
    return Object.freeze({status: 'complete', profile});
  }
  if (isNewAccount === true || (resume === true && profile != null)) {
    return Object.freeze({status: 'requires-completion', profile});
  }
  const diagnostic = typeof inspectRequiredProfileData === 'function'
    ? inspectRequiredProfileData(profile)
    : null;
  return Object.freeze({status: 'incomplete-existing', profile: null, diagnostic});
}

export { resolveAuthenticatedProfileGate };
