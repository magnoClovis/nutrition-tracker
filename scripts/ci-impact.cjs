'use strict';
const {execFileSync} = require('node:child_process');

const scopes = new Map([
  ['profile-choice-field.visual', ['registration-progressive.visual']],
  ['pantry-screen.js', ['i8-pantry-shell.visual','pantry-choice-field.visual','authenticated-flows']],
  ['diary-screen.js', ['desktop-diary.visual','i4b-add-sheet.visual','authenticated-flows']],
  ['metrics-screen.js', ['i10-metrics-journey.visual','metrics-choice-field.visual','metrics-numeric-field.visual']],
  ['choice-field.js', ['profile-choice-field.visual','pantry-screen.js','metrics-screen.js','choice-field.visual']],
  ['searchable-choice-field.js', ['pantry-screen.js','searchable-choice-field.visual']],
]);
const localSpecs = new Set([...scopes.values()].flat().filter(x => !x.endsWith('.js')));
const full = () => ({risk:'R5', mode:'full', specs:[]});

function titleOnly(before, after) {
  const title = /^  <title>[\p{L}\p{N} .:–-]{1,80}<\/title>$/gmu;
  return typeof before === 'string' && typeof after === 'string' && before !== after &&
    [before,after].every(s => s.match(title)?.length === 1 && s.match(/<title\b/gi)?.length === 1) &&
    before.replace(title,'') === after.replace(title,'');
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
    if (change?.status !== 'M' || typeof file !== 'string' ||
        !/^[\w./-]+$/.test(file) || file.split('/').some(s => !s || s.startsWith('.'))) return full();
    if (/^documentation\/.+\.md$/.test(file) || ['README.md','ROADMAP.md'].includes(file)) continue;
    if (file === 'index.html' && titleOnly(change.before,change.after)) {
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
  return {risk:'R'+level, mode:level === 0 ? 'preflight' : level === 4 ? 'full' : 'advisory',
    specs:[...specs].sort()};
}

function fromGit(base, head) {
  try {
    if (![base,head].every(ref => typeof ref === 'string' && /^[a-f0-9]{40}$/.test(ref))) return full();
    const git = (...args) => execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
    const ancestor = git('merge-base','--all',base,head).trim();
    if (!/^[a-f0-9]{40}$/.test(ancestor)) return full();
    const fields = git('diff','--no-ext-diff','--no-renames','--name-status','-z',ancestor,head).split('\0');
    if (fields.pop() !== '' || fields.length % 2) return full();
    const changes = [];
    for (let i=0; i<fields.length; i+=2) {
      const item = {status:fields[i],path:fields[i+1]};
      if (item.path === 'index.html') {
        item.before = git('show',ancestor+':index.html');
        item.after = git('show',head+':index.html');
      }
      changes.push(item);
    }
    return classify(changes);
  } catch { return full(); }
}
if (require.main === module) console.log(JSON.stringify(fromGit(...process.argv.slice(2))));
module.exports = {classify,fromGit};
