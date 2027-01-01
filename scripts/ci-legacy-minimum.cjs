'use strict';
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const {analyze}=require('./ci-smoke-report.cjs');
const transport=[
  'RV-11 keeps the draft on return and reviews the estimate before logging',
  'keeps destination, time, repeat and manual entry in the approved sheet hierarchy',
  'renders the approved picker and keypad in light/dark on desktop and mobile',
  'takes every visible label from the selected app language',
  'takes PT, EN, and ES labels from the app language'
];
const pattern='^(?:.* )(?:boots without startup errors and renders login controls|opens settings and backup modal|signs out and returns to the login screen|matches the approved light/dark sheet on desktop and mobile|required profile combines inline gender with described sheets in (?:light|dark) mode|required profile also uses the shared (?:light|dark) date picker|authenticate disposable test account|'+transport.join('|')+')$';
const digest='e70dade88ef84e2d5cadd845c2828cde02282c4e76f0d9a4ce5e3fa65e88a6c0';
const fullDigest='3a1f21a9aa7757d5deeb7f4dca90c06a89c2a2c7be0bde4c1656d45df4481f4a';
const marker='Record legacy minimum';
function reduced(page){
  return page.jobs.some(job=>job.name==='Preflight, unit and legacy Playwright'&&
    job.steps?.some(s=>s.name===marker&&s.conclusion!=='skipped'));
}
function scope(env,event,git){
  if(env.TROFIA_FORCE_FULL==='1'||env.GITHUB_RUN_ATTEMPT!=='1')return 'full';
  const pr=env.GITHUB_EVENT_NAME==='pull_request'?event.pull_request:null;
  if(pr?pr.base.ref!=='main'||pr.head.repo.full_name!==env.GITHUB_REPOSITORY:
    env.GITHUB_EVENT_NAME!=='push'||env.GITHUB_REF!=='refs/heads/main'||event.forced!==false)return 'full';
  const base=pr?pr.base.sha:event.before,sha=env.GITHUB_SHA;
  if(![base,sha].every(id=>/^[a-f0-9]{40}$/.test(id))||git('rev-parse','HEAD').trim()!==sha)return 'full';
  const parents=git('show','-s','--format=%P',sha).trim().split(' ');
  if(parents.length!==2||parents[0]!==base||!/^([a-f0-9]{40})$/.test(parents[1])||
     (pr?parents[1]!==pr.head.sha:event.after!==sha)||
     git('merge-base','--all',base,parents[1]).trim()!==base)return 'full';
  for(const ref of [sha,parents[1]]){
    const paths=git('diff','--no-renames','--name-only','-z',base,ref).split('\0');
    if(paths.pop()!==''||!paths.length)return 'full';
    const {evidenceScope}=require('./ci-main-integration.cjs');
    if(evidenceScope(paths,base,ref,git)!=='minimum')return 'full';
  }
  return 'minimum';
}
// The reporter remains authoritative. Fail closed if its single-use permit
// or the original B5 decision cannot also be confirmed in the JSON report.
function checkRecoveries(report,env){
  const {decision}=require('../tests/smoke/auth-retry.cjs');
  let count=0;
  function visit(suite){
    for(const spec of suite.specs)for(const test of spec.tests){
      if(test.results.length<2)continue;
      const [first,second]=test.results;
      const policy={expectedStatus:test.expectedStatus,retries:1,location:{file:spec.file},
        title:spec.title,timeout:test.timeout};
      if(++count>4||test.results.length!==2||test.status!=='flaky'||
         !['desktop-chromium','mobile-chromium'].includes(test.projectId)||
         !Array.isArray(first.errors)||!Array.isArray(first.annotations)||
         !['failed','timedOut'].includes(first.status)||
         second.retry!==1||second.status!=='passed'||second.error||second.errors?.length||
         !['ci-authenticated-scope','ci-retry-permit-consumed'].every(type=>
           second.annotations?.filter(a=>a.type===type).length===1)||
         !['bootstrap','backup','session'].includes(decision(policy,first,env)))
        throw Error('Unconfirmed selective recovery');
    }
    for(const child of suite.suites||[])visit(child);
  }
  for(const suite of report.suites)visit(suite);
}
function verify(report,discovery=false,full=false,runtime=full?'vite':'legacy'){
  if(report.config?.metadata?.trofiaRuntime!==runtime)
    throw Error('Wrong Playwright runtime');
  const {rows,globalErrors}=analyze(report);
  if(!discovery)checkRecoveries(report,process.env);
  const fingerprint=createHash('sha256').update(JSON.stringify(rows.map(r=>r.id).sort())).digest('hex');
  if(globalErrors||fingerprint!==(full?fullDigest:digest)||
     rows.some(r=>discovery?r.outcomes.length:!r.clean&&!(r.status==='flaky'&&r.retries===1&&
       r.outcomes.length===2&&['failed','timedOut'].includes(r.outcomes[0])&&r.outcomes[1]==='passed')))
    throw Error('Legacy inventory or outcome mismatch');
}
function checkTransport(full,minimum,read=file=>fs.readFileSync('tests/smoke/'+file,'utf8')){
  const selected=new Set(analyze(minimum).rows.map(r=>r.id));
  const rows=analyze(full).rows,files=new Map();
  let cursor=0;
  function visit(s){
    for(const spec of s.specs)for(const test of spec.tests){
      const id=rows[cursor++].id;
      if(test.projectId==='auth-setup')continue;
      if(!files.has(spec.file))files.set(spec.file,[]);
      files.get(spec.file).push({line:spec.line,id});
    }
    for(const child of s.suites||[])visit(child);
  }
  full.suites.forEach(visit);
  for(const [file,cases] of files){
    if(!/^[\w.-]+\.spec\.js$/.test(file))throw Error('Unknown file');
    const lines=read(file).split('\n');
    lines.forEach((text,i)=>{
      if(!text.includes('legacyDish'))return;
      const line=Math.max(...cases.filter(c=>c.line<=i+1).map(c=>c.line));
      const pair=cases.filter(c=>c.line===line);
      if(pair.length!==2||pair.some(c=>!selected.has(c.id)))throw Error('Uncovered legacy transport');
    });
  }
}
function compareDiscovery(legacy,vite,read=file=>fs.readFileSync('tests/smoke/'+file,'utf8')){
  const {audit}=require('./ci-legacy-review.cjs');
  const result=audit(legacy,vite,read);
  if(result.changed||result.legacyOnly||result.viteOnly||!result.common)
    throw Error('Runtime discovery drift');
  const reviewed=new Set(['authenticated-flows.spec.js','backup-preview-diagnostic.spec.js',
    'choice-field.visual.spec.js','i4b-add-sheet.visual.spec.js','profile-choice-field.visual.spec.js',
    'temporal-field-date.visual.spec.js','temporal-field.visual.spec.js']);
  const specific=result.review.filter(row=>row.hints.some(h=>h.kind==='runtime'));
  if(specific.some(row=>!reviewed.has(row.file)))throw Error('Unreviewed runtime branch');
  return {common:result.common,runtimeFiles:specific.length,equivalenceProven:false};
}
function prepare(discover=require('./ci-smoke-observation.cjs').discover){
  const full=discover('legacy');
  verify(full,true,true,'legacy');
  const vite=discover('vite');
  verify(vite,true,true);
  const audit=compareDiscovery(full,vite);
  const minimum=discover('legacy',true);
  verify(minimum,true);
  checkTransport(full,minimum);
  return audit;
}
function run(){
  execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),'test','--config','playwright.config.js','--grep',pattern],{stdio:'inherit'});
  verify(JSON.parse(fs.readFileSync('test-results/playwright-results.json','utf8')));
}
// Discovery reads pattern from this module even when prepare runs as the CLI.
module.exports={scope,pattern,verify,digest,fullDigest,reduced,marker,prepare,checkRecoveries,checkTransport,compareDiscovery};
if(require.main===module){
  if(process.argv[2]==='plan'){
    let mode='full';
    try{mode=scope(process.env,JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),
      (...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:8000000}));}catch{}
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'legacy='+mode+'\n');
  }else if(process.argv[2]==='prepare'){
    let mode='full';
    try{console.log('CI_OPT_DISCOVERY '+JSON.stringify(prepare()));mode='minimum';}catch{console.log('Inventory not confirmed; running both full suites.');}
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'legacy='+mode+'\n');
  }else if(process.argv[2]==='verify-vite'){
    verify(JSON.parse(fs.readFileSync('test-results/vite-playwright-results.json','utf8')),false,true);
  }else if(process.argv[2]==='run')run();
  else throw Error('Unknown legacy command');
}
