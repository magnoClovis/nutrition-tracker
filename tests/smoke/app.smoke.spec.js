const { test, expect } = require('./app-check-fixture');
const {
  clickByTutorialKeyOrText,
  clickFirstButtonMatching,
  dismissTutorialIfVisible,
  expectNoCriticalErrors,
  fillProgressiveRegistration,
  interceptOptionalExternalApis,
  openApp,
  setAppLanguage,
  setDateFieldValue
} = require('./test-helpers');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage
} = require('./test-credentials');

test.afterEach(async ({ request }) => {
  await request.get('/index.html').catch(() => {});
});

test.describe('public boot and login screen', () => {
  test('boots without startup errors and renders login controls', async ({ page }) => {
    const errors = await openApp(page);

    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /Entrar|Sign in/i }).last()).toBeVisible();

    await expectNoCriticalErrors(errors);
  });

  const loginLanguages = [
    { code: 'PT', button: /🇧🇷\s+PT$/, forgot: /Esqueci minha senha/i },
    { code: 'EN', button: /🇺🇸\s+EN$/, forgot: /Forgot password/i },
    { code: 'ES', button: /🇪🇸\s+ES$/, forgot: /Olvidé mi contraseña/i }
  ];

  for (const language of loginLanguages) {
    test(`language toggle persists ${language.code} login copy after reload`, async ({ page }) => {
      const errors = await openApp(page);
      const languageButton = page.getByRole('button', { name: language.button });

      await expect(languageButton).toBeVisible();
      await languageButton.click();
      await expect(page.getByRole('button', { name: language.forgot })).toBeVisible();

      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
      await expect(page.getByRole('button', { name: language.forgot })).toBeVisible();
      await expect(page.getByRole('button', { name: language.button })).toBeVisible();

      await expectNoCriticalErrors(errors);
    });
  }

  test('migrates once to light and preserves dark and system choices after reload', async ({ page }) => {
    const errors = await openApp(page);

    await page.evaluate(() => {
      localStorage.setItem('appDarkMode', 'true');
      localStorage.setItem('appThemeDefaultDarkV1', '1');
      localStorage.removeItem('appThemePolicyVersion');
      localStorage.removeItem('appThemePreference');
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('appThemePolicyVersion'))).toBe('2');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('appThemePreference'))).toBe('light');

    await page.evaluate(() => localStorage.setItem('appThemePreference', 'dark'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => localStorage.setItem('appThemePreference', 'system'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await expectNoCriticalErrors(errors);
  });

  test('persists the explicit public light and dark choice before authentication', async ({ page }) => {
    const errors = await openApp(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: /Usar tema escuro|Use dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('appThemePreference'))).toBe('dark');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: /Usar tema claro|Use light theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expectNoCriticalErrors(errors);
  });

  test('password recovery validates an empty email instead of failing silently', async ({ page }) => {
    const errors = await openApp(page);

    await page.getByRole('button', { name: /Esqueci minha senha|Forgot password/i }).click();

    await expect(page.getByText(/Digite seu e-mail|Enter your email/i)).toBeVisible();

    await expectNoCriticalErrors(errors);
  });

  test('toggles password visibility without changing the entered value', async ({ page }) => {
    const errors = await openApp(page);
    const passwordInput = page.locator('input[autocomplete="current-password"]');
    const visibilityButton = page.getByTestId('password-visibility');

    await passwordInput.fill('Secret123!');
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await expect(visibilityButton).toHaveAttribute('aria-label', 'Mostrar senha');

    await visibilityButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await expect(passwordInput).toHaveValue('Secret123!');
    await expect(visibilityButton).toHaveAttribute('aria-label', 'Ocultar senha');

    await visibilityButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await expect(passwordInput).toHaveValue('Secret123!');
    await expectNoCriticalErrors(errors);
  });

  test('blocks login while the account email is unverified', async ({ page }) => {
    const errors = await openApp(page);

    await page.evaluate(() => {
      window.fbSignIn = async (email) => localStorage.setItem('fb_email', email);
      window.fbCheckEmailVerified = async () => false;
      window.verificationRequests = 0;
      window.fbSendVerificationEmail = async () => { window.verificationRequests++; };
    });
    await page.locator('input[type="email"]').fill('pending@example.com');
    await page.locator('input[type="password"]').fill('secret123');
    await page.getByRole('button', { name: /Entrar|Sign in/i }).last().click();

    await expect(page.getByText(/Verifique seu email|Verify your email/i).first()).toBeVisible();
    await expect(page.getByRole('status')).toContainText(/Pedido de envio aceito|Request accepted/i);
    expect(await page.evaluate(() => window.verificationRequests)).toBe(1);
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expectNoCriticalErrors(errors);
  });

  test('does not claim verification email delivery when Firebase rejects it', async ({ page }) => {
    const errors = await openApp(page);

    await page.evaluate(() => {
      window.fbSignUp = async () => {};
      window.fbUpdateProfile = async () => {};
      window.fbSet = async () => {};
      window.fbSendVerificationEmail = async () => { throw new Error('EMAIL_DELIVERY_FAILED'); };
    });
    await page.getByRole('button', { name: /Criar conta|Create account/i }).first().click();
    await fillProgressiveRegistration(page, {email:'new@example.com',name:'New User',birthDate:'1990-01-01'});
    await page.getByRole('button', { name: /Criar conta|Create account/i }).last().click();

    await expect(page.getByRole('status')).toContainText(/Não foi possível confirmar o envio|Could not confirm the request/i);
    await expect(page.getByText(/EMAIL_DELIVERY_FAILED|Pedido de envio aceito|Request accepted/)).toHaveCount(0);
    await expect(page.getByText(/Enviamos um link|We sent a verification link/i)).toHaveCount(0);
    await expectNoCriticalErrors(errors);
  });
});

test.describe('authenticated app smoke tests', () => {
  test.skip(
    !hasCredentials,
    missingCredentialsMessage
  );
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);
  test.beforeEach(async ({ page }) => interceptOptionalExternalApis(page));

  for (const language of [
    { name: 'Portuguese', code: 'pt', diary: /Di.rio/i, pantry: /Alimentos/i, week: /Semana/i, metrics: /M.tricas/i, metricText: /Progresso/ },
    { name: 'English', code: 'en', diary: /Diary/i, pantry: /Foods|Pantry/i, week: /Week/i, metrics: /Metrics/i, metricText: /Progress/ },
    { name: 'Spanish', code: 'es', diary: /Diario/i, pantry: /Alimentos/i, week: /Semana/i, metrics: /M.tricas/i, metricText: /Progreso/ }
  ]) {
    for (const tab of [
      { key: 'diary', tutorial: 'tab-diario', label: language.diary, screen: '[data-screen="diario"]' },
      { key: 'foods', tutorial: 'tab-despensa', label: language.pantry, screen: '[data-screen="despensa"]' },
      { key: 'week', tutorial: 'tab-semana', label: language.week, screen: '[data-screen="semana"]' },
      { key: 'metrics', tutorial: 'tab-metricas', label: language.metrics, screen: '[data-screen="metricas"]', content: language.metricText }
    ]) {
      test(`opens the ${tab.key} tab in ${language.name}`, async ({ page },info) => {
        // Navigation uses the device locale of this restored session. Keep
        // language-switch and persistence tests on their real reload paths.
        await page.addInitScript(code => {
          if (window === window.top && location.pathname.endsWith('/index.html')) {
            localStorage.setItem('appLang', code);
          }
        }, language.code);
        const errors = await require('./ci-preparation.cjs').openNavigation(
          page,openApp,info,process.env.TROFIA_NAV_PREPARATION);
        expect(await page.evaluate(() => localStorage.getItem('appLang'))).toBe(language.code);
        // PT and ES share three labels. The diary accent distinguishes them.
        await expect(page.locator('[data-tutorial="tab-diario"]:visible'))
          .toHaveText({ pt: 'Diário', en: 'Diary', es: 'Diario' }[language.code]);
        await expect(page.locator(`[data-tutorial="${tab.tutorial}"]:visible`)).toHaveAccessibleName(tab.label);
        await clickByTutorialKeyOrText(page, tab.tutorial, tab.label);
        await dismissTutorialIfVisible(page);
        await expect(page.locator(tab.screen)).toBeVisible({ timeout: 10000 });
        if (tab.content) await expect(page.locator(tab.screen)).toContainText(tab.content);

        await expectNoCriticalErrors(errors);
      });
    }
  }

  test('validates each Metrics section independently', async ({ page }) => {
    const errors = await openApp(page);
    await setAppLanguage(page, 'pt');
    await clickByTutorialKeyOrText(page, 'tab-metricas', /M.tricas/i);

    await expect(page.getByRole('tab', { name: 'Progresso', exact: true })).toBeVisible();
    await expect(page.locator('[data-tutorial="metrics-measures"]')).toBeVisible();
    await expect(page.locator('[data-tutorial="metrics-current"]')).toBeVisible();
    const picker = page.locator('.mj-picker');
    const original = await page.locator('.mj-periods [aria-pressed=true]').innerText();
    const next = original === '1M' ? '3M' : '1M';
    const period = label => page.locator('.mj-periods').getByText(label, { exact: true });
    const toggle = id => picker.locator('.mj-choice.' + id);
    const open = () => page.locator('.mj-shown').click();
    const done = () => picker.getByRole('button', { name: 'Pronto' }).click();
    await open();
    const before = await picker.locator('.mj-choice').evaluateAll(rows => rows.map(row => row.getAttribute('aria-checked')));
    let scenarioError;
    try {
      for (const id of ['weight', 'bmr']) {
        if (await toggle(id).getAttribute('aria-checked') === 'false') await toggle(id).click();
      }
      await done();
      await period(next).click();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.fbIsLoggedIn?.() && window._exportData?.todaySnapshot?.ready);
      await expect(page.locator('#loading')).toHaveCount(0);
      await dismissTutorialIfVisible(page);
      await clickByTutorialKeyOrText(page, 'tab-metricas', /M.tricas/i);
      await expect(period(next)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('[data-tutorial="weight-chart"]')).toBeVisible();
      await expect(page.locator('[data-tutorial="bmr-chart"]')).toBeVisible();
    } catch (error) {
      scenarioError = error;
    }
    try {
      if (!await page.locator('.mj-shown').isVisible()) {
        await dismissTutorialIfVisible(page);
        await clickByTutorialKeyOrText(page, 'tab-metricas', /M.tricas/i);
      }
      if (!(await picker.isVisible())) await open();
      for (const [i, checked] of before.entries()) {
        const row = picker.locator('.mj-choice').nth(i);
        if (await row.getAttribute('aria-checked') !== checked) await row.click();
      }
      await done();
      await period(original).click();
    } catch (cleanupError) {
      if (!scenarioError) throw cleanupError;
      throw new AggregateError([scenarioError, cleanupError], 'Metrics scenario and preference restoration failed', { cause: scenarioError });
    }
    if (scenarioError) throw scenarioError;
    await expect(page.locator('[data-tutorial="body-composition"]')).toBeVisible();
    await expect(page.locator('[data-tutorial="metrics-progress"]')).toBeVisible();

    await page.getByRole('tab', { name: 'Metas', exact: true }).click();
    await expect(page.locator('[data-tutorial="nutrition-profile"]')).toBeVisible();
    await expect(page.locator('[data-tutorial="metrics-target-summary"]')).toBeVisible();
    await expect(page.locator('[data-tutorial="metrics-measures"]')).toBeHidden();

    await expectNoCriticalErrors(errors);
  });

  test('opens settings and backup modal', async ({ page }) => {
    const errors = await openApp(page);

    await clickByTutorialKeyOrText(page, 'menu-settings', /Settings|Configura/i);
    // The restored session may use any supported language. The Spanish
    // menu label differs from the title of the backup screen.
    await clickFirstButtonMatching(page, /Backup e restaurar|Backup & restore|Copia y restauración/i);
    await expect(page.getByRole('heading', {
      level: 2, name: /^(Backup e restaurar|Backup & restore|Backup y restauración)$/i
    })).toBeVisible();

    await expectNoCriticalErrors(errors);
  });

  test('uses the system theme from Settings and preserves it after reload', async ({ page }) => {
    const errors = await openApp(page);
    await setAppLanguage(page, 'pt');
    await clickByTutorialKeyOrText(page, 'menu-settings', /Settings|Configura/i);
    await clickFirstButtonMatching(page, /Configura/i);

    await page.getByRole('button', { name: 'Sistema', exact: true }).click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('appThemePreference'))).toBe('system');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expectNoCriticalErrors(errors);
  });

  test('signs out and returns to the login screen', async ({ page }) => {
    const errors = await openApp(page);

    await require('./logout-precondition.cjs').openSettingsForLogout(page, errors);
    await clickFirstButtonMatching(page, /Sair|Sign out|Log out|Cerrar sesión/i);

    await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Entrar|Sign in/i }).last()).toBeVisible();

    await expectNoCriticalErrors(errors);
  });
});
