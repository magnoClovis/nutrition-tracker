'use strict';

// Offline A/B contract. Synthetic DOM and storage only, no server or account.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const prepareThemes = require('../tests/smoke/ui-field-preparation.cjs');

async function measure(browser, name, width, combine) {
  const page = await browser.newPage({ viewport: { width, height: 850 } });
  try {
    let loads = 0;
    let sessions = 0;
    await page.route('**/*', route => {
      if (route.request().url() !== 'https://fields.invalid/') return route.abort();
      loads++;
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
        <script>
          window.storage = { async set(key, value) {
            sessionStorage.setItem(key, value);
            sessionStorage.writes = String(Number(sessionStorage.writes || 0) + 1);
          }};
          document.documentElement.dataset.theme = localStorage.appThemePreference || 'dark';
          document.documentElement.lang = sessionStorage.language || 'es';
        </script>` });
    });
    await page.goto('https://fields.invalid/');
    const options = { combine, defaultDarkFlag: name !== 'temporal' };
    if (name === 'metrics') options.session = async p => {
      assert.equal(await p.locator('html').getAttribute('lang'), 'pt');
      sessions++;
    };
    const setTheme = await prepareThemes(page, options);
    const themes = name === 'search' ? ['light', 'dark'] : ['light', 'dark', 'light', 'dark'];
    for (const [index, theme] of themes.entries()) {
      if (name !== 'search') await page.setViewportSize(index < 2
        ? { width: 1280, height: 850 } : { width: 390, height: 844 });
      await setTheme(theme);
      assert.deepEqual(await page.evaluate(() => [
        document.documentElement.lang, localStorage.appLang, sessionStorage.writes,
        localStorage.appDarkMode, localStorage.appThemePolicyVersion,
        localStorage.getItem('appThemeDefaultDarkV1')
      ]), ['pt', 'pt', '1', String(theme === 'dark'), '2', name === 'temporal' ? null : '1']);
    }
    assert.equal(sessions, name === 'metrics' ? 1 : 0);
    const combined = combine ?? ((process.env.TROFIA_CI_FIELD_PREP ?? 'combined') === 'combined');
    assert.equal(loads - 1, themes.length + Number(!combined));
    return loads - 1;
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch();
  try {
    for (const width of [1280, 390]) {
      for (const name of ['search', 'quantity', 'temporal', 'metrics']) {
        const original = await measure(browser, name, width, false);
        const combined = await measure(browser, name, width, true);
        const selected = await measure(browser, name, width, undefined);
        assert.equal(selected, (process.env.TROFIA_CI_FIELD_PREP ?? 'combined') === 'combined' ? combined : original);
        console.log(width, name, original, combined);
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
