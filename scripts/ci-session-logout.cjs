'use strict';
// No server, authenticated state, external resources or real credentials.
const assert = require('node:assert/strict');
const { chromium } = require('@playwright/test');
const { openSettingsForLogout } = require('../tests/smoke/logout-precondition.cjs');
const { collectCriticalErrors } = require('../tests/smoke/test-helpers.js');

async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route('**/*', route => route.abort());
    const form = '<input type="email" value="PRIVATE"><input type="password" value="PRIVATE">';
    const errors = collectCriticalErrors(page);
    await page.setContent('<div id="root">' + form + '</div>');
    await page.evaluate(() => { document.documentElement.dataset.bootstrapPhase = 'auth-refresh-timeout'; });
    await assert.rejects(openSettingsForLogout(page, errors), error =>
      error.message.startsWith('logout-precondition-login-visible:before-settings') &&
      error.message.includes('phase=auth-refresh-timeout') && !error.message.includes('PRIVATE'));

    await page.setContent('<div hidden>' + form + '</div>' +
      '<button data-tutorial="menu-settings" onclick="window.opened=true">Settings</button>');
    await openSettingsForLogout(page, errors);
    assert.equal(await page.evaluate(() => window.opened), true);

    // Swap to a public page after the precondition, without a real timeout.
    const interrupted = {
      async evaluate(fn) {
        const result = await page.evaluate(fn);
        if (result === false) await page.setContent(form);
        return result;
      },
      locator() { throw Error('fixture: navigation interrupted'); }
    };
    await assert.rejects(openSettingsForLogout(interrupted, errors), /login-visible:during-settings/);
    await page.setContent('<main>Private</main>');
    interrupted.evaluate = page.evaluate.bind(page);
    await assert.rejects(openSettingsForLogout(interrupted, errors), /fixture: navigation interrupted/);
    console.log('Logout offline: 4 controls passed');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
