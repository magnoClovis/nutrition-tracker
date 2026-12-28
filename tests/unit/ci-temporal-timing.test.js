const {timing,compare}=require('../../scripts/ci-temporal-timing.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
test('compare all 24 navigation cases by exact identity, never accepting missing or flaky samples',()=>{
  const {compareNavigation}=require('../../scripts/ci-temporal-timing.cjs');
  function make(mode){
    const r=fixture(mode),specs=[];
    for(const lang of ['Portuguese','English','Spanish'])for(const tab of ['diary','foods','week','metrics']){
      const spec=structuredClone(r.suites[0].specs[0]);
      spec.file='app.smoke.spec.js';spec.title='opens the '+tab+' tab in '+lang;
      spec.id=lang+tab;
      for(const t of spec.tests)t.annotations=[{type:'navigation-open',description:JSON.stringify({mode,ms:mode==='baseline'?20:10})}];
      specs.push(spec);
    }
    r.suites[0].specs=specs;
    return r;
  }
  const a=make('baseline'),b=make('reduced');
  assert.deepEqual(compareNavigation(a,b).projects['mobile-chromium'].openMs,[240,120]);
  for(const change of [s=>s.pop(),s=>s[1].tests[0].annotations.pop(),s=>s[0].id='other',
    s=>s[0].tests[0].results[0].retry=1,s=>s[0].title=s[1].title]){
    const c=structuredClone(b);change(c.suites[0].specs);assert.throws(()=>compareNavigation(a,c));
  }
});

function fixture(mode){
  const tests=['desktop-chromium','mobile-chromium'].map(projectId=>({
    projectId,expectedStatus:'passed',status:'expected',results:[{status:'passed',duration:100}],
    annotations:['open','pt','en','es'].map(phase=>({type:'temporal-preparation',
      description:JSON.stringify({phase,mode,ms:mode==='baseline'?15:10,private:'PRIVATE'})}))
  }));
  return {config:{metadata:{trofiaRuntime:'vite'}},errors:[],suites:[{specs:[{
    file:'temporal-field.visual.spec.js',id:'time',title:'takes every visible label from the selected app language',tests
  }]}]};
}
test('pair exact projects, IDs and ordered phases without accepting skipped observations',()=>{
  const base=fixture('baseline'),fast=fixture('reduced');
  assert.deepEqual(compare(base,fast).projects['mobile-chromium'],{preparationMs:[60,40],caseMs:[100,100]});
  assert.doesNotMatch(JSON.stringify(timing(base)),/PRIVATE/);
  assert.throws(()=>compare(base,base));
  for(const change of [s=>s.id='unknown',s=>s.tests.pop(),s=>s.tests[0].annotations.reverse(),
    s=>s.tests[0].results[0].retry=1,s=>s.tests[0].annotations.pop(),
    s=>s.tests[1].projectId=s.tests[0].projectId]){
    const copy=structuredClone(fast);
    change(copy.suites[0].specs[0]);
    assert.throws(()=>compare(base,copy));
  }
});
