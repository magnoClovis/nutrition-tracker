'use strict';
// Advisory only: read compact artifacts from successful main pushes, never PRs.
const {execFileSync}=require('node:child_process');
const {rankSnapshots}=require('./ci-efficiency.cjs');
const positive=n=>Number.isSafeInteger(n)&&n>0;
const check=ok=>{if(!ok)throw Error('Incomplete duration evidence');};
function source(run,repo){
  return positive(run?.id)&&positive(run.workflow_id)&&run.repository?.full_name===repo&&
    run.head_repository?.full_name===repo&&run.head_branch==='main'&&run.event==='push'&&
    run.path==='.github/workflows/ci.yml'&&run.status==='completed'&&run.conclusion==='success'&&
    run.run_attempt===1&&/^[a-f0-9]{40}$/.test(run.head_sha)&&
    Date.parse(run.created_at)<Date.parse(run.updated_at);
}
function collect(repo,id,api,unzip,pair=false){
  check(positive(id)&&/^[\w.-]+\/[\w.-]+$/.test(repo));
  const current=api('actions/runs/'+id);
  check(source(current,repo)&&current.id===id);
  const runs=pair?[]:api('actions/workflows/'+current.workflow_id+'/runs?branch=main&event=push&status=success&per_page=20').workflow_runs;
  const previous=runs.filter(r=>source(r,repo)&&r.workflow_id===current.workflow_id&&r.id!==id&&
    Date.parse(r.updated_at)<Date.parse(current.created_at)).slice(0,10);
  const matrices={legacy:[],vite:[]};
  for(const run of [current,...previous]){
    try{
      const data=api('actions/runs/'+run.id+'/artifacts?per_page=100');
      check(data.total_count===data.artifacts.length);
      for(const runtime of Object.keys(matrices)){
        const name='ci-duration-'+runtime;
        const matches=data.artifacts.filter(a=>a.name===name+'-'+run.id+'-1');
        if(matches.length!==1)continue;
        const a=matches[0];
        if(a.expired!==false||!positive(a.id)||!positive(a.size_in_bytes)||a.size_in_bytes>1000000||
          a.workflow_run?.id!==run.id||a.workflow_run.head_sha!==run.head_sha)continue;
        try{
          const snap=unzip(a,name+'.json');
          check(snap.runId===run.id&&snap.endedAt>=Date.parse(run.created_at)&&
            snap.endedAt<=Date.parse(run.updated_at)+999);
          rankSnapshots(snap);
          matrices[runtime].push(snap);
        }catch{/* malformed input is never a timing sample */}
      }
    }catch{if(run.id===id)throw Error('Missing current evidence');}
  }
  if(pair){
    check(matrices.legacy.length===1&&matrices.vite.length===1);
    return {sha:current.head_sha,legacy:matrices.legacy[0],vite:matrices.vite[0]};
  }
  return Object.entries(matrices).map(([runtime,[now,...history]])=>{
    if(now?.runId!==id)return {runtime,available:false};
    const result=rankSnapshots(now,history);
    return {runtime,available:true,comparable:result.comparableRuns,baselines:result.withBaseline,
      regressions:result.regressions};
  });
}
function render(rows){
  return rows.flatMap(r=>{
    if(!r.available)return [r.runtime+': unavailable'];
    if(!r.baselines)return [r.runtime+': insufficient history ('+r.comparable+' comparable runs; need five clean samples per case)'];
    return [r.runtime+': '+r.comparable+' comparable runs, '+r.baselines+' baselines, '+r.regressions.length+' regressions',
      ...r.regressions.slice(0,10).map(id=>'::warning title=CI duration::'+r.runtime+' '+id)];
  });
}
if(require.main===module){
  try{
    const repo=process.env.GITHUB_REPOSITORY;
    const get=path=>execFileSync('gh',['api','repos/'+repo+'/'+path],
      {timeout:15000,maxBuffer:4000000,stdio:['ignore','pipe','pipe']});
    const verifyJobs=process.argv[3]==='--paired-jobs';
    const pair=verifyJobs||process.argv[3]==='--pair';
    const rows=collect(repo,Number(process.argv[2]),path=>JSON.parse(get(path)),(a,name)=>{
      const bytes=get('actions/artifacts/'+a.id+'/zip');
      check(bytes.length===a.size_in_bytes&&a.digest==='sha256:'+require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
      // No extraction to disk, no inherited credentials in the archive reader.
      const code='import io,sys,zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:\n if z.namelist()!=[sys.argv[1]] or z.infolist()[0].file_size>2000000: sys.exit(1)\n sys.stdout.buffer.write(z.read(sys.argv[1]))';
      return JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',['-I','-c',code,name],
        {input:bytes,env:{PATH:process.env.PATH,SystemRoot:process.env.SystemRoot},timeout:5000,maxBuffer:2000000,stdio:['pipe','pipe','pipe']}));
    },pair);
    if(pair){
      const {discover}=require('./ci-smoke-observation.cjs');
      const git=(...args)=>execFileSync('git',['-c','core.commitGraph=false',...args],{encoding:'utf8'}).trim();
      check(git('rev-parse',rows.sha+'^{tree}')===git('rev-parse','HEAD^{tree}')&&
        !git('status','--porcelain','--','tests/smoke','playwright.config.js','playwright.vite.config.js','package.json','package-lock.json'));
      let observations;
      const logs=[];
      if(verifyJobs){
        const id=rows.legacy.runId;
        const run=JSON.parse(get('actions/runs/'+id));
        check(source(run,repo)&&run.id===id&&run.head_sha===rows.sha);
        const jobs=JSON.parse(get('actions/runs/'+id+'/attempts/1/jobs?per_page=100'));
        const log=job=>{
          const text=get('actions/jobs/'+job+'/logs').toString('utf8');
          logs.push(text);
          return text;
        };
        observations=['legacy','vite'].map(runtime=>
          require('./ci-job-proof.cjs').observation(repo,run,runtime,jobs,log,'success'));
        check(observations.every(o=>o.tree===git('rev-parse','HEAD^{tree}')));
      }
      const read=file=>require('node:fs').readFileSync('tests/smoke/'+file,'utf8');
      const left=discover('legacy'),right=discover('vite');
      const result=require('./ci-auth-parity.cjs').compareCompact(rows,left,right,observations,read);
      if(verifyJobs){
        const {audit,runtimeSpecific,exposure}=require('./ci-legacy-review.cjs');
        const contracts=audit(left,right,read);
        check(contracts.common===result.matched&&!contracts.changed);
        const specific=contracts.review.filter(x=>runtimeSpecific(read(x.file)));
        result.runtimeSpecificFiles=specific.map(x=>x.file);
        result.legacyExposure=exposure(left,rows.legacy.cases,read);
        const review=require('./ci-legacy-review.cjs').reviewCases(left,rows.legacy.cases,read);
        try{
          result.assertionCosts=require('./ci-assertion-parity.cjs').prioritize(left,review,...logs);
        }catch{result.assertionCosts=null;}
        try{
          result.minimumAudit=require('./ci-assertion-parity.cjs').auditMinimum(left,discover('legacy',true),...logs);
        }catch{result.minimumAudit=null;}
        result.reviewByFile={};
        for(const row of review){
          const item=result.reviewByFile[row.file]??={cases:0,ms:0,indirect:row.indirect};
          item.cases++;
          item.ms+=row.caseMs;
        }
        if(process.argv[4]==='--cases')result.cases=review;
        result.equivalenceProven=false;
      }
      console.log(JSON.stringify(result));
    }else for(const line of render(rows))console.log(line);
  }catch{console.log('Duration comparison unavailable; no gate decisions.');process.exitCode=1;}
}
module.exports={collect,render};
