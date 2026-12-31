const test=require('node:test');
const assert=require('node:assert/strict');
const {sample,compare,marker}=require('../../scripts/ci-assertion-parity.cjs');
const location={file:__filename,line:3,column:4};
const item={location,expectedStatus:'passed',parent:{project:()=>({name:'mobile-chromium'})},
  titlePath:()=>['private']};
const step=line=>({category:'expect',title:'private',location:{...location,line}});
test('cohort detects swapped classifications despite equal totals and keeps poll separate',()=>{
  const {cohort}=require('../../scripts/ci-assertion-parity.cjs');
  const id=n=>String(n).padStart(64,'0');
  const log=(values,prefix=marker)=>values.map((v,i)=>prefix+JSON.stringify([id(i),v===null?null:id(v)])).join('\n');
  const control=(i,v)=>'\nCI_OPT_POLL_CONTROL '+JSON.stringify([id(i),id(v)]);
  const vite=log([1,1,1,1,1,1]);
  const legacy=log([1,2,null,null,null,1])+control(2,1)+control(3,2);
  const pair=[legacy,vite];
  assert.deepEqual(cohort(pair,pair,6),{matched:2,different:1,pollMatched:1,pollDifferent:1,
    unverified:1,changed:0,retire:false});
  const swapped=log([2,1,null,null,null,1])+control(2,2)+control(3,1);
  assert.equal(cohort(pair,[swapped,vite],6).changed,4);
  assert.throws(()=>cohort(pair,[legacy+control(2,1),vite],6));
  assert.throws(()=>cohort(pair,pair.map(s=>s.replace(id(0),id(99))),6));
});
function row(steps,patch={}){
  return marker+JSON.stringify(sample(item,{steps,status:'passed',errors:[],retry:0,...patch},__dirname));
}
test('duration triage joins exact reporter and case identities without waiving a gate',()=>{
  const {prioritize}=require('../../scripts/ci-assertion-parity.cjs');
  const name='mobile-chromium',file='one.spec.js';
  const specs=[1,2,3,4].map(line=>({id:String(line),file,line,column:4,title:'private'+line,
    tests:[{projectId:name,status:'skipped',expectedStatus:'passed',results:[],annotations:[]}]}));
  const list={errors:[],suites:[{title:file,specs:[],suites:[{title:'',specs}]}]};
  const data=require('../../scripts/ci-smoke-report.cjs').analyze(list).rows.map(({id},i)=>({
    id,file,caseMs:i+1,indirect:i===1?['helper']:[]}));
  const log=legacy=>specs.map(({line,title})=>marker+JSON.stringify(sample({...item,
    location:{...location,file:require('node:path').join(__dirname,file),line},
    titlePath:()=>['',name,file,title]},
    {status:'passed',errors:[],retry:0,steps:legacy&&line===4?[]:[step(legacy&&line===3?5:line)]},__dirname))).reverse().join('\n');
  const run=rows=>prioritize(list,rows,log(true),log(false));
  const result=run(data);
  assert.deepEqual(result.groups.map(g=>[g.bucket,g.caseMs]),[['unverified',4],['different',3],['indirect',2],['direct',1]]);
  assert.equal(result.retire,false);
  const {auditMinimum}=require('../../scripts/ci-assertion-parity.cjs');
  const subset=structuredClone(list);
  const selected=subset.suites[0].suites[0].specs;
  const locations=new Map([[file+':4',{title:specs[3].title,reason:'vite-only'}]]);
  const audit=()=>auditMinimum(list,subset,log(true),log(false),locations);
  assert.deepEqual(audit(),{matched:2,different:1,unverified:1,retire:false,
    retained:1,reviewed:1,outside:0,unconfirmed:1});
  selected.splice(2,1);
  assert.equal(audit().outside,1);
  locations.get(file+':4').title='changed';
  assert.equal(audit().outside,2);
  selected[0].id='changed';
  assert.throws(audit);
  assert.throws(()=>run([...data,data[0]]));
  assert.throws(()=>run([{...data[0],file:'other.spec.js'}]));
  assert.throws(()=>prioritize(list,data,log(true),''));
});

test('poll control only pairs failed direct attempts with a clean terminal at the same position',()=>{
  const {pollSample}=require('../../scripts/ci-assertion-parity.cjs');
  const fail={...step(2),error:Error('private')};
  const run=(steps,patch={})=>pollSample(item,{steps:[{...step(1),title:'Expect "poll private"',steps}],
    status:'passed',errors:[],retry:0,...patch},__dirname)[1];
  assert.ok(run([step(2)]));
  assert.equal(run([fail,fail,step(2)]),run([step(2)]));
  for(const steps of [[fail,step(3)],[fail,fail],[fail,step(2),step(2)],[{...fail,steps:[step(2)]},step(2)]])
    assert.equal(run(steps),null);
  assert.equal(run([fail,step(2)],{retry:1}),null);
  const read={...step(3),category:'pw:api',title:'Evaluate'};
  assert.equal(run([read,fail,read,step(2)]),run([read,step(2)]));
  for(const other of [{...read,error:Error('read')},{...read,title:'Click'},
    {...read,location:{...location,line:6}},{...read,steps:[step(2)]},{...read,location:null}])
    assert.equal(run([other,fail,read,step(2)]),null);
  assert.equal(run([fail,read,step(2)]),null);
  assert.equal(run([{...fail,title:'different'},step(2)]),null);
});
test('poll diagnostic never overwrites strict samples or accepts ambiguous evidence',()=>{
  const missing=row([]),ok=row([step(1)]);
  const control=ok.replace(marker,'CI_OPT_POLL_CONTROL ');
  const data=missing+'\n'+control;
  assert.equal(compare(data,ok,1).unverified,1);
  assert.deepEqual(compare(data,ok,1,undefined,true),{matched:1,different:0,unverified:0,retire:false});
  for(const bad of [ok+'\n'+control,data+'\n'+control,control,missing+'\nCI_OPT_POLL_CONTROL invalid'])
    assert.throws(()=>compare(bad,ok,1,undefined,true));
});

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
