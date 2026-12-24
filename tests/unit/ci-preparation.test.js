const test = require('node:test');
const assert = require('node:assert/strict');
const {prepareBackup,backupMode} = require('../smoke/ci-preparation.cjs');

test('Diary layout pilot keeps all widths and themes, reloading on each theme change',()=>{
  const {diaryLayouts}=require('../smoke/ci-preparation.cjs');
  const baseline=diaryLayouts(), grouped=diaryLayouts('by-theme');
  assert.deepEqual(baseline.map(r=>r.width),[1280,1280,1440,1440,1920,1920]);
  assert.deepEqual(baseline.map(r=>r.theme),['light','dark','light','dark','light','dark']);
  const pairs=rows=>rows.map(r=>r.width+':'+r.theme).sort();
  assert.deepEqual(pairs(grouped),pairs(baseline));
  assert.equal(baseline.filter(r=>r.reload).length,6);
  assert.equal(grouped.filter(r=>r.reload).length,2);
  grouped.forEach((r,i)=>assert.equal(r.reload,r.theme!==grouped[i-1]?.theme));
  assert.throws(()=>diaryLayouts('unknown'));
});

test('only Vite backup uses measured preparation by default and permits rollback',async()=>{
  assert.deepEqual(await run(backupMode('vite')),['reduce','open',null,'dismiss']);
  for (const runtime of ['legacy',undefined])
    assert.deepEqual(await run(backupMode(runtime)),['open','pt','dismiss']);
  for (const mode of ['normal','baseline','reduced']) assert.equal(backupMode('vite',mode),mode);
  assert.throws(()=>backupMode('vite','other'));
});

async function run(mode, local='pt', saved='pt', label='Diário', visible=true) {
  const calls = [];
  const page = {
    emulateMedia: async ({reducedMotion}) => calls.push(reducedMotion),
    evaluate: fn => require('node:vm').runInNewContext('('+fn+')()', {
      localStorage:{getItem:()=>local},
      document:{querySelectorAll:()=>[{getClientRects:()=>visible?[{}]:[],textContent:label}]},
      getComputedStyle:()=>({visibility:'visible'}),
      window:{storage:{get:async()=>({value:saved})}}
    })
  };
  const result = await prepareBackup(page,{
    openApp: async () => { calls.push('open'); return ['sentinel']; },
    setAppLanguage: async (_,lang) => calls.push(lang),
    dismissTutorialIfVisible: async () => calls.push('dismiss')
  },mode);
  assert.deepEqual(result.errors,['sentinel']);
  assert.equal(result.reloads,Number(calls.includes('pt')));
  return calls;
}

test('backup experiment preserves default and isolates motion from locale reuse',async () => {
  assert.deepEqual(await run(),['open','pt','dismiss']);
  assert.deepEqual(await run('normal'),['open','dismiss']);
  assert.deepEqual(await run('reduced'),['reduce','open',null,'dismiss']);
});
test('motion preference is restored even on bootstrap failure',async()=>{
  const calls=[];
  await assert.rejects(prepareBackup({emulateMedia:async m=>calls.push(m.reducedMotion)},
    {openApp:async()=>{throw Error('bootstrap');}},'reduced'),/bootstrap/);
  assert.deepEqual(calls,['reduce',null]);
});
test('stale or invisible locale always uses existing reload helper',async () => {
  for (const args of [['es'],['pt','en'],['pt','pt','Diary'],['pt','pt','Diário',false]])
    assert.deepEqual(await run('normal',...args),['open','pt','dismiss']);
});
