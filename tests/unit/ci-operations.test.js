const test = require('node:test');
const assert = require('node:assert/strict');
const {classify,fromGit} = require('../../scripts/ci-impact.cjs');
const {superseded,cacheKey,fullDue,batch,postMerge} = require('../../scripts/ci-operations.cjs');
const {summarize,review,snapshot} = require('../../scripts/ci-efficiency.cjs');
const hash = ch => ch.repeat(64);
const {periodic,obsoleteDrafts,replacement,cacheTrial,alerts,dispatch} = require('../../scripts/ci-pilot.cjs');
const change = path => ({path,status:'M'});

test('review reports coverage gaps and skips without inferring redundancy', () => {
  const make = (...ids) => ({errors:[],suites:[{specs:ids.map(id => ({id,tests:[{
    projectId:'mobile',expectedStatus:'passed',status:'expected',results:[{duration:1,status:'passed'}]
  }]}))}]});
  const a = make('old','shared','unstable'), b = make('new','shared','unstable');
  a.suites[0].specs[2].tests[0].status = 'skipped';
  assert.deepEqual(review(a,b).map(r => r.reason),
    ['legacy-only','compare-assertions','check-outcomes','vite-only']);
  b.errors.push('private');
  assert.throws(() => review(a,b),/Incomplete/);
});

test('only an equivalent verified integral run can suggest a shorter post-merge check', () => {
  const target = {pr:361,branch:'main',event:'push',trustedMerge:true,due:false,
    repository:'test/repo',merge:'354981cce8ce902f76d9c846d1cd48925ef363b9',
    tree:'407807295dd3c34284f139890f2d04c681005a00',base:'5a2afd4a9771c76ea191b248e50016ae671f1366',
    head:'6918d99d2168527ad27d500be61aa4c45dd8682b',environment:hash('d'),
    workflow:hash('e'),dependencies:hash('f'),suite:hash('1'),buildInputs:hash('2')};
  const receipt = {...target,event:'pull_request',verified:true,integral:true,conclusion:'success'};
  const lookup = () => ({...target,receipt});
  assert.deepEqual(postMerge(target,lookup),{mode:'integration-candidate',publish:false});
  const {assess} = require('../../scripts/ci-merge-evidence.cjs');
  const checkout = 'a'.repeat(40);
  const jobs = ['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP',
    'Trofia - integral'].map((name,i)=>({...target,name,conclusion:'success',checkout,
      id:i+1,run_id:42,run_attempt:2,head_sha:target.head,status:'completed'}));
  const proof = () => ({...target,receipt:{...receipt,checkout,jobs,run:42,attempt:2}});
  const read = (_,id)=>[id,target.tree,target.base,target.head];
  assert.deepEqual(assess(target,proof,read),{mode:'integration-candidate',publish:false});
  for (const invalid of [()=>{throw Error('offline');},(_,id)=>[id,target.tree,target.head,target.base],
    (_,id)=>[id,target.tree,target.head],(_,id)=>[id,id===checkout?checkout:target.tree,target.base,target.head]]) {
    assert.deepEqual(assess(target,proof,invalid),{mode:'full',publish:false});
  }
  for (const bad of [jobs.slice(1),[...jobs,jobs[0]],[...jobs,{name:'extra',conclusion:'failure'}],
    jobs.map(j=>({...j,conclusion:'skipped'}))]) {
    assert.equal(assess(target,()=>({...target,receipt:{...proof().receipt,jobs:bad}}),read).mode,'full');
  }
  for (const patch of [{id:1},{run_id:43},{run_attempt:1},{status:'queued'},{head_sha:checkout},
    {checkout:target.head},{repository:'fork/repo'},{environment:hash('e')},{workflow:null},
    {dependencies:undefined},{suite:hash('a')},{buildInputs:hash('b')}]) {
    const altered=structuredClone(proof());
    Object.assign(altered.receipt.jobs[1],patch);
    assert.deepEqual(assess(target,()=>altered,read),{mode:'full',publish:false});
  }
  for (const invalid of [receipt,null,()=>{throw Error('offline');},()=>({...lookup(),repository:'fork/repo'}),
    ()=>({...lookup(),tree:'1'.repeat(40)}),()=>({...lookup(),merge:target.head})])
    assert.equal(postMerge(target,invalid).mode,'full');
  for (const key of Object.keys(receipt)) {
    if (['branch','trustedMerge','due','merge'].includes(key)) continue;
    assert.equal(postMerge(target,()=>({...target,receipt:{...receipt,[key]:null}})).mode,'full');
  }
  for (const patch of [{event:'schedule'},{due:true},{branch:'dev'},{trustedMerge:false}])
    assert.deepEqual(postMerge({...target,...patch},lookup),{mode:'full',publish:false});
});

test('structural confirmation never authorizes reuse; reject incomplete jobs, foreign checkouts and stale runs',()=>{
  const {structuralProof}=require('../../scripts/ci-merge-evidence.cjs');
  const repo={full_name:'owner/repo'}, head='a'.repeat(40), base='b'.repeat(40);
  const pr={number:1,merged:true,base:{ref:'main',sha:base,repo},head:{ref:'topic',sha:head,repo},
    merge_commit_sha:'c'.repeat(40),merged_at:'2026-12-22T13:00:00Z'};
  const run={id:2,repository:repo,head_repository:repo,event:'pull_request',status:'completed',
    conclusion:'success',path:'.github/workflows/ci.yml',head_sha:head,head_branch:'topic',
    run_attempt:2,run_started_at:'2026-12-22T11:00:00Z',updated_at:'2026-12-22T12:00:00Z'};
  const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
    .map((name,i)=>({name,id:i+1,started_at:run.run_started_at,completed_at:run.updated_at,
      conclusion:'success',run_id:2,head_sha:head,run_attempt:2,status:'completed'}));
  const check=(patch={},data={jobs,total_count:4})=>structuralProof(repo.full_name,1,2,'d'.repeat(40),
    path=>path==='pulls/1'?pr:path==='actions/runs/2'?{...run,...patch}:
      path==='actions/runs/2/attempts/1/jobs?per_page=100'?prior:data,
    (_,id)=>[id,'e'.repeat(40),base,head]);
  let prior;
  assert.equal(check().mode,'structural-match');
  assert.equal(check().reuse,false);
  assert.equal(check().carried,0);
  const withFirst=patch=>check({},{jobs:[{...jobs[0],...patch},...jobs.slice(1)],total_count:4});
  const earlier='2026-12-22T10:00:00Z';
  const carried={started_at:earlier,completed_at:run.run_started_at};
  assert.equal(withFirst(carried).mode,'full');
  const source={...jobs[0],...carried,id:10,run_attempt:1};
  for(const patch of [{head_sha:base},{run_id:3},{run_attempt:2},{conclusion:'failure'},
    {started_at:run.run_started_at},{name:'other'},{id:null}]) {
    prior={jobs:[{...source,...patch}],total_count:1};
    assert.equal(withFirst(carried).mode,'full');
  }
  prior={jobs:[source],total_count:1};
  assert.equal(withFirst(carried).carried,1);
  for(const patch of [{id:2},{id:0},{started_at:earlier},{completed_at:earlier},
    {started_at:null},{completed_at:pr.merged_at}])assert.equal(withFirst(patch).mode,'full');
  assert.equal(check({run_started_at:null}).mode,'full');
  for (const patch of [{head_repository:{full_name:'other/repo'}},{run_attempt:1},
    {updated_at:'2026-12-22T13:00:01Z'},{head_sha:base},{event:'push'},{conclusion:'failure'}])
    assert.equal(check(patch).mode,'full');
  assert.equal(check({},{jobs,total_count:5}).mode,'full');
  assert.equal(check({},{jobs:[...jobs,jobs[0]],total_count:5}).mode,'full');
});

test('screen impact includes direct navigation consumers across the smoke suite', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const dir = path.join(__dirname,'../smoke');
  for (const [screen,tab] of [['diary','diario'],['pantry','despensa'],['metrics','metricas']]) {
    const selection = classify([change(screen+'-screen.js')]);
    for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.spec.js'))) {
      // Cutover is a separate project, not selectable in smoke.
      const source = fs.readFileSync(path.join(dir,file),'utf8');
      if (source.includes('tab-'+tab) ||
          (screen === 'diary' && file !== 'cutover-visual-matrix.spec.js' &&
           /open-log-sheet|data-diary-create-menu/.test(source)))
        assert.ok(selection.specs.includes('tests/smoke/'+file),screen+': '+file);
    }
  }
});

test('screen maps retain incremental coverage and escalate broad selections', () => {
  for (const [file,required,mode] of [
    ['diary-screen.js',['desktop-diary.visual','i4-create-menu.visual','i4b-add-sheet.visual','authenticated-flows'],'advisory'],
    ['pantry-screen.js',['i8-pantry-shell.visual','pantry-choice-field.visual','searchable-choice-field.visual','authenticated-flows'],'advisory']
  ]) {
    const plan = classify([change(file)]);
    assert.equal(plan.mode,mode);
    for (const spec of [...required,'app.smoke','generic-dialog.visual'])
      assert.ok(plan.specs.includes('tests/smoke/'+spec+'.spec.js'),spec);
  }
  assert.equal(classify([change('pantry-screen.js'),change('metrics-screen.js')]).mode,'full');
  assert.equal(classify([change('tests/smoke/cutover-visual-matrix.spec.js')]).mode,'full');
});

test('critical paths retain full CI and flag login and backup consumers for early feedback',()=>{
  const fs = require('node:fs');
  const path = require('node:path');
  const dir = path.join(__dirname,'../smoke');
  for (const [file,pattern] of [
    ['login-screen.js',/Criar conta|Create account|Crear cuenta|registration-birth-date-trigger|type=.email/],
    ['backup-modal.js',/[Bb]ackup/]
  ]) {
    const plan = classify([change(file)]);
    assert.equal(plan.mode,'full');
    assert.equal(plan.risk,'R5');
    assert.deepEqual(classify([change('src/components/'+file)]),plan);
    for (const name of fs.readdirSync(dir).filter(n=>n.endsWith('.spec.js') && n !== 'cutover-visual-matrix.spec.js')) {
      if (pattern.test(fs.readFileSync(path.join(dir,name),'utf8')))
        assert.ok(plan.specs.includes('tests/smoke/'+name),name);
    }
  }
  for (const file of ['src/leaf/authenticated-profile-gate.js','firebase-backup-merge-internal.js']) {
    const plan = classify([change('pantry-screen.js'),change(file),change('metrics-screen.js')]);
    assert.equal(plan.risk,'R5');
    assert.equal(plan.mode,'full');
  }
});

test('risk is cumulative and a title cannot mask other changes', () => {
  const before=require('node:fs').readFileSync('index.html','utf8');
  const title = {...change('index.html'),before,after:before.replace(/^  <title>.*<\/title>$/m,'  <title>Início de teste</title>')};
  const icon=before.replace(/(<body>[\s\S]*?<title>)[^<]+/,'$1Ícone');
  assert.notEqual(icon,before);
  assert.equal(classify([{...title,after:icon}]).risk,'R5');
  assert.equal(classify([{...title,after:title.after.replace('<body>','<body class="new">')}]).risk,'R5');
  assert.equal(classify([change('README.md')]).risk,'R0');
  assert.equal(classify([title]).risk,'R1');
  assert.equal(classify([change('tests/smoke/metrics-choice-field.visual.spec.js')]).risk,'R2');
  assert.equal(classify([title,change('metrics-screen.js')]).risk,'R3');
  const shared = classify([change('choice-field.js')]);
  assert.equal(shared.risk,'R4');
  assert.ok(shared.specs.includes('tests/smoke/i8-pantry-shell.visual.spec.js'));
  assert.ok(shared.specs.includes('tests/smoke/registration-progressive.visual.spec.js'));
  for (const bad of [change('src/App.jsx'),change('documentation/../README.md'),
    change('firestore.rules'), {...title,after:title.after+'\n<script></script>'},
    {...change('README.md'),status:'D'},null]) {
    assert.equal(classify([bad,title]).risk,'R5');
  }
  assert.equal(fromGit('--help','main').mode,'full');
});

test('raw cumulative diff rejects mode changes, links, submodules, unknown bases and deletions', () => {
  const base = 'a'.repeat(40), head = 'b'.repeat(40), ancestor = 'c'.repeat(40);
  const raw = (mode,path) => ':100644 '+mode+' '+base+' '+head+' M\0'+path+'\0';
  const plan = data => fromGit(base,head,(cmd,...args) => {
    if (cmd === 'merge-base') return ancestor;
    if (!args.includes(ancestor) || !args.includes(head)) throw Error('missing cumulative diff');
    return data;
  });
  const docs = raw('100644','README.md');
  assert.equal(plan(docs).risk,'R0');
  assert.equal(plan(raw('100644','firestore.rules')+docs).risk,'R5');
  for (const mode of ['100755','120000','160000','000000'])
    assert.equal(plan(raw(mode,'README.md')).risk,'R5');
  assert.equal(fromGit(base,head,()=>base+'\n'+ancestor).risk,'R5');
  assert.equal(plan(docs.slice(0,-1)).risk,'R5');
});

test('documentation additions are bounded and tests alone cannot hide a technical change', () => {
  const add = path => ({path,status:'A'});
  assert.equal(classify([add('documentation/snapshots/2026-11-01/report.pdf')]).risk,'R0');
  for (const file of ['documentation/PADRAO-DOCUMENTACAO.md','documentation/run.js','index.html','x.pdf'])
    assert.equal(classify([add(file)]).risk,'R5');
  const unit = change('tests/unit/diary-screen.test.js');
  assert.equal(classify([unit]).risk,'R5');
  const result = classify([unit,change('diary-screen.js')]);
  assert.equal(result.risk,'R3');
  assert.ok(result.specs.includes('tests/smoke/authenticated-flows.spec.js'));
});

test('obsolete queued drafts only, same trusted context with confirmed coverage', () => {
  const old = {repo:'r',workflow:'w',branch:'b',pr:1,event:'pull_request',sequence:1,
    internal:true,scope:'public',draft:true,hasLease:false,cleanupPending:false,
    sha:'a'.repeat(40),state:'queued'};
  const next = {...old,sequence:2,sha:'b'.repeat(40),coversPrevious:true};
  assert.ok(superseded(old,next));
  const lookup = id=>({...(id===1?old:next),id});
  const drafts=[lookup(2),lookup(1)];
  assert.deepEqual(obsoleteDrafts(drafts,(id,sha,n,head)=>
    id===1 && sha===old.sha && n===2 && head===next.sha),[{review:1,replacedBy:2}]);
  assert.deepEqual(obsoleteDrafts(drafts,()=>false),[]);
  assert.deepEqual(obsoleteDrafts(drafts,()=>{throw Error('offline');}),[]);
  assert.deepEqual(obsoleteDrafts([...drafts,lookup(1)],()=>true),[]);
  assert.deepEqual(obsoleteDrafts([...drafts,{...lookup(2),id:3}],()=>true),[]);
  for (const patch of [{pr:2},{branch:'other'},{hasLease:true},{cleanupPending:true},
    {state:'completed'},{scope:'shared'},{event:'push'},{internal:false},{draft:false}])
    assert.deepEqual(obsoleteDrafts([lookup(1),{...lookup(2),...patch}],()=>true),[]);
  assert.deepEqual(replacement(1,2,lookup),{review:1,replacedBy:2});
  let reads=0;
  assert.equal(replacement(1,2,id=>({...lookup(id),hasLease:++reads>2})),null);
  assert.equal(replacement(1,2,()=>{throw Error('offline');}),null);
  for (const patch of [{repo:'x'},{pr:2},{branch:'x'},{workflow:'x'},{sequence:1},
    {hasLease:true},{draft:false},{cleanupPending:true},{internal:false},{coversPrevious:false}]) {
    assert.equal(superseded(old,{...next,...patch}),false);
  }
  assert.equal(superseded({...old,state:'in_progress'},next),false);
});

test('cache identity cannot cross trust, toolchain or lock boundaries', () => {
  const input = {kind:'chromium',scope:'trusted',repo:'repo',os:'Windows',arch:'x64',
    node:'24',npm:'11',playwright:'version',revision:'revision',lockDigest:hash('a'),installDigest:hash('b')};
  const key = cacheKey(input);
  const browser = {...input,kind:'chromium',scope:'trusted'};
  const sample = [1,2,3].map(run=>({run,key:cacheKey(browser),verified:true,downloadMs:50,restoreMs:30,verifyMs:22}));
  assert.deepEqual(cacheTrial(browser,sample),{trial:false,medianMs:-2});
  assert.equal(cacheTrial(browser,sample.map(s=>({...s,verifyMs:5}))).trial,true);
  assert.equal(cacheTrial(browser,[sample[0],...sample]),null);
  assert.equal(cacheTrial({...browser,scope:'untrusted'},sample),null);
  assert.ok(key);
  for (const patch of [{scope:'untrusted'},{os:'linux'},{lockDigest:hash('c')},{revision:'new'}])
    assert.notEqual(cacheKey({...input,...patch}),key);
  assert.equal(cacheKey({...input,kind:'storageState'}),null);
  assert.equal(cacheKey({...input,installDigest:null}),null);
});

test('cadence at 15 or 30 days, mandatory events and missing evidence take precedence', () => {
  const age = days => ({now:1+days*86400000,last:1,technicalMerges:1,critical:false,release:false,incident:false});
  assert.equal(fullDue(age(29)),false);
  assert.equal(fullDue(age(30)),true);
  assert.equal(fullDue({...age(15),technicalMerges:10}),true);
  assert.equal(fullDue({...age(14),technicalMerges:10}),false);
  for (const key of ['release','critical','incident']) assert.ok(fullDue({...age(1),[key]:true}));
  assert.ok(fullDue({...age(1),last:null}));
});

test('calendar deduplicates main merges, ignores failed validations and defers on busy account',()=>{
  const now=100*86400000;
  const context={now,complete:true,critical:false,release:false,incident:false,free:false};
  const merges=Array.from({length:10},(_,i)=>({sha:String(i).repeat(40),branch:'main',technical:true,type:'merge',at:now-i}));
  const last={...merges[0],at:now-15*86400000,type:'validation',verified:true,integral:true,conclusion:'success'};
  assert.equal(periodic(context,[last,merges[1],...merges.slice(1)]).action,'wait');
  assert.equal(periodic(context,[last,...merges,{...last,at:now,conclusion:'failure'}]).action,'defer');
  assert.equal(periodic({...context,free:true},[last,...merges]).action,'propose-full');
  assert.equal(periodic(context,[last,...merges,{...last,at:now}]).action,'wait');
  assert.equal(periodic(context,[...merges,{...merges[1],technical:false}]).action,'review');
});

test('authenticated rehearsal releases real locks across concurrent groups and failures',async()=>{
  const locks=require('../../scripts/ci-pilot.cjs').rehearsalLocks();
  const make=(id,seed)=>{
    const resources=[0,1,2,3].map(i=>hash(String(seed+i)));
    const [account,port,directory,fixture]=resources;
    return {id:hash(id),requires:[],resources,affected:true,scope:'isolated',ready:true,failures:0,
      durationMs:1,authenticated:true,isolation:{account,port,directory,fixture}};
  };
  const groups=[make('a',1),make('b',5)];
  try{
    const conflicts=[];
    const failed=await dispatch(groups,2,{...locks,run:async id=>{
      for(const group of groups){
        const release=locks.acquire(id,group.resources);
        conflicts.push(release===null);
        if(release)release();
      }
      return id===groups[0].id;
    }});
    assert.deepEqual(conflicts,[true,true,true,true]);
    assert.equal(failed.status,'failed');
    assert.ok(locks.acquire(hash('c'),groups.flatMap(g=>g.resources))());
  }finally{locks.close();}
});
test('real sandbox locks roll back partial acquisitions without disturbing another owner',async()=>{
  const locks=require('../../scripts/ci-pilot.cjs').rehearsalLocks();
  const held=locks.acquire(hash('a'),[hash('2')]);
  try{
    assert.equal(locks.acquire(hash('b'),[hash('1'),hash('2')]),null);
    assert.ok(locks.acquire(hash('c'),[hash('1')])());
    assert.equal(locks.acquire(hash('d'),[hash('2')]),null);
    assert.throws(()=>locks.acquire(hash('e'),['../outside']));
  }finally{held();locks.close();}
  assert.throws(()=>locks.acquire(hash('f'),[hash('1')]));
});
test('dispatcher orders by risk, respects locks, waits for cleanup and blocks downstream after failure',async()=>{
  const group=(id,resource,affected=false,requires=[])=>({id:hash(id),requires,resources:[hash(resource)],
    affected,scope:'isolated',authenticated:false,ready:true,failures:0,durationMs:1});
  const groups=[group('a','1'),group('b','1',true),group('c','2'),group('d','3',true,[hash('b')])];
  const active=new Set(), calls=[];
  assert.equal((await dispatch([{...groups[0],authenticated:true}],2,{})).status,'invalid');
  const isolation={account:hash('1'),port:hash('2'),directory:hash('3'),fixture:hash('4')};
  const account={...groups[0],authenticated:true,resources:Object.values(isolation),isolation};
  for(const g of [{...account,authenticated:false},{...account,resources:[...account.resources,hash('1')]}])
    assert.equal((await dispatch([g],2,{})).status,'invalid');
  for(const key of [null,...Object.keys(isolation)]){
    const other={account:hash('5'),port:hash('6'),directory:hash('7'),fixture:hash('8')};
    if(key)other[key]=isolation[key];
    let active=0,peak=0;
    const result=await dispatch([account,{...account,id:hash('f'),resources:Object.values(other),isolation:other}],2,{
      acquire:async()=>{peak=Math.max(peak,++active);return ()=>{active--;return true;};},
      run:async()=>true
    });
    assert.equal(result.status,'review');
    assert.equal(active,0);
    assert.equal(peak,key?1:2);
  }
  const runs=[];
  assert.equal((await dispatch([account,{...account,id:hash('f')}],2,{
    acquire:async()=>{runs.push('lock');return ()=>{runs.push('release');return true;};},
    run:async()=>true
  })).status,'review');
  assert.deepEqual(runs,['lock','release','lock','release']);
  const adapter={
    acquire:async(id,[key])=>{
      assert.ok(!active.has(key));
      active.add(key);
      return ()=>active.delete(key);
    },
    run:async id=>{calls.push(id[0]);return true;}
  };
  assert.equal((await dispatch(groups,4,adapter)).status,'review');
  assert.deepEqual(calls,['b','c','d','a']);
  assert.equal(active.size,0);
  calls.length=0;
  const failure=await dispatch(groups,4,{...adapter,run:async id=>{calls.push(id[0]);throw Error('failure');}});
  assert.equal(failure.status,'failed');
  assert.deepEqual(calls,['b','c']);
  assert.equal(active.size,0);
  const busy=await dispatch(groups,3,{...adapter,acquire:(id,keys)=>id===hash('c')?null:adapter.acquire(id,keys)});
  assert.equal(busy.status,'blocked');
  assert.equal(active.size,0);
  await assert.rejects(dispatch(groups,2,{...adapter,acquire:()=>()=>false}),/Unconfirmed/);
});

test('ready groups prioritize impact then failures; one shared account at most', () => {
  const groups = ['a','b','c','d','e'].map((ch,i) => ({id:hash(ch),ready:i!==4,
    scope:i<2?'shared':'isolated',failures:i,affected:i===0,durationMs:10}));
  assert.deepEqual(batch(groups,4),[hash('a'),hash('d'),hash('c')]);
  assert.equal(batch([...groups,groups[0]],2),null);
  assert.equal(batch(groups,5),null);
});

const run = (duration,end=20) => ({runId:end,suiteDigest:hash('b'),environment:hash('a'),queuedAt:end-2,startedAt:end-1,endedAt:end,
    report:{errors:[],suites:[{specs:[{id:'secret',tests:[{projectId:'secret',expectedStatus:'passed',
      status:'expected',results:[{status:'passed',duration}]}]}]}]}});

test('duration ranking requires five clean independent runs with the same case set',()=>{
  const {rankSnapshots}=require('../../scripts/ci-efficiency.cjs');
  const recent=snapshot(run(2100));
  const prior=[3,4,5,6,7].map(n=>snapshot(run(1000,n)));
  const invalid=prior.map((p,i)=>({...p,runId:30+i,endedAt:10+i,
    cases:[{...p.cases[0],id:hash('c')}]}));
  const partial=rankSnapshots(recent,[...invalid,...prior.slice(1),prior[1],recent,
    {...prior[0],environment:hash('d')},{...prior[0],endedAt:21}]);
  assert.equal(partial.comparableRuns,4);
  assert.equal(partial.withBaseline,0);
  const result=rankSnapshots(recent,prior);
  assert.equal(result.withBaseline,1);
  assert.deepEqual(result.regressions,[recent.cases[0].id]);
  assert.equal(result.reuse,false);
  assert.equal(result.savingsMs,null);
  assert.ok(!JSON.stringify(result).includes('secret'));
  assert.throws(()=>rankSnapshots({...recent,cases:[]}));
  assert.throws(()=>rankSnapshots({...recent,cases:[...recent.cases,...recent.cases]}));
  assert.throws(()=>rankSnapshots({...recent,raw:'secret'}));
});

test('ranking does not turn skips or failures into slow successful cases',()=>{
  const {rankSnapshots}=require('../../scripts/ci-efficiency.cjs');
  const recent=snapshot(run(1500));
  recent.cases.push({id:hash('e'),durationMs:9000,kind:'failure'},
    {id:hash('f'),durationMs:8000,kind:'other'});
  const result=rankSnapshots(recent);
  assert.equal(result.cleanCaseMs,1500);
  assert.equal(result.other,2);
  assert.equal(result.slowest.length,1);
});

test('report isolates environments, ignores outlier and avoids claiming savings', () => {
  const history = [1000,1000,1000,1000,20000].map((n,i) => snapshot(run(n,i+3)));
  const result = summarize(run(2100),history);
  const warnings = alerts(run(2100),history);
  assert.equal(warnings.length,1);
  assert.match(warnings[0],/^::warning title=CI duration::[a-f0-9]{64} 1000ms -> 2100ms$/);
  assert.deepEqual(alerts(run(1001),history),[]);
  assert.equal(result.regressions,1);
  assert.equal(result.queueMs,1);
  assert.equal(result.caseMs,2100);
  assert.equal(result.savingsMs,null);
  assert.ok(!JSON.stringify(result).includes('secret'));
  history[0].environment = hash('c');
  assert.equal(summarize(run(2100),history).regressions,0);
});

test('history accepts only distinct prior runs with matching test content', () => {
  const a = snapshot(run(1000,3));
  assert.ok(!JSON.stringify(a).includes('secret'));
  const invalid = [{suiteDigest:hash('c')},{version:2},{endedAt:19},{cases:[...a.cases,...a.cases]},
    {report:{}},{cases:[{...a.cases[0],durationMs:-1}]},{runId:20}];
  for (const change of invalid) {
    assert.equal(summarize(run(2000),[{...a,...change}]).cases[0].historyCount,0);
  }
  const result = summarize(run(2000),[a,a,{...a,endedAt:4},{...a,runId:5},run(1000,6)]);
  assert.equal(result.cases[0].historyCount,1);
  assert.throws(() => snapshot({...run(1000),suiteDigest:undefined}));
});

test('only clean samples form a baseline and global errors suppress alerts', () => {
  const past = [3,4,5,6,7].map(end => snapshot(run(2000,end)));
  assert.equal(summarize(run(2999),past).regressions,0);
  assert.equal(summarize(run(3000),past).regressions,1);
  const current = run(3000);
  current.report.errors.push({message:'secret'});
  assert.throws(() => snapshot(current));
  assert.equal(summarize(current,past).regressions,0);
  assert.equal(alerts(current,past),null);
  const retry = run(1000,8);
  const t = retry.report.suites[0].specs[0].tests[0];
  t.status = 'flaky';
  t.results.unshift({status:'failed',duration:10});
  const skip = run(0,9);
  Object.assign(skip.report.suites[0].specs[0].tests[0],{status:'skipped',results:[]});
  const row = summarize(run(3000),[...past.slice(1),snapshot(retry),snapshot(skip)]).cases[0];
  assert.equal(row.priorFailures,1);
  assert.equal(row.baselineMs,null);
});
