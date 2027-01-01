const {execFileSync} = require('node:child_process');
const fs = require('node:fs');

// Only exact, reviewed paths qualify for narrower checks in a draft.
const scopes = new Map();
function map(files, specs) {
  for (const file of files.split(' ')) scopes.set(file, specs.split(' '));
}
map('login-screen.js verify-email-screen.js required-profile-modal.js profile-validation.js src/leaf/authenticated-profile-gate.js',
  'app.smoke registration-progressive.visual profile-choice-field.visual temporal-field-date.visual');
map('pantry-screen.js pantry-suggestions-ai.js',
  'i8-pantry-shell.visual pantry-choice-field.visual searchable-choice-field.visual authenticated-flows');
map('diary-screen.js goal-calculator.js goal-toast-feedback-runtime.js',
  'desktop-diary.visual i4-create-menu.visual i4b-add-sheet.visual authenticated-flows');
map('metrics-screen.js', 'app.smoke i10-metrics-journey.visual metrics-choice-field.visual metrics-numeric-field.visual');
map('backup-modal.js firebase-backup-internal.js firebase-backup-merge-internal.js',
  'app.smoke authenticated-flows generic-dialog.visual backup-preview-diagnostic');
map('choice-field.js', 'choice-field.visual pantry-choice-field.visual profile-choice-field.visual metrics-choice-field.visual');
map('searchable-choice-field.js', 'searchable-choice-field.visual pantry-choice-field.visual');
map('tests/smoke/meal-suggestion-pantry.js', 'choice-field.visual selection-controls.visual');
map('tests/smoke/ci-preparation.cjs','app.smoke backup-preview-diagnostic desktop-diary.visual desktop-shell.visual temporal-field.visual');

const specPattern = /^tests\/smoke\/[a-z0-9.-]+\.spec\.js$/;
const isPublic = file => /^tests\/smoke\/(app-orchestration|(initial-loading|registration-progressive|embedded-camera-hotfix|manual-meal-result|meal-result-sheet)\.visual)\.spec\.js(:\d+)?$/.test(file);
const full = reason => ({mode: 'full', reason, specs: []});
function reminderOnly(files){
  const modules=/^src\/composite\/local-reminder-(copy|model|rotation)\.js$/;
  return files.some(f=>modules.test(f))&&files.every(f=>modules.test(f)||
    f==='tests/unit/local-reminders.test.js'||/^documentation\/(estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(f));
}
function select(files, draft) {
  if (!draft) return full('main ou revisão final');
  if (!files.length) return full('diff vazio');
  // Presentation feedback only. Never let a stylesheet hide a mixed change.
  if(files.includes('one-ui.css')){
    if(!files.every(f=>f==='one-ui.css'||/^tests\/unit\/(diary|metrics|pantry)-screen\.test\.js$/.test(f)||
      /^documentation\/(estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(f)))return full('CSS compartilhado com código');
    const specs=['embedded-camera-hotfix','initial-loading','manual-meal-result','meal-result-sheet','registration-progressive']
      .map(n=>'tests/smoke/'+n+'.visual.spec.js');
    return {mode:'public',reason:'CSS: amostra pública, sem aprovação de merge',specs,runtime:'both'};
  }
  if(reminderOnly(files))return {mode:'focused',reason:'módulo local de lembretes',runtime:'vite',
    specs:['tests/smoke/app.smoke.spec.js','tests/smoke/generic-dialog.visual.spec.js']};
  const specs = new Set();
  for (const file of files) {
    if (/^(documentation\/.*|[^/]+\.(md|txt)|tests\/unit\/[\w.-]+\.test\.js)$/.test(file)) continue;
    if (specPattern.test(file) && file !== 'tests/smoke/cutover-visual-matrix.spec.js') {
      specs.add(file);
      continue;
    }
    const key = file.replace(/^src\/(?:components|leaf|firebase|composite)\//, '');
    if (!scopes.has(key)) return full('mudança estrutural ou sem mapeamento');
    for (const name of scopes.get(key)) specs.add('tests/smoke/' + name + '.spec.js');
    // Keep every original consumer. Only widen reviewed screen mappings;
    // other inputs cannot use an advisory result to bypass the full gate.
    if (['pantry-screen.js','metrics-screen.js','diary-screen.js'].includes(key)) {
      const impact = require('./ci-impact.cjs').classify([{path:key,status:'M'}]);
      if (impact.risk!=='R3' || !impact.specs.length) return full('mapa de tela indisponível');
      for (const spec of impact.specs) specs.add(spec);
    }
  }
  if (specs.size > 8) {
    const impact=require('./ci-impact.cjs');
    const diary=impact.classify([{path:'diary-screen.js',status:'M'}]);
    if(!impact.diaryOnly(files)||!impact.boundedScreen(diary)||specs.size!==11||
        diary.specs.length!==specs.size||!diary.specs.every(file=>specs.has(file)))return full('impacto amplo');
  }
  const publicOnly = [...specs].every(isPublic);
  const mode = !specs.size ? 'quick' : publicOnly ? 'public' : 'focused';
  return {mode, reason: 'rascunho', specs: [...specs].sort()};
}

function plan(event, git = (...args) => execFileSync('git', args, {encoding: 'utf8'})) {
  const pr = event.pull_request;
  if (pr?.draft !== true || !['opened', 'reopened', 'synchronize'].includes(event.action)) {
    return full('main ou revisão final');
  }
  const update = event.action === 'synchronize';
  const base = pr.base?.sha;
  const head = pr.head?.sha;
  const required = update ? [base, head, event.before] : [base, head];
  if (!required.every(sha => typeof sha === 'string' && /^[a-f0-9]{40}$/.test(sha))) return full('SHA ausente');
  try {
    if (update) git('merge-base', '--is-ancestor', event.before, head);
    // A follow-up docs commit must not hide an earlier technical change.
    const range = base + '...' + head;
    const files = git('diff', '--no-renames', '--name-only', '-z', range, '--').split('\0').filter(Boolean);
    if (files.some(file => !fs.existsSync(file))) return full('remoção ou renomeação');
    if(reminderOnly(files)){
      const baseModule=base+':src/composite/local-reminder-model.js';
      if(!/^[a-f0-9]{40}$/.test(git('rev-parse','--verify',baseModule).trim()))return full('novo módulo');
    }
    // Literal document title or browser chrome color, never arbitrary markup.
    if (require('./ci-impact.cjs').titleScope(files)) {
      const impact=require('./ci-impact.cjs').fromGit(base,head,git);
      if (impact.risk==='R1' && impact.mode==='advisory' && impact.specs.length &&
          impact.specs.every(file=>fs.existsSync(file))) return select(impact.specs,true);
      return full('HTML estrutural');
    }
    const {viteAdapter,modifiedOnly}=require('./ci-main-integration.cjs');
    const specs=viteAdapter(files);
    if(specs){
      if(git('merge-base','--all',base,head).trim()!==base||!modifiedOnly(files,base,head,git)||
          !specs.every(file=>fs.existsSync(file)))return full('adaptador Vite não confirmado');
      return {mode:'focused',reason:'adaptador exclusivo do Vite',specs,runtime:'vite'};
    }
    const result = select(files, true);
    if(files.includes('one-ui.css')&&result.mode==='public'){
      const {styleOnly}=require('./ci-main-integration.cjs');
      if(git('merge-base','--all',base,head).trim()!==base||!styleOnly(files,base,head,git))
        return full('contrato de CSS não confirmado');
    }
    if(result.specs.length>8){
      const impact=require('./ci-impact.cjs');
      const observed=impact.fromGit(base,head,git);
      if(!impact.boundedScreen(observed)||observed.screen!=='diary-screen.js'||
          JSON.stringify(observed.specs)!==JSON.stringify(result.specs))return full('diff do Diário não confirmado');
    }
    return result.specs.every(file => fs.existsSync(file)) ? result : full('spec ausente');
  } catch {
    return full('histórico indisponível');
  }
}

function publicCssOnly(specs,read=file=>fs.readFileSync(file,'utf8')){
  return specs.length>0 && specs.every(file=>{
    if(!/^tests\/smoke\/(embedded-camera-hotfix|manual-meal-result|meal-result-sheet)\.visual\.spec\.js$/.test(file))return false;
    const source=read(file);
    return !require('./ci-legacy-review.cjs').runtimeSpecific(source) &&
      !/\b(?:require|import|storageState|hasCredentials)\b/.test(source.replace("require('@playwright/test')",'')) &&
      source.includes('innerHTML');
  });
}
// Only reviewed, modified test files with no runtime-specific contracts.
function legacySubset(specs,read=file=>fs.readFileSync(file,'utf8')){
  // Both jobs in #413 and main exercised these exact visual contracts.
  // Never apply that review to a rewritten spec, even under the same name.
  const metrics=new Map([
    ['tests/smoke/i10-metrics-journey.visual.spec.js','27f81408914e85a9babaedda51cb70fc738215fee8c9b52fdcff6b0f0e9ba2d5'],
    ['tests/smoke/metrics-choice-field.visual.spec.js','502e5a55fa98ec1128977820c80f60357c69baefa586587d2d66aab449ab6e47']
  ]);
  const safe=new Set(['desktop-shell.visual','generic-dialog.visual','metrics-numeric-field.visual',
    'numeric-field.visual','searchable-choice-field.visual','selection-controls.visual',
    'i4-create-menu.visual','pantry-choice-field.visual','i8-pantry-shell.visual',
    'app-orchestration','initial-loading.visual'].map(n=>'tests/smoke/'+n+'.spec.js'));
  return specs.filter(file=>{
    if(!safe.has(file)&&!metrics.has(file))return true;
    const source=read(file);
    if(require('./ci-legacy-review.cjs').runtimeSpecific(source))return true;
    return metrics.has(file)&&require('node:crypto').createHash('sha256')
      .update(source.replaceAll('\r\n','\n')).digest('hex')!==metrics.get(file);
  });
}
// The final PR, release, shared helpers and uncertain diffs always retain both.
function draftRuntime(event,current,inspect=require('./ci-impact.cjs').fromGit){
  const pr=event.pull_request;
  if(pr?.draft!==true||!['focused','public'].includes(current.mode)||!current.specs.length)return 'both';
  try{
    const impact=inspect(pr.base.sha,pr.head.sha);
    const screen=require('./ci-impact.cjs').boundedScreen(impact);
    if(impact.mode!=='advisory'||(!screen&&!['R1','R2'].includes(impact.risk))||
      JSON.stringify(current.specs)!==JSON.stringify(impact.specs))return 'both';
    if(current.mode==='public')return impact.risk==='R2'&&publicCssOnly(current.specs)?'vite':'both';
    const keep=legacySubset(current.specs);
    if(screen)return keep.length&&keep.length<current.specs.length?'mixed':'both';
    if(!keep.length)return 'vite';
    return impact.risk==='R2'&&keep.length<current.specs.length?'mixed':'both';
  }catch{return 'both';}
}

// Compare the cumulative analysis with the active gate. Do not promote a
// smaller test set or emit paths from the GitHub event into the summary.
function shadow(event,current,inspect=require('./ci-impact.cjs').fromGit) {
  const pr=event.pull_request;
  if (!pr) return [];
  try {
    const result=inspect(pr.base?.sha,pr.head?.sha);
    if (!/^R[0-5]$/.test(result.risk) || !Array.isArray(result.specs) ||
        !['full','advisory','preflight'].includes(result.mode)) throw Error('Invalid impact');
    const selected=new Set(current.specs);
    const proposed=new Set(result.specs);
    const additional=[...proposed].filter(s=>!selected.has(s)).length;
    const omitted=[...selected].filter(s=>!proposed.has(s)).length;
    return ['Impacto consultivo: '+result.risk+' / '+result.mode+'; sem substituir o gate.',
      current.mode==='full' || result.mode==='full' ? 'Matriz integral em pelo menos um plano; listas não equivalentes.' :
        'Recorte sugerido: +'+additional+' / -'+omitted+' specs frente ao plano vigente.'];
  } catch { return ['Impacto consultivo indisponível; sem alteração no gate.']; }
}

if (require.main === module) {
  const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const {mode, reason, specs, runtime=draftRuntime(event,{mode,specs})} = plan(event);
  fs.appendFileSync(process.env.GITHUB_OUTPUT,'runtime='+runtime+'\n');
  const summary = ['### CI: ' + mode, reason, ...specs.map(file => '- ' + file)];
  if(runtime==='vite')summary.push('Vite primeiro e exclusivo neste recorte; revisão integral mantém os dois ambientes.');
  if(runtime==='mixed')summary.push('Vite: todo o recorte. Legado neste draft: '+legacySubset(specs).join(', ')+'. Revisão integral preservada.');
  summary.push(...shadow(event,{mode,specs}));
  if (mode !== 'full') summary.push('Parcial: não autoriza merge. Marque pronto para revisão para executar a matriz integral.');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
  fs.appendFileSync(process.env.GITHUB_OUTPUT, 'mode=' + mode + '\nspecs=' + JSON.stringify(specs) + '\n');
}
module.exports = {select, plan, isPublic,shadow,draftRuntime,legacySubset,publicCssOnly};
