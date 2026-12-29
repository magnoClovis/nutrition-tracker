const test=require('node:test');
const assert=require('node:assert/strict');
const {verify,safeFailures}=require('../../scripts/ci-session-resume.cjs');
test('PR changing B5 runs the isolated matrix once, before the authenticated suite',()=>{
  const y=require('node:fs').readFileSync('.github/workflows/ci.yml','utf8');
  const {jobs}=require('playwright-core/lib/utilsBundle').yaml.parse(y);
  const selector=jobs.plan.steps.find(s=>s.id==='session_contract');
  assert.equal(selector.if,"github.event_name == 'pull_request'");
  assert.match(selector.run,/tests\/smoke\/auth-retry.cjs/);
  assert.ok(selector.run.includes('tests/smoke/logout-precondition.cjs'));
  const steps=jobs.test.steps;
  const probes=steps.filter(s=>s.run?.includes('ci-session-controls.cjs'));
  assert.equal(probes.length,1);
  const probe=probes[0];
  assert.match(probe.if,/session_contract == 'true'/);
  assert.equal(probe.env,undefined);
  assert.match(probe.run,/ci-session-logout\.cjs[\s\S]*LASTEXITCODE[\s\S]*ci-session-controls\.cjs/);
  assert.equal(probe['continue-on-error'],undefined);
  assert.match(probe.run,/LASTEXITCODE[\s\S]*ci-retry-demo\/run.cjs/);
  assert.ok(steps.indexOf(probe)<steps.findIndex(s=>s.id==='smoke'));
});
test('a different checkout, build, inventory, stale or partial evidence cannot resume',()=>{
  const first={checkout:'a',tree:'b',workflow:'w',environment:'e',dependencies:'d',suiteSources:'s',
    buildInputs:'v',runtime:'vite',inventoryDigest:'i',observedIds:'i',reportDigest:'r',
    missing:0,globalErrors:0,expected:221,observed:221,clean:219};
  const run={run_started_at:new Date(0).toISOString(),head_sha:'a',head_branch:'main',
    event:'push',conclusion:'failure',run_attempt:1};
  verify(first,first,run,100);
  for(const key of Object.keys(first))
    assert.throws(()=>verify({...first,[key]:'bad'},first,run,100));
  for(const patch of [{head_sha:'x'},{event:'pull_request'},{run_attempt:2},{head_branch:'other'}])
    assert.throws(()=>verify(first,first,{...run,...patch},100));
  assert.throws(()=>verify(first,first,run,86400001));
});
test('countercheck rejects mixed failure, cleanup, setup, or unconfirmed isolation',()=>{
  const failure={retry:0,duration:30000,status:'timedOut',annotations:[
    {type:'ci-session-waiting',description:'30000'},{type:'ci-session-isolated'},{type:'ci-authenticated-scope'}],
    errors:[{message:'Error: page.waitForFunction: Test timeout of 30000ms exceeded.'}]};
  const spec={id:'case',file:'authenticated-flows.spec.js',tests:[{projectId:'desktop-chromium',
    expectedStatus:'passed',status:'unexpected',results:[failure,{...failure,retry:1}]}]};
  const run=()=>safeFailures({errors:[],suites:[{specs:[spec]}]});
  for (const file of ['i4-create-menu.visual.spec.js','metrics-numeric-field.visual.spec.js']) {
    spec.file=file;
    assert.equal(run(),1);
  }
  for (const file of ['other.spec.js','../i4-create-menu.visual.spec.js','auth.setup.js']) {
    spec.file=file;
    assert.throws(run);
  }
  spec.file='authenticated-flows.spec.js';
  assert.equal(run(),1);
  spec.tests[0].results[1].errors=[{message:'assertion failure'}];
  assert.throws(run);
  spec.tests[0].results.pop();
  for(const key of ['auth-setup','other']){
    spec.tests[0].projectId=key;
    assert.throws(run);
  }
  spec.tests[0].projectId='desktop-chromium';
  failure.errors.push({message:'cleanup'});
  assert.throws(run);
  failure.errors.pop();
  failure.annotations.splice(1,1);
  assert.throws(run);
});
test('separate countercheck is owner-only on main, serialized, no write or publication',()=>{
  const y=require('node:fs').readFileSync('.github/workflows/ci-session-resume.yml','utf8');
  const workflow=require('playwright-core/lib/utilsBundle').yaml.parse(y);
  assert.deepEqual(Object.keys(workflow.on),['workflow_dispatch']);
  assert.deepEqual(workflow.permissions,{contents:'read',actions:'read'});
  const job=workflow.jobs.countercheck;
  assert.match(job.if,/refs\/heads\/main.*actor == github.repository_owner.*triggering_actor == github.repository_owner/);
  assert.equal(job.concurrency.group,'nutrition-authenticated-suite');
  assert.equal(job.concurrency['cancel-in-progress'],false);
  assert.doesNotMatch(y,/upload-artifact|deploy|run:.*inputs\./);
});
