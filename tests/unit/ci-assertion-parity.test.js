const test=require('node:test');
const assert=require('node:assert/strict');
const {sample,compare,marker}=require('../../scripts/ci-assertion-parity.cjs');
const location={file:__filename,line:3,column:4};
const item={location,expectedStatus:'passed',parent:{project:()=>({name:'mobile-chromium'})},
  titlePath:()=>['private']};
const step=line=>({category:'expect',title:'private',location:{...location,line}});
function row(steps,patch={}){
  return marker+JSON.stringify(sample(item,{steps,status:'passed',errors:[],retry:0,...patch},__dirname));
}
test('poll attempts, caught errors and skips stay unverified with safe diagnostic codes',()=>{
  const poll={...step(1),title:'Expect "poll private"',steps:[{...step(2),error:Error('private')},step(2)]};
  for(const [steps,status,codes] of [
    [[poll],'passed',['poll-attempt']],
    [[{...poll,steps:[{category:'expect'}]}],'passed',['poll-location']],
    [[{...step(1),error:Error('private')}],'passed',['assertion-error','empty']],
    [[], 'skipped',['empty','skipped']],
    [[step(1)],'failed',['unclean']]
  ]){
    const gaps=[];
    const [id,value]=sample(item,{steps,status,errors:[],retry:0},__dirname,g=>gaps.push(g));
    assert.equal(value,null);
    assert.deepEqual(gaps,[[id,codes]]);
    assert.doesNotMatch(JSON.stringify(gaps),/private/);
  }
});

test('only ordered in-suite assertion locations count, never user values or retries',()=>{
  const a=row([{category:'hook',steps:[step(1),step(2)]}]);
  assert.doesNotMatch(a,/private|\.js/);
  assert.deepEqual(compare(a,'2026-12-27T18:00:00Z '+a,1),{matched:1,different:0,unverified:0,retire:false});
  for(const other of [row([step(2),step(1)]),row([step(1)])])
    assert.equal(compare(a,other,1).different,1);
  for(const other of [row([]),row([step(1)],{retry:1}),row([step(1)],{status:'failed'}),
    row([{category:'expect'}]),row([{...step(1),error:{}}])])
    assert.equal(compare(a,other,1).unverified,1);
  for(const other of ['',a+'\n'+a,marker+'[]',marker+'unavailable'])
    assert.throws(()=>compare(a,other,1));
});
