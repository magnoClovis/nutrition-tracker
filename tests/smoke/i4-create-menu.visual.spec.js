const { test, expect } = require('./app-check-fixture');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage,
} = require('./test-credentials');
const {
  dismissTutorialIfVisible,
  expectNoCriticalErrors,
  interceptOptionalExternalApis,
  openApp,
  setAppLanguage,
} = require('./test-helpers');

test.describe('I4-A Diary creation menu', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);

  async function openAuthenticatedDiary(page) {
    const errors = await openApp(page);
    await require('./auth-retry.cjs').initialSession(page, async current => {
      await current.waitForFunction(() => {
        if (document.querySelector('input[type="password"]')?.getClientRects().length)
          throw new Error('i4-login-visible-before-language');
        return window.fbIsLoggedIn?.() && typeof window.storage?.set === 'function';
      });
    });
    return errors;
  }

  async function openCreateMenu(page) {
    await dismissTutorialIfVisible(page);
    const addButton = page.locator(
      '[data-tutorial="open-log-sheet"]:visible'
    ).first();
    await expect(addButton).toBeVisible();
    await addButton.evaluate(button => button.click());
    const menu = page.locator('[data-diary-create-menu]:visible');
    await expect(menu).toBeVisible();
    await menu.evaluate(async node => {
      await Promise.all(node.getAnimations().map(animation => animation.finished));
    });
    return menu;
  }

  test('uses the approved responsive menu in light and dark modes', async ({ page }) => {
    test.setTimeout(60000);
    await interceptOptionalExternalApis(page);
    const errors = await openAuthenticatedDiary(page);
    await setAppLanguage(page, 'pt');

    for (const theme of ['light', 'dark']) {
      await page.evaluate(nextTheme => {
        localStorage.setItem('appThemePolicyVersion', '2');
        localStorage.setItem('appThemePreference', nextTheme);
      }, theme);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });

      const menu = await openCreateMenu(page);
      const mobile = page.viewportSize().width < 1024;
      await expect(menu).toHaveAttribute('data-diary-create-menu', mobile ? 'sheet' : 'popover');
      const labels = ['Tirar uma foto', 'Buscar na despensa', 'Ler código de barras', 'Descrever refeição', 'Entrada manual'];
      const options = menu.locator('[data-create-menu-option]');
      await expect(options).toHaveCount(labels.length);
      for (const [i, label] of labels.entries()) {
        await expect(options.nth(i)).toBeVisible();
        await expect(options.nth(i)).toContainText(label);
      }

      const layout = await menu.evaluate(node => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return {
          bottom: Math.round(rect.bottom),
          position: style.position,
          radius: style.borderTopLeftRadius,
          scrollWidth: document.documentElement.scrollWidth,
          viewportHeight: window.innerHeight,
          viewportWidth: document.documentElement.clientWidth,
          variant: node.getAttribute('data-diary-create-menu'),
        };
      });
      expect(layout.position).toBe('fixed');
      expect(layout.scrollWidth).toBe(layout.viewportWidth);
      if (layout.variant === 'sheet') {
        expect(layout.variant).toBe('sheet');
        expect(layout.radius).toBe('28px');
        const photo = menu.locator('[data-create-menu-option="image"]');
        await expect(photo).toHaveCSS('background-color', theme === 'dark' ? 'rgb(120, 171, 60)' : 'rgb(99, 153, 34)');
        await expect(photo).toHaveCSS('border-radius', '22px');
        for (const route of ['manual', 'barcode', 'describe']) {
          const card = menu.locator(`[data-create-menu-option="${route}"]`);
          await expect(card).toHaveCSS('flex-direction', 'column');
          await expect(card).toHaveCSS('border-radius', '20px');
        }
        expect(Math.abs(layout.viewportHeight - layout.bottom)).toBeLessThanOrEqual(1);
      } else {
        expect(layout.variant).toBe('popover');
        expect(layout.radius).toBe('28px');
      }

      await menu.locator('[data-create-menu-close]').click();
      await expect(menu).toHaveCount(0);
    }

    await expectNoCriticalErrors(errors);
  });

  test('takes all visible copy from PT, EN, and ES and routes manual creation', async ({ page }) => {
    test.setTimeout(60000);
    await interceptOptionalExternalApis(page);
    const errors = await openAuthenticatedDiary(page);
    const languages = [
      ['pt', 'Registrar alimento', 'Buscar na despensa'],
      ['en', 'Log food', 'Search pantry'],
      ['es', 'Registrar alimento', 'Buscar en la despensa'],
    ];

    for (const [language, mobileTitle, manualLabel] of languages) {
      await setAppLanguage(page, language);
      const menu = await openCreateMenu(page);
      await expect(menu.getByRole('heading', { name: mobileTitle, exact: true })).toBeVisible();
      await expect(menu.getByText(manualLabel, { exact: true })).toBeVisible();
      await menu.locator('[data-create-menu-option="manual"]').click();
      await expect(page.locator('[data-app-main="adicionar"]:visible')).toBeVisible();
      await page.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-close]').click();
    }

    await expectNoCriticalErrors(errors);
  });
});
