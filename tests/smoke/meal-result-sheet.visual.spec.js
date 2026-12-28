const { test, expect } = require('@playwright/test');

function fixture(theme) {
  const ingredients = Array.from({ length: 10 }, (_, index) => `
    <article data-meal-result-item="true" data-meal-result-item-id="item-${index}">
      <span data-meal-result-item-dot="true"></span>
      <span data-meal-result-item-name="true">Ingrediente ${index + 1} com nome deliberadamente longo para validar a quebra</span>
      <button data-numeric-field-trigger="true">${80 + index * 10} g</button>
      <span data-meal-result-item-kcal="true">${100 + index * 12} kcal</span>
      <button aria-label="Remover ingrediente ${index + 1}">×</button>
    </article>`).join('');
  return `
    <div data-one-ui-root data-theme="${theme}">
      <main data-app-main="adicionar" style="position:fixed;inset:96px 12px 18px;overflow:hidden;transform:translateY(0);filter:brightness(1);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)">
        <span>Conteúdo bloqueado</span>
        <div data-meal-result-overlay="true" data-meal-result-source="photo" data-meal-result-snap="compact" role="dialog" aria-modal="true">
        <img data-meal-result-photo="true" alt="Foto analisada" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='800'%3E%3Crect width='400' height='800' fill='%23547149'/%3E%3C/svg%3E">
        <div data-meal-result-scrim="true"></div>
        <section data-meal-result-sheet="true">
          <button data-meal-result-handle="true" aria-expanded="false" aria-label="Expandir detalhes"><span></span></button>
          <header data-meal-result-header="true">
              <div data-meal-result-thumbnail="true"></div>
              <div><h2>Frango grelhado com arroz, feijão e um nome muito comprido que precisa quebrar corretamente</h2>
                <div data-meal-result-confidence-row="true"><span data-meal-result-confidence-badge="true">Confiança média</span><span>Estimativa por foto</span></div>
              </div>
            </header>
            <div data-meal-result-scroll="true">
            <div data-meal-result-portion="true"><span>Porção</span><div><button>−</button><button data-numeric-field-trigger="true">380 g</button><button>+</button></div></div>
            <div data-meal-result-metrics="true">
              <div data-meal-result-metric="kcal" data-meal-result-highlight="true"><strong>538</strong><span>kcal</span></div>
              <div data-meal-result-metric="carbs"><strong>71</strong><span>Carboidratos g</span></div>
              <div data-meal-result-metric="protein"><strong>52</strong><span>Proteína g</span></div>
              <div data-meal-result-metric="fat"><strong>14</strong><span>Gordura g</span></div>
            </div>
            <details data-meal-result-secondary="true"><summary>Fibra 9 g · Açúcares 3 g · Sal 2 g</summary></details>
            <div data-meal-result-ingredients-heading="true"><strong>Ingredientes</strong><button>+ Adicionar</button></div>
            <div data-meal-result-ingredients="true">${ingredients}</div>
          </div>
          <footer data-meal-result-footer="true">
            <div data-choice-field="true"><span data-choice-field-label="true">Refeição</span><button data-choice-field-trigger="true">Almoço</button></div>
            <button data-meal-result-confirm="true">Registrar refeição</button>
          </footer>
        </section>
        </div>
      </main>
    </div>`;
}

test.describe('CAM-RED-7 progressive meal result sheet', () => {
  for (const theme of ['light', 'dark']) {
    test(`${theme} preserves the approved compact and expanded geometry`, async ({ page }, testInfo) => {
      await page.goto('index.html', { waitUntil: 'domcontentloaded' });
      await page.evaluate(({ themeName, markup }) => {
        document.documentElement.dataset.theme = themeName;
        document.body.innerHTML = markup;
      }, { themeName: theme, markup: fixture(theme) });

      const overlay = page.locator('[data-meal-result-overlay="true"]');
      const sheet = page.locator('[data-meal-result-sheet="true"]');
      const photo = page.locator('[data-meal-result-photo="true"]');
      const footer = page.locator('[data-meal-result-footer="true"]');
      const compact = await sheet.boundingBox();
      const overlayBox = await overlay.boundingBox();
      const viewport = page.viewportSize();
      expect(overlayBox.x).toBeLessThanOrEqual(1);
      expect(overlayBox.y).toBeLessThanOrEqual(1);
      expect(Math.abs(overlayBox.width - viewport.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(overlayBox.height - viewport.height)).toBeLessThanOrEqual(1);
      const desktop = viewport.width >= 1024;
      const expectedHeight = desktop ? Math.min(viewport.height - 48, 620) : viewport.height * .68;
      expect(Math.abs(compact.height - expectedHeight)).toBeLessThan(1);
      expect(Math.abs(compact.y - (viewport.height - expectedHeight) / (desktop ? 2 : 1))).toBeLessThan(1);
      expect(compact.width).toBe(desktop ? 640 : viewport.width);
      const cards = page.locator('[data-meal-result-metric]');
      await expect(cards).toHaveCount(4);
      expect(new Set(await cards.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))).size).toBe(1);
      await expect(photo).toBeVisible();
      await expect(footer).toBeInViewport();
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
      await expect(page.locator('[data-meal-result-confirm="true"]')).toHaveCSS('min-height', '48px');
      await expect(page.locator('[data-meal-result-item-id="item-0"] > button').last()).toHaveCSS('height', '30px');

      await overlay.evaluate(element => { element.dataset.mealResultSnap = 'expanded'; });
      await expect(sheet).toHaveCSS('top', '0px');
      const expanded = await sheet.boundingBox();
      expect(expanded.y).toBeLessThanOrEqual(1);
      await expect(footer).toBeInViewport();
      const scroll = page.locator('[data-meal-result-scroll="true"]');
      await scroll.evaluate(element => { element.scrollTop = element.scrollHeight; });
      expect(await scroll.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
      await expect(page.locator('[data-meal-result-item-id="item-9"]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);

      await page.screenshot({ path: testInfo.outputPath(`cam-red-7-${theme}-expanded.png`), fullPage: false });
    });
  }

  test('remains usable at 200% text and removes motion when requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('index.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(markup => {
      document.documentElement.style.fontSize = '32px';
      document.body.innerHTML = markup;
    }, fixture('light'));

    await expect(page.locator('[data-meal-result-sheet="true"]')).toHaveCSS('transition-duration', '0s');
    await expect(page.locator('[data-meal-result-footer="true"]')).toBeInViewport();
    await expect(page.locator('[data-meal-result-confirm="true"]')).toBeVisible();
    await page.locator("[data-meal-result-overlay]").evaluate(node => { node.dataset.mealResultSnap = "expanded"; });
    const heading = page.locator('[data-meal-result-header="true"] h2');
    expect((await heading.boundingBox()).height).toBeGreaterThan(40);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 850 }]) {
    test(`keeps the nested numeric editor viewport-fixed at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('index.html', { waitUntil: 'domcontentloaded' });
      await page.evaluate(markup => {
        document.body.innerHTML = markup;
        const sheet = document.querySelector('[data-meal-result-sheet="true"]');
        sheet.insertAdjacentHTML('beforeend', `
          <div data-temporal-field-overlay="true">
            <section data-temporal-field-sheet="true" data-numeric-field-sheet="true" role="dialog">
              <div data-temporal-field-handle="true"></div>
              <h2 data-temporal-field-title="true">Informar quantidade</h2>
              <div data-numeric-keypad-value="true">100</div>
            </section>
          </div>`);
      }, fixture('dark'));

      const editorOverlay = page.locator('[data-temporal-field-overlay="true"]');
      const box = await editorOverlay.boundingBox();
      expect(box.x).toBeLessThanOrEqual(1);
      expect(box.y).toBeLessThanOrEqual(1);
      expect(Math.abs(box.width - viewport.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.height - viewport.height)).toBeLessThanOrEqual(1);
      await expect(page.getByRole('heading', { name: 'Informar quantidade' })).toBeInViewport();
    });
  }
});

test('RV-13 keeps an unfinished photo ingredient out of the reviewed estimate', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.setContent('<div data-one-ui-root><div id="result"></div></div>');
  await page.addStyleTag({ path: 'one-ui.css' });
  for (const script of ['vendor/react.production.min', 'vendor/react-dom.production.min', 'i18n',
    'choice-field', 'temporal-field', 'meal-estimate', 'meal-result-sheet']) {
    await page.addScriptTag({ path: script + '.js' });
  }
  await page.evaluate(() => {
    const { pickLang } = I18n.createI18n();
    const { MealResultSheet } = MealResultSheetModule.createMealResultSheet({
      React, pickLang, ...ChoiceFieldModule.createChoiceField({ React }),
      ...TemporalFieldModule.createTemporalField({ React }),
      ...MealEstimate.createMealEstimate({ createItemId: () => 'new' }),
      rescaleMealEstimateItem: MealEstimate.rescaleMealEstimateItem
    });
    const root = ReactDOM.createRoot(document.getElementById('result'));
    function draw(estimate) {
      root.render(React.createElement(MealResultSheet, {
        lang: 'pt', estimate, onChange: next => {
          window.reviewValid = MealEstimate.validateMealEstimate(next).valid;
          draw(next);
        }
      }));
    }
    draw({ status: 'identified', dishName: 'Arroz', overallConfidence: 'medium', assumptions: [],
      items: [{ id: 'initial', name: 'Arroz', quantity: 1, unit: 'g', estimatedGrams: 250,
        kcal: 325, protein: 6, confidence: 'medium' }] });
  });
  const add = page.locator('[data-meal-result-ingredients-heading] button');
  const draft = page.locator('[data-meal-result-draft]');
  const confirm = page.locator('[data-meal-result-confirm]');
  const rows = page.locator('[data-meal-result-item]');
  await add.click();
  await expect(confirm).toBeDisabled();
  await draft.getByText('Cancelar').click();
  await expect(rows).toHaveCount(1);
  await add.click();
  await draft.locator('input').fill('Tomate');
  const include = draft.getByText('Incluir ingrediente');
  for (const [index, value] of ['100', '18', '0,9'].entries()) {
    await expect(include).toBeDisabled();
    await draft.locator('[data-numeric-field-trigger]').nth(index).click();
    await expect(page.locator('[data-quantity-pad][open]')).toBeVisible();
    await page.keyboard.type(value);
    await page.keyboard.press('Enter');
  }
  await include.click();
  await expect(rows).toHaveCount(2);
  await expect(confirm).toBeEnabled();
  expect(await page.evaluate(() => window.reviewValid)).toBe(true);
  await expect(page.locator('[data-meal-result-metric="kcal"] strong')).toHaveText('343');
  await rows.last().locator('button[aria-label]').click();
  await expect(rows).toHaveCount(1);
  await expect(page.locator('[data-meal-result-metric="kcal"] strong')).toHaveText('325');
});
