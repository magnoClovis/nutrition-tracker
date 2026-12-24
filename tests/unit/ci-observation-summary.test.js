const test=require('node:test');
const assert=require('node:assert/strict');
const {summarize}=require('../../scripts/ci-observation-summary.cjs');
test('filter gh job output to the named observation step without disclosing adjacent content',()=>{
  const {fromJob}=require('../../scripts/ci-observation-summary.cjs');
  for(const [runtime,job,label] of [['legacy','Preflight, unit and legacy Playwright','legacy'],
    ['vite','Vite Playwright and CSP','Vite']]){
    const data={version:2,runtime,trusted:false,expected:3,observed:3,clean:3,missing:0,
      pending:0,globalErrors:0,allClean:true};
    const line=job+'\tObserve '+label+' smoke evidence (advisory)\t2026-12-23T09:00:00Z CI_OPT_OBSERVATION '+JSON.stringify(data);
    const foreign=line.replace('Observe','PRIVATE');
    const result=fromJob([foreign,line,'PRIVATE'].join('\r\n'),runtime);
    assert.equal(result.clean,3);
    assert.equal(result.reuse,false);
    assert.equal(JSON.stringify(result).includes('PRIVATE'),false);
    for(const log of [foreign,line+'\n'+line,line.replace(job,'other')])
      assert.equal(fromJob(log,runtime).mode,'unavailable');
  }
});
test('raw job fallback needs a unique observation in the correct step interval',()=>{
  const {fromInterval}=require('../../scripts/ci-observation-summary.cjs');
  const step={name:'Observe Vite smoke evidence (advisory)',conclusion:'success',
    started_at:'2026-12-24T00:22:30Z',completed_at:'2026-12-24T00:22:33Z'};
  const job={name:'Vite Playwright and CSP',steps:[step]};
  const row={version:2,runtime:'vite',trusted:false,expected:3,observed:3,clean:3,missing:0,
    pending:0,globalErrors:0,allClean:true,ignored:'PRIVATE'};
  const line='2026-12-24T00:22:33.3976022Z CI_OPT_OBSERVATION '+JSON.stringify(row);
  const result=fromInterval(line,'vite',job);
  assert.equal(result.clean,3);
  assert.equal(result.reuse,false);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
  for(const log of [line+'\n'+line,line.replace('33.','34.'),line.replace('33.','29.')])
    assert.equal(fromInterval(log,'vite',job).mode,'unavailable');
  for(const steps of [[],[step,step],[{...step,conclusion:'failure'}]])
    assert.equal(fromInterval(line,'vite',{...job,steps}).mode,'unavailable');
});

test('one advisory line per job, no raw fields and no gate authority',()=>{
  const row={version:2,runtime:'vite',trusted:false,expected:5,observed:4,clean:3,
    missing:1,pending:2,globalErrors:0,allClean:false,unexpectedField:'PRIVATE'};
  const line=r=>'2026-12-23T09:00:00Z CI_OPT_OBSERVATION '+JSON.stringify(r);
  const valid=line(row);
  assert.deepEqual(summarize('PRIVATE\n'+valid,'vite'),{mode:'diagnostic',runtime:'vite',
    expected:5,observed:4,clean:3,missing:1,pending:2,globalErrors:0,reuse:false});
  for(const log of ['',valid+'\n'+valid,'CI_OPT_OBSERVATION unavailable',line({...row,missing:0}),
    line({...row,trusted:true}),line({...row,runtime:'legacy'}),line({...row,allClean:true})])
    assert.deepEqual(summarize(log,'vite'),{mode:'unavailable',reuse:false});
});
