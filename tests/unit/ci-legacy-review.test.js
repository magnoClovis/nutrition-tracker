const test = require('node:test');
const assert = require('node:assert/strict');
const {audit,retirementTrial} = require('../../scripts/ci-legacy-review.cjs');
const {analyze} = require('../../scripts/ci-smoke-report.cjs');
const {parity} = require('../../scripts/ci-public-parity.cjs');

test('profile paths with runtime detection are not retirement candidates',()=>{
  const {runtimeSpecific}=require('../../scripts/ci-legacy-review.cjs');
  for(const name of ['profile-choice-field','temporal-field-date']){
    const file=require.resolve('../smoke/'+name+'.visual.spec.js');
    assert.ok(runtimeSpecific(require('node:fs').readFileSync(file,'utf8')));
  }
  assert.ok(runtimeSpecific('typeof window.debugFirestoreReadMetrics'));
  assert.ok(runtimeSpecific('if (usesModularRuntime)'));
});

test('legacy exposure preserves bootstrap and runtime branches and binds costs by ID',()=>{
  const {exposure}=require('../../scripts/ci-legacy-review.cjs');
  const list={errors:[],suites:['auth.setup.js','one.spec.js','two.spec.js'].map(file=>({
    title:file,specs:[{file,line:1,id:file,title:'case',tests:[{projectId:'mobile',annotations:[],
      status:'expected',results:[]}]}]}))};
  const cases=analyze(list).rows.map(({id},i)=>({id,kind:'clean',durationMs:i+1})).reverse();
  const read=file=>file==='one.spec.js'?'requireModular':'ordinary';
  assert.deepEqual(exposure(list,cases,read),{preserved:2,review:1,reviewCaseMs:3,retire:false});
  const {reviewCases}=require('../../scripts/ci-legacy-review.cjs');
  const files={'two.spec.js':"require('./helper')",'helper.js':"require('./branch.cjs')",
    'branch.cjs':"require('./helper'); if (legacyDish) return;"};
  const inspect=()=>reviewCases(list,cases,file=>files[file]||read(file));
  assert.deepEqual(inspect().map(r=>[r.file,r.id,r.caseMs,r.indirect]),
    [['two.spec.js',cases[0].id,3,['branch.cjs']]]);
  files['helper.js']='require(variable)';
  assert.deepEqual(inspect()[0].indirect,['?']);
  files['helper.js']="require('../outside')";
  assert.deepEqual(inspect()[0].indirect,['?']);
  for(const invalid of [cases.slice(1),[cases[0],cases[0],cases[2]],
      [{...cases[0],kind:'failure'},...cases.slice(1)]])
    assert.throws(()=>exposure(list,invalid,read));
});

test('public parity binds runtime, discovery and execution without approving retirement',()=>{
  function report(suite,listOnly) {
    const file='initial-loading.visual.spec.js';
    const specs=Array.from({length:26},(_,i)=>({file,line:i+1,id:String(i),title:String(i),
      tests:[{projectId:'mobile',expectedStatus:'passed',status:listOnly?'skipped':'expected',
        annotations:[],results:listOnly?[]:[{status:'passed',duration:1}]}]}));
    return {config:{metadata:{trofiaRuntime:suite},workers:4},stats:{duration:20},
      errors:[],suites:[{title:file,specs}]};
  }
  const result=parity(report);
  assert.equal(result.retire,false);
  assert.equal(result.savingsMs,null);
  for (const change of [r=>r.config.workers=2,r=>r.config.metadata.trofiaRuntime='legacy',
    r=>r.suites[0].specs[0].id='other',r=>r.errors.push('private')]) {
    assert.throws(()=>parity((suite,listOnly)=>{
      const r=report(suite,listOnly);
      if (suite==='vite' && !listOnly) change(r);
      return r;
    }));
  }
});
const {waves} = require('../../scripts/ci-operations.cjs');
const {requireModular} = require('../smoke/runtime-contract.cjs');

test('only legacy may skip a missing modular capability',()=>{
  const config = trofiaRuntime=>({config:{metadata:{trofiaRuntime}}});
  assert.equal(requireModular(config('legacy'),false),false);
  assert.equal(requireModular(config('legacy'),true),true);
  assert.equal(requireModular(config('vite'),true),true);
  assert.throws(()=>requireModular(config('vite'),false),/Vite/);
  assert.throws(()=>requireModular(config('unknown'),true));
  assert.throws(()=>requireModular(config('vite'),undefined));
});

test('legacy bootstrap still loads local scripts in order before mounting the app',()=>{
  const fs = require('node:fs'), path = require('node:path');
  const root = path.join(__dirname,'../..');
  const html = fs.readFileSync(path.join(root,'tests/fixtures/index.legacy.html'),'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"?]+)[^"]*"[^>]*>/gi)]
    .filter(m=>!m[1].includes('://'));
  const names = scripts.map(m=>m[1]);
  assert.deepEqual(names.slice(-3),['app-header-navigation.js','nutrition-tracker-controller.js','app.js']);
  assert.equal(new Set(names).size,names.length);
  for (const [tag,file] of scripts) {
    assert.ok(fs.existsSync(path.join(root,file)),file);
    assert.doesNotMatch(tag,/\s(?:async|defer)\b/);
  }
  const app = fs.readFileSync(path.join(root,'app.js'),'utf8');
  assert.match(app,/ReactDOM\.createRoot\(document\.getElementById\('root'\)\)/);
  assert.match(app,/_root\.render\(React\.createElement\(App\)\)/);
});
function list() {
  return {errors:[],suites:[{title:'demo.spec.js',specs:[],suites:[{
    title:'PRIVATE',specs:[{file:'demo.spec.js',line:3,id:'same',title:'test',
      tests:[{projectId:'desktop',status:'skipped',expectedStatus:'passed',results:[],annotations:[]}]}]
  }]}]};
}
const source = () => 'test.skip(!hasCredentials);\ntest.skip(flag);\nif (!usesFrozenLegacyLoader) expect(x);';
test('anonymous nested backup group stays distinct from a flattened or invalid title',()=>{
  const grouped=list(), root=grouped.suites[0], suite=root.suites[0];
  suite.title='';
  assert.equal(audit(grouped,grouped,source).common,1);
  const flat={errors:[],suites:[{title:root.title,specs:suite.specs}]};
  assert.equal(audit(grouped,flat,source).common,0);
  for(const field of [suite.specs[0],root,suite.specs[0].tests[0],suite]){
    const key=field.projectId?'projectId':'title',previous=field[key];
    field[key]=field===suite?' ':'';
    assert.throws(()=>audit(grouped,grouped,source));
    field[key]=previous;
  }
});

test('legacy rehearsal retains both suites on unreviewed skips, drift or unstable Vite',()=>{
  const discovery = audit(list(),list(),source);
  const legacy=list(), vite=list();
  const one=vite.suites[0].suites[0].specs[0].tests[0];
  one.status='expected';
  one.results=[{status:'passed',duration:1}];
  const skips=analyze(legacy).rows.map(r=>r.id);
  assert.equal(retirementTrial(discovery,legacy,vite,skips).mode,'manual-review');
  assert.equal(retirementTrial({...discovery,expectedIds:['different']},legacy,vite,skips).mode,'retain-both');
  assert.equal(retirementTrial(discovery,legacy,vite,[]).mode,'retain-both');
  assert.equal(retirementTrial({...discovery,changed:1},legacy,vite,skips).mode,'retain-both');
  assert.equal(retirementTrial(discovery,vite,vite,skips).mode,'retain-both');
  one.results.unshift({status:'failed',duration:3});
  assert.equal(retirementTrial(discovery,legacy,vite,skips).mode,'retain-both');
});

test('maintenance counts distinct source lines once per file, never raw values',()=>{
  const {maintenance}=require('../../scripts/ci-legacy-review.cjs');
  const data=list();
  data.suites[0].suites[0].specs[0].tests.push({...data.suites[0].suites[0].specs[0].tests[0],projectId:'mobile'});
  const result=maintenance(data,()=>source()+'\npage.reload(); page.reload();\npage.waitForTimeout(100);\nbrowser.newContext();');
  assert.deepEqual(result,{files:1,credentials:1,skip:1,runtime:1,reload:1,'fixed-wait':1,context:1});
  assert.throws(()=>maintenance(data,()=>''));
});

test('discovery is not execution or evidence of equivalent assertions',()=>{
  const result = audit(list(),list(),source);
  assert.equal(result.common,1);
  assert.equal(result.declaredSkips,0);
  assert.equal(result.equivalenceProven,false);
  assert.deepEqual(result.review[0].hints.map(h=>h.kind),['credentials','skip','runtime']);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
});
test('same id does not mask suite, file, project, title or annotation changes',()=>{
  for (const mutate of [s=>s.title='other',s=>s.specs[0].title='other',
    s=>s.specs[0].tests[0].projectId='mobile', (s,root)=>root.title=s.specs[0].file='two.spec.js']) {
    const b=list();
    mutate(b.suites[0].suites[0],b.suites[0]);
    const r=audit(list(),b,source);
    assert.equal(r.common,0);
    assert.equal(r.legacyOnly,1);
    assert.equal(r.viteOnly,1);
  }
  const b=list();
  b.suites[0].suites[0].specs[0].tests[0].annotations.push({type:'skip'});
  const r=audit(list(),b,source);
  assert.equal(r.changed,1);
  assert.deepEqual(r.changedFields,{annotations:1});
  assert.equal(r.declaredSkips,1);
});
test('report changed fields once per contract without leaking metadata values',()=>{
  const b=list(),spec=b.suites[0].suites[0].specs[0];
  spec.line++;
  spec.tests[0].timeout=1234567;
  spec.tags=['PRIVATE'];
  const result=audit(list(),b,source);
  assert.equal(result.changed,1);
  assert.deepEqual(result.changedFields,{line:1,timeout:1,tags:1});
  assert.doesNotMatch(JSON.stringify(result),/PRIVATE|1234567/);
});
test('reject incomplete discovery and unsafe paths',()=>{
  const b=list();
  assert.throws(()=>audit(list(),b,()=>null));
  b.suites[0].suites[0].specs[0].file='../x.js';
  assert.throws(()=>audit(list(),b,source));
  assert.throws(()=>audit(list(),{...list(),errors:['private']},source));
});

const key = c=>c.repeat(64);
function group(id,resource,scope='isolated',requires=[]) {
  return {id:key(id),resources:[key(resource)],scope,requires:requires.map(key),
    ready:true,affected:false,durationMs:1,failures:0};
}
test('waves enforce dependency barriers, exclusive ports and single shared account',()=>{
  const items = [group('a','1','shared'),group('b','2','shared'),group('c','1'),
    group('d','3','isolated',['a']),group('e','4')];
  items[1].affected=true;
  assert.deepEqual(waves(items,4),[['b','c','e'],['a'],['d']].map(ids=>ids.map(key)));
  assert.equal(waves(items,1).length,5);
});
test('no partial schedule on missing resources, cycles, unknowns or malformed inputs',()=>{
  for (const change of [{resources:[]},{requires:[key('b')]},{requires:[key('a')]},{ready:false}])
    assert.equal(waves([{...group('a','1'),...change}],2),null);
  assert.equal(waves([group('a','1','shared',['b']),group('b','2','isolated',['a'])],2),null);
});
