'use strict';
const {execFileSync} = require('node:child_process');

// Exact reviewed paths only. Critical maps order diagnostics, never narrow the gate.
const critical = new Map();
for (const file of ['login-screen.js','verify-email-screen.js','required-profile-modal.js',
    'profile-validation.js','src/components/login-screen.js','src/components/verify-email-screen.js',
    'src/components/required-profile-modal.js','src/composite/profile-validation.js',
    'src/leaf/authenticated-profile-gate.js']) {
  critical.set(file,['app.smoke','app-orchestration','registration-progressive.visual',
    'profile-choice-field.visual','temporal-field-date.visual']);
}
const backup = ['app.smoke','authenticated-flows','generic-dialog.visual','backup-preview-diagnostic'];
for (const file of ['backup-modal.js','src/components/backup-modal.js',
    'firebase-backup-internal.js','firebase-backup-merge-internal.js',
    'src/firebase/firebase-backup-internal.js','src/firebase/firebase-backup-merge-internal.js']) {
  critical.set(file,backup);
}
const scopes = new Map([
  ['profile-choice-field.visual', ['registration-progressive.visual']],
  ['pantry-screen.js', ['i8-pantry-shell.visual','pantry-choice-field.visual','authenticated-flows',
    'app.smoke','generic-dialog.visual','searchable-choice-field.visual']],
  ['diary-screen.js', ['desktop-diary.visual','i4b-add-sheet.visual','authenticated-flows',
    'i4-create-menu.visual','choice-field.visual','numeric-field.visual','temporal-field.visual',
    'app.smoke','generic-dialog.visual','searchable-choice-field.visual','selection-controls.visual']],
  ['metrics-screen.js', ['app.smoke','i10-metrics-journey.visual','metrics-choice-field.visual','metrics-numeric-field.visual']],
  ['choice-field.js', ['profile-choice-field.visual','pantry-screen.js','metrics-screen.js','choice-field.visual']],
  ['searchable-choice-field.js', ['pantry-screen.js','searchable-choice-field.visual']],
]);
const fieldConsumers = ['choice-field','desktop-shell','generic-dialog','i4b-add-sheet',
  'metrics-choice-field','metrics-numeric-field','numeric-field','pantry-choice-field',
  'searchable-choice-field','selection-controls','temporal-field'].map(name=>name+'.visual');
const cssFixtures = ['embedded-camera-hotfix','manual-meal-result','meal-result-sheet'].map(n=>n+'.visual');
const localSpecs = new Set([...cssFixtures,...fieldConsumers,...[...scopes.values()].flat().filter(x => !x.endsWith('.js'))]);
const full = () => ({risk:'R5', mode:'full', specs:[]});

function presentationOnly(before, after) {
  const title = /^  <title>[\p{L}\p{N} .:–-]{1,80}<\/title>$/gmu;
  const color = /^  <meta name="theme-color" content="#[0-9a-fA-F]{6}"\/>$/gm;
  function isolate(html) {
    if(typeof html!=='string')return null;
    const head=html.match(/<head>[\s\S]*?<\/head>/gi);
    if(head?.length!==1)return null;
    const section=head[0];
    if(section.match(/<title\b/gi)?.length!==1 || section.match(title)?.length!==1)return null;
    // Keep the entire tag, position and attributes fixed. Never normalize
    // arbitrary CSS, other metadata, scripts or an SVG title in the body.
    const masked=section.replace(title,'  <title></title>');
    if(section.match(/theme-color/gi)?.length!==1 || section.match(color)?.length!==1)
      return html.replace(section,()=>masked);
    return html.replace(section,()=>masked.replace(color,line=>line.replace(/#[a-fA-F0-9]{6}/,'#000000')));
  }
  const left=isolate(before);
  return left!==null && before!==after && left===isolate(after);
}

// Input must cover the entire PR, never just the latest commit. Not a merge gate.
function classify(changes) {
  if (!Array.isArray(changes) || !changes.length) return full();
  const specs = new Set(), visited = new Set();
  function include(name) {
    if (visited.has(name)) return;
    visited.add(name);
    if (!name.endsWith('.js')) specs.add('tests/smoke/' + name + '.spec.js');
    for (const child of scopes.get(name) || []) include(child);
  }
  let level = 0;
  for (const change of changes) {
    const file = change?.path;
    if (!['M','A'].includes(change?.status) || typeof file !== 'string' ||
        !/^[\w./-]+$/.test(file) || file.split('/').some(s => !s || s.startsWith('.'))) return full();
    if (file === 'documentation/PADRAO-DOCUMENTACAO.md') return full();
    if (/^documentation\/.+\.md$/.test(file) ||
        /^documentation\/snapshots\/\d{4}-\d{2}-\d{2}\/[^/]+\.(pdf|docx)$/.test(file) ||
        ['README.md','ROADMAP.md','VERSIONING.md','bug-inventory.txt'].includes(file)) continue;
    if (change.status !== 'M') return full();
    if (file === 'tests/smoke/ci-preparation.cjs') {
      level = Math.max(level,3);
      ['app.smoke','backup-preview-diagnostic','desktop-diary.visual','desktop-shell.visual','temporal-field.visual'].forEach(include);
      continue;
    }
    if (file === 'tests/smoke/ui-field-preparation.cjs') {
      level = Math.max(level,4);
      fieldConsumers.forEach(include);
      continue;
    }
    if (critical.has(file)) {
      level = 5;
      critical.get(file).forEach(include);
      continue;
    }
    const unit = /^tests\/unit\/(diary-screen|pantry-screen|metrics-screen)\.test\.js$/.exec(file);
    if (unit && changes.some(c => c?.path === unit[1]+'.js' && c.status === 'M')) continue;
    if (file === 'index.html' && presentationOnly(change.before,change.after)) {
      level = Math.max(level,1);
      include('app-orchestration');
      include('initial-loading.visual');
      continue;
    }
    const spec = /^tests\/smoke\/([\w.-]+)\.spec\.js$/.exec(file)?.[1];
    if (spec && localSpecs.has(spec)) {
      level = Math.max(level,2);
      include(spec);
      continue;
    }
    if (!file.endsWith('.js') || !scopes.has(file)) return full();
    level = Math.max(level,file.endsWith('choice-field.js') ? 4 : 3);
    include(file);
  }
  // Keep the affected list for review even when the draft selector would require full CI.
  // This exception is for one exact screen, not an increase to the global cap.
  const diary=level===3 && diaryOnly(changes.map(item=>item.path)) && specs.size===11;
  const result={risk:'R'+level, mode:level === 0 ? 'preflight' : level >= 4 || (specs.size > 8 && !diary) ? 'full' : 'advisory',
    specs:[...specs].sort()};
  if(level===3){
    const code=changes.map(c=>c.path).filter(p=>p!=='README.md'&&!/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
    const screens=code.filter(p=>['pantry-screen.js','metrics-screen.js','diary-screen.js'].includes(p));
    if(screens.length===1 && code.every(p=>p===screens[0]||p==='tests/unit/'+screens[0].replace('.js','.test.js')))
      result.screen=screens[0];
  }
  return result;
}

function fromGit(base, head, readGit) {
  try {
    if (![base,head].every(ref => typeof ref === 'string' && /^[a-f0-9]{40}$/.test(ref))) return full();
    const git = readGit || ((...args) => execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
    const ancestor = git('merge-base','--all',base,head).trim();
    if (!/^[a-f0-9]{40}$/.test(ancestor)) return full();
    const fields = git('diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',ancestor,head).split('\0');
    if (fields.pop() !== '' || fields.length % 2) return full();
    const changes = [];
    for (let i=0; i<fields.length; i+=2) {
      const meta = /^:(100644|000000) 100644 [a-f0-9]{40} [a-f0-9]{40} ([MA])$/.exec(fields[i]);
      if (!meta || (meta[1] === '000000') !== (meta[2] === 'A')) return full();
      const item = {status:meta[2],path:fields[i+1]};
      if (item.path === 'index.html') {
        item.before = git('show',ancestor+':index.html');
        item.after = git('show',head+':index.html');
      }
      changes.push(item);
    }
    return classify(changes);
  } catch { return full(); }
}
if (require.main === module) console.log(JSON.stringify(fromGit(process.argv[2],process.argv[3])));
// Required status/history records do not change the runtime scope.
function titleScope(files) {
  return files.filter(file=>file==='index.html').length===1 &&
    files.every(file=>file==='index.html'||file==='README.md'||
      /^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(file));
}
// Only exact top-level screens with a bounded consumer graph. Never include
// their wrappers, arbitrary helpers or multiple screens by inference.
function diaryOnly(files){
  return files.includes('diary-screen.js') && files.every(p=>p==='diary-screen.js'||
    p==='tests/unit/diary-screen.test.js'||p==='README.md'||
    /^documentation\/(estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
}
function boundedScreen(impact){
  if(impact?.mode!=='advisory'||impact.risk!=='R3')return false;
  return ['metrics-screen.js','pantry-screen.js','diary-screen.js'].includes(impact.screen) &&
    JSON.stringify(impact.specs)===JSON.stringify(classify([{path:impact.screen,status:'M'}]).specs);
}
module.exports = {classify,fromGit,titleScope,boundedScreen,diaryOnly};
