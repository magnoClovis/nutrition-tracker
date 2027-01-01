'use strict';
const { clickByTutorialKeyOrText, formatSafeDiagnostics, readSafeBootstrapState } = require('./test-helpers');

// A public login form before the first action is not evidence of logout.
// Never repair the session or authorize a retry from this observation.
async function loginVisible(page) {
  return page.evaluate(() => {
    const visible = type => Array.from(document.querySelectorAll('input[type="' + type + '"]'))
      .some(input => input.getClientRects().length && getComputedStyle(input).visibility === 'visible');
    return visible('email') && visible('password');
  });
}

async function openSettingsForLogout(page, errors) {
  const alreadyPublic = await loginVisible(page);
  if (!alreadyPublic) {
    try {
      await clickByTutorialKeyOrText(page, 'menu-settings', /Settings|Configura/i);
      return;
    } catch (error) {
      if (!await loginVisible(page).catch(() => false)) throw error;
    }
  }
  const state = await readSafeBootstrapState(page);
  const phase = alreadyPublic ? 'before-settings' : 'during-settings';
  throw new Error(`logout-precondition-login-visible:${phase}; ${state}\n${formatSafeDiagnostics(errors)}`);
}

module.exports = { openSettingsForLogout };
