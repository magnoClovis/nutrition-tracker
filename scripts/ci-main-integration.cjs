'use strict';
// A same-tree PR is necessary, never sufficient. Keep the scope closed.
const {execFileSync}=require('node:child_process');
const {source}=require('./ci-job-proof.cjs');
const {comparePair}=require('./ci-integrated-review.cjs');
const {structuralProof}=require('./ci-merge-evidence.cjs');
const {activity,decide}=require('./ci-periodic.cjs');
const {fromGit,titleScope,boundedScreen}=require('./ci-impact.cjs');
const independent=require('./ci-independent-jobs.cjs');
function reusableScope(paths,impact){
  if(titleScope(paths))return impact.risk==='R1';
  const code=paths.filter(p=>p!=='README.md'&&!/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
  if(!code.length||impact.mode!=='advisory')return false;
  // Only test-only changes to known local specs, never harnesses or fixtures.
  if(impact.risk==='R2')return code.every(p=>/^tests\/smoke\/[a-z0-9.-]+\.spec\.js$/.test(p)&&impact.specs.includes(p));
  return boundedScreen(impact)&&code.includes(impact.screen);
}
function evidenceScope(paths,before,ref,git){
  const impact=fromGit(before,ref,git);
  // The minimum now retains I4-B, ChoiceField and TemporalField transports.
  if(reusableScope(paths,impact))return ['R1','R3'].includes(impact.risk)?'minimum':'dual';
  return presentationScope(paths,before,ref,git);
}
const check=value=>{if(!value)throw Error('Full matrix required');};
function candidate({repo,sha,before,now,api,log,git,inputs,recent,ready,currentRun,diagnose=()=>{}}){
  let phase='scope';
  try{
    check(/^[\w-]+\/[\w.-]+$/.test(repo)&&[sha,before].every(s=>/^[a-f0-9]{40}$/.test(s)));
    const [tree,parent,head,...extra]=git('show','-s','--format=%T %P',sha).trim().split(' ');
    check(!extra.length&&parent===before&&/^[a-f0-9]{40}$/.test(head)&&git('rev-parse','HEAD').trim()===sha);
    let allowsMinimum=true,extended=false;
    for(const ref of [sha,head]){
      const paths=git('diff','--no-renames','--name-only','-z',before,ref).split('\0');
      check(paths.pop()==='');
      const policy=evidenceScope(paths,before,ref,git);
      if(policy!=='minimum')allowsMinimum=false;
      if(policy==='other'&&!require('./ci-app-scope.cjs').verifiedApp(paths,before,ref,git)){
        check(require('./ci-full-reuse.cjs').eligible(paths,before,ref,git,Boolean(ready)));
        extended=true;
      }
    }
    check(git('merge-base','--all',before,head).trim()===before);
    phase='pull-request';
    const prs=ready?[api('pulls/'+ready)]:api('commits/'+sha+'/pulls');
    check(prs.length===1&&prs[0].merge_commit_sha===sha&&prs[0].head.sha===head&&prs[0].base.sha===before);
    phase='pr-history';
    const pr=prs[0],history=api('actions/workflows/ci.yml/runs?event=pull_request&per_page=100&head_sha='+head);
    check(history.total_count===history.workflow_runs.length);
    const runs=history.workflow_runs.filter(r=>r.head_sha===head&&r.head_branch===pr.head.ref&&r.id!==currentRun).sort((a,b)=>b.id-a.id);
    phase='pr-order';
    check(runs.length>0);
    if(ready)check(Number.isSafeInteger(currentRun)&&runs[0].id<currentRun);
    let run=runs[0];
    // At merge, unwrap only our successful ready receipt; always recheck
    // the actual integral below, never trust the receipt as coverage.
    if(!ready&&runs.length>1&&run.conclusion==='success'&&run.run_attempt===1){
      const page=api('actions/runs/'+run.id+'/attempts/1/jobs?per_page=100');
      if(page.jobs.some(j=>j.name==='Trofia - integral'&&j.steps?.some(s=>
        s.name==='Confirm prior integral on ready'&&s.conclusion==='success'))){
        check(page.jobs.length===page.total_count&&new Set(page.jobs.map(j=>j.name)).size===page.total_count&&
          ['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
            .every(name=>page.jobs.some(j=>j.name===name))&&page.jobs.every(j=>j.run_id===run.id&&
          j.status==='completed'&&j.head_sha===head&&j.run_attempt===1&&
          j.conclusion===(['plan','Trofia - integral'].includes(j.name)?'success':'skipped')));
        run=runs[1];
      }
    }
    phase='pr-freshness';
    check(run.conclusion==='success'&&Date.parse(run.run_started_at)>=now-86400000&&
      Date.parse(run.run_started_at)<=Date.parse(run.updated_at)&&
      Date.parse(run.updated_at)<=now&&api('pulls/'+pr.number).merge_commit_sha===sha);
    phase='attempt-chain';
    const chain=run.run_attempt===1?null:require('./ci-attempt-chain.cjs').retryChain(repo,run,api,log,now);
    const pair=chain?.pair??['legacy','vite'].map(runtime=>source(repo,run,runtime,api,log,'success',
      step=>{phase='pr-'+runtime+'-'+step;}));
    phase='structure';
    const checkout=pair[0].checkout;
    const proof=structuralProof(repo,pr.number,run.id,checkout,api,(_,id)=>{
      const c=api('commits/'+id);
      return [c.sha,c.commit.tree.sha,...c.parents.map(p=>p.sha)];
    },Boolean(ready));
    check(proof.mode==='structural-match'&&proof.attempt===run.run_attempt&&proof.carried===(chain?.carried??0)&&
      proof.tree===tree&&proof.base===before&&proof.head===head);
    phase='inventory';
    check(comparePair(pair,tree,checkout)&&pair.every(item=>item.missing===0&&item.globalErrors===0&&
      Number.isSafeInteger(item.expected)&&Number.isSafeInteger(item.clean)));
    phase='steps';
    const jobs=chain?.jobs??api('actions/runs/'+run.id+'/attempts/1/jobs?per_page=100').jobs;
    const minimum=require('./ci-legacy-minimum.cjs');
    const compact=pair[0].legacyPolicy==='minimum';
    if(extended){
      phase='full-witness';
      require('./ci-full-reuse.cjs').witness(pair,jobs,tree,checkout);
    }
    check(!compact||allowsMinimum);
    check(compact===minimum.reduced({jobs}));
    let browserMs=0;
    for(const [name,steps] of [
      [independent.checks,['Run preflight','Run unit tests','Run Worker tests','Require independent checks']],
      [independent.emulators,['Run Functions emulator tests']],
      ['Preflight, unit and legacy Playwright',['Run legacy Playwright smoke tests','Fail job when a verification failed']],
      ['Vite Playwright and CSP',['Run Vite Playwright smoke tests and CSP']]
    ]){
      const job=jobs.find(j=>j.name===name);
      if(compact&&name.startsWith('Preflight'))steps.push(minimum.marker);
      if(compact&&name.startsWith('Vite'))steps.push('Require complete Vite inventory after legacy minimum');
      check(job.run_id===run.id&&job.run_attempt===(name.startsWith('Vite')?run.run_attempt:1)&&job.head_sha===head&&job.conclusion==='success'&&
        job.runner_name&&job.labels.includes('windows-2022')&&
        Date.parse(job.started_at)<=Date.parse(job.completed_at));
      for(const stepName of steps){
        const matches=job.steps.filter(s=>s.name===stepName);
        const step=matches[0];
        check(matches.length===1&&step.status==='completed'&&step.conclusion==='success'&&
          Date.parse(job.started_at)<=Date.parse(step.started_at)&&
          Date.parse(step.started_at)<=Date.parse(step.completed_at)&&
          Date.parse(step.completed_at)<=Date.parse(job.completed_at));
        if(stepName.includes('Playwright'))browserMs+=Date.parse(step.completed_at)-Date.parse(step.started_at);
      }
    }
    const keys=['environment','dependencies','workflow','suiteSources','buildInputs'];
    for(const key of keys){
      phase=key;
      check(pair.every(item=>item[key]===inputs[key]));
    }
    phase='cadence';
    check(recent());
    phase='current-main';
    check(api('branches/main').commit.sha===(ready?before:sha));
    return {mode:ready?'verified':'integration',pr:pr.number,run:run.id,priorBrowserMs:browserMs};
  }catch{diagnose(phase);return {mode:'full'};}
}
// Closed presentation contracts. Shared code still needs the dual matrix.
// Vite entry adapters only, never their shared implementations. Keep the
// draft selection and the final legacy policy on the same closed inventory.
const adapters=new Map([
  ['app-header-navigation',['desktop-shell.visual','i4-create-menu.visual']],
  ['ga-result-card',['authenticated-flows','i4b-add-sheet.visual']],
  ['saved-meal-card',['authenticated-flows','i8-pantry-shell.visual']],
  ['week-screen',['authenticated-flows','desktop-diary.visual']],
  ['generic-dialog',['generic-dialog.visual','authenticated-flows']],
  ['meal-result-sheet',['meal-result-sheet.visual','i4b-add-sheet.visual','authenticated-flows']],
  ['manual-meal-result',['manual-meal-result.visual','i4b-add-sheet.visual','authenticated-flows']],
  ['selection-controls',['selection-controls.visual','i8-pantry-shell.visual']]
]);
function viteAdapter(paths){
  const code=paths.filter(p=>!/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
  for(const [name,specs] of adapters){
    const adapter='src/components/'+name+'.js';
    if(code.includes(adapter)&&code.every(p=>p===adapter||p==='tests/unit/'+name+'.test.js'))
      return ['app.smoke',...specs].map(s=>'tests/smoke/'+s+'.spec.js').sort();
  }
  return null;
}
function presentationScope(paths,before,ref,git){
  if(viteAdapter(paths))return modifiedOnly(paths,before,ref,git)?'minimum':'other';
  const code=paths.filter(p=>!/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(p));
  if(!code.length)return 'other';
  const tests=/^tests\/unit\/(?:pantry|metrics|diary)-screen\.test\.js$/;
  // Paired shell edits require BOTH full browsers before any reuse.
  // This path cannot select a compact run or change the initial draft.
  const shell=['index.html','tests/fixtures/index.legacy.html','app.js','src/App.jsx'];
  const visual=new Set([...shell,'one-ui.css','i18n.js','nutrition-tracker-controller.js',
    'nutrition-tracker.jsx','temporal-field.js','body-metrics-charts.js','ga-result-card.js',
    'image-meal-screen.js','metrics-screen.js','diary-screen.js','pantry-screen.js',
    'tests/smoke/embedded-camera-hotfix.visual.spec.js','tests/smoke/i4b-add-sheet.visual.spec.js',
    'tests/unit/initial-loading.test.js','tests/unit/app-entry.test.js',
    'tests/unit/ga-result-card.test.js','tests/unit/image-meal-screen.test.js']);
  if(shell.every(p=>code.includes(p))&&code.every(p=>visual.has(p)||tests.test(p))&&
    modifiedOnly(paths,before,ref,git))return 'dual';
  // These adapters are imported only by the Vite entry points. Never infer
  // that their top-level UMD implementations are Vite-only too.
  if(code.includes('src/components/diary-screen.js')&&code.some(p=>!tests.test(p)&&p!=='src/components/diary-screen.js'))
    return 'other';
  if(code.every(p=>tests.test(p)||/^src\/components\/(?:metrics|pantry|diary)-screen\.js$/.test(p)))
    return modifiedOnly(paths,before,ref,git)?'minimum':'other';
  // Mixed styles and screen logic retain both runtimes. Permit reuse only
  // after verifying the full pair, never for unknown shared inputs.
  const screenBundle=/^(?:metrics|pantry|diary)-screen\.js$/;
  if(code.includes('one-ui.css')&&code.some(p=>screenBundle.test(p))&&
    code.every(p=>p==='one-ui.css'||tests.test(p)||screenBundle.test(p))&&
    modifiedOnly(paths,before,ref,git))return 'dual';
  // Unit contracts alone do not ship. A stylesheet plus production code
  // still needs both full runtimes; only reuse that exact pair afterwards.
  if(!code.every(p=>p==='one-ui.css'||tests.test(p)))return 'other';
  if(!modifiedOnly(paths,before,ref,git))return 'other';
  return 'minimum';
}
function styleOnly(paths,before,ref,git){
  return paths.includes('one-ui.css')&&presentationScope(paths,before,ref,git)==='minimum';
}
function modifiedOnly(paths,before,ref,git){
  const raw=git('diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',before,ref).split('\0');
  if(raw.pop()!==''||raw.length!==2*paths.length)return false;
  const pending=new Set(paths);
  for(let i=0;i<raw.length;i+=2){
    if(!pending.delete(raw[i+1])||!/^:100644 100644 [a-f0-9]{40} [a-f0-9]{40} M$/.test(raw[i]))return false;
  }
  return !pending.size;
}
// One transport retry for a failed metadata GET only. Never retry a negative
// verdict, malformed JSON, forbidden response or a test.
function metadata(read,notify){
  let raw;
  try{raw=read();}
  catch(error){
    const reason=require('./ci-job-proof.cjs').logFailure(error);
    if(!['http-5xx','timeout'].includes(reason))throw error;
    notify(reason);
    raw=read();
  }
  return JSON.parse(raw);
}
function inspect(env){
  const fs=require('node:fs'),repo=env.GITHUB_REPOSITORY,sha=env.GITHUB_SHA;
  const event=JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH,'utf8'));
  const ready=env.GITHUB_EVENT_NAME==='pull_request'&&event.action==='ready_for_review';
  check((ready?Number.isSafeInteger(event.number)&&event.number>0&&event.pull_request.draft===false&&
    event.pull_request.head.repo.full_name===repo&&env.GITHUB_REF==='refs/pull/'+event.number+'/merge':
    env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REF==='refs/heads/main'&&event.after===sha&&event.forced===false)&&
    env.GITHUB_RUN_ATTEMPT==='1'&&
    event.repository.full_name===repo&&env.TROFIA_FORCE_FULL!=='1');
  const exec=(cmd,...args)=>execFileSync(cmd,args,{encoding:'utf8',timeout:12000,maxBuffer:32000000,
    stdio:['ignore','pipe','pipe']});
  const git=(...args)=>exec('git',...args);
  const cache=new Map();
  let retried=false;
  const api=path=>{
    if(!cache.has(path))cache.set(path,metadata(()=>exec('gh','api','repos/'+repo+'/'+path),reason=>{
      check(!retried);
      retried=true;
      console.log('CI_OPT_METADATA_RETRY '+reason);
    }));
    return cache.get(path);
  };
  const inputs=require('./ci-smoke-observation.cjs').fingerprint(env,fs.readFileSync,
    ref=>git('rev-parse','--verify',ref).trim());
  const now=Date.now();
  return candidate({repo,sha,before:ready?event.pull_request.base.sha:event.before,now,git,api,inputs,
    ready:ready?event.number:undefined,currentRun:Number(env.GITHUB_RUN_ID),
    diagnose:phase=>console.log('CI_OPT_INTEGRATION_FALLBACK '+phase),
    log:(id,run,name)=>require('./ci-job-proof.cjs').jobLog(repo,id,run,name,exec,
      reason=>console.log('CI_OPT_LOG_TRANSPORT '+reason)),
    recent:()=>{
      const history=api('actions/workflows/ci.yml/runs?branch=main&per_page=100').workflow_runs
        .filter(r=>String(r.id)!==env.GITHUB_RUN_ID);
      return decide(now,repo,sha,history,r=>api('actions/runs/'+r.id+'/attempts/'+r.run_attempt+'/jobs?per_page=100'),
        (end,ref)=>activity(exec,end,ref))==='recent';
    }});
}
if(require.main===module){
  let result={mode:'full'};
  try{result=inspect(process.env);}catch{/* missing evidence always retains the full matrix */}
  const fs=require('node:fs');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'### Integration: '+JSON.stringify(result)+'\n');
  if(result.run)console.log('CI_OPT_REUSE '+JSON.stringify(result));
  fs.appendFileSync(process.env.GITHUB_OUTPUT,'mode='+result.mode+'\n');
}
module.exports={candidate,styleOnly,reusableScope,evidenceScope,metadata,viteAdapter,modifiedOnly};
