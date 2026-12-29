'use strict';
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const {analyze}=require('./ci-smoke-report.cjs');
const pattern='^(?:.* )(?:boots without startup errors and renders login controls|opens settings and backup modal|matches the approved light/dark sheet on desktop and mobile|required profile combines inline gender with described sheets in (?:light|dark) mode|required profile also uses the shared (?:light|dark) date picker|authenticate disposable test account)$';
const digest='4e6238470f50bf4ca99c580e1c084eb23deb79cf5d4bb713a8304fc5ff8f27e3';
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
function verify(report,discovery=false,full=false){
  if(!discovery&&report.config?.metadata?.trofiaRuntime!==(full?'vite':'legacy'))
    throw Error('Wrong Playwright runtime');
  const {rows,globalErrors}=analyze(report);
  const fingerprint=createHash('sha256').update(JSON.stringify(rows.map(r=>r.id).sort())).digest('hex');
  if(globalErrors||fingerprint!==(full?fullDigest:digest)||
     rows.some(r=>discovery?r.outcomes.length:!r.clean&&!(r.status==='flaky'&&r.retries===1&&
       r.outcomes.length===2&&['failed','timedOut'].includes(r.outcomes[0])&&r.outcomes[1]==='passed')))
    throw Error('Legacy inventory or outcome mismatch');
}
function prepare(){
  const cli=require.resolve('@playwright/test/cli');
  const args=[cli,'test','--config','playwright.config.js','--grep',pattern];
  const env={...process.env};
  for(const key of Object.keys(env))if(/^PLAYWRIGHT_JSON|^NUTRITION_TEST_|APPCHECK|APP_CHECK/.test(key))delete env[key];
  const list=a=>JSON.parse(execFileSync(process.execPath,[...a,'--list','--reporter=json'],
    {env,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16000000}));
  verify(list(args.slice(0,4)),true,true);
  verify(list(args),true);
}
function run(){
  execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),'test','--config','playwright.config.js','--grep',pattern],{stdio:'inherit'});
  verify(JSON.parse(fs.readFileSync('test-results/playwright-results.json','utf8')));
}
if(require.main===module){
  if(process.argv[2]==='plan'){
    let mode='full';
    try{mode=scope(process.env,JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),
      (...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:8000000}));}catch{}
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'legacy='+mode+'\n');
  }else if(process.argv[2]==='prepare'){
    let mode='full';
    try{prepare();mode='minimum';}catch{console.log('Inventory not confirmed; running both full suites.');}
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'legacy='+mode+'\n');
  }else if(process.argv[2]==='verify-vite'){
    verify(JSON.parse(fs.readFileSync('test-results/vite-playwright-results.json','utf8')),false,true);
  }else if(process.argv[2]==='run')run();
  else throw Error('Unknown legacy command');
}
module.exports={scope,pattern,verify,digest,fullDigest,reduced,marker,prepare};
