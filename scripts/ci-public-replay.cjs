'use strict';
// A separate, non-authoritative countercheck. Never consume a PR-supplied
// selector. Derive it from a fresh discovery, then verify the exact IDs twice.
const {analyze}=require('./ci-smoke-report.cjs');
const {isPublic}=require('./ci-incremental.js');
const {exact}=require('./ci-retry-local.cjs');
function check(ok){if(!ok)throw Error('Public replay unavailable');}
function select(report,list,runtime){
  const failed=new Set(),selectors=[];
  for(const r of [report,list])check(r.config.metadata.trofiaRuntime===runtime);
  const a=analyze(report),b=analyze(list);
  check(!a.globalErrors&&!b.globalErrors&&a.rows.length===b.rows.length);
  const known=new Set(b.rows.map(row=>row.id));
  for(const row of a.rows){
    check(known.delete(row.id));
    if(row.status==='unexpected'){
      check(row.outcomes.length===1&&['failed','timedOut'].includes(row.outcomes[0]));
      failed.add(row.id);
    }
  }
  check(failed.size>0&&failed.size<=4);
  let index=0,deferred=0;
  function visit(s,parents){
    const path=[...parents,s.title];
    for(const spec of s.specs)for(const test of spec.tests){
      const row=b.rows[index++];
      check(!row.outcomes.length);
      if(!failed.has(row.id))continue;
      if(!isPublic('tests/smoke/'+spec.file)){
        check(test.projectId!=='auth-setup');
        deferred++;
        failed.delete(row.id);
        continue;
      }
      check(spec.file===path[0]&&
        ['desktop-chromium','mobile-chromium'].includes(test.projectId)&&test.projectId===test.projectName);
      selectors.push([test.projectId,...path,spec.title].join(' ').replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    }
    for(const child of s.suites||[])visit(child,path);
  }
  list.suites.forEach(s=>visit(s,[]));
  const grep='^(?:'+selectors.join('|')+')$';
  check(failed.size>0&&selectors.length===failed.size&&grep.length<=7000);
  return {ids:[...failed],grep,deferred};
}
function replay(report,runtime,execute){
  check(['legacy','vite'].includes(runtime));
  const {ids,grep,deferred}=select(report,execute(['--list']),runtime);
  const args=['--no-deps','--workers=1','--grep',grep];
  const list=execute([...args,'--list']);
  const b=analyze(list);
  check(list.config.metadata.trofiaRuntime===runtime&&!b.globalErrors&&b.rows.length===ids.length&&
    b.rows.every(r=>!r.outcomes.length&&ids.includes(r.id)));
  const repeatedMs=exact(runtime,ids,execute(args));
  return {selected:ids.length,repeatedMs,approved:false,...(deferred?{deferred}:{})};
}
function command(runtime,specs,args){
  if(specs){
    check(Array.isArray(specs)&&specs.length>0&&specs.every(s=>isPublic(s)&&!s.includes(':')));
    const base=require('./ci-focused.js').argumentsFor(runtime,specs,undefined,1);
    return [...base,...args.filter(a=>a!=='--no-deps'&&a!=='--workers=1')];
  }
  return ['test','--config',runtime==='vite'?'playwright.vite.config.js':'playwright.config.js',...args];
}
function countercheck(runtime,file,specs){
  try{
    const fs=require('node:fs');
    check(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&
      process.env.GITHUB_JOB===(specs?'quick':runtime==='vite'?'vite-smoke':'test'));
    check(fs.statSync(file).size<=32000000);
    const env={TROFIA_PUBLIC_SMOKE:'1',CI:'true'};
    for(const key of ['PATH','SystemRoot','TEMP','TMP','HOME','USERPROFILE','PLAYWRIGHT_BROWSERS_PATH'])
      if(process.env[key])env[key]=process.env[key];
    const result=replay(JSON.parse(fs.readFileSync(file,'utf8')),runtime,args=>{
      return JSON.parse(require('node:child_process').execFileSync(process.execPath,[
        require.resolve('@playwright/test/cli'),...command(runtime,specs,args),'--reporter=json',
        '--output','test-results/public-replay-'+runtime,'--trace=off'],
        {env,timeout:150000,stdio:['ignore','pipe','pipe'],maxBuffer:32000000}));
    });
    console.log('CI_OPT_PUBLIC_REPLAY '+JSON.stringify(result));
  }catch{console.log('Public replay not applicable or incomplete; retain original failure.');}
}
if(require.main===module){
  const runtime=process.argv[2];
  countercheck(runtime,'test-results/'+(runtime==='vite'?'vite-':'')+'playwright-results.json');
}
module.exports={select,replay,command,countercheck};
