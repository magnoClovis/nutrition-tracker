'use strict';
// Offline what-if only. Read one Playwright JSON on stdin. No runner, no
// credentials, no receipt and no test names or command line in the output.
const {createHash}=require('node:crypto');
const {analyze,diagnosticPlan}=require('./ci-smoke-report.cjs');
const {verifyFilter}=require('./ci-smoke-selection.cjs');
const hash=project=>createHash('sha256').update(JSON.stringify([project])).digest('hex');
function rehearsal(runtime,report,config,discover,source,onVerified,affected=[]) {
  const fallback={mode:'full',reuse:false};
  try {
    const list=discover(['--list','--reporter=json']);
    if(!['vite','legacy'].includes(runtime) || config.metadata.trofiaRuntime!==runtime ||
       [list,report].some(r=>r.config.metadata.trofiaRuntime!==runtime)) return fallback;
    const projects=new Map();
    for(const p of config.projects) {
      if(!p.name || projects.has(hash(p.name)) || p.teardown) return fallback;
      projects.set(hash(p.name),(p.dependencies??[]).map(hash));
    }
    // JSON discovery doesn't expose serial groups. Refuse uncertain suites.
    for(const suite of list.suites) {
      if(!/^[a-z0-9.-]+\.js$/.test(suite.title))return fallback;
      let text=source(suite.title);
      if(suite.title==='authenticated-flows.spec.js')
        text=text.replace('test.describe.configure({ timeout: 90000 });','');
      if(/\bserial\b|describe\s*\.\s*configure/.test(text))return fallback;
    }
    // A changed file invalidates every case in its spec, even prior passes.
    // Filter the old observations, never mutate the original failure report.
    if(!Array.isArray(affected)||affected.some(f=>!/^tests\/smoke\/[a-z0-9.-]+\.spec\.js$/.test(f)))return fallback;
    const files=new Set(affected.map(f=>f.slice('tests/smoke/'.length)));
    const invalidate=new Set();
    for (const suite of list.suites){
      if(!files.delete(suite.title))continue;
      const current=analyze({errors:[],suites:[suite]}).rows;
      if(!current.length)return fallback;
      current.forEach(r=>invalidate.add(r.id));
    }
    if(files.size)return fallback;
    const inventory=analyze(list).rows.map(({id,project})=>({
      id,project,requires:projects.get(project),serial:null
    }));
    const target={inventory,ids:inventory.map(i=>i.id)};
    let filter;
    const obligations=diagnosticPlan(report,target,invalidate);
    // Exclusions are diagnostic only. Never count them as passes or feed
    // them into reconcile(). A touched contract remains an obligation.
    let excluded=[];
    if(runtime==='legacy'&&obligations.mode==='candidate'&&
       analyze(report).rows.some(row=>row.status==='unexpected')){
      try{
        const reviewed=require('./ci-auth-parity.cjs').partition(runtime,report,true);
        excluded=reviewed.filter(id=>!invalidate.has(id)&&obligations.ids.includes(id));
        obligations.ids=obligations.ids.filter(id=>!excluded.includes(id));
      }catch{ /* Keep every unresolved obligation, including unreviewed skips. */ }
    }
    const plan=verifyFilter(obligations,target,list,flags=>{
      filter=flags.slice(2);
      return discover(flags);
    });
    if(plan.mode!=='candidate') return fallback;
    const selected=new Set(plan.ids);
    const rows=analyze(report).rows;
    const outside=rows.filter(r=>!selected.has(r.id)&&!excluded.includes(r.id));
    const outsideCaseMs=outside.reduce((n,r)=>n+r.durationMs,0);
    if(!Number.isSafeInteger(outsideCaseMs))return fallback;
    if(onVerified)onVerified({filter,ids:plan.ids});
    return {mode:'diagnostic',reuse:false,expected:inventory.length,selected:selected.size,
      missing:inventory.length-rows.length,notClean:rows.filter(r=>!r.clean).length,
      cleanIncluded:rows.filter(r=>r.clean&&selected.has(r.id)).length,
      ...(excluded.length?{reviewedExclusions:excluded.length}:{}),
      outsideFilter:outside.length,outsideCaseMs,savingsMs:null};
  } catch {return fallback;}
}
function previewLocal(runtime,report,list,onVerified,affected){
    if(!['vite','legacy'].includes(runtime))return {mode:'full',reuse:false};
    const {readFileSync}=require('node:fs');
    const {execFileSync}=require('node:child_process');
    const file=runtime==='vite'?'playwright.vite.config.js':'playwright.config.js';
    const env={};
    for(const k of ['PATH','SystemRoot','TEMP','TMP','NODE_PATH','HOME','USERPROFILE'])
      if(process.env[k])env[k]=process.env[k];
    const discover=flags=>list&&flags.length===2?list:JSON.parse(execFileSync(process.execPath,
      [require.resolve('@playwright/test/cli'),'test','--config',file,...flags],
      {env,encoding:'utf8',timeout:30000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']}));
    return rehearsal(runtime,report,require(require('node:path').resolve(file)),
      discover,name=>readFileSync('tests/smoke/'+name,'utf8'),onVerified,affected);
}
function afterFix(base,head,git,inspect=require('./ci-impact.cjs').fromGit){
  if(![base,head].every(ref=>typeof ref==='string'&&/^[a-f0-9]{40}$/.test(ref))||base===head||
     git('rev-parse','HEAD')!==head||git('status','--porcelain','--untracked-files=normal')||
     git('merge-base','--all',base,head)!==base)throw Error('revision');
  const impact=inspect(base,head);
  if(impact.mode!=='advisory'||!['R1','R2','R3'].includes(impact.risk)||
     !Array.isArray(impact.specs)||!impact.specs.length||
     (impact.specs.length>8&&!require('./ci-impact.cjs').boundedScreen(impact)))throw Error('full');
  return impact.specs;
}

if(require.main===module){
  try {
    const [runtime,flag,base,head,...rest]=process.argv.slice(2);
    let affected=[];
    if(flag!==undefined){
      if(flag!=='--after-fix'||rest.length||!base||!head)throw Error('arguments');
      const git=(...args)=>require('node:child_process').execFileSync('git',args,{encoding:'utf8'}).trim();
      affected=afterFix(base,head,git);
    }
    const result=previewLocal(runtime,JSON.parse(require('node:fs').readFileSync(0,'utf8')),undefined,undefined,affected);
    console.log(JSON.stringify(result));
    if(result.mode==='full')process.exitCode=1;
  }catch{console.error('Preview unavailable');process.exitCode=1;}
}
module.exports={rehearsal,previewLocal,afterFix};
