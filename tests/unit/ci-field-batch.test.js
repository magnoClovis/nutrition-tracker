'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {selectors,verify}=require('../../scripts/ci-field-batch.cjs');
const {classify}=require('../../scripts/ci-impact.cjs');
const dir=__dirname+'/../smoke/';
const read=f=>fs.readFileSync(dir+f,'utf8');

test('field preparation impact includes all consumers and never narrows the gate',()=>{
  const files=fs.readdirSync(dir).filter(f=>f.endsWith('.spec.js')&&read(f).includes('ui-field-preparation'))
    .map(f=>'tests/smoke/'+f).sort();
  const helper={path:'tests/smoke/ui-field-preparation.cjs',status:'M'};
  assert.deepEqual(classify([helper]),{risk:'R4',mode:'full',specs:files});
  assert.equal(classify([helper,{path:'login-screen.js',status:'M'}]).risk,'R5');
  for(const path of files) assert.equal(classify([{path,status:'M'}]).risk,'R2');
});

test('eight unique field scenarios; ambiguous and absent preparation fail closed',()=>{
  assert.equal(new Set(selectors(read)).size,8);
  assert.throws(()=>selectors(()=>''),/Ambiguous/);
  assert.throws(()=>selectors(f=>read(f)+read(f)),/Ambiguous/);
});

test('both widths and setup required; discovery, skipped or flaky runs cannot qualify',()=>{
  const specs=['auth-setup','desktop-chromium','mobile-chromium'].map((projectId,i)=>({
    id:String(i),file:i?'case.spec.js':'auth.setup.js',line:9,
    tests:[{projectId,status:'expected',expectedStatus:'passed',results:[]}]
  }));
  const report={errors:[],suites:[{specs}]};
  const check=execute=>verify(report,['case.spec.js:9'],execute);
  assert.equal(check(false).length,3);
  assert.throws(()=>check(true));
  for(const s of specs) s.tests[0].results.push({status:'passed',duration:1});
  assert.equal(check(true).length,3);
  assert.throws(()=>check(false));
  specs[2].tests[0].status='flaky';
  assert.throws(()=>check(true));
  specs[2].tests[0].status='skipped';
  assert.throws(()=>check(true));
  specs.pop();
  assert.throws(()=>check(true));
});
