'use strict';
// Local preflight: only discovery can overlap. No servers, global setup or test bodies.
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const {readFileSync}=require('node:fs');
const {audit}=require('./ci-legacy-review.cjs');
const {analyze}=require('./ci-smoke-report.cjs');
const files=['choice-field','desktop-shell','generic-dialog','i4b-add-sheet',
  'metrics-choice-field','pantry-choice-field','searchable-choice-field','selection-controls'];

function selectors(read) {
  return files.map(name=>{
    const file=name+'.visual.spec.js';
    const lines=read(file).split('\n');
    const hits=lines.flatMap((line,i)=>/await (?:prepareThemes|require\('\.\/ui-field-preparation\.cjs'\))\(page/.test(line)?[i]:[]);
    if(hits.length!==1) throw Error('Ambiguous preparation: '+file);
    const line=lines.slice(0,hits[0]).findLastIndex(s=>/^\s*test\('/.test(s));
    if(line<0) throw Error('Missing scenario: '+file);
    return file+':'+(line+1);
  });
}

async function list(config,filter) {
  const env={...process.env,TROFIA_PUBLIC_SMOKE:'1'};
  for(const key of Object.keys(env))
    if(/^(PLAYWRIGHT_JSON|NUTRITION_TEST_)|APPCHECK|APP_CHECK/i.test(key)) delete env[key];
  const {stdout}=await promisify(execFile)(process.execPath,[require.resolve('@playwright/test/cli'),
    'test','--config',config,'--list','--reporter=json',...filter],{env,timeout:30000,maxBuffer:16000000});
  return JSON.parse(stdout);
}

function verify(report,filter,executed=false) {
  const {globalErrors,rows}=analyze(report);
  const pending=new Set(['auth-setup:auth.setup.js']);
  for(const project of ['desktop-chromium','mobile-chromium'])
    for(const selector of filter) pending.add(project+':'+selector);
  function visit(suite) {
    for(const spec of suite.specs) for(const t of spec.tests) {
      const key=t.projectId+':'+spec.file+(t.projectId==='auth-setup'?'':':'+spec.line);
      if(!pending.delete(key)) throw Error('Unexpected selection');
    }
    for(const child of suite.suites||[]) visit(child);
  }
  report.suites.forEach(visit);
  if(globalErrors || pending.size || rows.some(r=>executed?!r.clean:r.outcomes.length))
    throw Error('Incomplete or unclean selection');
  return rows.map(r=>r.id).sort();
}

async function plan() {
  const read=file=>readFileSync('tests/smoke/'+file,'utf8');
  const filter=selectors(read);
  const configs=['playwright.config.js','playwright.vite.config.js'];
  const pair=items=>Promise.all(configs.map(config=>list(config,items)));
  const [legacy,vite]=await pair([]);
  const {expectedIds,review,...summary}=audit(legacy,vite,read);
  if(summary.changed || summary.legacyOnly || summary.viteOnly)
    throw Error('Inventory divergence: '+JSON.stringify({changed:summary.changed,
      fields:summary.changedFields,legacyOnly:summary.legacyOnly,viteOnly:summary.viteOnly}));
  const selected=(await pair(filter)).map(report=>verify(report,filter));
  if(selected[0].join()!==selected[1].join()) throw Error('Different selections');
  return {summary,review:review.map(r=>[r.file,r.hints.map(h=>h.kind)]),filter,perRuntime:selected[0].length};
}
// Only invoke after confirming the shared slot. Each run keeps the normal coordinator.
async function run({filter},runtime,variant) {
  if(!['vite','legacy'].includes(runtime)||!['baseline','combined'].includes(variant)||
      !require('../tests/smoke/test-credentials').hasCredentials || process.env.CI ||
      process.env.TROFIA_PUBLIC_SMOKE==='1') throw Error('Local authenticated run required');
  const {mkdirSync,mkdtempSync}=require('node:fs');
  mkdirSync('test-results',{recursive:true});
  const dir=mkdtempSync('test-results/fields-'+runtime+'-'+variant+'-');
  const output=dir+'/report.json';
  console.log(dir);
  const config=runtime==='vite'?'playwright.vite.config.js':'playwright.config.js';
  const env={...process.env,TROFIA_CI_FIELD_PREP:variant};
  for(const key of Object.keys(env)) if(/^PLAYWRIGHT_JSON/i.test(key)) delete env[key];
  env.PLAYWRIGHT_JSON_OUTPUT_FILE=output;
  await promisify(execFile)(process.execPath,[require.resolve('@playwright/test/cli'),'test',
    '--config',config,'--trace=off','--reporter=json','--output='+dir+'/artifacts',...filter],{env});
  const report=JSON.parse(readFileSync(output,'utf8'));
  if(report.config.metadata.trofiaRuntime!==runtime) throw Error('Wrong runtime');
  return {runtime,variant,clean:verify(report,filter,true).length,durationMs:report.stats.duration};
}
if(require.main===module) plan().then(result=>{
  if(process.argv.length===3+2 && process.argv[2]==='--run') return run(result,...process.argv.slice(3));
  if(process.argv.length!==2) throw Error('Invalid arguments');
  return result;
}).then(result=>console.log(JSON.stringify(result))).catch(error=>{
  if (error.message?.startsWith('Inventory divergence: ')) console.error(error.message);
  console.error('Field validation failed; retain both suites and inspect local evidence.');
  process.exitCode=1;
});
module.exports={selectors,verify};
