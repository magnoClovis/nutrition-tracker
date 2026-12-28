const test=require('node:test');
const assert=require('node:assert/strict');
const {exact,replay,verifyArtifact}=require('../../scripts/ci-retry-local.cjs');
const {analyze}=require('../../scripts/ci-smoke-report.cjs');
const sha='a'.repeat(40);
const report={config:{metadata:{trofiaRuntime:'vite'}},errors:[],suites:[{specs:['setup','mobile'].map(id=>({
  id,tests:[{projectId:id,expectedStatus:'passed',status:'expected',results:[{status:'passed',duration:7}]}]
}))}]};
const ids=analyze(report).rows.map(r=>r.id);
test('measure only comparable full attempts and preserve failures among extras',()=>{
  const {measure}=require('../../scripts/ci-retry-local.cjs');
  const first={version:1,runId:1,environment:'a'.repeat(64),suiteDigest:'b'.repeat(64),
    endedAt:1,cases:ids.map(id=>({id,durationMs:7,kind:'clean'}))};
  const next=structuredClone(first);
  next.endedAt=2;
  next.cases[1].kind='failure';
  next.cases[1].durationMs=15;
  const cost=patch=>measure(report,[ids[0]],first,{...next,...patch});
  assert.deepEqual(cost({}),{requiredMs:7,extraMs:15,extraNotClean:1,requiredNotClean:0,
    outsideSelection:'new-non-clean',savingsMs:null});
  assert.equal(cost({cases:first.cases}).outsideSelection,'clean');
  assert.equal(measure(report,ids,first,next).outsideSelection,'not-applicable');
  for(const patch of [{runId:2},{environment:'c'.repeat(64)},{suiteDigest:'d'.repeat(64)},
    {endedAt:1},{cases:next.cases.slice(1)},{cases:[next.cases[0],next.cases[0]]}])
    assert.throws(()=>cost(patch));
});
test('reviewed legacy skips are not counted as passes or redundant work',()=>{
  const {measure}=require('../../scripts/ci-retry-local.cjs');
  const original=structuredClone(report);
  const t=original.suites[0].specs[1].tests[0];
  t.status='skipped';t.results[0].status='skipped';
  const first={version:1,runId:1,environment:'a'.repeat(64),suiteDigest:'b'.repeat(64),
    endedAt:1,cases:ids.map((id,i)=>({id,durationMs:7,kind:i?'other':'clean'}))};
  const next=structuredClone(first);next.endedAt=2;
  assert.throws(()=>measure(original,[ids[0]],first,next));
  assert.deepEqual(measure(original,[ids[0]],first,next,[ids[1]]),{
    requiredMs:7,extraMs:0,extraNotClean:0,requiredNotClean:0,outsideSelection:'not-applicable',savingsMs:null});
  next.cases[1].kind='failure';
  assert.throws(()=>measure(original,[ids[0]],first,next,[ids[1]]));
});
test('exact retry requires every project and only clean first passes',()=>{
  assert.equal(exact('vite',ids,report),14);
  assert.throws(()=>exact('legacy',ids,report));
  assert.throws(()=>exact('vite',ids.slice(1),report));
  for(const change of [
    r=>r.errors.push({}),r=>r.suites[0].specs.pop(),
    r=>r.suites[0].specs.push(r.suites[0].specs[0]),
    r=>r.suites[0].specs[1].tests[0].projectId='desktop',
    r=>r.suites[0].specs[1].tests[0].results[0].retry=1,
    r=>r.suites[0].specs[1].tests[0].results[0].status='skipped'
  ]){
    const altered=structuredClone(report);
    change(altered);
    assert.throws(()=>exact('vite',ids,altered));
  }
});
test('drift, discovery fallback and unsuccessful execution cannot produce a checked replay',()=>{
  let calls=0;
  const adapter={tree:()=>sha,preview:(runtime,original,list,cb)=>{
    cb({ids,filter:['--grep','exact']});
    return {mode:'diagnostic',selected:2,reuse:false};
  },execute:args=>{
    calls++;
    assert.deepEqual(args,['test','--config','playwright.vite.config.js','--reporter=json','--grep','exact']);
    return {code:0,report};
  }};
  const run=patch=>replay('vite',{}, {...adapter,...patch});
  let n=0;
  assert.equal(run({tree:()=>n++?'b'.repeat(40):sha}).mode,'full');
  assert.equal(run({preview:()=>({mode:'full'})}).mode,'full');
  assert.equal(calls,0);
  assert.equal(run({execute:()=>({code:1,report})}).mode,'unresolved');
  assert.equal(run({tree:()=>++n===5?'b'.repeat(40):sha}).mode,'unresolved');
  assert.deepEqual(run({}),{mode:'checked',selected:2,reuse:false,repeatedMs:14,approved:false});
});
test('after-fix replay binds a clean descendant to the complete impact of its failed ancestor',()=>{
  const {afterFix}=require('../../scripts/ci-retry-preview.cjs');
  const head='b'.repeat(40);
  const git=cmd=>({'rev-parse':head,status:'','merge-base':sha})[cmd];
  const specs=['tests/smoke/app.smoke.spec.js'];
  const inspect=(base,current)=>{
    assert.equal(base,sha);assert.equal(current,head);
    return {mode:'advisory',risk:'R3',specs};
  };
  assert.deepEqual(afterFix(sha,head,git,inspect),specs);
  const diary=require('../../scripts/ci-impact.cjs').classify([{path:'diary-screen.js',status:'M'}]);
  assert.equal(afterFix(sha,head,git,()=>diary).length,11);
  assert.throws(()=>afterFix(sha,head,git,()=>({...diary,specs:diary.specs.slice(1)})));
  for(const key of ['rev-parse','status','merge-base'])
    assert.throws(()=>afterFix(sha,head,k=>k===key?'drift':git(k),inspect));
  for(const invalid of [{mode:'full'},{risk:'R5'},{specs:[]},{specs:Array(9).fill(specs[0])}])
    assert.throws(()=>afterFix(sha,head,git,()=>({...inspect(sha,head),...invalid})));
  assert.throws(()=>afterFix(sha,sha,git,inspect));
});

test('retry demo confines Playwright cleanup to its own ignored directory',()=>{
  const config=require('../../scripts/ci-retry-demo/playwright.config.js');
  const path=require('node:path');
  assert.equal(config.outputDir,path.resolve(__dirname,'../../scripts/ci-retry-demo/test-results'));
  assert.notEqual(config.outputDir,path.resolve(__dirname,'../../test-results'));
});

test('PR retry cost rejects a mismatched checkout, inventory, environment or suite',()=>{
  const {bindSnapshot}=require('../../scripts/ci-retry-local.cjs');
  const {digest}=require('../../scripts/ci-job-proof.cjs');
  const ids=digest(['a','b']);
  const item={tree:'tree',observedIds:ids,inventoryDigest:ids,missing:0,expected:2,observed:2,
    clean:1,environment:'os',dependencies:'deps',buildInputs:'inputs',runtime:'vite',workflow:'wf',suiteSources:'suite'};
  const snap={cases:[{id:'b',kind:'clean'},{id:'a',kind:'failure'}],
    environment:digest(['os','deps','inputs']),suiteDigest:digest(['vite','wf','suite',ids])};
  bindSnapshot(item,snap,'tree');
  for(const key of Object.keys(item))assert.throws(()=>bindSnapshot({...item,[key]:'changed'},snap,'tree'));
  assert.throws(()=>bindSnapshot(item,{...snap,cases:[snap.cases[0],snap.cases[0]]},'tree'));
});

test('accept only the matching failed main push and bounded artifact',()=>{
  const repository={full_name:'owner/name'};
  const run={id:1,head_sha:sha,run_attempt:1,event:'push',head_branch:'main',status:'completed',
    conclusion:'failure',path:'.github/workflows/ci.yml',repository,head_repository:repository};
  const meta={workflow_run:{id:1,head_sha:sha},name:'playwright-vite-failure-1-1',
    expired:false,size_in_bytes:100,digest:'sha256:'+'1'.repeat(64)};
  const verify=(r,m)=>verifyArtifact({...meta,...m},{...run,...r},'vite',1,repository.full_name,sha);
  verify();
  const pr={...run,event:'pull_request',head_branch:'feature'};
  assert.throws(()=>verifyArtifact(meta,pr,'vite',1,repository.full_name,sha));
  verifyArtifact(meta,pr,'vite',1,repository.full_name,sha,true);
  assert.throws(()=>verifyArtifact(meta,run,'vite',1,repository.full_name,sha,true));
  assert.throws(()=>verifyArtifact(meta,{...pr,head_repository:{full_name:'fork/repo'}},
    'vite',1,repository.full_name,sha,true));
  for(const patch of [{event:'pull_request'},{head_branch:'other'},{head_sha:'x'},{run_attempt:2},
    {path:'other'},{head_repository:{full_name:'other'}},{conclusion:'success'}])
    assert.throws(()=>verify(patch));
  for(const patch of [{expired:true},{digest:null},{name:'other'},{size_in_bytes:32000001}])
    assert.throws(()=>verify({},patch));
});
