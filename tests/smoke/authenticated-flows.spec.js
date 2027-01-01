const fs = require('node:fs');
const {requireModular} = require('./runtime-contract.cjs');
const crypto = require('node:crypto');
const { test: base, expect } = require('./app-check-fixture');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage
} = require('./test-credentials');
const {
  clickByTutorialKeyOrText,
  clickFirstButtonMatching,
  dismissTutorialIfVisible,
  expectNoCriticalErrors,
  selectEarlierDiaryDate,
  interceptOptionalExternalApis,
  openApp,
  restoreFixtureActions,
  setCriticalErrorPhase,
  setAppLanguage
} = require('./test-helpers');

// A test timeout also exhausts its finally block. Playwright tears this
// fixture down in the teardown budget, while the authenticated context lives.
const test = base.extend({
  mealFixture: async ({ page, context, browser, baseURL, storageState }, use) => {
    await require('./meal-cleanup.cjs').isolateCleanup({
      browser, context, baseURL, storageState, use,
      email: require('./test-credentials').email,
      closePage: async () => { if (!page.isClosed()) await page.close(); },
      prepare: async cleanup => {
        await require('./app-check-fixture').installCiAppCheckForTarget(cleanup);
        await interceptOptionalExternalApis(cleanup);
        const errors = await openApp(cleanup);
        await waitForSession(cleanup);
        // Let hydration finish its delayed pantry save before restoring shared records.
        await cleanup.waitForTimeout(1000);
        await expectNoCriticalErrors(errors);
      }
    });
  },
});

async function waitForSession(page) {
  await page.waitForFunction(() => window.fbIsLoggedIn?.() && window.storage?.get instanceof Function && window._exportData?.todaySnapshot?.ready);
}

test.describe('authenticated critical data flows', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);

  async function readStorage(page, key) {
    return page.evaluate(async (storageKey) => {
      if (!window.fbIsLoggedIn?.()) throw Error('Storage snapshot requires a session');
      const result = await window.storage.get(storageKey);
      if (!window.fbIsLoggedIn?.() || (result !== null && result?.value === undefined))
        throw Error('Storage snapshot unavailable');
      return result === null ? { exists: false, value: null } : { exists: true, value: result.value };
    }, key);
  }

  test('Vite SDK serves a repeated unchanged record without another Firestore request', async ({ page }) => {
    await interceptOptionalExternalApis(page);
    await openApp(page);
    const available = await page.evaluate(() => typeof window.debugFirestoreReadMetrics === 'function');
    test.skip(!requireModular(test.info(),available), 'legacy runtime does not expose modular Firestore diagnostics');

    const result = await page.evaluate(async () => {
      window.debugFirestoreReadMetrics({reset: true});
      await window.storage.get('c28_read_probe_missing');
      const first = window.debugFirestoreReadMetrics();
      await window.storage.get('c28_read_probe_missing');
      const second = window.debugFirestoreReadMetrics();
      return {first, second};
    });

    expect(result.first.serverRequests).toBeGreaterThanOrEqual(1);
    expect(result.second.serverRequests).toBe(result.first.serverRequests);
    expect(JSON.stringify(result)).not.toContain('uid');
  });

  test('Vite SDK reads cached data while offline and reconnects cleanly', async ({ page, context }) => {
    await interceptOptionalExternalApis(page);
    await openApp(page);
    const available = await page.evaluate(() => typeof window.debugFirestoreReadMetrics === 'function');
    test.skip(!requireModular(test.info(),available), 'legacy runtime does not use the modular persistent cache');

    const online = await readStorage(page, 'pantry_v2');
    let offline;
    await context.setOffline(true);
    try {
      offline = await readStorage(page, 'pantry_v2');
    } finally {
      await context.setOffline(false);
    }
    const reconnected = await readStorage(page, 'pantry_v2');

    expect(offline).toEqual(online);
    expect(reconnected).toEqual(online);
  });

  test('Vite SDK restores the authenticated cache in a second tab', async ({ page, context }) => {
    await interceptOptionalExternalApis(page);
    await openApp(page);
    const available = await page.evaluate(() => typeof window.debugFirestoreReadMetrics === 'function');
    test.skip(!requireModular(test.info(),available), 'legacy runtime does not use modular multi-tab persistence');

    const secondPage = await context.newPage();
    await interceptOptionalExternalApis(secondPage);
    await openApp(secondPage);
    await expect(secondPage.locator('button').filter({
      hasText: /Di.rio|Diary|Alimentos|Foods|Semana|Week|M.tricas|Metrics|Métricas/i,
    }).first()).toBeVisible({timeout: 20000});
    expect(await readStorage(secondPage, 'pantry_v2')).toEqual(await readStorage(page, 'pantry_v2'));
    await secondPage.close();
  });

  async function writeStorage(page, key, value) {
    await page.evaluate(([storageKey, storageValue]) => window.storage.set(storageKey, storageValue), [key, value]);
  }

  async function replaceStorage(page, key, value) {
    // Let the app's hydration save finish before replacing shared Firestore data.
    // Otherwise that delayed save can restore the previous value after this write.
    await page.waitForTimeout(1000);
    await writeAndVerifyStorage(page, key, value);
  }

  async function writeAndVerifyStorage(page, key, value) {
    await writeStorage(page, key, value);
    await expect.poll(async () => {
      const current = await readStorage(page, key);
      return current.exists ? current.value : null;
    }, { timeout: 30000 }).toBe(value);
  }

  async function restoreStorage(page, key, snapshot) {
    if (page.isClosed()) throw new Error('authenticated-fixture-restore-page-closed');
    await page.waitForTimeout(900);
    if (page.isClosed()) throw new Error('authenticated-fixture-restore-page-closed');
    await page.evaluate(async ([storageKey, previous]) => {
      if (previous.exists) await window.storage.set(storageKey, previous.value);
      else await window.storage.delete(storageKey);
    }, [key, snapshot]);
  }

  async function readDailyLog(page, date) {
    return page.evaluate(async civilDate => {
      if (!window.fbIsLoggedIn?.()) throw Error('Diary snapshot requires a session');
      let log;
      if (typeof window.storage.readDailyStateCompatible === 'function') {
        const state = await window.storage.readDailyStateCompatible(civilDate);
        log = state?.log;
      } else {
        const result = await window.storage.get(`log_v2_${civilDate}`);
        log = result === null ? {} : JSON.parse(result.value);
      }
      if (!window.fbIsLoggedIn?.() || !log || typeof log !== 'object' ||
          Array.isArray(log) || !Object.values(log).every(Array.isArray))
        throw Error('Diary snapshot unavailable');
      return log;
    }, date);
  }

  async function replaceDailyLog(page, date, log) {
    await page.evaluate(async ([civilDate, value]) => {
      if (typeof window.storage.replaceDailyAggregate === 'function') {
        await window.storage.replaceDailyAggregate('meal', civilDate, JSON.stringify(value));
        return;
      }
      await window.storage.set(`log_v2_${civilDate}`, JSON.stringify(value));
    }, [date, log]);
  }

  async function readLocalCivilDate(page, dayOffset = 0) {
    return page.evaluate(offset => {
      const today = window.DateUtils.localToday();
      return window.DateUtils.addCivilDays(today, offset);
    }, dayOffset);
  }

  async function prepareMeal(page, register, date, food, language, beforeReload) {
    await require('./auth-retry.cjs').initialSession(page,waitForSession);
    const keys = ['pantry_v2', 'language', ...['main', 'diario', 'adicionar', 'despensa', 'semana', 'metricas']
      .map(type => `tutorialSeen_${type}`)];
    const snapshot = source => Promise.all([readDailyLog(source, date), ...keys.map(key => readStorage(source, key))]);
    const [previousLog, ...snapshots] = await snapshot(page);
    await register(async cleanup => {
      await restoreFixtureActions([
        ...keys.map((key, index) => async () => {
          const before = snapshots[index];
          if (before.exists) await writeStorage(cleanup, key, before.value);
          else await cleanup.evaluate(k => window.storage.delete(k), key);
        }),
        () => replaceDailyLog(cleanup, date, previousLog),
      ]);
    }, async cleanup => {
      const { isDeepStrictEqual } = require('node:util');
      const [restoredLog, ...restored] = await snapshot(cleanup);
      const failed = keys.filter((key, index) => !isDeepStrictEqual(restored[index], snapshots[index]));
      if (!isDeepStrictEqual(restoredLog, previousLog)) failed.push('diary');
      if (failed.length) throw new Error('authenticated-meal-restore-mismatch:' + failed.join(','));
    });
    if (language) {
      // Apply the fixture, language and optional template in a single reload.
      await page.evaluate(lang => localStorage.setItem('appLang', lang), language);
      await writeStorage(page, 'language', language);
    }
    await replaceDailyLog(page, date, {});
    await replaceStorage(page, 'pantry_v2', JSON.stringify([food]));
    await Promise.all(keys.slice(2).map(key => writeStorage(page, key, 'true')));
    // Same hydration as pantry_v2: verify the template independently without
    // waiting for a second hydration that only starts after the next reload.
    if (beforeReload) await beforeReload(writeAndVerifyStorage);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
    await dismissTutorialIfVisible(page);
  }

  function compactScore(entry, language, digits) {
    return entry.mealScoreSnapshot.score.toLocaleString(language, {
      minimumFractionDigits: digits, maximumFractionDigits: digits
    });
  }

  async function addPantryFoodToStagedMeal(page, foodName, quantity) {
    const stagedMeal = page.locator('[data-app-main="adicionar"]:visible');
    const tray = stagedMeal.locator('[data-search-tray]');
    await tray.getByRole('searchbox').fill(foodName);
    const row = tray.locator('.tray-row').filter({has: page.getByText(foodName, {exact:true})}).last();
    await row.locator('.tray-toggle').click();
    const resultSheet = page.locator('[data-meal-result-overlay="true"][data-meal-result-source="saved-food"]');
    await expect(resultSheet).toBeVisible();
    await resultSheet.locator('#meal-result-total-grams-trigger').click();
    for (const character of String(quantity)) {
      if (character === '.' || character === ',') {
        await page.locator('[data-numeric-keypad-decimal="true"]').click();
      } else {
        await page.getByRole('button', { name: character, exact: true }).click();
      }
    }
    await page.locator('[data-numeric-keypad-confirm="true"]').click();
    await resultSheet.getByRole('button', { name: /Adicionar à refeição|Add to meal|Agregar a la comida/i }).click();
    await expect(resultSheet).toHaveCount(0);
    await stagedMeal.locator('.tray-foot button').click();
    await expect(stagedMeal.locator('[data-tray-review]')).toBeVisible();
  }

  async function openStagedMeal(page, route = 'manual', destination) {
    await dismissTutorialIfVisible(page);
    await expect(page.locator('[data-tutorial-overlay="true"]:visible')).toHaveCount(0);
    const addButton = page.locator('[data-tutorial="open-log-sheet"]:visible').first();
    await expect(addButton).toBeVisible();
    // The sticky metrics summary can cover Playwright's auto-scrolled click
    // coordinate even though the real button is visible and enabled.
    await addButton.evaluate(button => button.click());
    const createMenu = page.locator('[data-diary-create-menu]:visible');
    await expect(createMenu).toBeVisible();
    if (destination) {
      await createMenu.locator('#log-destination-trigger').click();
      await page.getByRole('option', {name: destination, exact: true}).click();
    }
    await createMenu.locator(`[data-create-menu-option="${route}"]`).click();
    await expect(page.locator('[data-app-main="adicionar"]:visible')).toBeVisible();
  }

  test('opens the dedicated image-recognition flow from the real Add navigation', async ({ page }) => {
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const usesFrozenLegacyLoader = await page.locator('script[src*="app.js"]').count() > 0;
    test.skip(!requireModular(test.info(),!usesFrozenLegacyLoader), 'C24 is composed only by the production Vite runtime');
    await setAppLanguage(page, 'pt');
    await openStagedMeal(page, "image");

    const addModal = page.locator('[data-app-main="adicionar"]:visible');


    const imageScreen = addModal.locator('[data-image-meal-screen="true"]');
    await expect(imageScreen).toBeVisible();
    await expect(imageScreen.getByRole('heading', { name: /Reconhecer refeição por foto/i })).toBeVisible();
    await expect(imageScreen.getByRole('button', { name: 'Tirar foto', exact: true })).toBeInViewport();
    await expect(addModal.locator('[data-add-mode], [data-add-orchestration-header], [data-add-repeat-recent]')).toHaveCount(0);
    await expect(imageScreen.getByRole('button', { name: 'Escolher da galeria', exact: true })).toBeVisible();
    // CAM-RED-7 moves meal selection into the result sheet. The idle camera
    // entry point must not expose the old pre-capture category control.
    await expect(imageScreen.locator('#image-meal-category-trigger')).toHaveCount(0);
    await imageScreen.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(page.locator('[data-diary-create-menu]:visible')).toBeVisible();
    await expect(imageScreen).toHaveCount(0);
    await expectNoCriticalErrors(errors);
  });

  test.describe(() => {
    test.describe.configure({ timeout: 90000 });
    test('exports, previews, imports, and verifies a real backup round trip', async ({ page, mealFixture }, testInfo) => {
      await interceptOptionalExternalApis(page);
      const errors = await openApp(page);
      setCriticalErrorPhase(errors, 'backup-round-trip');
      // The shell can render before the Vite facade and restored Firebase session
      // own storage. Await the exposed authenticated session so a fixture write
      // cannot be intentionally ignored during that narrow auth-restore window.
      await page.waitForFunction(() => (
        typeof window.fbIsLoggedIn === 'function'
        && window.fbIsLoggedIn()
      ));
      // Keep the backup fixture away from the actively hydrated civil day.
      // The app autosaves today's note, which can otherwise race this direct
      // Firestore setup on slower authenticated runners.
      const fixtureScope = [
        process.env.GITHUB_RUN_ID || `local-${process.pid}`,
        process.env.GITHUB_RUN_ATTEMPT || '1',
        testInfo.project.name
      ].join(':');
      const fixtureDay = crypto.createHash('sha256').update(fixtureScope).digest().readUInt32BE(0) % 36524;
      const fixtureDate = new Date(Date.UTC(1900, 0, 1 + fixtureDay)).toISOString().slice(0, 10);
      const noteKey = `notes_${fixtureDate}`;
      const previousNote = await readStorage(page, noteKey);
      const previousLanguage = await readStorage(page, 'language');
      const originalMarker = `backup-e2e-${Date.now()}`;
      const changedMarker = `${originalMarker}-changed`;

      let exporting = false;
      await mealFixture(async cleanup => {
        await restoreFixtureActions([
          () => restoreStorage(cleanup, noteKey, previousNote),
          () => restoreStorage(cleanup, 'language', previousLanguage),
        ]);
      }, async cleanup => {
        const {isDeepStrictEqual} = require('node:util');
        if (!isDeepStrictEqual(await readStorage(cleanup, noteKey), previousNote) ||
            !isDeepStrictEqual(await readStorage(cleanup, 'language'), previousLanguage))
          throw Error('backup-snapshot-mismatch');
      }, () => {
        if (exporting && testInfo.status === 'timedOut' && !errors.length)
          testInfo.annotations.push({type:'backup-export-timeout-restored'});
      });
      await setAppLanguage(page, 'pt');
      await replaceStorage(page, noteKey, originalMarker);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('#loading')).toHaveCount(0, { timeout: 15000 });
      await dismissTutorialIfVisible(page);
      await clickByTutorialKeyOrText(page, 'menu-settings', /Configura/i);
      await clickFirstButtonMatching(page, /Backup e restaurar/i);

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: /Exportar dados/i }).click().then(() => { exporting = true; })
      ]);
      exporting = false;
      const downloadPath = await download.path();
      const backup = JSON.parse(fs.readFileSync(downloadPath, 'utf8'));
      expect(JSON.stringify(backup)).toContain(originalMarker);

      await replaceStorage(page, noteKey, changedMarker);
      setCriticalErrorPhase(errors, 'backup-preview');
      await page.locator('input[type="file"][accept=".json"]').last().setInputFiles(downloadPath);
      await expect(page.getByRole('heading', { name: /Revisar importação/i })).toBeVisible({ timeout: 20000 });

      await page.getByRole('checkbox', { name: /^Notas\b/i }).check({ force: true });
      await page.getByRole('button', { name: 'Substituir', exact: true }).click();
      await page.getByRole('button', { name: /Importar selecionados/i }).click();
      setCriticalErrorPhase(errors, 'backup-import');
      await expect(page.getByText(/Importação concluída:/i)).toBeVisible({ timeout: 30000 });

      await expect.poll(async () => (await readStorage(page, noteKey)).value).toBe(originalMarker);
      await expectNoCriticalErrors(errors);
    });
  });

  test('RV-36 saves and reopens a mixed legacy template on a past day', async ({page, mealFixture}) => {
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const date = await readLocalCivilDate(page, -1);
    const key = 'mealTemplates';
    await require('./auth-retry.cjs').initialSession(page, waitForSession);
    const before = await readStorage(page, key);
    const marker = 'RV36-' + Date.now();
    const food = {id:marker, name:marker+' A', unit:'g', kcal100:200, protein100:10};
    await prepareMeal(page, (restore, confirm) => mealFixture(async cleanup => {
      await restoreFixtureActions([
        () => restoreStorage(cleanup, key, before),
        () => restore(cleanup),
      ]);
    }, async cleanup => {
      await confirm(cleanup);
      if (!require('node:util').isDeepStrictEqual(await readStorage(cleanup,key), before))
        throw new Error('authenticated-meal-restore-mismatch:mealTemplates');
    }), date, food, 'pt', save => save(page,key,JSON.stringify([{id:marker,name:marker,items:[
      {qty:100, foodSnapshot:food},
      {qty:1, unit:'un', name:marker+' B', kcal:80, protein:7, foodSnapshot:null}
    ]}])));
    await waitForSession(page);
    await dismissTutorialIfVisible(page);
    await selectEarlierDiaryDate(page,date);
    await clickByTutorialKeyOrText(page,'tab-despensa',/Alimentos/i);
    await page.getByRole('tab',{name:'Refeições',exact:true}).click();
    const row=page.locator('.fr-slot').filter({hasText:marker});
    await row.locator('.fr-toggle').click();
    await row.locator('.fr-add').click();
    const check = async () => {
      const entries=Object.values(await readDailyLog(page,date)).flat();
      return entries.length===2 && new Set(entries.map(e=>e.id)).size===2 &&
        entries.every(e=>e.id && /^\d\d:\d\d$/.test(e.time)) &&
        [' A',' B'].every(suffix=>entries.some(e=>e.name===marker+suffix)) &&
        entries.reduce((sum,e)=>sum+e.kcal,0)===280;
    };
    await expect.poll(check, {message:'RV-36: verify both diary entries before reload'}).toBe(true);
    await page.reload({waitUntil:'domcontentloaded'});
    await waitForSession(page);
    await expect.poll(check, {message:'RV-36: verify both diary entries after reload'}).toBe(true);
    await expectNoCriticalErrors(errors);
  });

  test('adds a meal to a past date and opens it from Week history', async ({ page, mealFixture }) => {
    test.setTimeout(60000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);

    const fixture = {
      id: `retro-food-${Date.now()}`,
      name: `Refeição retroativa ${Date.now()}`,
      unit: 'g',
      protein100: 18,
      kcal100: 220,
      carbs100: 20,
      fat100: 8,
      fiber100: 3,
      salt100: 0.4
    };
    const yesterday = await readLocalCivilDate(page, -1);
    await prepareMeal(page, mealFixture, yesterday, fixture, 'pt');
    await selectEarlierDiaryDate(page, yesterday);
    await expect(page.getByRole('button', { name: 'Hoje', exact: true })).toBeVisible();
    await openStagedMeal(page);
    await addPantryFoodToStagedMeal(page, fixture.name, 100);
    const stagedMeal = page.locator('[data-app-main="adicionar"]:visible');
    await stagedMeal.getByRole('button', { name: 'Registrar', exact: true }).click();
    await expect.poll(async () => {
      const current = await readDailyLog(page, yesterday);
      return JSON.stringify(current);
    }, { timeout: 30000 }).toContain(fixture.name);
    await expect(stagedMeal).toBeHidden();
    await dismissTutorialIfVisible(page);
    await clickByTutorialKeyOrText(page, 'tab-semana', /Semana/i);

    const yesterdayCard = page.locator(`[data-tutorial="week-days"] [data-week-date="${yesterday}"]`).first();
    await expect(yesterdayCard).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.wk-chart').first().locator('[data-week-date]')).toHaveCount(8);
    await expect(page.locator('.wk-chart').first().locator('[aria-current="date"]')).toHaveCount(1);
    await yesterdayCard.click();
    const openDay = page.locator(`dialog:modal [data-open-week-day="${yesterday}"]`);
    await expect(openDay).toBeVisible();
    await openDay.click();
    await expect(page.getByText(fixture.name, { exact: true }).filter({ visible: true })).toBeVisible();
    await expectNoCriticalErrors(errors);
  });

  test('edits, re-evaluates, and logs a locally scored meal while AI times out', async ({ page, mealFixture }) => {
    test.setTimeout(60000);
    await interceptOptionalExternalApis(page, { aiDelayMs: 300 });
    const errors = await openApp(page);

    const today = await readLocalCivilDate(page);
    const fixture = {
      id: `review-food-${Date.now()}`,
      name: `Avaliação local ${Date.now()}`,
      unit: 'g',
      protein100: 25,
      kcal100: 180,
      carbs100: 12,
      fat100: 5,
      fiber100: 4,
      salt100: 0.3
    };
    const editTheme = test.info().project.name === 'mobile-chromium' ? 'light' : 'dark';
    await page.evaluate(value => {
      localStorage.setItem('appDarkMode', String(value === 'dark'));
      localStorage.setItem('appThemePolicyVersion', '2');
      localStorage.setItem('appThemePreference', value);
    }, editTheme);
    await prepareMeal(page, mealFixture, today, fixture, 'pt');
    await openStagedMeal(page, 'manual', 'Café da manhã');
    await addPantryFoodToStagedMeal(page, fixture.name, 100);
    const stagedMeal = page.locator('[data-app-main="adicionar"]:visible');
    await stagedMeal.getByRole('button', { name: /Avaliar refeição/i }).click();

    const modal = page.locator('[data-meal-review-modal="true"]');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Adequação ao restante do dia', { exact: true })).toBeVisible();
    await expect(modal.getByText(/Confiança dos dados: Alta/)).toBeVisible();
    await expect(modal.getByText(/Faixas: 0–2,99 pouco alinhada/)).toBeVisible();
    // Only the overall score has a scale label. Nutrient scores also have two decimals.
    const localScore = modal.getByText('de 5,00', { exact: true })
      .locator('..').getByText(/^(?:[0-4],\d{2}|5,00)$/);
    await expect(localScore).toBeVisible();
    await modal.getByRole('button', { name: 'Editar', exact: true }).click();

    const stagedItem = stagedMeal.locator('[data-tutorial="pantry-food-name"]').filter({ hasText: fixture.name });
    const amount = stagedItem.locator('[data-numeric-field-trigger]');
    await expect(stagedItem.locator('[data-meal-result-metric]')).toHaveCount(4);
    await stagedItem.getByRole('button', {name:'Aumentar porção'}).click();
    await expect(amount).toHaveText(/110\s*g/);
    await stagedItem.getByRole('button', {name:'Diminuir porção'}).click();
    await expect(amount).toHaveText(/100\s*g/);
    await amount.click();
    const keypad = stagedItem.locator('[data-quantity-pad]');
    await expect(keypad).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', editTheme);
    await expect(keypad).toBeInViewport({ratio: 0.99});
    await page.keyboard.press('Escape');
    await expect(keypad).toHaveCount(0);
    await expect(amount).toHaveText(/100\s*g/);
    await amount.click();
    for (const digit of '200') await keypad.getByRole('button', { name: digit, exact: true }).click();
    await keypad.locator('[data-numeric-keypad-confirm]').click();
    await expect(amount).toHaveText(/200\s*g/);
    await expect(stagedItem.locator('[data-meal-result-metric="kcal"] strong')).toHaveText('360');
    await expect(stagedItem.locator('[data-meal-result-metric="protein"] strong')).toHaveText('50');
    await stagedMeal.getByRole('button', { name: /Avaliar refeição/i }).click();

    await expect(modal).toBeVisible();
    await expect(localScore).toBeVisible();
    await modal.getByRole('button', { name: /Registrar refeição/i }).click();
    await expect.poll(async () => {
      const current = await readDailyLog(page, today);
      return JSON.stringify(current);
    }, { timeout: 30000 }).toContain(fixture.name);
    await expect(stagedMeal).toBeHidden();
    await dismissTutorialIfVisible(page);
    await expect(page.getByText(fixture.name, { exact: true }).filter({ visible: true })).toBeVisible();
    const storedLog = await readDailyLog(page, today);
    const storedEntry = Object.values(storedLog).flat().find(item => item.name === fixture.name);
    const diaryEntryRow = page.locator('[data-diary-meal-items="true"] > div')
      .filter({hasText: fixture.name}).first();
    const collapsedMeal = page.locator('details[data-diary-meal-card]:not([open])').filter({ hasText: fixture.name });
    if (await collapsedMeal.count()) await collapsedMeal.locator('summary .event-items, summary .meal-preview').click();
    await diaryEntryRow.getByRole('button', {name: `Opções · ${fixture.name}`, exact: true}).click();
    await diaryEntryRow.getByRole('button', {name: 'Detalhes', exact: true}).click();
    const entryDetail = page.locator('[data-diary-entry-detail-modal="true"]');
    await expect(entryDetail).toBeVisible();
    await expect(entryDetail.getByText(fixture.name, {exact: true})).toBeVisible();
    await expect(entryDetail.getByText('Categoria', {exact: true})).toBeVisible();
    await expect(entryDetail.getByText('Café da manhã', {exact: true})).toBeVisible();
    await expect(entryDetail.locator('[data-diary-entry-nutrient="protein"]')).toContainText('50');
    await expect(entryDetail.locator('[data-diary-entry-nutrient="kcal"]')).toContainText('360');
    await page.keyboard.press('Escape');
    await expect(entryDetail).toBeHidden();
    expect(storedEntry.qty).toBe(200);
    expect(storedEntry.mealScoreSnapshot.algorithmVersion).toBe('meal-score-v2');
    expect(storedEntry.mealScoreSnapshot.confidence).toBe('high');
    expect(storedEntry.mealScoreSnapshot.provisional).toBe(false);
    expect(storedEntry.mealScoreSnapshot.mealOccurredAt).toMatch(new RegExp(`^${today}T`));
    expect(storedEntry.mealScoreSnapshot.score).toBeGreaterThanOrEqual(0);
    expect(storedEntry.mealScoreSnapshot.score).toBeLessThanOrEqual(5);
    expect(storedEntry.mealScoreSnapshot.components.protein.mealAmount).toBe(50);
    expect(storedEntry.mealScoreSnapshot.components.kcal.mealAmount).toBe(360);
    expect(storedEntry.mealEvaluationId).toBeTruthy();
    const evaluationBadge = page.locator(`[data-meal-evaluation-badge="${storedEntry.mealEvaluationId}"]`);
    await expect(evaluationBadge).toHaveCount(1);
    if (await evaluationBadge.evaluate(node => Boolean(node.closest("summary, .event-history")))) {
      await expect(evaluationBadge).toContainText(compactScore(storedEntry, 'pt', 1));
      await expect(evaluationBadge).toHaveAccessibleName(new RegExp(compactScore(storedEntry, 'pt', 2).replace(".", "[.]") + "/5$"));
    } else {
      await expect(evaluationBadge).toContainText(`${storedEntry.mealScoreSnapshot.score.toFixed(2)}/5`);
    }
    await evaluationBadge.click();
    const savedEvaluation = page.locator('[data-diary-meal-evaluation-modal="true"]');
    await expect(savedEvaluation).toBeVisible();
    await expect(savedEvaluation.getByText('Avaliação salva', { exact: true })).toBeVisible();
    await expect(savedEvaluation.getByText(/Confiança dos dados: Alta/)).toBeVisible();
    await expect(savedEvaluation.getByText(/Cobertura: 100%/)).toBeVisible();
    await expect(savedEvaluation.getByRole('button', { name: 'Editar', exact: true })).toHaveCount(0);
    await expect(savedEvaluation.getByRole('button', { name: /Registrar refeição/i })).toHaveCount(0);
    await savedEvaluation.getByRole('button', { name: 'Fechar', exact: true }).first().click();
    await expect(savedEvaluation).toBeHidden();

    await diaryEntryRow.getByRole('button', {name: `Opções · ${fixture.name}`, exact: true}).click();
    await diaryEntryRow.getByRole('button', {name: 'Editar', exact: true}).click();
    const entryEditor = page.locator(`[data-diary-entry-editor="${storedEntry.id}"]`);
    await expect(entryEditor).toBeVisible();
    await expect(entryEditor.locator('[data-diary-entry-evaluation-warning="true"]')).toBeVisible();
    await entryEditor.getByLabel('Quantidade', {exact: true}).fill('250');
    await entryEditor.locator('[data-choice-field-trigger="true"]').click();
    await page.getByRole('option', {name: 'Jantar', exact: true}).click();
    await entryEditor.getByRole('button', {name: 'Confirmar', exact: true}).click();
    await expect.poll(async () => {
      const current = await readDailyLog(page, today);
      const moved = (current.Jantar || []).find(item => item.id === storedEntry.id);
      return moved ? {
        id: moved.id,
        qty: moved.qty,
        time: moved.time,
        evaluationId: moved.mealEvaluationId || null,
        hasSnapshot: !!moved.mealScoreSnapshot,
      } : null;
    }, {timeout: 30000}).toEqual({
      id: storedEntry.id,
      qty: 250,
      time: storedEntry.time,
      evaluationId: null,
      hasSnapshot: false,
    });
    await expect(evaluationBadge).toHaveCount(0);
    const unexpectedErrors = errors.filter(error => !/kind=net::ERR_TIMED_OUT/i.test(error));
    await expectNoCriticalErrors(unexpectedErrors);
  });

  test('accepts and reopens the contextual meal assessment in PT, EN, and ES', async ({ page, mealFixture }) => {
    test.setTimeout(120000);
    await interceptOptionalExternalApis(page, { aiDelayMs: 300 });
    const errors = await openApp(page);

    const today = await readLocalCivilDate(page);
    const fixture = {
      id: `score-language-food-${Date.now()}`,
      name: `Score language matrix ${Date.now()}`,
      unit: 'g',
      protein100: 25,
      kcal100: 180,
      carbs100: 12,
      fat100: 5,
      fiber100: 4,
      salt100: 0.3
    };
    const languageMatrix = [
      {
        language: 'pt',
        heading: 'Adequação ao restante do dia',
        confidence: /Confiança dos dados: Alta/,
        ranges: /Faixas: 0–2,99 pouco alinhada/,
        help: 'O que estou vendo?',
        disclaimer: /Não mede saúde absoluta, não faz diagnóstico e não substitui orientação profissional\./,
        confirm: 'Registrar refeição',
        savedHeading: 'Avaliação salva',
        savedConfidence: /Confiança dos dados: Alta/,
        savedCoverage: /Cobertura: 100%/,
        close: 'Fechar',
        edit: 'Editar'
      },
      {
        language: 'en',
        heading: 'Fit with the rest of the day',
        confidence: /Data confidence: High/,
        ranges: /Ranges: 0–2\.99 low alignment/,
        help: 'What am I seeing?',
        disclaimer: /It does not measure absolute health, make a diagnosis, or replace professional guidance\./,
        confirm: 'Log meal',
        savedHeading: 'Saved assessment',
        savedConfidence: /Data confidence: High/,
        savedCoverage: /Coverage: 100%/,
        close: 'Close',
        edit: 'Edit'
      },
      {
        language: 'es',
        heading: 'Adecuación al resto del día',
        confidence: /Confianza de los datos: Alta/,
        ranges: /Rangos: 0–2,99 poco alineada/,
        help: '¿Qué estoy viendo?',
        disclaimer: /No mide la salud absoluta, no realiza diagnósticos ni sustituye la orientación profesional\./,
        confirm: 'Registrar comida',
        savedHeading: 'Evaluación guardada',
        savedConfidence: /Confianza de los datos: Alta/,
        savedCoverage: /Cobertura: 100%/,
        close: 'Cerrar',
        edit: 'Editar'
      }
    ];
    const seenEvaluationIds = new Set();
    setCriticalErrorPhase(errors, 'meal-assessment-setup');
    const theme = test.info().project.name === 'mobile-chromium' ? 'dark' : 'light';
    await page.evaluate(value => {
      localStorage.setItem('appDarkMode', String(value === 'dark'));
      localStorage.setItem('appThemePolicyVersion', '2');
      localStorage.setItem('appThemePreference', value);
    }, theme);
    await prepareMeal(page, mealFixture, today, fixture, languageMatrix[0].language);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    setCriticalErrorPhase(errors, 'meal-assessment');
    for (const copy of languageMatrix) {
      if (copy !== languageMatrix[0]) await setAppLanguage(page, copy.language);
      await openStagedMeal(page);
      await addPantryFoodToStagedMeal(page, fixture.name, 100);

      const stagedMeal = page.locator('[data-app-main="adicionar"]:visible');
      await stagedMeal.getByRole('button', { name: /Avaliar refeição|Evaluate meal|Evaluar comida/i }).click();

      const modal = page.locator('[data-meal-review-modal="true"]');
      await expect(modal).toBeVisible();
      await expect(modal.getByText(copy.heading, { exact: true })).toBeVisible();
      await expect(modal.getByText(copy.confidence)).toBeVisible();
      await expect(modal.getByText(copy.ranges)).toBeVisible();
      await modal.getByRole('button', { name: copy.help }).click();
      await expect(modal.getByText(copy.disclaimer)).toBeVisible();
      await modal.getByRole('button', { name: copy.confirm, exact: true }).click();

      let acceptedEntry = null;
      await expect.poll(async () => {
        const current = await readDailyLog(page, today);
        acceptedEntry = Object.values(current).flat().find(item => (
          item.name === fixture.name
          && item.mealEvaluationId
          && !seenEvaluationIds.has(item.mealEvaluationId)
        )) || null;
        return acceptedEntry?.mealEvaluationId || '';
      }, { timeout: 30000 }).not.toBe('');
      await expect(stagedMeal).toBeHidden();
      await dismissTutorialIfVisible(page);
      seenEvaluationIds.add(acceptedEntry.mealEvaluationId);

      const evaluationBadge = page.locator(`[data-meal-evaluation-badge="${acceptedEntry.mealEvaluationId}"]`);
      await expect(evaluationBadge).toHaveCount(1);
      const closedCard = page.locator('details[data-diary-meal-card]:not([open])').filter({ has: evaluationBadge });
      if (await closedCard.count() && !await evaluationBadge.isVisible()) await closedCard.locator("summary .meal-preview, summary .event-title").click();
      if (await evaluationBadge.evaluate(node => Boolean(node.closest("summary, .event-history")))) {
        await expect(evaluationBadge).toContainText(compactScore(acceptedEntry, copy.language, 1));
        await expect(evaluationBadge).toHaveAccessibleName(new RegExp(compactScore(acceptedEntry, copy.language, 2).replace(".", "[.]") + "/5$"));
      } else {
        await expect(evaluationBadge).toContainText(`${acceptedEntry.mealScoreSnapshot.score.toFixed(2)}/5`);
      }
      await evaluationBadge.click();

      const savedEvaluation = page.locator('[data-diary-meal-evaluation-modal="true"]');
      await expect(savedEvaluation).toBeVisible();
      await expect(savedEvaluation.getByText(copy.savedHeading, { exact: true })).toBeVisible();
      await expect(savedEvaluation.getByText(copy.savedConfidence)).toBeVisible();
      await expect(savedEvaluation.getByText(copy.savedCoverage)).toBeVisible();
      await expect(savedEvaluation.getByRole('button', { name: copy.edit, exact: true })).toHaveCount(0);
      await expect(savedEvaluation.getByRole('button', { name: copy.confirm, exact: true })).toHaveCount(0);
      await savedEvaluation.getByRole('button', { name: copy.close, exact: true }).first().click();
      await expect(savedEvaluation).toBeHidden();
    }

    const unexpectedErrors = errors.filter(error => !/kind=net::ERR_TIMED_OUT/i.test(error));
    Object.defineProperty(unexpectedErrors, 'diagnostics', { value: errors.diagnostics });
    await expectNoCriticalErrors(unexpectedErrors);
  });

  test('adds a GA suggestion and preserves the suggested nutrient math', async ({ page, mealFixture }) => {
    test.setTimeout(90000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);

    const today = await readLocalCivilDate(page);
    const fixture = {
      id: `ga-food-${Date.now()}`,
      name: `Alimento GA ${Date.now()}`,
      unit: 'g',
      protein100: 10,
      kcal100: 100,
      carbs100: 20,
      fat100: 2,
      fiber100: 2,
      salt100: 0.1
    };
    await prepareMeal(page, mealFixture, today, fixture, 'pt');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await dismissTutorialIfVisible(page);
    await page.locator('[data-tutorial="suggest-meal-button"]').click();
    await page.getByRole('button', { name: /Ajustes avançados opcionais/i }).click();
    await page.getByRole('spinbutton', { name: /Calorias máximas/i }).fill('1000');
    await page.getByRole('spinbutton', { name: /Proteína máxima/i }).fill('100');
    await page.getByRole('button', { name: /Buscar sugestões/i }).click();

    const addButton = page.getByRole('button', { name: /Adicionar ao diário/i }).first();
    await expect(addButton).toBeVisible({ timeout: 45000 });
    const resultCard = addButton.locator('..');
    const resultText = await resultCard.textContent();
    const quantityMatch = resultText.match(new RegExp(`${fixture.name}:\\s*(\\d+)g`));
    expect(quantityMatch).not.toBeNull();
    const suggestedQuantity = Number(quantityMatch[1]);
    await addButton.click();

    const entry = await expect.poll(async () => {
      const current = await readDailyLog(page, today);
      return Object.values(current).flat().find(item => item.name === fixture.name) || null;
    }, { timeout: 30000 }).not.toBeNull();
    void entry;

    const savedLog = await readDailyLog(page, today);
    const savedEntry = Object.values(savedLog).flat().find(item => item.name === fixture.name);
    expect(savedEntry.qty).toBe(suggestedQuantity);
    expect(savedEntry.protein).toBeCloseTo(fixture.protein100 * suggestedQuantity / 100, 6);
    expect(savedEntry.kcal).toBeCloseTo(fixture.kcal100 * suggestedQuantity / 100, 6);
    await expectNoCriticalErrors(errors);
  });
});
