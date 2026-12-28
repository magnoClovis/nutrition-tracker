'use strict';
// An isolated negative control, never a provider receipt or a green CI result.
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const {analyze}=require('../ci-smoke-report.cjs');
const {retrySelection}=require('../ci-smoke-selection.cjs');
const hash=v=>createHash('sha256').update(v).digest('hex');
function run(args,fail=false) {
  const env={TROFIA_DEMO_FAIL:fail?'1':'0',TROFIA_DEMO_MATRIX:'221'};
  for (const key of ['PATH','SystemRoot','TEMP','TMP','NODE_PATH','HOME','USERPROFILE'])
    if (process.env[key]) env[key]=process.env[key];
  const p=spawnSync(process.execPath,[require.resolve('@playwright/test/cli'),...args],
    {env,cwd:__dirname,encoding:'utf8'});
  assert.equal(p.status,fail?1:0);
  return JSON.parse(p.stdout);
}
async function demo(){
  const args=['test','--config','playwright.config.js','--reporter=json'];
  const list=run([...args,'--list']);
  const inventory=analyze(list).rows.map(({id,project})=>({id,project,requires:[],serial:null}));
  const fingerprint=hash(JSON.stringify([inventory,...['playwright.config.js','retry.demo.js']
    .map(name=>hash(readFileSync(require.resolve('./'+name))))]));
  const original=run(args,true);
  assert.equal(original.stats.unexpected,2);
  assert.equal(original.stats.expected,219);
  const {replay}=require('../ci-retry-local.cjs');
  const {rehearsal}=require('../ci-retry-preview.cjs');
  const local=replay('legacy',original,{
    tree:()=> 'a'.repeat(40),
    preview:(runtime,report,unused,verified)=>rehearsal(runtime,report,require('./playwright.config.js'),
      flags=>run(args.slice(0,3).concat(flags)),name=>readFileSync(require.resolve('./'+name),'utf8'),verified),
    execute:argv=>({code:0,report:run(argv)})
  });
  assert.equal(local.mode,'checked');
  assert.equal(local.selected,2);
  assert.equal(local.approved,false);
  const target={fingerprint,inventory,ids:inventory.map(i=>i.id),suite:'legacy'};
  const receipt=(report,attempt)=>({trusted:true,fingerprint,suite:target.suite,run:1,attempt,
    reportDigest:hash(JSON.stringify(report))});
  let repeated;
  const result=await retrySelection(original,{suite:target.suite,run:1,attempt:2},{
    current:()=>({lease:true,target,first:receipt(original,1)}),
    list:run,
    execute:argv=>({code:0,report:repeated=run(argv)}),
    receipt:()=>receipt(repeated,2)
  });
  assert.equal(result.mode,'review');
  assert.equal(result.repeated,2);
  assert.equal(result.carried,219);
  assert.equal(result.recovered.length,2);
  const {observe,reviewAttempts}=require('../ci-smoke-observation.cjs');
  const context={repository:'offline/demo',run:1,attempt:2,job:'test',runtime:'legacy',
    checkout:'a'.repeat(40),tree:'b'.repeat(40)};
  const observation=(report,n)=>observe('legacy',report,{
    GITHUB_REPOSITORY:context.repository,GITHUB_RUN_ID:'1',GITHUB_RUN_ATTEMPT:String(n),
    GITHUB_JOB:context.job,GITHUB_SHA:context.checkout,RUNNER_OS:'demo',RUNNER_ARCH:'demo',
    ImageOS:'demo',ImageVersion:'demo',VITE_FIREBASE_WEB_APP_ID:'demo',VITE_RECAPTCHA_ENTERPRISE_SITE_KEY:'demo'
  },name=>name,ref=>ref==='HEAD'?context.checkout:context.tree,list);
  const first=observation(original,1);
  const review=(report,second=observation(report,2))=>reviewAttempts(context,target,list,first,second,
    original,report,()=>({first:receipt(original,1),next:receipt(report,2)}));
  assert.deepEqual(review(repeated),result);
  const wrong=structuredClone(repeated);
  wrong.suites[0].specs[0]=original.suites[0].specs.find(s=>s.tests[0].status==='expected');
  assert.deepEqual(review(wrong),{mode:'full'});
  assert.deepEqual(review(repeated,observation(wrong,2)),{mode:'full'});
  assert.deepEqual(review(repeated,{...observation(repeated,2),observedIds:observation(wrong,2).observedIds}),{mode:'full'});
  console.log(JSON.stringify({demo:true,initial:221,repeated:result.repeated,carried:result.carried,approved:false}));
}
demo().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1;});
