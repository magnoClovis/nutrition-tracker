const test=require('node:test');
const assert=require('node:assert/strict');
const {replay}=require('../../scripts/ci-public-replay.cjs');
test('draft countercheck retains only selected public specs and never enables setup',()=>{
  const {command}=require('../../scripts/ci-public-replay.cjs');
  for(const runtime of ['legacy','vite']){
    const files=['tests/smoke/initial-loading.visual.spec.js'];
    for(const args of [['--list'],['--no-deps','--workers=1','--grep','exact']]){
      const actual=command(runtime,files,args);
      for(const token of ['--no-deps','--workers=1'])assert.equal(actual.filter(x=>x===token).length,1);
      assert.ok(actual.some(x=>x.includes('initial-loading')));
      assert.equal(actual[1].includes('vite'),runtime==='vite');
      assert.ok(!actual.some(x=>x.includes('registration-progressive')));
    }
    assert.throws(()=>command(runtime,[...files,'tests/smoke/authenticated-flows.spec.js'],[]));
    assert.throws(()=>command(runtime,[],[]));
  }
});
function fixture(status){
  const file='initial-loading.visual.spec.js';
  const t={projectId:'mobile-chromium',projectName:'mobile-chromium',expectedStatus:'passed',
    status:status==='failed'?'unexpected':'expected',results:status?[{status,duration:12}]:[]};
  return {config:{metadata:{trofiaRuntime:'vite'}},errors:[],
    suites:[{title:file,specs:[{file,title:'one (1)',id:'demo',tests:[t]}]}]};
}
test('public countercheck validates exact discovery before executing a single isolated case',()=>{
  let calls=0;
  const result=replay(fixture('failed'),'vite',args=>{
    calls++;
    if(calls>1){
      assert.ok(args.includes('--no-deps')&&args.includes('--workers=1'));
      assert.ok(new RegExp(args[args.indexOf('--grep')+1]).test('mobile-chromium initial-loading.visual.spec.js one (1)'));
    }
    return fixture(args.includes('--list')?null:'passed');
  });
  assert.equal(calls,3);
  assert.deepEqual(result,{selected:1,repeatedMs:12,approved:false});
});
test('refuse private, ambiguous or incomplete discovery without invoking the browser',()=>{
  for(const change of [r=>r.errors.push({}),r=>r.suites[0].specs[0].id='other',
    r=>r.suites[0].specs[0].file=r.suites[0].title='authenticated-flows.spec.js',
    r=>r.suites[0].specs[0].tests[0].projectId='auth-setup']){
    let calls=0;
    assert.throws(()=>replay(fixture('failed'),'vite',args=>{
      calls++;const list=fixture();change(list);return list;
    }));
    assert.equal(calls,1);
  }
  assert.throws(()=>replay(fixture('failed'),'vite',args=>fixture(args.includes('--list')?null:'failed')));
});
