'use strict';

const { expect } = require('@playwright/test');
const { dismissTutorialIfVisible, setAppLanguage } = require('./test-helpers');

// Per scenario, never shared across pages. Locale tests keep their own reloads.
module.exports = async function prepareThemes(page, {
  defaultDarkFlag = true,
  session,
  combine = (process.env.TROFIA_CI_FIELD_PREP ?? 'combined') === 'combined',
} = {}) {
  async function preparePortuguese() {
    await setAppLanguage(page, 'pt');
    if (session) await session(page);
  }

  if (!combine) await preparePortuguese();
  let first = true;
  return async function setTheme(theme) {
    await page.evaluate(({ theme, defaultDarkFlag }) => {
      if (defaultDarkFlag) localStorage.setItem('appThemeDefaultDarkV1', '1');
      localStorage.setItem('appDarkMode', String(theme === 'dark'));
      localStorage.setItem('appThemePolicyVersion', '2');
      localStorage.setItem('appThemePreference', theme);
    }, { theme, defaultDarkFlag });

    if (combine && first) {
      // The language helper persists PT, reloads and asserts splash removal.
      await preparePortuguese();
    } else {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
      await dismissTutorialIfVisible(page);
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    first = false;
  };
};
