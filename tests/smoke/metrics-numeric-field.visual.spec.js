const { test, expect } = require('./app-check-fixture');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage,
} = require('./test-credentials');
const {
  clickByTutorialKeyOrText,
  dismissTutorialIfVisible,
  expectNoCriticalErrors,
  interceptOptionalExternalApis,
  openApp,
  setAppLanguage,
} = require('./test-helpers');

test.describe('authenticated Metrics weigh-in visual contract', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });

  // Keep the original loading assertions. On failure, distinguish a late
  // hydration from an overlay whose animation did not finish in Chromium.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const times = {};
      window.__metricsBootTimes = times;
      const observer = new MutationObserver(() => {
        const phase = document.documentElement?.dataset.bootstrapPhase;
        if (phase === 'daily-hydration' || phase === 'daily-ready-timeout' || phase === 'splash-hide') {
          times[phase] ??= Math.round(performance.now());
        }
        const layer = document.getElementById('loading');
        if (layer?.classList.contains('is-ready')) times.ready ??= Math.round(performance.now());
        if (times.ready != null && !layer) observer.disconnect();
      });
      observer.observe(document, { subtree: true, childList: true, attributes: true,
        attributeFilter: ['class', 'data-bootstrap-phase'] });
    });
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status === testInfo.expectedStatus || page.isClosed()) return;
    const snapshot = await page.evaluate(() => {
      const layer = document.getElementById('loading');
      const fade = layer?.getAnimations().find(a => a.animationName === 'brandFade');
      const t = window.__metricsBootTimes || {};
      return {
        elapsed: Math.round(performance.now()), hidden: document.hidden, loading: !!layer,
        hydration: t['daily-hydration'], fallback: t['daily-ready-timeout'],
        requested: t['splash-hide'], ready: t.ready,
        fadeRunning: fade?.playState === 'running', fadeTime: Math.round(fade?.currentTime ?? -1),
      };
    }).catch(() => null);
    if (snapshot) console.log('metrics-bootstrap-ms', JSON.stringify(snapshot));
  });

  // The public sign-in screen also has a theme and no loading indicator.
  // Wait for the restored session before writing preferences or using the tabs.
  async function waitForMetricsSession(page) {
    await page.waitForFunction(() => (
      typeof window.fbIsLoggedIn === 'function' && window.fbIsLoggedIn()
    ));
  }

  async function setTheme(page, theme) {
    await page.evaluate(nextTheme => {
      localStorage.setItem('appThemeDefaultDarkV1', '1');
      localStorage.setItem('appDarkMode', String(nextTheme === 'dark'));
      localStorage.setItem('appThemePolicyVersion', '2');
      localStorage.setItem('appThemePreference', nextTheme);
    }, theme);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await dismissTutorialIfVisible(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  }

  async function openTracking(page, metricsLabel = /M.tricas/i) {
    await waitForMetricsSession(page);
    await clickByTutorialKeyOrText(page, 'tab-metricas', metricsLabel);
    const logWeighIn = page.locator('[data-tutorial="metrics-measures"]');
    await expect(logWeighIn).toBeVisible();
    return { logWeighIn, measures: page.locator('.mw-sheet') };
  }

  test('uses the approved keypad for frequent body measurements in every viewport and theme', async ({ page }) => {
    test.setTimeout(150000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    await waitForMetricsSession(page);
    await setAppLanguage(page, 'pt');
    await waitForMetricsSession(page);

    const cases = [
      [{ width: 1280, height: 850 }, 'light'],
      [{ width: 1280, height: 850 }, 'dark'],
      [{ width: 390, height: 844 }, 'light'],
      [{ width: 390, height: 844 }, 'dark'],
    ];

    for (const [viewport, theme] of cases) {
      await page.setViewportSize(viewport);
      await setTheme(page, theme);
      const { logWeighIn, measures } = await openTracking(page);
      await logWeighIn.click();
      await expect(measures).toBeVisible();
      await expect(measures.getByRole('heading', {name:'Registrar pesagem'})).toBeVisible();
      await expect(measures.locator('.mw-fields button')).toHaveCount(4);
      await expect(measures.locator('input[type="number"]:visible')).toHaveCount(0);
      for (const id of ['metrics-weight', 'metrics-body-fat', 'metrics-waist', 'metrics-muscle-mass']) {
        await expect(page.locator(`#${id}-trigger`)).toBeVisible();
      }
      const trigger = measures.locator('#metrics-weight-trigger');
      const keypadValue = measures.locator('.mw-value');
      await expect(keypadValue).toHaveAttribute('data-state', 'neutral');
      await expect(measures.locator('.mw-save')).toBeDisabled();
      const styles = await measures.evaluate(sheet => {
        const app = getComputedStyle(document.querySelector('[data-app-main="metricas"]'));
        return {
          radius:getComputedStyle(sheet).borderTopLeftRadius,
          transform:app.transform, animation:app.animationName,
          tile:getComputedStyle(sheet.querySelector('[aria-pressed=true]')).backgroundColor,
          key:getComputedStyle(sheet.querySelector('[data-numeric-keypad-grid] button')).backgroundColor,
          value:getComputedStyle(sheet.querySelector('.mw-value')).backgroundColor,
          height:sheet.querySelector('.mw-save').offsetHeight,
          width:sheet.scrollWidth, viewport:sheet.clientWidth,
          page:document.documentElement.scrollWidth, client:document.documentElement.clientWidth
        };
      });
      expect(styles.radius).toBe('28px');
      expect(styles.transform).toBe('none');
      expect(styles.animation).toBe('none');
      expect(styles.width).toBe(styles.viewport);
      expect(styles.page).toBe(styles.client);
      expect(styles.height).toBe(50);
      expect(styles.tile).toBe(theme==='light'?'rgb(234, 243, 222)':'rgb(23, 52, 4)');
      expect(styles.key).toBe(theme==='light'?'rgb(241, 239, 232)':'rgb(38, 38, 36)');
      expect(styles.value).toBe('rgba(0, 0, 0, 0)');
      await measures.locator('button[aria-label="0"]').click();
      await expect(measures.locator('.mw-save')).toBeDisabled();
      await measures.locator('[data-numeric-keypad-backspace]').click();
      for (const digit of ['7', '2']) {
        await page.getByRole('button', { name: digit, exact: true }).click();
      }
      await page.locator('[data-numeric-keypad-decimal="true"]').click();
      await page.getByRole('button', { name: '5', exact: true }).click();
      await expect(keypadValue).toHaveAttribute('data-state', 'valid');
      await expect(measures.locator('.mw-save')).toBeEnabled();
      await measures.locator('[data-numeric-keypad]').press('Enter');
      await expect(measures).toBeVisible();
      await expect(trigger).toContainText('72,5');
      await expect(trigger).toContainText('kg');
      await measures.locator('#metrics-waist-trigger').click();
      await expect(trigger).toContainText('72,5');
      await measures.locator('.mw-handle').click();
      await expect(measures).toHaveCount(0);
    }

    await expectNoCriticalErrors(errors);
  });

  test('takes measurement keypad copy from PT, EN, and ES app language', async ({ page }) => {
    test.setTimeout(90000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    await waitForMetricsSession(page);
    const languages = [
      { code: 'pt', metrics: /M.tricas/i, title: 'Gordura', invalid: 'Informe um valor entre 1 e 70%.' },
      { code: 'en', metrics: /Metrics/i, title: 'Body fat', invalid: 'Enter a value between 1 and 70%.' },
      { code: 'es', metrics: /M.tricas/i, title: 'Grasa', invalid: 'Indica un valor entre 1 y 70%.' },
    ];

    for (const language of languages) {
      await setAppLanguage(page, language.code);
      const { logWeighIn } = await openTracking(page, language.metrics);
      await logWeighIn.click();
      const field=page.locator('#metrics-body-fat-trigger');
      await expect(field).toContainText(language.title);
      await field.click();
      for (const digit of ['7','5']) await page.locator(`.mw-sheet button[aria-label="${digit}"]`).click();
      await expect(page.locator('.mw-hint')).toHaveText(language.invalid);
      await expect(page.locator('.mw-save')).toBeDisabled();
      await page.locator('.mw-handle').click();
      await expect(page.locator('.mw-sheet')).toHaveCount(0);
    }

    await expectNoCriticalErrors(errors);
  });
});
