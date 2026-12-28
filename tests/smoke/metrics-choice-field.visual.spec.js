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

test.describe('authenticated Metrics ChoiceField visual contract', () => {
  test.skip(!hasCredentials, missingCredentialsMessage);
  test.use({ storageState: AUTH_STATE_PATH });
  require('./auth-retry.cjs').configureAuthenticated(test);
  test.beforeEach(async({page})=>{
    await require('./metrics-first-visit.cjs')(page);
  });

  async function openNutritionProfile(page, labels = { metrics: /M.tricas/i, goals: 'Metas' }) {
    await clickByTutorialKeyOrText(page, 'tab-metricas', labels.metrics);
    const goals=page.getByRole('tab', { name: labels.goals, exact: true });
    try { await goals.click(); }
    catch(error){
      const state=await goals.evaluate(el=>{
        const rect=el.getBoundingClientRect();
        const top=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
        return {tutorial:!!document.querySelector('[data-tutorial-overlay="true"]'),
          release:!!document.querySelector('[data-release-notice="true"]'),
          dialog:!!top?.closest('[role=dialog]'),blocked:!!top&&!el.contains(top),
          tutorialLayer:!!top&&getComputedStyle(top).zIndex==='100001'};
      },undefined,{timeout:1000}).catch(()=>null);
      console.log('CI_OPT_METRICS hit-test',JSON.stringify(state));
      throw error;
    }
    await expect(page.locator('[data-tutorial="nutrition-profile"]')).toBeVisible();
  }

  test('uses the approved described sheets in light and dark modes', async ({ page }) => {
    test.setTimeout(90000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const setTheme = await require('./ui-field-preparation.cjs')(page, {defaultDarkFlag:false});

    for (const theme of ['light', 'dark']) {
      await setTheme(theme);
      await openNutritionProfile(page);

      const profile = page.locator('[data-tutorial="nutrition-profile"]');
      const activityTrigger = page.locator('#metrics-activity-trigger');
      const goalTrigger = page.locator('#metrics-goal-trigger');
      await expect(profile.locator('select:visible')).toHaveCount(0);
      await expect(profile.locator('[data-choice-field-mode="sheet"]')).toHaveCount(2);
      await expect(activityTrigger).toBeVisible();
      await expect(goalTrigger).toBeVisible();

      await activityTrigger.click();
      const sheet = page.locator('[data-choice-field-sheet="true"]');
      await expect(sheet).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Atividade física', exact: true })).toBeVisible();
      await expect(sheet.locator('[role="radio"]')).toHaveCount(5);
      await expect(sheet.locator('[data-choice-field-option-description="true"]')).toHaveCount(5);

      const styles = await page.evaluate(() => {
        const triggerStyle = getComputedStyle(document.querySelector('#metrics-activity-trigger'));
        const sheetStyle = getComputedStyle(document.querySelector('[data-choice-field-sheet="true"]'));
        return {
          triggerBackground: triggerStyle.backgroundColor,
          triggerRadius: triggerStyle.borderRadius,
          sheetBackground: sheetStyle.backgroundColor,
          sheetRadius: sheetStyle.borderTopLeftRadius,
          sheetBackdrop: sheetStyle.backdropFilter || sheetStyle.webkitBackdropFilter,
          viewportWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        };
      });

      expect(styles.triggerRadius).toBe('0px');
      expect(styles.sheetRadius).toBe('28px');
      expect(styles.sheetBackdrop).toBe('none');
      expect(styles.sheetBackground).toBe(styles.triggerBackground);
      expect(styles.scrollWidth).toBe(styles.viewportWidth);
      expect(styles.triggerBackground).toBe(theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(28, 28, 26)');
      await expect(activityTrigger.locator('[data-choice-field-chevron] path')).toHaveAttribute('stroke-width', '1.9');

      const selectedActivity = sheet.locator('[role="radio"][aria-checked="true"]').first();
      await expect(selectedActivity).toBeVisible();
      const selectedActivityLabel = await selectedActivity.locator('[data-choice-field-option-label]').innerText();
      await expect(sheet.getByRole('radio', {checked:true})).toHaveCount(1);
      await expect(selectedActivity.locator('[data-choice-radio]')).toHaveCSS('width','22px');
      await expect(selectedActivity).toHaveCSS('min-height','60px');
      await expect(selectedActivity).toHaveCSS('border-radius','16px');
      await selectedActivity.click();
      await expect(sheet).toHaveCount(0);
      await expect(activityTrigger).toContainText(selectedActivityLabel);

      await goalTrigger.click();
      await expect(sheet).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Objetivo', exact: true })).toBeVisible();
      await expect(sheet.locator('[role="radio"]')).toHaveCount(3);
      await expect(sheet.locator('[data-choice-field-option-description="true"]')).toHaveCount(3);
      const selectedGoal = sheet.locator('[role="radio"][aria-checked="true"]').first();
      await expect(selectedGoal).toBeVisible();
      const selectedGoalLabel = await selectedGoal.locator('[data-choice-field-option-label]').innerText();
      await selectedGoal.click();
      await expect(sheet).toHaveCount(0);
      await expect(goalTrigger).toContainText(selectedGoalLabel);
    }

    await expectNoCriticalErrors(errors);
  });

  test('takes Metrics labels and option copy from PT, EN, and ES app language', async ({ page }) => {
    test.setTimeout(90000);
    await interceptOptionalExternalApis(page);
    const errors = await openApp(page);
    const languages = [
      { code: 'pt', metrics: /M.tricas/i, goals: 'Metas', field: 'Objetivo', option: 'Manutenção' },
      { code: 'en', metrics: /Metrics/i, goals: 'Goals', field: 'Goal', option: 'Maintenance' },
      { code: 'es', metrics: /M.tricas/i, goals: 'Metas', field: 'Objetivo', option: 'Mantenimiento' },
    ];

    for (const language of languages) {
      await setAppLanguage(page, language.code);
      await openNutritionProfile(page, language);
      const goalTrigger = page.locator('#metrics-goal-trigger');
      await expect(goalTrigger).toBeVisible();
      await goalTrigger.click();
      await expect(page.getByRole('heading', { name: language.field, exact: true })).toBeVisible();
      await expect(page.getByRole('radio').filter({ hasText: language.option }).first()).toBeVisible();
      await page.locator('[data-choice-field-close]').click();
    }

    await expectNoCriticalErrors(errors);
  });
});
