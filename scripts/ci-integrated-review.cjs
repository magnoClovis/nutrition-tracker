'use strict';
// A separate read-only workflow compares provider records. No job in CI or
// Pages consumes these results. Do not execute code from the PR or its artifacts.
const {source,observation,jobLog,logFailure}=require('./ci-job-proof.cjs');
const {structuralProof}=require('./ci-merge-evidence.cjs');
const check=value=>{if(!value)throw Error('Missing evidence');};
const identical=['tree','inventoryDigest','suiteSources','workflow','dependencies','environment','buildInputs'];
function comparePair(pair,tree,checkout){
  const [a,b]=pair;
  for(const item of pair){
    check(item.tree===tree&&item.checkout===checkout&&!item.missing&&!item.globalErrors&&
      item.expected>0&&item.observed===item.expected&&item.observedIds===item.inventoryDigest&&
      identical.slice(1).every(key=>typeof item[key]==='string'&&/^[a-f0-9]{64}$/.test(item[key])));
  }
  if(a.legacyPolicy==='minimum'){
    const {digest,fullDigest}=require('./ci-legacy-minimum.cjs');
    return a.runtime==='legacy'&&b.runtime==='vite'&&a.inventoryDigest===digest&&b.inventoryDigest===fullDigest&&
      a.expected===27&&b.expected===221&&[a,b].every(x=>x.allClean===true&&x.pending===0&&
        x.clean===x.expected&&Array.isArray(x.reviewedSkips)&&!x.reviewedSkips.length);
  }
  check(!a.legacyPolicy&&a.runtime==='legacy'&&b.runtime==='vite'&&b.allClean&&a.inventoryDigest===b.inventoryDigest&&
    a.expected===b.expected&&b.clean===b.expected&&a.pending===10&&b.pending===0);
  const skips=a.reviewedSkips;
  return Array.isArray(skips)&&skips.length===10&&a.clean+10===a.expected&&
    skips.every(id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id))&&new Set(skips).size===10&&
    Array.isArray(b.reviewedSkips)&&!b.reviewedSkips.length;
}
function review(repo,id,api,log,diagnose=()=>{}){
  const result={mode:'full',reuse:false,publish:false};
  let phase='main';
  try{
    check(/^[\w-]+\/[\w.-]+$/.test(repo)&&Number.isSafeInteger(id)&&id>0);
    const main=api('actions/runs/'+id);
    check(main.id===id&&main.event==='push'&&main.head_branch==='main'&&main.run_attempt===1&&
      main.status==='completed'&&main.conclusion==='success'&&main.path==='.github/workflows/ci.yml'&&
      main.repository.full_name===repo&&main.head_repository.full_name===repo&&/^[a-f0-9]{40}$/.test(main.head_sha));
    phase='association';
    const prs=api('commits/'+main.head_sha+'/pulls');
    check(prs.length===1&&prs[0].merge_commit_sha===main.head_sha);
    const pr=prs[0];
    check(Number.isSafeInteger(pr.number)&&pr.number>0&&/^[a-f0-9]{40}$/.test(pr.head.sha));
    phase='pr-history';
    const history=api('actions/workflows/ci.yml/runs?event=pull_request&per_page=100&head_sha='+pr.head.sha);
    check(history.total_count===history.workflow_runs.length);
    const candidates=history.workflow_runs.filter(r=>r.head_sha===pr.head.sha&&r.head_branch===pr.head.ref);
    check(candidates.length>0);
    const run=candidates.sort((a,b)=>b.id-a.id)[0];
    check(run.run_attempt===1&&run.conclusion==='success'&&Number.isSafeInteger(run.id)&&run.id>0);
    const prSamples=[];
    const pair=['legacy','vite'].map(runtime=>{
      return source(repo,run,runtime,api,(job,record,name)=>{
        const text=log(job,record,name);
        prSamples.push(text);
        return text;
      },'success',step=>{phase='pr-'+runtime+'-'+step;});
    });
    phase='structure';
    const proof=structuralProof(repo,pr.number,run.id,pair[0].checkout,api,(_,sha)=>{
      const commit=api('commits/'+sha);
      return [commit.sha,commit.commit.tree.sha,...commit.parents.map(p=>p.sha)];
    });
    check(proof.mode==='structural-match'&&!proof.carried&&proof.head===pr.head.sha&&
      proof.base===pr.base.sha&&api('pulls/'+pr.number).merge_commit_sha===main.head_sha);
    const first=comparePair(pair,proof.tree,pair[0].checkout);
    phase='main-jobs';
    const jobs=api('actions/runs/'+id+'/attempts/1/jobs?per_page=100');
    const samples=[];
    const actual=['legacy','vite'].map(runtime=>observation(repo,main,runtime,jobs,(job,record,name)=>{
      const text=log(job,record,name);
      samples.push(text);
      return text;
    },'success',
      step=>{phase='main-'+runtime+'-'+step;}));
    phase='compare';
    const second=comparePair(actual,proof.tree,main.head_sha);
    const differences=identical.filter(k=>pair.some((x,i)=>x[k]!==actual[i][k]));
    if(!first||!second||JSON.stringify(pair[0].reviewedSkips)!==JSON.stringify(actual[0].reviewedSkips))
      differences.push('exceptions');
    const review={...result,mode:differences.length?'divergent':'matched',pr:pr.number,run:run.id,differences};
    if(pair[0].legacyPolicy==='minimum'||actual[0].legacyPolicy==='minimum'){
      review.legacy='minimum';
      if(pair[0].legacyPolicy!==actual[0].legacyPolicy){
        differences.push('legacy-policy');
        review.mode='divergent';
      }else if(first&&second){
        // Compare like with like, never the 26 classical scenarios against
        // the 220 Vite ones. Setup is not sampled by the assertion reporter.
        try{
          const {compare}=require('./ci-assertion-parity.cjs');
          const legacy=compare(prSamples[0],samples[0],pair[0].expected-1);
          const vite=compare(prSamples[1],samples[1],pair[1].expected-1);
          review.integrationAssertions={legacy,vite};
          if(legacy.different||vite.different){
            differences.push('assertion-drift');
            review.mode='divergent';
          }
        }catch{review.integrationAssertions=null;}
      }
      return review;
    }
    try{
      const {compare,cohort}=require('./ci-assertion-parity.cjs');
      const count=actual[0].expected-1;
      if(second)review.assertions=compare(...samples,count);
      if(second){
        try{review.pollControl=compare(...samples,count,undefined,true);}
        catch{review.pollControl=null;}
      }
      // Separate runtime-specific differences from drift across identical trees.
      if(first&&second){
        const legacy=compare(prSamples[0],samples[0],count);
        const vite=compare(prSamples[1],samples[1],count);
        review.integrationAssertions={legacy,vite};
        try{review.assertionCohort=cohort(prSamples,samples,count);}
        catch{review.assertionCohort=null;}
        if(legacy.different||vite.different){
          differences.push('assertion-drift');
          review.mode='divergent';
        }
      }
    }catch{/* Old or incomplete logs have no assertion comparison. */}
    return review;
  }catch{diagnose(phase);return result;}
}
module.exports={review,comparePair,logFailure};
if(require.main===module){
  const repo=process.env.GITHUB_REPOSITORY;
  const cache=new Map();
  function get(path){
    if(!cache.has(path)){
      const raw=require('node:child_process').execFileSync('gh',['api','repos/'+repo+'/'+path],
        {encoding:'utf8',timeout:12000,maxBuffer:32000000,stdio:['ignore','pipe','pipe']});
      cache.set(path,JSON.parse(raw));
    }
    return cache.get(path);
  }
  const result=review(repo,Number(process.argv[2]),get,(job,run,name)=>{
    try{
      return jobLog(repo,job,run,name,(cmd,...args)=>
        require('node:child_process').execFileSync(cmd,args,
          {encoding:'utf8',timeout:12000,maxBuffer:32000000,stdio:['ignore','pipe','pipe']}),
        reason=>console.log('CI_OPT_LOG_TRANSPORT '+reason));
    }catch(error){
      console.log('CI_OPT_LOG_FAILURE '+logFailure(error));
      throw Error('Log unavailable');
    }
  },
    phase=>console.log('CI_OPT_REVIEW_FALLBACK '+phase));
  const text=JSON.stringify(result);
  console.log(text);
  if(process.env.GITHUB_STEP_SUMMARY)require('node:fs').appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    '### Comparação PR/main (sem dispensa de CI)\n\n'+text+'\n');
}
