const {timing,compare}=require('../../scripts/ci-temporal-timing.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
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
