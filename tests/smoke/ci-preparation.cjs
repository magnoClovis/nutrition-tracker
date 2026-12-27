'use strict';

// Only the Vite backup diagnostic has authenticated A/B evidence.
function backupMode(runtime, requested) {
  if (requested === undefined) return runtime === 'vite' ? 'reduced' : 'baseline';
  if (!['baseline','normal','reduced'].includes(requested)) throw Error('Invalid backup preparation mode');
  return requested;
}

// Never use for tests of locale changes or persistence.
async function prepareBackup(page, helpers, mode) {
  const started = Date.now();
  if (mode === 'reduced') await page.emulateMedia({reducedMotion:'reduce'});
  let errors;
  try {
    errors = await helpers.openApp(page);
  } finally {
    // The preview itself must exercise the normal media preference.
    if (mode === 'reduced') await page.emulateMedia({reducedMotion:null});
  }
  let reuse = false;
  if (mode === 'reduced' || mode === 'normal') {
    reuse = await page.evaluate(async () => {
      if (localStorage.getItem('appLang') !== 'pt') return false;
      const link = Array.from(document.querySelectorAll('[data-tutorial="tab-diario"]'))
        .find(node=>node.getClientRects().length && getComputedStyle(node).visibility==='visible');
      if (!link || !/\bDiário\b/i.test(link.textContent)) return false;
      return (await window.storage.get('language'))?.value === 'pt';
    });
  }
  if (!reuse) await helpers.setAppLanguage(page,'pt');
  await helpers.dismissTutorialIfVisible(page);
  return {errors, durationMs:Date.now()-started, reloads:reuse ? 0 : 1};
}
// Both runtimes exercised by the paired trial. Explicit baseline for rollback.
function diaryLayouts(mode='by-theme') {
  return layoutMatrix([1280,1440,1920],mode);
}
function shellLayouts(mode='by-theme'){
  return layoutMatrix([1024,1280,1440,1920],mode);
}
function layoutMatrix(widths,mode){
  const themes=['light','dark'];
  if(mode==='baseline')return widths.flatMap(width=>themes.map(theme=>({width,theme,reload:true})));
  if(mode!=='by-theme')throw Error('Invalid Diary layout mode');
  return themes.flatMap(theme=>widths.map((width,i)=>({width,theme,reload:i===0})));
}
// Keep all language writes, reloads and assertions. Restore media before
// interacting with the field, including when a navigation fails.
async function prepareTemporal(page, info, phase, action, mode='reduced') {
  if (!['baseline','reduced'].includes(mode) || !['open','pt','en','es'].includes(phase))
    throw Error('Invalid temporal preparation');
  const start = performance.now();
  if (mode === 'reduced') await page.emulateMedia({reducedMotion:'reduce'});
  let failed = false;
  try {
    return await action();
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    info.annotations.push({type:'temporal-preparation',
      description:JSON.stringify({phase,mode,ms:Math.round(performance.now()-start)})});
    if (mode === 'reduced') {
      try { await page.emulateMedia({reducedMotion:null}); }
      catch (error) { if (!failed) throw error; }
    }
  }
}
// Only the 3 locales x 4 tabs. No preference persists into navigation.
async function openNavigation(page,open,info,mode='reduced'){
  if(!['baseline','reduced'].includes(mode))throw Error('Invalid navigation mode');
  const started=performance.now();
  if(mode==='reduced')await page.emulateMedia({reducedMotion:'reduce'});
  let failed=false;
  try{return await open(page);}
  catch(error){failed=true;throw error;}
  finally{
    if(mode==='reduced'){
      try{await page.emulateMedia({reducedMotion:null});}
      catch(error){if(!failed)throw error;}
    }
    info.annotations.push({type:'navigation-open',
      description:JSON.stringify({mode,ms:Math.round(performance.now()-started)})});
  }
}
module.exports = {prepareBackup,backupMode,diaryLayouts,shellLayouts,prepareTemporal,openNavigation};
