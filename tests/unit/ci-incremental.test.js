const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {select, plan, isPublic} = require('../../scripts/ci-incremental');
const {argumentsFor} = require('../../scripts/ci-focused');
const {shadow} = require('../../scripts/ci-incremental');
const smoke = 'tests/smoke/app.smoke.spec.js';
const splash = 'tests/smoke/initial-loading.visual.spec.js';
const event = {action: 'synchronize', before: 'a'.repeat(40),
  pull_request: {draft: true, base: {sha: 'b'.repeat(40)}, head: {sha: 'c'.repeat(40)}}};

test('shadow compares cumulative scope and cannot reduce checks or expose paths',()=>{
  const current=Object.freeze({mode:'focused',specs:Object.freeze(['old','kept'])});
  const result=shadow(event,current,(base,head)=>{
    assert.equal(base,event.pull_request.base.sha);
    assert.equal(head,event.pull_request.head.sha);
    return {mode:'advisory',risk:'R3',specs:['kept','private','extra']};
  });
  assert.match(result.join(' '),/R3.*\+2 \/ -1/);
  assert.doesNotMatch(result.join(' '),/private/);
  assert.deepEqual(shadow({},current),[]);
  assert.match(shadow(event,current,()=>{throw Error('offline');})[0],/indisponível/);
  assert.match(shadow(event,current,()=>({risk:'R5',mode:'full',specs:[]}))[1],/integral/);
});

test('only isolated reminder drafts focus on settings; cumulative native changes stay full',()=>{
  const files=['src/composite/local-reminder-copy.js','src/composite/local-reminder-model.js',
    'src/composite/local-reminder-rotation.js','tests/unit/local-reminders.test.js'];
  assert.deepEqual(select(files,true).specs,[smoke,'tests/smoke/generic-dialog.visual.spec.js']);
  assert.equal(select(files,true).runtime,'vite');
  assert.equal(select(files,false).mode,'full');
  for(const path of ['src/App.jsx','package.json','src/composite/local-reminders-runtime.js',
    'src/firebase/firebase-storage.js','android/app/src/main/AndroidManifest.xml'])
    assert.equal(select([...files,path],true).mode,'full');
});
test('main and review require full even on a previously focused SHA', () => {
  assert.equal(plan({}).mode, 'full');
  assert.equal(plan({...event, action: 'ready_for_review'}).mode, 'full');
  assert.equal(plan({...event, pull_request: {...event.pull_request, draft: false}}).mode, 'full');
  assert.equal(select([smoke], false).mode, 'full');
});

test('all draft events inspect the complete PR, including synchronize', () => {
  for (const action of ['synchronize', 'opened', 'reopened']) {
    const calls = [];
    const result = plan({...event, action}, (...args) => { calls.push(args); return smoke + '\0'; });
    const delta = action === 'synchronize';
    assert.equal(result.mode, 'focused');
    assert.deepEqual(result.specs, [smoke]);
    if (delta) assert.deepEqual(calls[0], ['merge-base', '--is-ancestor', event.before, event.pull_request.head.sha]);
    assert.ok(calls.at(-1).includes(event.pull_request.base.sha + '...' + event.pull_request.head.sha));
  }
});

test('a later editorial push cannot mask a workflow change or missing history', () => {
  const git = (...args) => args.includes(event.pull_request.base.sha + '...' + event.pull_request.head.sha)
    ? '.github/workflows/ci.yml\0README.md\0' : 'README.md\0';
  assert.equal(plan(event, git).mode, 'full');
  assert.equal(plan({...event,before:null},git).mode,'full');
  assert.equal(plan({...event,pull_request:{...event.pull_request,base:null}},git).mode,'full');
});

test('only allowlisted public selections get two workers and omit authentication', () => {
  for (const suite of ['vite','legacy']) {
    const args = argumentsFor(suite,[splash,'tests/smoke/registration-progressive.visual.spec.js']);
    assert.ok(args.includes('--workers=2') && args.includes('--no-deps'));
    const both = [splash,'tests/smoke/registration-progressive.visual.spec.js'];
    assert.ok(argumentsFor(suite,both,undefined,4).includes('--workers=4'));
    assert.ok(argumentsFor(suite,both,'desktop-chromium',4).includes('--workers=2'));
    assert.ok(argumentsFor(suite,[splash],undefined,4).includes('--workers=2'));
    assert.ok(argumentsFor(suite,both,undefined,1).includes('--workers=1'));
    assert.throws(()=>argumentsFor(suite,both,undefined,5));
    for (const specs of [[smoke],[splash,smoke]]) {
      assert.ok(!argumentsFor(suite,specs).some(arg=>arg.startsWith('--workers') || arg==='--no-deps'));
      assert.ok(!argumentsFor(suite,specs,undefined,4).some(arg=>arg.startsWith('--workers') || arg==='--no-deps'));
    }
  }
});

test('unavailable history, deleted files, unknown paths and shared runtime fail back to full', () => {
  assert.equal(plan(event, () => { throw Error('rebase'); }).mode, 'full');
  assert.equal(plan(event, () => 'tests/smoke/missing.spec.js\0').mode, 'full');
  for (const file of ['src/App.jsx', 'package.json', 'worker/index.js', 'android/app/build.gradle',
    'tests/smoke/test-helpers.js', 'tests/smoke/cutover-visual-matrix.spec.js', '.github/workflows/ci.yml']) {
    assert.equal(select([smoke, file], true).mode, 'full');
  }
  assert.equal(select([], true).mode, 'full');
});

test('draft distinguishes unit, public and authenticated scopes, including wrappers', () => {
  assert.equal(select(['tests/unit/a.test.js', 'README.md'], true).mode, 'quick');
  assert.equal(select([splash], true).mode, 'public');
  assert.equal(select([splash, smoke], true).mode, 'focused');
  assert.ok(isPublic(splash + ':11'));
  assert.ok(!isPublic(smoke));
  for (const file of ['login-screen.js','pantry-screen.js','metrics-screen.js',
    'src/components/choice-field.js','firebase-backup-internal.js','goal-toast-feedback-runtime.js']) {
    const result = select([file, file], true);
    assert.equal(result.mode, 'focused');
    assert.equal(result.specs.length, new Set(result.specs).size);
    assert.ok(result.specs.every(f => fs.existsSync(f)));
  }
});

test('bounded Vite-only adapters use their own consumer set only for a synchronized draft',()=>{
  for(const name of ['app-header-navigation','ga-result-card','saved-meal-card','week-screen',
    'generic-dialog','meal-result-sheet','manual-meal-result','selection-controls']){
    const adapter='src/components/'+name+'.js';
    const files=[adapter,'tests/unit/'+name+'.test.js','documentation/estado-atual/RESUMO-STATUS.md'];
    const {base,head}=event.pull_request;
    const read=(op='M',ancestor=base.sha,mode='100644')=>(cmd,...args)=>{
      if(cmd==='merge-base')return ancestor;
      return files.map(path=>(args.includes('--raw')?':100644 '+mode+' '+base.sha+' '+head.sha+' '+op+'\0':'')+path+'\0').join('');
    };
    const result=plan(event,read());
    assert.equal(result.mode,'focused');
    assert.equal(result.runtime,'vite');
    assert.ok(result.specs.includes(smoke));
    assert.ok(result.specs.length>=2&&result.specs.every(file=>fs.existsSync(file)));
    for(const git of [read('A'),read('M',head.sha),read('M',base.sha,'120000')])
      assert.equal(plan(event,git).mode,'full');
    assert.equal(select(files,false).mode,'full');
    assert.equal(select([...files,name+'.js'],true).mode,'full');
    assert.equal(select([...files,'src/components/other.js'],true).mode,'full');
  }
});
test('required profile includes both runtime-dependent profile paths',()=>{
  for(const file of ['login-screen.js','required-profile-modal.js']){
    const result=select([file],true);
    for(const spec of ['profile-choice-field','temporal-field-date'])
      assert.ok(result.specs.includes('tests/smoke/'+spec+'.visual.spec.js'));
  }
});

test('screen consumers widen cumulatively; excessive scope retains the integral gate',()=>{
  const pantry=select(['src/components/pantry-screen.js'],true);
  assert.equal(pantry.mode,'focused');
  for(const name of ['app.smoke','generic-dialog.visual','authenticated-flows','i8-pantry-shell.visual',
    'pantry-choice-field.visual','searchable-choice-field.visual'])
    assert.ok(pantry.specs.includes('tests/smoke/'+name+'.spec.js'));
  for(const files of [['diary-screen.js','tests/unit/other.test.js'],['src/components/diary-screen.js'],
    ['pantry-screen.js','metrics-screen.js']]) assert.equal(select(files,true).mode,'full');
});

test('diary exception requires the complete cumulative regular-file diff and every consumer',()=>{
  const file='diary-screen.js',unit='tests/unit/diary-screen.test.js';
  const run=(files,mode='100644',status='M')=>plan(event,(cmd,...args)=>{
    if(cmd==='merge-base')return event.pull_request.base.sha;
    return files.map(p=>(args.includes('--raw')?':100644 '+mode+' '+'a'.repeat(40)+' '+'b'.repeat(40)+' '+status+'\0':'')+p+'\0').join('');
  });
  const result=run([file,unit,'documentation/estado-atual/RESUMO-STATUS.md']);
  assert.equal(result.mode,'focused');
  assert.equal(result.specs.length,11);
  const {legacySubset}=require('../../scripts/ci-incremental');
  assert.deepEqual(legacySubset(result.specs),['app.smoke','authenticated-flows','choice-field.visual',
    'desktop-diary.visual','i4b-add-sheet.visual','temporal-field.visual'].map(n=>'tests/smoke/'+n+'.spec.js'));
  for(const other of ['metrics-screen.js','tests/smoke/app.smoke.spec.js','src/components/diary-screen.js',
    'tests/unit/ci-operations.test.js','documentation/PADRAO-DOCUMENTACAO.md']){
    assert.equal(run([file,other]).mode,'full');
  }
  assert.equal(run([file],'100755').mode,'full');
  assert.equal(run([file],'100644','D').mode,'full');
  assert.equal(select([file],false).mode,'full');
});

test('draft preparation maps every real smoke consumer, never excludes the authenticated setup',()=>{
  const file='tests/smoke/ci-preparation.cjs';
  const expected=fs.readdirSync('tests/smoke').filter(f=>f.endsWith('.spec.js') &&
    fs.readFileSync('tests/smoke/'+f,'utf8').includes('ci-preparation.cjs')).map(f=>'tests/smoke/'+f).sort();
  const result=select([file],true);
  assert.equal(result.mode,'focused');
  assert.deepEqual(result.specs,expected);
  assert.deepEqual(require('../../scripts/ci-impact.cjs').classify([{path:file,status:'M'}]).specs,expected);
  assert.ok(!argumentsFor('vite',result.specs).includes('--no-deps'));
  assert.equal(select([file],false).mode,'full');
  assert.equal(select([file,'tests/smoke/test-helpers.js'],true).mode,'full');
});

test('focused CLI selects a single file, line and browser without accepting arbitrary flags', () => {
  const args = argumentsFor('vite', [smoke + ':225'], 'desktop-chromium');
  assert.ok(args.includes('--project=desktop-chromium'));
  assert.ok(args.at(-1).endsWith(':225'));
  const pattern = new RegExp(args.at(-1).split(':')[0]);
  assert.match('/tests/smoke/app.smoke.spec.js', pattern);
  assert.match('C:\\tests\\smoke\\app.smoke.spec.js', pattern);
  assert.doesNotMatch('/tests/smoke/other-app.smoke.spec.js', pattern);
  for (const specs of [[], ['--no-deps'], ['../app.js'], [smoke + ':0']]) {
    assert.throws(() => argumentsFor('legacy', specs));
  }
  assert.throws(() => argumentsFor('vite', [smoke], 'auth-setup'));
});

test('only an isolated document title selects orchestration and splash in draft',()=>{
  const before=fs.readFileSync('index.html','utf8');
  const after=before.replace(/^  <title>.*<\/title>$/m,'  <title>Início de teste</title>');
  const {base,head}=event.pull_request;
  const inspect=(html,paths='index.html\0')=>plan(event,(cmd,...args)=>{
    if(cmd==='merge-base')return base.sha;
    if(cmd==='show')return args[0]===head.sha+':index.html'?html:before;
    return args.includes('--raw')?':100644 100644 '+base.sha+' '+head.sha+' M\0index.html\0':paths;
  });
  assert.equal(inspect(after).mode,'public');
  const color=before.replace(/(name="theme-color" content=")#[0-9a-f]{6}/i,'$1#abcdef');
  assert.notEqual(color,before);
  assert.equal(inspect(color).mode,'public');
  assert.equal(inspect(color.replace('#abcdef','#123456" media="print')).mode,'full');
  assert.equal(inspect(color.replace('#abcdef','red')).mode,'full');
  assert.equal(inspect(color.replace('initial-scale=1','initial-scale=2')).mode,'full');
  assert.equal(inspect(after,'index.html\0documentation/estado-atual/RESUMO-STATUS.md\0').mode,'public');
  const {titleScope}=require('../../scripts/ci-impact.cjs');
  for (const other of ['documentation/PADRAO-DOCUMENTACAO.md','documentation/historico/../foo.md',
    'tests/unit/ci-impact.test.js','index.html','documentation/estado-atual/x.js']) {
    assert.equal(titleScope(['index.html',other]),false);
  }
  assert.deepEqual(inspect(after).specs,['tests/smoke/app-orchestration.spec.js',splash]);
  assert.equal(inspect(after+'\n<script></script>').mode,'full');
  assert.equal(inspect(after,'index.html\0firestore.rules\0').mode,'full');
});

test('only mapped draft checks without runtime branches may defer legacy to the full gate',()=>{
  const {draftRuntime}=require('../../scripts/ci-incremental');
  const {runDraft}=require('../../scripts/ci-focused');
  const planFor=(name,risk='R2',other=event)=>{
    const specs=['tests/smoke/'+name+'.spec.js'];
    return draftRuntime(other,{mode:'focused',specs},()=>({risk,mode:'advisory',specs}));
  };
  assert.equal(planFor('desktop-shell.visual'),'vite');
  assert.equal(planFor('desktop-shell.visual','R3'),'both');
  assert.equal(planFor('desktop-shell.visual','R2',{}),'both');
  for(const name of ['choice-field.visual','temporal-field.visual','authenticated-flows','backup-preview-diagnostic','i4b-add-sheet.visual'])
    assert.equal(planFor(name),'both');
  const calls=[];
  runDraft(['tests/smoke/desktop-shell.visual.spec.js'],s=>calls.push(s),'vite');
  assert.deepEqual(calls,['vite']);
});
test('metrics visual review expires when a spec changes, not for CRLF',()=>{
  const {legacySubset}=require('../../scripts/ci-incremental');
  const specs=['i10-metrics-journey','metrics-choice-field'].map(n=>'tests/smoke/'+n+'.visual.spec.js');
  const read=file=>require('node:fs').readFileSync(file,'utf8').replaceAll('\r\n','\n');
  assert.deepEqual(legacySubset(specs,file=>read(file).replaceAll('\n','\r\n')),[]);
  assert.deepEqual(legacySubset(specs,file=>read(file)+'// changed'),specs);
  assert.deepEqual(legacySubset(specs,file=>read(file)+(file===specs[0]?'legacyDish':'')),[specs[0]]);
  assert.deepEqual(legacySubset([...specs,'unknown']),['unknown']);
});
test('bounded screen drafts only drop reviewed duplicates and keep Vite complete',()=>{
  const {draftRuntime,legacySubset}=require('../../scripts/ci-incremental');
  for(const [path,count] of [['metrics-screen.js',1],['pantry-screen.js',2],['diary-screen.js',6]]){
    const current=select([path],true);
    const impact=require('../../scripts/ci-impact.cjs').classify([{path,status:'M'}]);
    assert.equal(draftRuntime(event,current,()=>impact),'mixed');
    const calls=[];
    require('../../scripts/ci-focused').runDraft(current.specs,(s,f)=>calls.push([s,f]),'mixed');
    assert.deepEqual(calls,[['vite',current.specs],['legacy',legacySubset(current.specs)]]);
    assert.equal(calls[1][1].length,count);
    assert.ok(calls[1][1].includes(smoke));
    assert.equal(draftRuntime(event,current,()=>({...impact,risk:'R5'})),'both');
    const mixed=require('../../scripts/ci-impact.cjs').classify([path,smoke].map(path=>({path,status:'M'})));
    assert.equal(draftRuntime(event,current,()=>mixed),'both');
    assert.equal(draftRuntime({},current,()=>impact),'both');
  }
});
test('mixed R2 draft preserves legacy-specific specs and runs all affected cases on Vite',()=>{
  const {draftRuntime}=require('../../scripts/ci-incremental');
  const {runDraft}=require('../../scripts/ci-focused');
  const specs=['desktop-shell','numeric-field','temporal-field'].map(n=>'tests/smoke/'+n+'.visual.spec.js');
  const current=select(specs,true);
  const inspect=()=>require('../../scripts/ci-impact.cjs').classify(specs.map(path=>({path,status:'M'})));
  const runtime=draftRuntime(event,current,inspect);
  assert.equal(runtime,'mixed');
  const calls=[];
  runDraft(specs,(suite,files)=>calls.push([suite,files]),runtime);
  assert.deepEqual(calls,[['vite',specs],['legacy',[specs[2]]]]);
  assert.equal(draftRuntime({},current,inspect),'both');
  assert.equal(draftRuntime(event,current,()=>({...inspect(),risk:'R3'})),'both');
  assert.equal(draftRuntime(event,current,()=>({...inspect(),specs:specs.slice(1)})),'both');
});
test('focused draft checks Vite first, retaining both scopes and failing on either error',()=>{
  const {runDraft}=require('../../scripts/ci-focused');
  for(const specs of [[smoke],[splash,smoke],[splash]]){
    const calls=[];
    runDraft(specs,(suite,files)=>{assert.deepEqual(files,specs);calls.push(suite);});
    assert.deepEqual(calls,specs.includes(smoke)?['vite','legacy']:['legacy','vite']);
  }
  for(const fail of ['vite','legacy']){
    const calls=[];
    assert.throws(()=>runDraft([smoke],suite=>{calls.push(suite);if(suite===fail)throw Error('failed');}));
    assert.deepEqual(calls,fail==='vite'?['vite']:['vite','legacy']);
  }
});

test('isolated camera geometry and meal sheets use only public projects in drafts',()=>{
  const files=['embedded-camera-hotfix','manual-meal-result','meal-result-sheet']
    .map(name=>'tests/smoke/'+name+'.visual.spec.js');
  assert.equal(select(files,true).mode,'public');
  assert.equal(select(files,false).mode,'full');
  assert.equal(select([...files,smoke],true).mode,'focused');
  for(const file of files){
    assert.ok(isPublic(file));
    assert.ok(!isPublic(file.replace('.visual','.private')));
    const source=fs.readFileSync(file,'utf8');
    assert.doesNotMatch(source,/hasCredentials|test-credentials|app-check-fixture|storageState|auth\.setup|test\.skip/);
  }
  for(const rt of ['legacy','vite']){
    assert.ok(argumentsFor(rt,files).includes('--no-deps'));
    assert.ok(!argumentsFor(rt,[...files,smoke]).includes('--no-deps'));
  }
});
test('public pair isolates output, drops credentials, waits for both and propagates failures',async()=>{
  const {publicPair}=require('../../scripts/ci-focused');
  const started=[];
  const env={NUTRITION_TEST_EMAIL:'dummy',TROFIA_CI_APP_CHECK_TOKEN:'dummy',PLAYWRIGHT_JSON_OUTPUT_FILE:'x',
    TROFIA_E5_REFERENCE_SHA256:'stub',NUTRITION_TEST_SECONDARY_PASSWORD:'stub'};
  await publicPair([splash],async(args,clean)=>{
    assert.deepEqual(clean,{TROFIA_PUBLIC_SMOKE:'1'});
    assert.ok(args.includes('--workers=1') && args.includes('--no-deps'));
    started.push(args.find(a=>a.startsWith('--output=')));
    await Promise.resolve();
    assert.equal(started.length,2);
    return 0;
  },env);
  assert.deepEqual(started,['--output=test-results/public-legacy','--output=test-results/public-vite']);
  await assert.rejects(publicPair([smoke],()=>0));
  for(const code of [1,null])await assert.rejects(publicPair([splash],a=>a.at(-1).endsWith('vite')?code:0));
});

test('only modified CSS with reviewed contracts gets a public draft on the integrated base',async()=>{
  const files=['one-ui.css','tests/unit/pantry-screen.test.js','documentation/estado-atual/RESUMO-STATUS.md'];
  const git=(...args)=>{
    if(args[0]==='merge-base')return event.pull_request.base.sha;
    return files.map(f=>(args.includes('--raw')?':100644 100644 '+event.before+' '+event.pull_request.head.sha+' M\0':'')+f+'\0').join('');
  };
  const result=plan(event,git);
  assert.equal(result.mode,'public');
  assert.equal(result.runtime,'both');
  assert.equal(result.specs.length,5);
  assert.ok(result.specs.every(isPublic));
  assert.equal(plan(event,(...a)=>git(...a).replace(' M\0',' D\0')).mode,'full');
  assert.equal(plan(event,(...a)=>a[0]==='merge-base'?event.before:git(...a)).mode,'full');
  assert.equal(select(files,false).mode,'full');
  for(const path of ['app.js','pantry-screen.js','tests/unit/app-entry.test.js','tests/smoke/test-helpers.js'])
    assert.equal(select([...files,path],true).mode,'full');
  const calls=[];
  await require('../../scripts/ci-focused').publicPair(result.specs,args=>{
    assert.ok(args.includes('--workers=1')&&args.includes('--no-deps'));
    calls.push(args[1]);
    return 0;
  },{TROFIA_PUBLIC_WORKERS:'2'});
  assert.equal(new Set(calls).size,2);
});
test('only cumulative R2 public CSS drafts can omit redundant legacy fixtures',async()=>{
  const {draftRuntime,publicCssOnly}=require('../../scripts/ci-incremental');
  const {publicPair}=require('../../scripts/ci-focused');
  const files=['embedded-camera-hotfix','manual-meal-result','meal-result-sheet']
    .map(name=>'tests/smoke/'+name+'.visual.spec.js');
  const inspect=()=>require('../../scripts/ci-impact.cjs').classify(files.map(path=>({path,status:'M'})));
  const current=select(files,true);
  assert.equal(draftRuntime(event,current,inspect),'vite');
  assert.equal(draftRuntime({},current,inspect),'both');
  assert.equal(draftRuntime(event,current,()=>({...inspect(),risk:'R3'})),'both');
  assert.equal(draftRuntime(event,current,()=>({...inspect(),specs:files.slice(1)})),'both');
  for(const extra of ['requireModular','require("./helper")','storageState','import("helper")'])
    assert.equal(publicCssOnly(files,()=> 'innerHTML '+extra),false);
  const calls=[];
  assert.equal(await publicPair(files,args=>{calls.push(args[1]);return 0;},{TROFIA_DRAFT_RUNTIME:'vite'}),1);
  assert.equal(await publicPair(files,args=>{
    assert.ok(args.includes('--workers=2')&&args.includes('--no-deps'));
    return 0;
  },{TROFIA_DRAFT_RUNTIME:'vite',TROFIA_PUBLIC_WORKERS:'2'}),1);
  assert.deepEqual(calls,['--config=playwright.vite.config.js']);
  assert.equal(await publicPair([...files,splash],()=>0,{TROFIA_DRAFT_RUNTIME:'vite'}),2);
  await assert.rejects(publicPair(files,()=>1,{TROFIA_DRAFT_RUNTIME:'vite'}));
});

test('parallel public run requires both devices, the expected runtime and clean cases',()=>{
  const {verifyPublic}=require('../../scripts/ci-focused');
  const tests=['desktop-chromium','mobile-chromium'].map(projectId=>({
    projectId,expectedStatus:'passed',status:'expected',results:[{status:'passed',duration:1}]
  }));
  const list={config:{metadata:{trofiaRuntime:'vite'}},errors:[],suites:[{specs:[{
    file:'initial-loading.visual.spec.js',id:'case',tests:tests.map(t=>({...t,results:[]}))
  }]}]};
  const check=(items,runtime='vite')=>verifyPublic('vite',[splash],{
    config:{metadata:{trofiaRuntime:runtime},workers:1},errors:[],
    suites:[{specs:[{file:'initial-loading.visual.spec.js',id:'case',tests:items}]}]
  },list);
  assert.equal(check(tests).length,2);
  list.suites[0].specs[0].id='another';
  assert.throws(()=>check(tests));
  list.suites[0].specs[0].id='case';
  assert.throws(()=>check(tests,'legacy'));
  assert.throws(()=>check(tests.slice(1)));
  assert.throws(()=>check([...tests,{...tests[0],projectId:'auth-setup'}]));
  tests[0].status='skipped';
  assert.throws(()=>check(tests));
});

test('only a confirmed stale or closed same-repository draft may release its slot before smoke',()=>{
  const {current}=require('../../scripts/ci-draft-current.cjs');
  const repo='org/repo',ref={repo:{full_name:repo},sha:'a'.repeat(40)};
  const old={number:1,draft:true,state:'open',head:{...ref,ref:'feature'},base:{...ref,ref:'main'}};
  const live={...old,head:{...old.head,sha:'b'.repeat(40)}};
  const run=p=>current({pull_request:old},p,repo);
  assert.ok(run(old));
  assert.equal(run(live),false);
  assert.equal(run({...old,state:'closed'}),false);
  assert.ok(run({...live,number:2}));
  assert.ok(run({...live,head:{...live.head,repo:{full_name:'fork/repo'}}}));
  assert.ok(current({pull_request:{...old,draft:false}},live,repo));
});
test('only authenticated jobs use the shared queue and the final check requires both jobs', () => {
  const workflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
  assert.match(workflow, /types: .*ready_for_review/);
  const quick = workflow.split('  quick:')[1].split('  focused:')[0];
  assert.doesNotMatch(quick, /secrets\.|concurrency:/);
  assert.match(quick, /npm run test:unit/);
  assert.match(workflow, /concurrency: &account\s+group: nutrition-authenticated-suite\s+queue: max/);
  assert.equal(workflow.match(/concurrency: \*account/g).length, 2);
  for (const name of ['test', 'vite-smoke']) assert.ok(workflow.includes('needs.' + name + '.result }}" = success'));
});
