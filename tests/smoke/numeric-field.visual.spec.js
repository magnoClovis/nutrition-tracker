const { test, expect } = require('./app-check-fixture');
const {
  AUTH_STATE_PATH,
  hasCredentials,
  missingCredentialsMessage,
} = require('./test-credentials');
const {
  expectNoCriticalErrors,
  interceptOptionalExternalApis,
  openApp,
  setAppLanguage,
} = require('./test-helpers');

test.describe('authenticated NumericField visual contract', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);

  const food = {
    id: 'numeric-field-food',
    name: 'Aveia visual',
    unit: 'g',
    protein100: 13,
    kcal100: 389,
    carbs100: 66,
    fat100: 7,
  };

  async function installPantryFixture(page, foods = [food]) {
    await page.addInitScript(initialFoods => {
      let installedStorage;
      let pantry = JSON.stringify(initialFoods);
      function decorateStorage(storage) {
        if (!storage || storage.__numericFieldFixture) return storage;
        const originalGet = storage.get.bind(storage);
        const originalSet = storage.set.bind(storage);
        storage.get = async key => key === 'pantry_v2' ? { value: pantry } : originalGet(key);
        storage.set = async (key, value) => {
          if (key === 'pantry_v2') { pantry = value; return true; }
          return originalSet(key, value);
        };
        Object.defineProperty(storage, '__numericFieldFixture', { value: true });
        return storage;
      }
      Object.defineProperty(window, 'storage', {
        configurable: true,
        get: () => installedStorage,
        set: value => { installedStorage = decorateStorage(value); },
      });
    }, foods);
  }

  const prepareThemes = require('./ui-field-preparation.cjs');

  test('RV-10 searches, selects and reviews without committing in both themes', async ({page}, testInfo) => {
    await page.setViewportSize(testInfo.project.name === 'desktop-chromium' ? {width:1440, height:900} : {width:396, height:878});
    await installPantryFixture(page, [
      {...food, id:'rv-rice', name:'Arroz', portionSize:150, kcal100:130, protein100:4 / 1.5},
      {...food, id:'rv-chicken', name:'Frango', portionSize:120, kcal100:165, protein100:30},
    ]);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const setTheme = await prepareThemes(page);
    for (const theme of ['light', 'dark']) {
      await setTheme(theme);
      await page.locator('[data-tutorial="open-log-sheet"]:visible').first().click();
      await page.locator('[data-create-menu-option="manual"]').click();
      const tray = page.locator('[data-search-tray]');
      await expect(tray).toBeVisible();
      const search = tray.getByRole('searchbox');
      const review = tray.locator('.tray-foot button');
      await expect(review).toBeDisabled();
      await expect(tray.locator('.tray-row')).toHaveCount(2);
      await expect(tray.locator('.tray-row').first()).toHaveCSS('height', '78px');
      await expect(tray.locator('.tray-name').first()).toHaveCSS('text-align', 'left');
      const portion = page.locator('[data-meal-result-source="saved-food"]');
      await tray.locator('.tray-name').first().click();
      await expect(portion).toHaveCount(0);
      await expect(review).toBeDisabled();
      await tray.locator('.tray-toggle').first().click();
      await expect(portion).toBeVisible();
      await expect(review).toBeDisabled();
      await portion.locator('[data-meal-result-confirm]').click();
      await search.fill('FRANGO');
      await expect(tray.locator('.tray-row')).toHaveCount(1);
      await tray.locator('.tray-toggle').click();
      await portion.locator('[data-meal-result-confirm]').click();
      await expect(tray.locator('.tray-foot')).toContainText('393 kcal · 40 g');
      await search.press('Enter');
      await review.click();
      const panel = page.locator('[data-tray-review]');
      await expect(panel.locator('[data-add-staged-meal]')).toContainText('Arroz');
      await expect(panel.locator('[data-add-staged-meal]')).toContainText('Frango');
      await expect(panel.locator('[data-choice-field-trigger]')).toHaveCount(1);
      await panel.locator('[data-return-search]').click();
      await expect(search).toHaveValue('FRANGO');
      await search.fill('');
      await expect(tray.locator('[data-picked=true]')).toHaveCount(2);
      await tray.locator('.tray-toggle').first().click();
      const amount = portion.locator('#meal-result-total-grams-trigger');
      await expect(amount).toContainText('150');
      await portion.locator('[data-meal-result-portion] button').last().click();
      await expect(amount).toContainText('160');
      await portion.locator('[data-meal-result-confirm]').click();
      await expect(tray.locator('[data-picked=true]')).toHaveCount(2);
      await expect(tray.locator('.tray-foot')).toContainText('406 kcal');
      await tray.locator('.tray-toggle').first().click();
      await expect(amount).toContainText('160');
      await portion.locator('[data-remove-selection]').click();
      await tray.locator('.tray-toggle').last().click();
      await portion.locator('[data-remove-selection]').click();
      await expect(review).toBeDisabled();
      await tray.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-close]').click();
    }
    await expectNoCriticalErrors(errors);
  });

  async function openQuantityField(page) {
    const addButton = page.locator('[data-tutorial="open-log-sheet"]:visible').first();
    await expect(addButton).toBeVisible();
    await addButton.evaluate(button => button.click());
    const createMenu = page.locator('[data-diary-create-menu]:visible');
    await expect(createMenu).toBeVisible();
    await createMenu.locator('[data-create-menu-option="manual"]').click();
    const addScreen = page.locator('[data-app-main="adicionar"]:visible');
    await expect(addScreen).toBeVisible();
    const tray = addScreen.locator('[data-search-tray]');
    await tray.getByRole('searchbox').fill(food.name);
    const row = tray.locator('.tray-row').filter({has: page.getByText(food.name, {exact:true})}).last();
    await row.locator('.tray-toggle').click();
    const resultSheet = page.locator('[data-meal-result-overlay="true"][data-meal-result-source="saved-food"]');
    await expect(resultSheet).toBeVisible();
    const trigger = resultSheet.locator('#meal-result-total-grams-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(page.locator('[data-numeric-field-sheet="true"]')).toBeVisible();
    return trigger;
  }

  test('renders and edits decimal food quantity in light/dark on desktop and mobile', async ({ page }) => {
    test.setTimeout(120000);
    await installPantryFixture(page);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const setTheme = await prepareThemes(page);

    const cases = [
      [{ width: 1280, height: 850 }, 'light'],
      [{ width: 1280, height: 850 }, 'dark'],
      [{ width: 390, height: 844 }, 'light'],
      [{ width: 390, height: 844 }, 'dark'],
    ];

    for (const [viewport, theme] of cases) {
      await page.setViewportSize(viewport);
      await setTheme(theme);
      const trigger = await openQuantityField(page);
      await expect(page.locator('[data-app-main="adicionar"] input[type="number"]:visible')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Digite a quantidade', exact: true })).toBeVisible();

      const styles = await page.evaluate(() => {
        const triggerNode = document.querySelector('#meal-result-total-grams-trigger');
        const sheetNode = document.querySelector('[data-numeric-field-sheet="true"]');
        const valueNode = document.querySelector('[data-numeric-keypad-value="true"]');
        const sheetStyle = getComputedStyle(sheetNode);
        const valueStyle = getComputedStyle(valueNode);
        return {
          triggerBackground: getComputedStyle(triggerNode).backgroundColor,
          footerVisible: getComputedStyle(document.querySelector('[data-meal-result-footer]')).visibility === 'visible',
          modal: sheetNode.matches(':modal'),
          valueHeight: valueNode.getBoundingClientRect().height,
          keyRadius: getComputedStyle(sheetNode.querySelector('[data-numeric-keypad-grid] button')).borderRadius,
          sheetWidth: sheetNode.getBoundingClientRect().width,
          sheetRadius: sheetStyle.borderTopLeftRadius,
          sheetBackdrop: sheetStyle.backdropFilter || sheetStyle.webkitBackdropFilter,
          valueBackground: valueStyle.backgroundColor,
          valueColor: valueStyle.color,
          viewportWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        };
      });

      expect(styles.sheetRadius).toBe('28px');
      expect(styles.sheetBackdrop).toBe('none');
      expect(styles.valueHeight).toBe(86);
      expect(styles.keyRadius).toBe('16px');
      expect(styles.sheetWidth).toBe(viewport.width >= 1024 ? 500 : viewport.width);
      expect(styles.modal).toBe(true);
      expect(styles.footerVisible).toBe(viewport.width < 1024);
      expect(styles.scrollWidth).toBe(styles.viewportWidth);
      if (theme === 'light') {
        expect(styles.triggerBackground).toBe('rgb(247, 246, 242)');
        expect(styles.valueBackground).toBe('rgb(234, 243, 222)');
        expect(styles.valueColor).toBe('rgb(39, 80, 10)');
      } else {
        expect(styles.triggerBackground).toBe('rgb(38, 38, 36)');
        expect(styles.valueBackground).toBe('rgb(23, 52, 4)');
        expect(styles.valueColor).toBe('rgb(151, 196, 89)');
      }
      const keypadValue = page.locator('[data-numeric-keypad-value="true"]');
      await expect(keypadValue).toHaveAttribute('data-state', 'valid');
      await page.keyboard.type('2,5');
      await expect(keypadValue).toHaveText('2,5');
      await page.keyboard.press('Backspace');
      await expect(keypadValue).toHaveText('2,');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toContainText('100');
      await trigger.click();
      await expect(page.locator('[data-numeric-keypad-error="true"]')).toHaveCount(0);

      for (let index = 0; index < 3; index += 1) {
        await page.locator('[data-numeric-keypad-backspace="true"]').click();
      }
      await page.locator('[data-numeric-keypad-confirm="true"]').click();
      await expect(keypadValue).toHaveAttribute('data-state', 'invalid');
      await expect(page.locator('[data-numeric-keypad-error="true"]')).toBeVisible();
      const invalidStyles = await keypadValue.evaluate(node => ({
        background: getComputedStyle(node).backgroundColor,
        color: getComputedStyle(node).color,
      }));
      if (theme === 'light') {
        expect(invalidStyles.background).toBe('rgb(249, 233, 231)');
        expect(invalidStyles.color).toBe('rgb(140, 47, 36)');
      } else {
        expect(invalidStyles.background).toBe('rgb(65, 29, 25)');
        expect(invalidStyles.color).toBe('rgb(242, 170, 161)');
      }

      for (const digit of ['1', '2', '5']) {
        await page.getByRole('button', { name: digit, exact: true }).click();
      }
      await page.locator('[data-numeric-keypad-decimal="true"]').click();
      await page.getByRole('button', { name: '5', exact: true }).click();
      await expect(keypadValue).toHaveAttribute('data-state', 'valid');
      const validStyles = await keypadValue.evaluate(node => ({
        background: getComputedStyle(node).backgroundColor,
        color: getComputedStyle(node).color,
      }));
      if (theme === 'light') {
        expect(validStyles.background).toBe('rgb(234, 243, 222)');
        expect(validStyles.color).toBe('rgb(39, 80, 10)');
      } else {
        expect(validStyles.background).toBe('rgb(23, 52, 4)');
        expect(validStyles.color).toBe('rgb(151, 196, 89)');
      }
      await page.locator('[data-numeric-keypad-confirm="true"]').click();
      await expect(page.locator('[data-numeric-field-sheet="true"]')).toHaveCount(0);
      await expect(trigger).toContainText('125,5');
      await expect(trigger).toContainText('g');
      await page.getByRole('button', { name: /Voltar à busca|Back to search|Volver a la búsqueda/i }).click();
      await page.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-close]').click();
    }

    await expectNoCriticalErrors(errors);
  });

  test('takes keypad labels from PT, EN, and ES app language', async ({ page }) => {
    test.setTimeout(90000);
    await installPantryFixture(page);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const languages = [
      ['pt', 'Digite a quantidade', 'Separador decimal'],
      ['en', 'Enter quantity', 'Decimal separator'],
      ['es', 'Introduce la cantidad', 'Separador decimal'],
    ];

    for (const [language, title, decimalLabel] of languages) {
      await setAppLanguage(page, language);
      await openQuantityField(page);
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: decimalLabel, exact: true })).toBeVisible();
      const keypad = page.locator('[data-numeric-field-sheet="true"]');
      await keypad.getByRole('button', { name: language === 'en' ? 'Cancel' : 'Cancelar', exact: true }).click();
      await expect(keypad).toHaveCount(0);
      await page.getByRole('button', { name: /Voltar à busca|Back to search|Volver a la búsqueda/i }).click();
      await page.locator('[data-add-close]').click();
      await page.locator('[data-create-menu-close]').click();
    }

    await expectNoCriticalErrors(errors);
  });
});
