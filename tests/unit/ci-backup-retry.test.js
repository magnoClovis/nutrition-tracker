const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const retry = require('../smoke/backup-retry.cjs');
const env = {TROFIA_BACKUP_RETRY:'1', GITHUB_ACTIONS:'true', GITHUB_JOB:'test',
  GITHUB_RUN_ID:'123', GITHUB_RUN_ATTEMPT:'1', GITHUB_SHA:'a'.repeat(40)};
const project = {name:'desktop-chromium'};
const scenario = {parent:{project:()=>project},id:'backup',expectedStatus:'passed',retries:1,
  timeout:90000,location:{file:'authenticated-flows.spec.js'},
  title:'exports, previews, imports, and verifies a real backup round trip'};
const result = {status:'timedOut',retry:0,errors:[{message:'Test timeout of 90000ms exceeded.'}],
  annotations:[{type:'backup-export-timeout-restored'}]};

test('backup replay requires scoped CI, exact timeout and confirmed restoration',()=>{
  for (const change of [{GITHUB_JOB:'quick'},{GITHUB_ACTIONS:''},{GITHUB_RUN_ATTEMPT:'2'},
    {TROFIA_BACKUP_RETRY:''},{GITHUB_SHA:''},{GITHUB_RUN_ID:''}])
    assert.equal(retry.enabled({...env,...change}),false);
  for (const change of [{status:'failed'},{retry:1},{annotations:[]},{errors:[]},
    {errors:[...result.errors,{}]},{errors:[{message:'Timeout waiting for assertion'}]}])
    assert.equal(retry.authorize(scenario,{...result,...change},env),false);
  for (const change of [{title:'other'},{expectedStatus:'failed'},{retries:2},{timeout:200}])
    assert.equal(retry.authorize({...scenario,...change},result,env),false);
});
test('permit is single-use, bound to the exact case, job, project, revision and run',t=>{
  project.outputDir=fs.mkdtempSync(path.join(os.tmpdir(),'trofia-permit-'));
  t.after(()=>fs.rmdirSync(project.outputDir));
  const info={testId:scenario.id,project,retry:1};
  assert.equal(retry.authorize(scenario,result,env),true);
  for(const change of [{GITHUB_JOB:'vite-smoke'},{GITHUB_SHA:'b'.repeat(40)},{GITHUB_RUN_ID:'456'}])
    assert.throws(()=>retry.consume(info,{...env,...change}));
  for(const change of [{retry:2},{testId:'foreign'},{project:{...project,name:'mobile-chromium'}}])
    assert.throws(()=>retry.consume({...info,...change},env));
  retry.consume(info,env);
  assert.throws(()=>retry.consume(info,env));
});
