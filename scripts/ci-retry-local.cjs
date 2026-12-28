'use strict';
// A diagnostic replay, not an approval. No upload or replacement of CI results.
const {execFileSync,spawnSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {previewLocal}=require('./ci-retry-preview.cjs');
const {analyze}=require('./ci-smoke-report.cjs');
const check=value=>{if(!value)throw Error('Incomplete retry evidence');};
function exact(runtime,ids,report){
  check(report.config.metadata.trofiaRuntime===runtime);
  const {rows,globalErrors}=analyze(report);
  const expected=new Set(ids);
  check(!globalErrors&&expected.size===ids.length&&rows.length===ids.length);
  for(const row of rows)check(expected.delete(row.id)&&row.clean);
  const ms=rows.reduce((total,row)=>total+row.durationMs,0);
  check(Number.isSafeInteger(ms));
  return ms;
}
function measure(original,ids,first,next,reviewed=[]){
  const {rankSnapshots}=require('./ci-efficiency.cjs');
  rankSnapshots(first);
  rankSnapshots(next);
  const {rows,globalErrors}=analyze(original);
  const expected=new Map(rows.map(r=>[r.id,r]));
  const required=new Set(ids);
  const excluded=new Set(reviewed);
  check(excluded.size===reviewed.length&&reviewed.every(id=>!required.has(id)&&expected.get(id)?.status==='skipped'));
  check(!globalErrors&&required.size===ids.length&&required.size>0&&
    first.runId===next.runId&&first.environment===next.environment&&
    first.suiteDigest===next.suiteDigest&&first.endedAt<next.endedAt&&
    first.cases.length===rows.length&&next.cases.length===rows.length);
  for(const c of first.cases){
    const r=expected.get(c.id);
    check(r&&r.durationMs===c.durationMs&&(r.clean||required.has(c.id)||excluded.has(c.id))&&
      c.kind===(r.clean?'clean':['flaky','unexpected'].includes(r.status)?'failure':'other'));
  }
  let requiredMs=0,extraMs=0,extraNotClean=0,requiredNotClean=0;
  for(const c of next.cases){
    check(expected.delete(c.id));
    if(excluded.delete(c.id)){check(c.kind==='other');continue;}
    if(required.delete(c.id)){requiredMs+=c.durationMs;if(c.kind!=='clean')requiredNotClean++;}
    else {extraMs+=c.durationMs;if(c.kind!=='clean')extraNotClean++;}
  }
  check(!required.size&&!expected.size&&!excluded.size&&Number.isSafeInteger(requiredMs+extraMs));
  // Every case outside the selection was clean in the source attempt.
  const outsideSelection=extraNotClean?'new-non-clean':next.cases.length===ids.length+reviewed.length?'not-applicable':'clean';
  return {requiredMs,extraMs,extraNotClean,requiredNotClean,outsideSelection,savingsMs:null};
}
function replay(runtime,original,adapter){
  let started=false;
  try{
    check(['legacy','vite'].includes(runtime));
    const tree=adapter.tree();
    check(/^[0-9a-f]{40}$/.test(tree));
    let selection;
    const plan=adapter.preview(runtime,original,undefined,s=>{selection=s;});
    check(plan.mode==='diagnostic'&&plan.reuse===false&&selection.ids.length===plan.selected&&
      selection.filter.length===2&&selection.filter[0]==='--grep'&&adapter.tree()===tree);
    if(adapter.snapshots){
      const {first,next,verifiedSkips}=adapter.snapshots();
      const reviewed=plan.reviewedExclusions?require('./ci-auth-parity.cjs').partition(runtime,original,true):[];
      if(reviewed.length)check(JSON.stringify(verifiedSkips)===JSON.stringify(reviewed));
      const cost=measure(original,selection.ids,first,next,reviewed);
      check(adapter.tree()===tree);
      return {...plan,mode:'measured',cost,approved:false};
    }
    if(!adapter.execute)return plan;
    started=true;
    const result=adapter.execute(['test','--config',runtime==='vite'?'playwright.vite.config.js':'playwright.config.js',
      '--reporter=json',...selection.filter]);
    check(result.code===0&&adapter.tree()===tree);
    const repeatedMs=exact(runtime,selection.ids,result.report);
    return {...plan,mode:'checked',repeatedMs,approved:false};
  }catch{return {mode:started?'unresolved':'full',reuse:false,approved:false};}
}
function verifyArtifact(meta,run,runtime,attempt,repo,sha,pr=false){
  check(['legacy','vite'].includes(runtime)&&Number.isSafeInteger(attempt)&&attempt>0&&
    Number.isSafeInteger(run.id)&&run.id>0&&run.run_attempt===attempt&&run.status==='completed'&&
    (pr ? run.event==='pull_request' : run.event==='push'&&run.head_branch==='main')&&
    run.conclusion==='failure'&&run.path==='.github/workflows/ci.yml'&&
    run.repository.full_name===repo&&run.head_repository.full_name===repo&&run.head_sha===sha&&
    meta.workflow_run.id===run.id&&meta.workflow_run.head_sha===sha&&
    meta.name==='playwright-'+(runtime==='vite'?'vite-':'')+'failure-'+run.id+'-'+attempt&&
    meta.expired===false&&Number.isSafeInteger(meta.size_in_bytes)&&meta.size_in_bytes>0&&
    meta.size_in_bytes<=32000000&&/^sha256:[a-f0-9]{64}$/.test(meta.digest));
}
const options={maxBuffer:32000000,timeout:30000,stdio:['pipe','pipe','pipe']};
function bindSnapshot(item,snap,tree){
  const {digest}=require('./ci-job-proof.cjs');
  const ids=digest(snap.cases.map(c=>c.id).sort());
  check(item.tree===tree&&item.observedIds===ids&&item.inventoryDigest===ids&&
    item.missing===0&&item.observed===snap.cases.length&&item.expected===snap.cases.length&&
    item.clean===snap.cases.filter(c=>c.kind==='clean').length&&
    snap.environment===digest([item.environment,item.dependencies,item.buildInputs])&&
    snap.suiteDigest===digest([item.runtime,item.workflow,item.suiteSources,ids]));
}
function readArtifact(runtime,id,attempt,sha,adapter){
  check(Number.isSafeInteger(id)&&id>0&&Number.isSafeInteger(attempt)&&attempt>0);
  const api=path=>execFileSync('gh',['api','repos/{owner}/{repo}/actions/'+path],options);
  const meta=JSON.parse(api('artifacts/'+id));
  const runId=meta.workflow_run.id;
  check(meta.id===id&&Number.isSafeInteger(runId)&&runId>0);
  const run=JSON.parse(api('runs/'+runId+'/attempts/'+attempt));
  const repo=execFileSync('gh',['repo','view','--json','nameWithOwner','--jq','.nameWithOwner'],options).toString().trim();
  verifyArtifact(meta,run,runtime,attempt,repo,sha,!!adapter.prTree);
  const {source,digest}=require('./ci-job-proof.cjs');
  const proof=info=>source(repo,info,runtime,
      path=>JSON.parse(execFileSync('gh',['api','repos/'+repo+'/'+path],options)),
      job=>api('jobs/'+job+'/logs').toString('utf8'),info.conclusion);
  let item;
  if(adapter.prTree){
    item=proof(run);
    check(item.tree===adapter.prTree);
  }else if(adapter.observeMain){
    const jobs=JSON.parse(api('runs/'+runId+'/attempts/'+attempt+'/jobs?per_page=100'));
    item=require('./ci-job-proof.cjs').observation(repo,run,runtime,jobs,
      job=>api('jobs/'+job+'/logs').toString('utf8'),'failure');
    adapter.observeMain(item,run);
  }
  adapter.snapshots=()=>{
    const second=JSON.parse(api('runs/'+runId+'/attempts/'+(attempt+1)));
    check(second.id===runId&&second.run_attempt===attempt+1&&second.head_sha===sha&&
      second.workflow_id===run.workflow_id&&second.status==='completed'&&
      second.head_branch===run.head_branch&&second.event===run.event&&second.path===run.path&&
      second.head_repository.full_name===repo&&
      ['success','failure'].includes(second.conclusion)&&second.repository.full_name===repo);
    const data=JSON.parse(api('runs/'+runId+'/artifacts?per_page=100'));
    check(data.total_count===data.artifacts.length);
    const other=item?proof(second):null;
    function snapshot(info){
      const base='ci-duration-'+runtime;
      const matches=data.artifacts.filter(a=>a.name===base+'-'+runId+'-'+info.run_attempt);
      const a=matches[0];
      check(matches.length===1&&a.expired===false&&a.workflow_run.id===runId&&
        a.workflow_run.head_sha===sha&&Number.isSafeInteger(a.id)&&a.id>0&&
        a.size_in_bytes>0&&a.size_in_bytes<=1000000);
      const snap=extract(a,base+'.json');
      check(snap.runId===runId&&snap.endedAt>=Date.parse(info.run_started_at)&&
        snap.endedAt<=Date.parse(info.updated_at)+999);
      if(item)bindSnapshot(info===run?item:other,snap,adapter.prTree);
      return snap;
    }
    const first=snapshot(run),next=snapshot(second);
    if(item&&runtime==='legacy'){
      check(JSON.stringify(item.reviewedSkips)===JSON.stringify(other.reviewedSkips));
      return {first,next,verifiedSkips:other.reviewedSkips};
    }
    return {first,next};
  };
  const report=extract(meta,'test-results/'+(runtime==='vite'?'vite-':'')+'playwright-results.json');
  if(item)check(digest(report)===item.reportDigest);
  return report;
  function extract(meta,name){
  const zip=api('artifacts/'+meta.id+'/zip');
  check(zip.length===meta.size_in_bytes&&meta.digest==='sha256:'+createHash('sha256').update(zip).digest('hex'));
  const code='import io,sys,zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:\n n=sys.argv[1]\n if z.namelist().count(n)!=1 or z.getinfo(n).file_size>32000000: sys.exit(1)\n sys.stdout.buffer.write(z.read(n))';
  return JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',['-I','-c',code,name],
    {...options,input:zip,env:{PATH:process.env.PATH,SystemRoot:process.env.SystemRoot}}));
  }
}
if(require.main===module){
  try{
    const [runtime,id,attempt,mode='--preview',path,...rest]=process.argv.slice(2);
    const changed=mode==='--run-after-fix';
    check(!rest.length&&['--preview','--compare','--run','--cost','--run-after-fix'].includes(mode)&&
      (mode==='--compare'||changed?!!path:path===undefined)&&!process.env.CI&&!process.env.GITHUB_ACTIONS);
    const git=(...args)=>execFileSync('git',['-c','core.commitGraph=false',...args],options).toString().trim();
    const tree=()=>{
      check(!git('status','--porcelain','--untracked-files=normal'));
      return git('rev-parse','HEAD');
    };
    const sha=tree();
    const adapter={tree:()=>{check(tree()===sha);return sha;},preview:previewLocal};
    if(changed){
      const affected=require('./ci-retry-preview.cjs').afterFix(path,sha,git);
      adapter.preview=(...args)=>previewLocal(...args,affected);
    }
    const base=changed?path:sha;
    const input=mode==='--cost'?adapter:{};
    if(process.env.TROFIA_RETRY_SOURCE){
      check(process.env.TROFIA_RETRY_SOURCE==='pr');
      input.prTree=git('rev-parse',base+'^{tree}');
    }
    const original=readArtifact(runtime,Number(id),Number(attempt),base,input);
    if(mode==='--compare')adapter.execute=()=>({code:0,report:JSON.parse(readFileSync(path,'utf8'))});
    if(mode==='--run'||changed)adapter.execute=args=>{
      const {resolve,dirname}=require('node:path');
      check(resolve(__dirname,'..')===process.cwd()&&!process.env.TROFIA_PUBLIC_SMOKE&&
        !process.env.TROFIA_DEPLOY_TARGET&&require('../tests/smoke/test-credentials').hasCredentials);
      if(runtime==='vite'){
        const buildEnv={};
        for(const key of ['PATH','SystemRoot','TEMP','TMP','HOME','USERPROFILE','VITE_FIREBASE_WEB_APP_ID','VITE_RECAPTCHA_ENTERPRISE_SITE_KEY'])
          if(process.env[key])buildEnv[key]=process.env[key];
        const vite=resolve(dirname(require.resolve('vite/package.json')),'bin/vite.js');
        for(const step of [[vite,'build','--config','vite.config.js'],['scripts/verify-vite-build.js','dist']])
          execFileSync(process.execPath,step,{...options,env:buildEnv,timeout:120000});
        adapter.tree();
      }
      const env={...process.env};
      for(const key of Object.keys(env))if(/^PLAYWRIGHT_JSON/i.test(key))delete env[key];
      const output='test-results/retry-'+require('node:crypto').randomUUID();
      const result=spawnSync(process.execPath,[require.resolve('@playwright/test/cli'),...args,'--trace=off','--output',output],
        {env,stdio:['ignore','pipe','pipe'],maxBuffer:32000000});
      check(result.status===0);
      return {code:result.status,report:JSON.parse(result.stdout)};
    };
    const result=replay(runtime,original,adapter);
    console.log(JSON.stringify(result));
    if(!['checked','diagnostic','measured'].includes(result.mode))process.exitCode=1;
  }catch{console.error('Retry unavailable; retain full gate.');process.exitCode=1;}
}
module.exports={exact,replay,verifyArtifact,measure,readArtifact,bindSnapshot};
