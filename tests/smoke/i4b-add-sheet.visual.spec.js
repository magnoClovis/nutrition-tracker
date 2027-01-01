const {
  test,
  expect,
  installCiAppCheckForContext,
} = require('./app-check-fixture');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage,
} = require('./test-credentials');
const {
  reviewDishDescription,
  dismissTutorialIfVisible,
  expectNoCriticalErrors,
  selectEarlierDiaryDate,
  interceptOptionalExternalApis,
  openApp,
  setAppLanguage,
} = require('./test-helpers');

test.describe('I4-B Add sheet orchestration', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);

  async function openIsolatedApp(browser, baseURL, viewport, firstReader = false) {
    const context = await browser.newContext({
      baseURL,
      viewport,
      storageState: AUTH_STATE_PATH,
    });
    await installCiAppCheckForContext(context);
    const page = await context.newPage();
    await interceptOptionalExternalApis(page);
    if (firstReader) require('./auth-retry.cjs').track(page, test.info(), AUTH_STATE_PATH, AUTH_STATE_PATH);
    try {
      const errors = await openApp(page);
      await dismissTutorialIfVisible(page);
      return { context, errors, page };
    } catch (error) {
      await context.close();
      throw error;
    }
  }

  async function openManualAdd(page, route = 'manual', action) {
    await dismissTutorialIfVisible(page);
    const addButton = action ?? page.locator('[data-tutorial="open-log-sheet"]:visible').first();
    await expect(addButton).toBeVisible();
    if (action) await addButton.click();
    else await addButton.evaluate(button => button.click());
    const createMenu = page.locator('[data-diary-create-menu]:visible');
    await expect(createMenu).toBeVisible();
    await createMenu.locator(`[data-create-menu-option="${route}"]`).click();
    const sheet = page.locator('[data-app-main="adicionar"]:visible');
    await expect(sheet).toBeVisible();
    return sheet;
  }

  async function readDailyLog(page, date) {
    return page.evaluate(async civilDate => {
      if (!window.fbIsLoggedIn?.()) throw new Error('Diary snapshot requires a session');
      let log;
      if (typeof window.storage.readDailyStateCompatible === 'function') {
        const state = await window.storage.readDailyStateCompatible(civilDate);
        log = state?.log;
      } else {
        const result = await window.storage.get(`log_v2_${civilDate}`);
        log = result == null ? {} : JSON.parse(result.value);
      }
      if (!window.fbIsLoggedIn?.() || !log || typeof log !== 'object' || Array.isArray(log) ||
          !Object.values(log).every(Array.isArray)) throw new Error('Diary snapshot unavailable');
      return log;
    }, date);
  }

  async function replaceDailyLog(page, date, log) {
    await page.evaluate(async ([civilDate, value]) => {
      if (!window.fbIsLoggedIn?.()) throw new Error('Diary write requires a session');
      if (typeof window.storage.replaceDailyAggregate === 'function') {
        await window.storage.replaceDailyAggregate('meal', civilDate, JSON.stringify(value));
        return;
      }
      await window.storage.set(`log_v2_${civilDate}`, JSON.stringify(value));
    }, [date, log]);
  }

  async function replaceAndConfirmInNewContext(browser, baseURL, writer, replacements) {
    // Keep the original authenticated context alive until both dates are restored.
    const failures = [];
    for (const replacement of replacements) {
      try {
        await replaceDailyLog(writer.page, replacement.date, replacement.log);
      } catch {
        failures.push(replacement.date);
      }
    }
    if (failures.length) throw new Error('Diary write failed for ' + failures.length + ' date(s)');
    const verifier = await openIsolatedApp(browser, baseURL);
    try {
      for (const replacement of replacements) {
        const actual = await readDailyLog(verifier.page, replacement.date);
        expect(require('node:util').isDeepStrictEqual(actual, replacement.log), 'Exact diary snapshot').toBe(true);
      }
      await expectNoCriticalErrors(verifier.errors);
    } finally {
      await verifier.context.close();
    }
  }

  test('RV-11 keeps the draft on return and reviews the estimate before logging', async ({ page }) => {
    await interceptOptionalExternalApis(page, { legacyDish: true });
    const errors = await openApp(page);
    const setTheme = await require('./ui-field-preparation.cjs')(page, {defaultDarkFlag:false});
    for (const theme of ['light', 'dark']) {
      await setTheme(theme);
      const sheet = await openManualAdd(page, 'describe');
      await expect(page.locator('[data-app-header][data-active-tab="diario"][inert]')).toHaveCount(1);
      const draft = sheet.locator('#dish-description');
      await expect(draft).toHaveValue('');
      await expect(draft).toHaveCSS('height', '120px');
      await expect(sheet.locator('[data-add-orchestration-header]')).toHaveCount(0);
      await draft.fill('Arroz '.repeat(80));
      await sheet.locator('.description-hints button').first().click();
      const value = 'Arroz '.repeat(80).trim() + ', cerca de 1 prato';
      await expect(draft).toHaveValue(value);
      await sheet.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-option="describe"]').click();
      await expect(draft).toHaveValue(value);
      await reviewDishDescription(page);
      await expect(sheet.locator('[data-estimate-field="dishName"]')).toHaveValue('Rice');
      await sheet.getByRole('button', { name: 'Editar descrição', exact: true }).click();
      await expect(draft).toHaveValue('Rice 120 g');
      await draft.press('Escape');
      await page.locator('[data-create-menu-close]').click();
    }
    await expectNoCriticalErrors(errors);
  });

  test('keeps destination, time, repeat and manual entry in the approved sheet hierarchy', async ({ page }) => {
    test.setTimeout(90000);
    await interceptOptionalExternalApis(page, { legacyDish: true });
    const errors = await openApp(page);

    for (const [language, copy] of [
      ['pt', ['Adicionar alimento', 'Para', 'Agora', 'Entrada manual']],
      ['en', ['Add food', 'To', 'Now', 'Manual entry']],
      ['es', ['Añadir alimento', 'Para', 'Ahora', 'Entrada manual']],
    ]) {
      await setAppLanguage(page, language);
      const sheet = await openManualAdd(page, 'describe');
      await reviewDishDescription(page);
      const header = sheet.locator('[data-add-orchestration-header]');
      await expect(header).toBeVisible();
      await expect(header).toContainText(copy[0]);
      await expect(header.locator('[data-add-destination-prefix]')).toHaveText(copy[1]);
      await expect(header.locator('[data-add-time-chip]')).toContainText(copy[2]);
      await expect(sheet.locator('[data-add-repeat-recent]')).toBeVisible();
      await expect(sheet.locator('[data-add-manual-entry]')).toContainText(copy[3]);

      await header.locator('[data-add-time-chip]').click();
      await expect(header.locator('[data-meal-time-control="open"]')).toBeVisible();
      await expect(page.locator('input[type="time"]')).toHaveCount(0);
      await sheet.locator('[data-add-close]').click();
      await expect(sheet).toHaveCount(0);
      await expect(page.locator('[data-app-main="diario"]:visible')).toBeVisible();
    }

    await expectNoCriticalErrors(errors);
  });

  test('uses a bottom sheet on mobile and a bounded surface on desktop', async ({ page }) => {
    test.setTimeout(60000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    await setAppLanguage(page, 'pt');

    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1280, height: 850 },
    ]) {
      await page.setViewportSize(viewport);
      // React replaces the navigation button with the desktop meal action on resize.
      const addAction = viewport.width < 1024
        ? page.locator('[data-diary-nav-add="true"]')
        : page.locator('.desktop-meals [data-diary-global-add] [data-tutorial="open-log-sheet"]');
      await expect(addAction).toBeVisible();
      await expect(addAction).toHaveAttribute('aria-expanded', 'false');
      const sheet = await openManualAdd(page, 'manual', addAction);
      await sheet.evaluate(node => Promise.all(
        node.getAnimations().map(animation => animation.finished.catch(() => undefined))
      ));
      const layout = await sheet.evaluate(node => {
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return {
          bottom: Math.round(rect.bottom),
          height: Math.round(rect.height),
          radius: style.borderTopLeftRadius,
          scrollWidth: document.documentElement.scrollWidth,
          viewportHeight: document.documentElement.clientHeight,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      expect(layout.radius).toBe('28px');
      expect(layout.scrollWidth).toBe(layout.viewportWidth);
      if (viewport.width <= 720) {
        expect(Math.abs(layout.viewportHeight - layout.bottom)).toBeLessThanOrEqual(1);
        await expect(sheet.locator('[data-search-tray]')).toBeVisible();
        await expect(sheet.locator('[data-add-orchestration-header]')).toHaveCount(0);
        await expect(sheet.locator('.tray-filters button')).toHaveCount(3);
        await expect(sheet.locator('.tray-foot button')).toBeDisabled();
        expect(layout.height).toBeLessThanOrEqual(Math.ceil(layout.viewportHeight * 0.95) + 1);
      }
      await sheet.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-close]').click();
    }

    await expectNoCriticalErrors(errors);
  });

  test('repeats a recent meal in one tap and undoes only the new entries', async ({ browser }, testInfo) => {
    test.setTimeout(90000);
    await exerciseRecentMeal(browser, testInfo.project.use.baseURL, false);
  });

  test('RV-09 persists destination and time in a fresh session', async ({ browser }, testInfo) => {
    test.setTimeout(90000);
    await exerciseRecentMeal(browser, testInfo.project.use.baseURL, true, testInfo.project.name === 'mobile-chromium');
  });

  async function exerciseRecentMeal(browser, baseURL, verifyPersistence, mobile = false) {
    const snapshotReader = await openIsolatedApp(browser, baseURL, undefined, true);
    try {
      await runWithWriter(snapshotReader, browser, baseURL, verifyPersistence, mobile);
    } finally {
      await snapshotReader.context.close();
    }
  }

  async function runWithWriter(snapshotReader, browser, baseURL, verifyPersistence, mobile) {
    const dates = await snapshotReader.page.evaluate(() => {
      const today = window.DateUtils.localToday();
      return Array.from({length: 14}, (_, i) => window.DateUtils.addCivilDays(today, -i - 1));
    });
    let sourceDate, targetDate, previousSource, previousTarget;
    if (verifyPersistence) {
      const empty = [];
      for (const date of dates) {
        const log = await readDailyLog(snapshotReader.page, date);
        if (!Object.values(log).flat().length) empty.push([date, log]);
        if (empty.length === 2) break;
      }
      expect(empty.length, 'Two unused dates required for the persistence fixture').toBe(2);
      [[sourceDate, previousSource], [targetDate, previousTarget]] = empty;
    } else {
      sourceDate = dates[10];
      targetDate = dates[11];
      [previousSource, previousTarget] = await Promise.all([
        readDailyLog(snapshotReader.page, sourceDate),
        readDailyLog(snapshotReader.page, targetDate),
      ]);
    }
    await expectNoCriticalErrors(snapshotReader.errors);
    const marker = `Repetição I4-B ${Date.now()}`;
    const entry = {
      id: `i4b-source-${Date.now()}`,
      name: marker,
      qty: 100,
      unit: 'g',
      protein: 12,
      kcal: 120,
      carbs: 18,
      fat: 3,
      fiber: 2,
      salt: 0.2,
      time: '08:00',
    };

    let fixturePrepared = false;
    let visualContext = null;
    try {
      fixturePrepared = true;
      await replaceAndConfirmInNewContext(
        browser,
        baseURL,
        snapshotReader,
        [
          {date: sourceDate, log: {'Café da manhã': [entry]}},
          {date: targetDate, log: {}},
        ]
      );

      visualContext = await openIsolatedApp(browser, baseURL, mobile ? {width: 396, height: 878} : undefined);
      const {page, errors} = visualContext;
      await setAppLanguage(page, 'pt');

      await selectEarlierDiaryDate(page, targetDate);

      await page.locator('[data-tutorial="open-log-sheet"]:visible').first().click();
      const menu = page.locator('[data-diary-create-menu]');
      await menu.locator('#log-destination-trigger').click();
      await menu.getByRole('option', {name: 'Almoço', exact: true}).click();
      const timeTrigger = menu.locator('#log-time-trigger');
      await timeTrigger.click();
      for (const [part, digits] of [['hour', '12'], ['minute', '35']]) {
        await menu.locator('[data-temporal-field-segment="' + part + '"] [data-temporal-field-value]').click();
        const keypad = menu.locator('[data-numeric-keypad]');
        for (const name of digits) await keypad.getByRole('button', { name, exact: true }).click();
        await keypad.locator('[data-numeric-keypad-confirm]').click();
      }
      await menu.locator('[data-temporal-field-confirm]').click();
      await expect(timeTrigger).toContainText('12:35');
      await menu.locator('.log-recent button').filter({hasText: marker}).click();
      await expect(menu).toBeHidden();
      await expect.poll(async () => {
        const current = await readDailyLog(page, targetDate);
        return Object.values(current).flat().filter(item => item.name === marker).length;
      }, {
        timeout: 30000,
      }).toBe(1);

      if (verifyPersistence) {
        const reader = await openIsolatedApp(browser, baseURL);
        try {
          const persisted = await readDailyLog(reader.page, targetDate);
          expect(Object.values(persisted).flat()).toHaveLength(1);
          expect(persisted['Almoço']).toMatchObject([{name: marker, time: '12:35', kcal: 120, qty: 100}]);
          expect(persisted['Almoço'][0].id).not.toBe(entry.id);
          await expectNoCriticalErrors(reader.errors);
          await expectNoCriticalErrors(errors);
        } finally {
          await reader.context.close();
        }
        return;
      }

      const notification = page.locator('[data-app-notification="action"]');
      await expect(notification).toContainText('Refeição repetida no Diário.');
      await notification.locator('[data-notification-action]').click();
      await expect.poll(async () => {
        const current = await readDailyLog(page, targetDate);
        return Object.values(current).flat()
          .filter(item => item.name === marker)
          .map(item => item.id);
      }, {
        timeout: 30000,
      }).toEqual([]);
      expect(Object.values(await readDailyLog(page, sourceDate)).flat()
        .filter(item => item.name === marker)
        .map(item => item.id)).toEqual([entry.id]);
      await expect(page.locator('[data-app-notification]')).toContainText('Repetição desfeita.');
      await expectNoCriticalErrors(errors);
    } finally {
      try {
        await visualContext?.context.close();
      } finally {
        if (fixturePrepared) {
          await replaceAndConfirmInNewContext(browser, baseURL, snapshotReader, [
            {date: sourceDate, log: previousSource},
            {date: targetDate, log: previousTarget},
          ]);
          await expectNoCriticalErrors(snapshotReader.errors);
        }
      }
    }
  }
});
