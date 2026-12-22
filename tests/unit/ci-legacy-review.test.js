const test = require('node:test');
const assert = require('node:assert/strict');
const {audit} = require('../../scripts/ci-legacy-review.cjs');
const {waves} = require('../../scripts/ci-operations.cjs');
function list() {
  return {errors:[],suites:[{title:'demo.spec.js',specs:[],suites:[{
    title:'PRIVATE',specs:[{file:'demo.spec.js',line:3,id:'same',title:'test',
      tests:[{projectId:'desktop',status:'skipped',expectedStatus:'passed',results:[],annotations:[]}]}]
  }]}]};
}
const source = () => 'test.skip(!hasCredentials);\ntest.skip(flag);\nif (!usesFrozenLegacyLoader) expect(x);';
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
  assert.equal(r.declaredSkips,1);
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
