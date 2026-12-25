'use strict';
// Offline what-if only. Read one Playwright JSON on stdin. No runner, no
// credentials, no receipt and no test names or command line in the output.
const {createHash}=require('node:crypto');
const {analyze,diagnosticPlan}=require('./ci-smoke-report.cjs');
const {verifyFilter}=require('./ci-smoke-selection.cjs');
const hash=project=>createHash('sha256').update(JSON.stringify([project])).digest('hex');
function rehearsal(runtime,report,config,discover,source,onVerified) {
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
      if(!/^[a-z0-9.-]+\.js$/.test(suite.title) ||
         /\bserial\b|describe\s*\.\s*configure/.test(source(suite.title)))return fallback;
    }
    const inventory=analyze(list).rows.map(({id,project})=>({
      id,project,requires:projects.get(project),serial:null
    }));
    const target={inventory,ids:inventory.map(i=>i.id)};
    let filter;
    const plan=verifyFilter(diagnosticPlan(report,target),target,list,flags=>{
      filter=flags.slice(2);
      return discover(flags);
    });
    if(plan.mode!=='candidate') return fallback;
    const selected=new Set(plan.ids);
    const rows=analyze(report).rows;
    const outside=rows.filter(r=>!selected.has(r.id));
    const outsideCaseMs=outside.reduce((n,r)=>n+r.durationMs,0);
    if(!Number.isSafeInteger(outsideCaseMs))return fallback;
    if(onVerified)onVerified({filter,ids:plan.ids});
    return {mode:'diagnostic',reuse:false,expected:inventory.length,selected:selected.size,
      missing:inventory.length-rows.length,notClean:rows.filter(r=>!r.clean).length,
      cleanIncluded:rows.filter(r=>r.clean&&selected.has(r.id)).length,
      outsideFilter:outside.length,outsideCaseMs,savingsMs:null};
  } catch {return fallback;}
}
function previewLocal(runtime,report,list,onVerified){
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
      discover,name=>readFileSync('tests/smoke/'+name,'utf8'),onVerified);
}
if(require.main===module){
  try {
    const result=previewLocal(process.argv[2],JSON.parse(require('node:fs').readFileSync(0,'utf8')));
    console.log(JSON.stringify(result));
    if(result.mode==='full')process.exitCode=1;
  }catch{console.error('Preview unavailable');process.exitCode=1;}
}
module.exports={rehearsal,previewLocal};
