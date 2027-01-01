'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const reviewed = new Set([
  'authenticated-flows.spec.js',
  'app.smoke.spec.js',
  'backup-preview-diagnostic.spec.js',
  'choice-field.visual.spec.js',
  'desktop-diary.visual.spec.js',
  'i10-metrics-journey.visual.spec.js',
  'desktop-shell.visual.spec.js',
  'generic-dialog.visual.spec.js',
  'i4-create-menu.visual.spec.js',
  'i4b-add-sheet.visual.spec.js',
  'i8-pantry-shell.visual.spec.js',
  'metrics-numeric-field.visual.spec.js',
  'metrics-choice-field.visual.spec.js',
  'numeric-field.visual.spec.js',
  'pantry-choice-field.visual.spec.js',
  'searchable-choice-field.visual.spec.js',
  'selection-controls.visual.spec.js',
  'temporal-field.visual.spec.js',
]);
const firstPage = new WeakMap();
const opened = new WeakMap();
const waitingForSession = new WeakMap();
// This runs in fixture teardown even if the test exhausted its own deadline.
function finishSession(page,info) {
  const entry=waitingForSession.get(page);
  waitingForSession.delete(page);
  if(!entry || entry.info!==info || page.isClosed())return;
  const errors=entry.errors, events=errors.diagnostics;
  if(!errors.length && Array.isArray(events) && events.length<50 &&
    events.every(d=>/^phase=bootstrap source=response kind=http-error domain=firestore\.googleapis\.com .* status=(502|503|504)$/.test(d)))
    info.annotations.push({type:'ci-session-isolated'});
}
function openedForSession(page, info, errors) {
  if (info) opened.set(page,{info,errors});
}
async function initialSession(page, wait) {
  const entry=opened.get(page);
  opened.delete(page);
  const marker={type:'ci-session-waiting',description:String(entry?.info.timeout)};
  if(entry){
    waitingForSession.set(page,entry);
    entry.info.annotations.push(marker);
  }
  try {
    const result=await wait(page);
    waitingForSession.delete(page);
    if(entry && entry.info.annotations.includes(marker))
      entry.info.annotations.splice(entry.info.annotations.indexOf(marker),1);
    return result;
  } catch(error) {
    if(entry && error.name==='TimeoutError' && error.message.startsWith('page.waitForFunction: Timeout '))
      entry.info.annotations.push({type:'ci-session-timeout'});
    throw error;
  }
}
function configureAuthenticated(test) {
  if (!enabled()) return;
  test.describe.configure({ retries: 1 });
  test.beforeEach(async ({}, info) => {
    consume(info);
    if(info.retry===1) info.annotations.push({type:'ci-retry-permit-consumed'});
    info.annotations.push({type:'ci-authenticated-scope'});
  });
}
function track(page, info, storageState, expected) {
  if (enabled() && expected && storageState === expected &&
      reviewed.has(path.basename(info.file))) firstPage.set(page,info);
}
function begin(page) {
  const info=firstPage.get(page);
  firstPage.delete(page);
  return info && page.url()==='about:blank' ? info : null;
}
function transient(state, errors, fade) {
  if (errors.length || !Array.isArray(errors.diagnostics) ||
      errors.diagnostics.length>=50 ||
      errors.diagnostics.some(d=>!/^phase=bootstrap source=response kind=http-error domain=firestore\.googleapis\.com .* status=(502|503|504)$/.test(d)) ||
      !state.includes('document=complete ') ||
      !state.includes('loading=true hidden=false ') || !state.includes('root-content=true ')) return false;
  if (/ phase=(preferences|daily-hydration)$/.test(state))
    return errors.diagnostics.length>0;
  return state.endsWith(' phase=splash-hide') && state.includes('hide-requested=true ') &&
    state.includes('app-main=true ') && fade?.running===true &&
    Number.isFinite(fade.elapsed) && Number.isFinite(fade.end) &&
    fade.elapsed>=0 && fade.elapsed<fade.end && fade.end<=2250;
}

// Only a full CI invocation can opt in. Never share results across workers
// via the account, GitHub artifacts, another run or a different checkout.
function enabled(env = process.env) {
  return env.TROFIA_AUTH_RETRY === '1' && env.GITHUB_ACTIONS === 'true' &&
    ['test','vite-smoke'].includes(env.GITHUB_JOB) && env.GITHUB_RUN_ATTEMPT === '1' &&
    /^[1-9]\d*$/.test(env.GITHUB_RUN_ID) && /^[a-f0-9]{40}$/.test(env.GITHUB_SHA);
}
function permit(project, id, env) {
  if (!enabled(env) || !id || !['desktop-chromium','mobile-chromium'].includes(project.name))
    throw Error('backup-retry-scope');
  const digest = createHash('sha256').update(JSON.stringify([env.GITHUB_RUN_ID,
    env.GITHUB_RUN_ATTEMPT,env.GITHUB_SHA,env.GITHUB_JOB,project.name,id])).digest('hex');
  return path.join(project.outputDir, '.backup-retry-'+digest);
}
function consume(info, env = process.env) {
  if (!info.retry) return;
  if (info.retry !== 1) throw Error('backup-retry-limit');
  // No permit after assertion errors, broken cleanup, interrupted workers or setup failures.
  const file=permit(info.project,info.testId,env);
  try { fs.unlinkSync(file); }
  catch(error) {
    if(error.code!=='ENOENT')throw error;
    throw Error('ci-retry-not-authorized: missing or consumed permit; inspect original failure');
  }
}
function decision(test, result, env = process.env) {
  if (!enabled(env) || result.retry !== 0 ||
      test.expectedStatus !== 'passed' || test.retries !== 1) return 'outside-scope';
  if (![1,2].includes(result.errors.length)) return 'error-count';
  const file=path.basename(test.location.file);
  const annotated=type=>result.annotations.some(a=>a.type===type);
  const message=result.errors[0].message || '';
  const boot=reviewed.has(file) && result.status==='failed' && annotated('ci-authenticated-scope') &&
    annotated('ci-initial-transient') && message.includes('app-bootstrap-failed; sanitized diagnostics:');
  const backup=result.status==='timedOut' && file==='authenticated-flows.spec.js' &&
    test.title==='exports, previews, imports, and verifies a real backup round trip' &&
    Number.isSafeInteger(test.timeout) && test.timeout>0 &&
    message.includes('Test timeout of '+test.timeout+'ms exceeded.') &&
    annotated('backup-export-timeout-restored');
  if (result.errors.length===1 && boot) return 'bootstrap';
  if (result.errors.length===1 && backup) return 'backup';
  if (sessionFailure(file,result)) return 'session';
  if (!reviewed.has(file)) return 'unreviewed';
  if (annotated('ci-session-waiting') && !annotated('ci-session-isolated')) return 'isolation-unproven';
  return 'no-transient-proof';
}
function authorize(test, result, env = process.env) {
  if (!['bootstrap','backup','session'].includes(decision(test,result,env))) return false;
  fs.writeFileSync(permit(test.parent.project(),test.id,env),'',{flag:'wx'});
  return true;
}
const sessionSpecs = new Set(['authenticated-flows.spec.js','metrics-numeric-field.visual.spec.js','i4-create-menu.visual.spec.js']);
function sessionFailure(file,result,attempt=0){
  if(result.retry!==attempt || ![1,2].includes(result.errors.length))return false;
  const annotated=type=>result.annotations.some(a=>a.type===type);
  const message=result.errors[0].message || '';
  const session=result.errors.length===1 && sessionSpecs.has(file) &&
    result.status==='failed' && annotated('ci-authenticated-scope') &&
    message.includes('page.waitForFunction: Timeout ') &&
    annotated('ci-session-timeout') && annotated('ci-session-waiting') && annotated('ci-session-isolated');
  // test.timeout is the declared limit; test.setTimeout updates TestInfo instead.
  const limit=result.annotations.find(a=>a.type==='ci-session-waiting')?.description;
  const deadline='Test timeout of '+limit+'ms exceeded.';
  const firstLines=result.errors.map(e=>require('node:util').stripVTControlCharacters(e.message||'').split(/\r?\n/)[0].trim());
  const waiting=result.status==='timedOut' && /^[1-9]\d{0,6}$/.test(limit) &&
    sessionSpecs.has(file) &&
    annotated('ci-authenticated-scope') && annotated('ci-session-waiting') && annotated('ci-session-isolated') &&
    firstLines.every(line=>[deadline,'page.waitForFunction: '+deadline,'Error: page.waitForFunction: '+deadline].includes(line)) &&
    firstLines.some(line=>line.includes('page.waitForFunction: '+deadline));
  return waiting || session;
}
class AuthReporter {
  // A widespread outage should fail the job, not multiply the duration of the entire suite.
  remaining = 4;
  pending = new Set();
  refused = false;
  onBegin(config){this.root=config.rootDir;}
  notify(note) {
    console.log('::warning::'+note);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,note+'\n');
  }
  onTestEnd(test, result) {
    if(enabled() && result.retry===0 && result.steps){
      try{
        const parity=require('../../scripts/ci-assertion-parity.cjs');
        const row=parity.sample(test,result,this.root,
          gap=>console.log('CI_OPT_ASSERTION_GAP '+JSON.stringify(gap)));
        if(row)console.log(parity.marker+JSON.stringify(row));
        if(row && row[1]===null){
          const diagnostic=parity.pollSample(test,result,this.root);
          if(diagnostic[1])console.log('CI_OPT_POLL_CONTROL '+JSON.stringify(diagnostic));
        }
      }catch{console.log('CI_OPT_ASSERTIONS unavailable');}
    }
    if (enabled() && result.retry===0 && !['passed','skipped'].includes(result.status)) {
      // Report only a bounded reason and an opaque correlation key, never the failure text.
      const key=createHash('sha256').update(test.id).digest('hex');
      console.log('CI_OPT_AUTH_DECISION '+JSON.stringify([key,this.remaining?decision(test,result):'budget-exhausted']));
    }
    if (this.remaining && authorize(test,result)) {
      if(result.annotations.some(a=>a.type==='ci-session-isolated'))
        this.notify('CI: espera inicial isolada; repetir o cenário completo no mesmo job.');
      this.remaining--;
      this.pending.add(test.id);
      console.log('CI_OPT_AUTH selective retry permitted');
    } else if (enabled() && result.retry===0 && test.retries===1 &&
        reviewed.has(path.basename(test.location.file)) &&
        !['passed','skipped'].includes(result.status)) {
      this.refused=true;
    }
    if (result.retry === 1 && result.status === 'passed' && !result.errors.length &&
        this.pending.delete(test.id)) {
      const note = 'CI autenticada: instabilidade na primeira tentativa; recuperação no mesmo job.';
      this.notify(this.refused?'CI: caso repetido passou; lote ainda bloqueado.':note);
    }
  }
  onEnd(result) {
    if (result.status === 'passed' && (this.refused || this.pending.size)) return {status:'failed'};
  }
}
module.exports = AuthReporter;
module.exports.finishSession=finishSession;
module.exports.sessionFailure=sessionFailure;
module.exports.decision=decision;
Object.assign(module.exports,{enabled,authorize,consume,configureAuthenticated,track,begin,transient,openedForSession,initialSession});
