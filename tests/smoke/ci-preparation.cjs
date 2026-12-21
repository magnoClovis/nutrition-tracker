'use strict';

// Opt-in A/B experiment. Never use for tests of locale changes or persistence.
async function prepareBackup(page, helpers, mode) {
  const started = Date.now();
  if (mode === 'reduced') await page.emulateMedia({reducedMotion:'reduce'});
  const errors = await helpers.openApp(page);
  let reuse = false;
  if (mode === 'reduced' || mode === 'normal') {
    reuse = await page.evaluate(async () => {
      if (localStorage.getItem('appLang') !== 'pt') return false;
      const link = document.querySelector('[data-tutorial="tab-diario"]');
      if (!link || !link.getClientRects().length || !/Diário/i.test(link.textContent)) return false;
      return (await window.storage.get('language'))?.value === 'pt';
    });
  }
  if (!reuse) await helpers.setAppLanguage(page,'pt');
  await helpers.dismissTutorialIfVisible(page);
  return {errors, durationMs:Date.now()-started, reloads:reuse ? 0 : 1};
}
module.exports = {prepareBackup};
