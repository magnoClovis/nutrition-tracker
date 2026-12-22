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
  const env={TROFIA_DEMO_FAIL:fail?'1':'0'};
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
  assert.equal(original.stats.unexpected,1);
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
  assert.equal(result.repeated,1);
  assert.equal(result.carried,2);
  assert.equal(result.recovered.length,1);
  console.log(JSON.stringify({demo:true,initial:3,repeated:1,carried:2,approved:false}));
}
demo().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1;});
