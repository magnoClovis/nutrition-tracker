const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {eligible,countercheck}=require('../../scripts/ci-vite-countercheck.cjs');
const {analyze}=require('../../scripts/ci-smoke-report.cjs');
const message='Error: critical browser errors; sanitized diagnostics:\n'+
  'phase=scenario source=console kind=http-error domain=external-host path=/:redacted method=GET status=503';
function fixture(){
  const specs=['auth-setup','mobile-chromium','desktop-chromium'].map((projectName,i)=>({
    id:'case'+i,file:i?'desktop-shell.visual.spec.js':'auth.setup.js',
    tests:[{projectName,status:i===1?'unexpected':'expected',expectedStatus:'passed',
      results:[{retry:0,duration:12,status:i===1?'failed':'passed',
        ...(i===1?{error:{message},errors:[{message}]}:{})}]}]
  }));
  return {config:{metadata:{trofiaRuntime:'vite'}},stats:{expected:2,unexpected:1,skipped:0,flaky:0},
    errors:[],suites:[{specs}]};
}
test('only an isolated external GET 503 in the geometry scenario is eligible',()=>{
  assert.equal(eligible(fixture()),true);
  for(const mutate of [
    r=>r.errors.push({}),r=>r.stats.skipped++,r=>r.config.metadata.trofiaRuntime='legacy',
    (r,s)=>s.file='backup.spec.js',(r,s,t)=>t.projectName='auth-setup',
    (r,s,t,a)=>a.retry++,(r,s,t,a)=>a.errors.push({}),(r,s,t,a)=>a.status='timedOut',
    ...['status=403','method=POST','domain=localhost','phase=auth-restore','source=pageerror'].map(field=>
      (r,s,t,a)=>a.error.message=message.replace(new RegExp(field.split('=')[0]+'=\\S+'),field)),
    (r,s,t,a)=>a.error.message+='\nphase=scenario source=pageerror kind=TypeError',
    (r,s,t,a)=>a.error.message='functional assertion'
  ]){
    const r=fixture(),s=r.suites[0].specs[1],t=s.tests[0];
    mutate(r,s,t,t.results[0]);
    assert.equal(eligible(r),false);
  }
});
test('one exact countercheck, no approval, missing coverage or changed tree never starts',()=>{
  const report=fixture(), good=structuredClone(report);
  const specs=good.suites[0].specs;
  specs.pop();
  specs[1].tests[0]={...specs[0].tests[0],projectName:'mobile-chromium'};
  const ids=analyze(good).rows.map(r=>r.id);
  let calls=0;
  const adapter={tree:()=> 'a'.repeat(40),
    preview:(_runtime,_report,_list,cb)=>{
      cb({ids,filter:['--grep','exact']});
      return {mode:'diagnostic',selected:2,missing:0,notClean:1,cleanIncluded:1,reuse:false};
    },
    execute:()=>{calls++;return {code:0,report:good};}};
  const result=countercheck(report,adapter);
  assert.equal(result.mode,'checked');
  assert.equal(result.approved,false);
  assert.equal(result.reuse,false);
  assert.equal(calls,1);
  let change=0;
  for(const patch of [{tree:()=> (++change===1?'a':'b').repeat(40)},
    {preview:(...args)=>({...adapter.preview(...args),missing:1})},
    {preview:(...args)=>({...adapter.preview(...args),selected:3})},
    {execute:()=>({code:1,report:good})},{execute:()=>({code:0,report})}]){
    assert.equal(countercheck(report,{...adapter,...patch}).mode,'retain-failure');
  }
  assert.equal(calls,1);
});
test('workflow retains Vite gate, serial account and original failure',()=>{
  const ci=fs.readFileSync(require.resolve('../../.github/workflows/ci.yml'),'utf8');
  const vite=ci.split('  vite-smoke:')[1].split('      - name: Observe Vite')[0];
  assert.match(vite,/concurrency: \*account/);
  assert.match(vite,/npm run test:smoke:vite[\s\S]+failure\(\) && !cancelled\(\) && steps\.vite_smoke\.outcome == 'failure' && github\.run_attempt == '1'/);
  assert.doesNotMatch(vite,/continue-on-error/);
  assert.equal(ci.split('run: node scripts/ci-vite-countercheck.cjs').length,2);
});
