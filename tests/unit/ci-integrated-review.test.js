const test=require('node:test');
const assert=require('node:assert/strict');
const {review}=require('../../scripts/ci-integrated-review.cjs');
const {digest}=require('../../scripts/ci-job-proof.cjs');
test('job log diagnostics never echo private responses or arbitrary status text',()=>{
  const {logFailure}=require('../../scripts/ci-integrated-review.cjs');
  for(const [err,reason] of [[{code:'ETIMEDOUT'},'timeout'],[{code:'ENOBUFS'},'size'],
    [{code:'ENOENT'},'client'],[{stderr:Buffer.from('gh: private (HTTP 403)')},'http-403'],
    [{stderr:'private (HTTP 503)'},'http-5xx'],[{stderr:'private (HTTP 999)'},'unknown'],
    [Error('private'),'unknown']])assert.equal(logFailure(err),reason);
});

test('job archive fallback binds run, attempt, job and observation step; refuses bad evidence',()=>{
  const {jobLog}=require('../../scripts/ci-job-proof.cjs');
  const job='Vite Playwright and CSP',step='Observe Vite smoke evidence (advisory)';
  const line='2026-12-28T15:00:00Z CI_OPT_OBSERVATION {}';
  const read=(raw,fail=Error('private'))=>jobLog('org/repo',12,{id:7,run_attempt:1},job,(cmd,...args)=>{
    assert.equal(cmd,'gh');
    if(args[0]==='api')throw fail;
    assert.deepEqual(args,['run','view','7','--repo','org/repo','--attempt','1','--job','12','--log']);
    return raw;
  });
  const archive=job+'\t'+step+'\t'+line;
  assert.equal(read(archive),line);
  assert.equal(read(archive.replace(step,'UNKNOWN STEP')),line);
  for(const raw of ['',line,archive.replace(job,'other'),archive.replace(step,'Run smoke')])
    assert.throws(()=>read(raw));
  for(const stderr of ['(HTTP 401)','(HTTP 403)','(HTTP 404)','(HTTP 410)','(HTTP 429)'])
    assert.throws(()=>read(archive,{stderr}));
  let calls=0;
  assert.equal(jobLog('org/repo',12,{id:7,run_attempt:1},job,()=>{calls++;return 'malformed';}),'malformed');
  assert.equal(calls,1);
});
function fixture(){
  const repo='org/repo',repository={full_name:repo};
  const [merge,head,base,checkout,tree]=['a','b','c','d','e'].map(x=>x.repeat(40));
  const when='2026-12-26T14:00:00Z';
  const pr={number:7,merged:true,merged_at:when,merge_commit_sha:merge,
    head:{ref:'feature',repo:repository,sha:head},base:{ref:'main',repo:repository,sha:base}};
  const data={'pulls/7':pr,['commits/'+merge+'/pulls']:[pr]},logs={};
  for(const sha of [merge,checkout])data['commits/'+sha]={sha,commit:{tree:{sha:tree}},parents:[{sha:base},{sha:head}]};
  for(const id of [1,2]){
    const path='actions/runs/'+id;
    const run=data[path]={id,repository,head_repository:repository,head_sha:id===1?head:merge,
      head_branch:id===1?'feature':'main',event:id===1?'pull_request':'push',path:'.github/workflows/ci.yml',
      run_started_at:when,updated_at:when,run_attempt:1,status:'completed',conclusion:'success'};
    const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
      .map((name,i)=>({name,id:10*id+i,run_id:id,head_sha:run.head_sha,run_attempt:1,
        started_at:when,completed_at:when,status:'completed',conclusion:'success',steps:[]}));
    data[path+'/attempts/1/jobs?per_page=100']={jobs,total_count:jobs.length};
    for(const [index,runtime] of [[1,'legacy'],[2,'vite']]){
      const job=jobs[index],legacy=index===1;
      job.steps.push({name:'Observe '+(legacy?'legacy':'Vite')+' smoke evidence (advisory)',
        started_at:when,completed_at:when,conclusion:'success'});
      const key=digest([['GITHUB_REPOSITORY',repo],['GITHUB_RUN_ID',String(id)],
        ['GITHUB_RUN_ATTEMPT','1'],['GITHUB_JOB',legacy?'test':'vite-smoke']]);
      const h=digest('input');
      logs[job.id]={version:2,trusted:false,job:key,tree,checkout:id===1?checkout:merge,runtime,
        expected:221,clean:legacy?211:221,observed:221,missing:0,pending:legacy?10:0,globalErrors:0,
        allClean:!legacy,reviewedSkips:legacy?Array.from({length:10},(_,i)=>digest(i)):[],
        inventoryDigest:h,observedIds:h,workflow:h,buildInputs:h,reportDigest:h,suiteSources:h,environment:h,dependencies:h};
    }
  }
  data['actions/workflows/ci.yml/runs?event=pull_request&per_page=100&head_sha='+head]=
    {total_count:1,workflow_runs:[data['actions/runs/1']]};
  return {data,logs,read:()=>review(repo,2,p=>data[p],id=>when+' CI_OPT_OBSERVATION '+JSON.stringify(logs[id]))};
}
test('minimum advisory compares each runtime with its own prior inventory',()=>{
  const {logs,data}=fixture();
  const {digest:small,fullDigest}=require('../../scripts/ci-legacy-minimum.cjs');
  for(const [key,row] of Object.entries(logs)){
    const legacy=row.runtime==='legacy';
    const size=legacy?27:221;
    Object.assign(row,{expected:size,observed:size,clean:size,pending:0,reviewedSkips:[],allClean:true,
      inventoryDigest:legacy?small:fullDigest,observedIds:legacy?small:fullDigest});
    if(legacy)row.legacyPolicy='minimum';
  }
  function read(drift,missing){
    return review('org/repo',2,p=>data[p],id=>{
      const row=logs[id];
      const entries=Array.from({length:row.expected-1},(_,i)=>
        'CI_OPT_ASSERTIONS '+JSON.stringify([digest(i),digest(i===0&&id===drift?'changed':i)]));
      if(id===missing)entries.pop();
      return '2026-12-26T14:00:00Z CI_OPT_OBSERVATION '+JSON.stringify(row)+'\n'+entries.join('\n');
    });
  }
  const clean=read();
  assert.equal(clean.integrationAssertions.legacy.matched,26);
  assert.equal(clean.integrationAssertions.vite.matched,220);
  for(const id of [21,22]){
    assert.equal(read(id).mode,'divergent');
    assert.equal(read(null,id).integrationAssertions,null);
  }
});
test('only transient metadata failures may repeat a read, never malformed evidence',()=>{
  const {metadata}=require('../../scripts/ci-main-integration.cjs');
  for(const error of [{code:'ETIMEDOUT'},{stderr:'service (HTTP 502)'}]){
    let calls=0;
    const notices=[];
    assert.equal(metadata(()=>{if(!calls++)throw error;return 'false';},s=>notices.push(s)),false);
    assert.equal(calls,2);
    assert.equal(notices.length,1);
    assert.throws(()=>metadata(()=>{throw error;},()=>{}));
  }
  for(const error of [null,{stderr:'denied (HTTP 403)'},{stderr:'limit (HTTP 429)'}]){
    let calls=0;
    assert.throws(()=>metadata(()=>{calls++;if(error)throw error;return '{';},()=>{}));
    assert.equal(calls,1);
  }
});
test('ready and merge require fresh integral evidence on the same base, head and tree',()=>{
  const {candidate}=require('../../scripts/ci-main-integration.cjs');
  const [sha,head,before,tree]=['a','b','c','e'].map(x=>x.repeat(40));
  const when='2026-12-26T14:00:00Z';
  const check=(patch={},mutate=()=>{})=>{
    const f=fixture();
    const jobs=f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs;
    const independent=require('../../scripts/ci-independent-jobs.cjs');
    jobs.push(...independent.names.map((name,i)=>({...jobs[0],name,id:14+i,steps:[]})));
    f.data['actions/runs/1/attempts/1/jobs?per_page=100'].total_count=jobs.length;
    for(const job of jobs){
      job.runner_name='runner';job.labels=['windows-2022'];
      const steps=job.id===14?['Run preflight','Run unit tests','Run Worker tests','Require independent checks']:
        job.id===15?['Run Functions emulator tests']:job.id===11?['Run legacy Playwright smoke tests','Fail job when a verification failed']:
        job.id===12?['Run Vite Playwright smoke tests and CSP']:[];
      for(const name of steps)job.steps.push({name,status:'completed',conclusion:'success',
        started_at:when,completed_at:when});
    }
    mutate(f);
    const git=(cmd,...args)=>{
      if(cmd==='rev-parse'&&args.length>1)return args.map((_,i)=>patch.proofDrift&&i===0?head:sha).join('\n');
      if(cmd==='rev-parse')return sha;
      if(cmd==='merge-base')return before;
      if(cmd==='diff')return [...(patch.files||['index.html']),...(patch.docs||[]),...(args.at(-1)===head&&patch.extraHead?['README.txt']:[])].map(file=>
        (args.includes('--raw')?':100644 100644 '+before+' '+head+' '+(patch.operation||'M')+'\0':'')+file+'\0').join('');
      if(cmd==='show'&&args[0]==='-s')return [tree,before,head].join(' ');
      if(patch.color)return '<head>\n  <title>App</title>\n  <meta name="theme-color" content="'+
        (args[0].startsWith(before)?'#123456':patch.color)+'"/>\n</head>';
      return '<head>\n  <title>'+(args[0].startsWith(before)?'Old':'New')+'</title>\n</head>';
    };
    return candidate({repo:'org/repo',sha,before,git,now:Date.parse(when),
      inputs:f.logs[11],recent:()=>true,api:p=>p==='branches/main'?{commit:{sha:patch.ready?before:sha}}:f.data[p],
      log:id=>when+' CI_OPT_OBSERVATION '+JSON.stringify(f.logs[id]),...patch});
  };
  assert.deepEqual(check(),{mode:'integration',pr:7,run:1,priorBrowserMs:0});
  const infra={files:['scripts/ci-attempt-chain.cjs','scripts/ci-main-integration.cjs','tests/unit/ci-integrated-review.test.js']};
  function fullEvidence(f){
    for(const id of [11,12])f.logs[id].inventoryDigest=f.logs[id].observedIds=
      require('../../scripts/ci-legacy-minimum.cjs').fullDigest;
    f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[3].steps.push({
      name:'Require both complete jobs on this revision',status:'completed',conclusion:'success'});
  }
  assert.equal(check(infra,fullEvidence).mode,'integration');
  for(const path of ['tests/smoke/meal-cleanup.cjs','tests/smoke/README.md']){
    assert.equal(check({files:[...infra.files,path]},fullEvidence).mode,'full');
  }
  const recoveryFiles=[...infra.files,'tests/smoke/meal-cleanup.cjs','tests/smoke/README.md',
    'tests/unit/meal-cleanup.test.js','tests/smoke/authenticated-flows.spec.js'];
  assert.equal(check({files:recoveryFiles},fullEvidence).mode,'full'); // wrong blobs
  assert.equal(check({...infra,proofDrift:true},fullEvidence).mode,'full');
  assert.equal(check({files:infra.files.slice(0,2)},fullEvidence).mode,'full');
  assert.equal(check({files:['add-screen.js','app-header-navigation.js','one-ui.css']},fullEvidence).mode,'integration');
  assert.equal(check(infra).mode,'full');
  for(const path of ['scripts/ci-job-proof.cjs','scripts/ci-merge-evidence.cjs','scripts/ci-observation-summary.cjs',
    'scripts/ci-smoke-observation.cjs','.github/workflows/ci.yml','.github/workflows/pages.yml',
    'package.json','firestore.rules','tests/smoke/auth-retry.cjs'])
    assert.equal(check({files:[...infra.files,path]},fullEvidence).mode,'full');
  function rerun(f){
    fullEvidence(f);
    const root='actions/runs/1',run=f.data[root];
    const page=n=>root+'/attempts/'+n+'/jobs?per_page=100';
    const time=n=>'2026-12-26T13:5'+n+':00Z';
    const initial=f.data[page(1)];
    for(const n of [1,2,3]){
      const end=n===3?when:time(n);
      const verdict=n===3?'success':'failure';
      const info={...run,run_attempt:n,run_started_at:end,updated_at:end,conclusion:verdict};
      f.data[root+'/attempts/'+n]=info;
      if(n===3)Object.assign(run,info);
      const copy=f.data[page(n)]=structuredClone(initial);
      for(const job of copy.jobs){
        const fresh=[12,13].includes(job.id);
        job.run_attempt=n;
        if(fresh)job.conclusion=verdict;
        job.started_at=job.completed_at=fresh?end:time(1);
        for(const step of job.steps)step.started_at=step.completed_at=job.started_at;
        if(n>1)job.id+=100*n;
      }
    }
    f.logs[312]={...f.logs[12],job:digest([['GITHUB_REPOSITORY','org/repo'],['GITHUB_RUN_ID','1'],
      ['GITHUB_RUN_ATTEMPT','3'],['GITHUB_JOB','vite-smoke']])};
    return {jobs:n=>f.data[page(n)].jobs,prior:f.data[root+'/attempts/2']};
  }
  const carried={...infra};
  const replay=mutate=>check({...carried,log:id=>{const time=id===11?'2026-12-26T13:51:00Z':when;
    return time+' CI_OPT_OBSERVATION '+JSON.stringify(observations[id]);}},f=>{
    const history=rerun(f);
    observations=f.logs;
    mutate(history,f);
  });
  let observations;
  assert.equal(replay(()=>{}).mode,'integration');
  for(const mutate of [h=>h.prior.head_sha=sha,h=>h.prior.conclusion='success',
    h=>h.jobs(2)[1].started_at=when,h=>h.jobs(2)[1].conclusion='failure',
    h=>h.jobs(3)[0].completed_at=when,h=>h.jobs(2).pop(),
    h=>h.jobs(1)[2].conclusion='cancelled',h=>h.jobs(3)[2].started_at=h.prior.started_at,
    (h,f)=>f.logs[312].job=f.logs[12].job,(h,f)=>f.logs[312].environment=digest('other'),
    (h,f)=>delete f.logs[11]])
    assert.equal(replay(mutate).mode,'full');
  for(const index of [4,5]){
    for(const failure of ['skipped','failure','cancelled']){
      assert.equal(check({},f=>{f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[index].conclusion=failure;}).mode,'full');
    }
    assert.equal(check({},f=>{f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[index].steps=[];}).mode,'full');
  }
  const minimum=f=>{
    const policy=require('../../scripts/ci-legacy-minimum.cjs');
    const legacy=f.logs[11],vite=f.logs[12];
    Object.assign(legacy,{legacyPolicy:'minimum',inventoryDigest:policy.digest,observedIds:policy.digest,
      expected:27,observed:27,clean:27,pending:0,allClean:true,reviewedSkips:[]});
    vite.inventoryDigest=vite.observedIds=policy.fullDigest;
    const job=f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[1];
    job.steps.push({...job.steps.at(-1),name:policy.marker});
    const viteJob=f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[2];
    viteJob.steps.push({...viteJob.steps.at(-1),name:'Require complete Vite inventory after legacy minimum'});
    return job;
  };
  assert.equal(check({},minimum).mode,'integration');
  assert.equal(check({files:['diary-screen.js']},minimum).mode,'integration');
  assert.equal(check({files:['diary-screen.js']},f=>{
    minimum(f);
    Object.assign(f.logs[11],{expected:17,observed:17,clean:17});
  }).mode,'full');
  for(const files of [['tests/unit/metrics-screen.test.js'],['one-ui.css','tests/unit/diary-screen.test.js'],
      ['src/components/pantry-screen.js'],['src/components/metrics-screen.js']])
    assert.equal(check({files},minimum).mode,'integration');
  for(const screen of ['metrics-screen.js','pantry-screen.js','diary-screen.js']){
    const files=['one-ui.css',screen,'tests/unit/'+screen.replace('.js','.test.js')];
    assert.equal(check({files},minimum).mode,'full');
    assert.equal(check({files}).mode,'integration');
    assert.equal(check({files,operation:'A'}).mode,'full');
    assert.equal(check({files,extraHead:true}).mode,'full');
    assert.equal(check({files,recent:()=>false}).mode,'full');
    assert.equal(check({files:[...files,'src/App.jsx']}).mode,'full');
  }
  assert.equal(check({},f=>{minimum(f);Object.assign(f.logs[11],{expected:15,observed:15,clean:15});}).mode,'full');
  assert.equal(check({},f=>minimum(f).steps.pop()).mode,'full');
  assert.equal(check({},f=>{minimum(f);f.logs[12].expected=15;}).mode,'full');
  assert.equal(check({},f=>{minimum(f);f.logs[11].inventoryDigest=f.logs[11].observedIds=digest('other');}).mode,'full');
  assert.equal(check({recent:()=>false},minimum).mode,'full');
  const ready={ready:7,currentRun:3};
  const open=f=>Object.assign(f.data['pulls/7'],{state:'open',draft:false,merged:false});
  const auth={files:['app.js','nutrition-tracker.jsx','src/App.jsx','login-screen.js',
    'verify-email-screen.js','tests/smoke/app.smoke.spec.js','tests/unit/app-entry.test.js',
    'tests/unit/login-screen.test.js','tests/unit/verify-email-screen.test.js']};
  const rv={files:['add-screen.js','app-header-navigation.js','one-ui.css']};
  const approved=f=>{open(f);fullEvidence(f);};
  for(const scope of [auth,rv]){
    assert.equal(check({...scope,...ready},approved).mode,'verified');
    assert.equal(check(scope,fullEvidence).mode,'integration');
    assert.equal(check({...scope,...ready},open).mode,'full');
    assert.equal(check({...scope,...ready},f=>{approved(f);minimum(f);}).mode,'full');
    for(const delta of [{proofDrift:true},{recent:()=>false},{log:()=>''},{extraHead:true}])
      assert.equal(check({...scope,...ready,...delta},approved).mode,'full');
    for(const path of ['scripts/ci-job-proof.cjs','tests/smoke/test-helpers.js','package.json','firestore.rules'])
      assert.equal(check({...ready,files:[...scope.files,path]},approved).mode,'full');
  }
  for(const path of auth.files)
    assert.equal(check({files:auth.files.filter(p=>p!==path)},fullEvidence).mode,'full');
  assert.equal(check({...auth,operation:'A'},fullEvidence).mode,'full');
  assert.equal(check({...infra,...ready},approved).mode,'full');
  assert.equal(check(ready,open).mode,'verified');
  assert.equal(check(ready).mode,'full');
  assert.equal(check(ready,f=>{open(f);f.data['pulls/7'].draft=true;}).mode,'full');
  assert.equal(check({...ready,currentRun:1},open).mode,'full');
  assert.equal(check({...ready,log:()=>''},open).mode,'full');
  const receipt=f=>{
    const history=Object.values(f.data).find(d=>d.workflow_runs);
    history.total_count++;
    history.workflow_runs.unshift({...history.workflow_runs[0],id:3});
    const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
      .map((name,i)=>({name,head_sha:head,run_id:3,run_attempt:1,status:'completed',
        conclusion:i===0||i===3?'success':'skipped',
        steps:i===3?[{name:'Confirm prior integral on ready',conclusion:'success'}]:[]}));
    f.data['actions/runs/3/attempts/1/jobs?per_page=100']={jobs,total_count:jobs.length};
    return jobs;
  };
  assert.equal(check({},receipt).run,1);
  assert.equal(check(auth,f=>{fullEvidence(f);receipt(f);}).mode,'integration');
  const shell=['index.html','tests/fixtures/index.legacy.html','app.js','src/App.jsx'];
  const visual={files:[...shell,'one-ui.css','diary-screen.js','tests/smoke/i4b-add-sheet.visual.spec.js',
    'tests/smoke/embedded-camera-hotfix.visual.spec.js','tests/unit/app-entry.test.js'],
    docs:['documentation/estado-atual/RESUMO-STATUS.md']};
  assert.equal(check({...visual,...ready},open).mode,'verified');
  assert.equal(check(visual,receipt).mode,'integration');
  assert.equal(check(visual,minimum).mode,'full');
  for(const path of shell)assert.equal(check({files:visual.files.filter(p=>p!==path)}).mode,'full');
  for(const path of ['scripts/ci-impact.cjs','tests/smoke/test-helpers.js','package-lock.json',
    'firestore.rules','.github/workflows/ci.yml','tests/smoke/unknown.spec.js'])
    assert.equal(check({files:[...visual.files,path]}).mode,'full');
  for(const patch of [{operation:'A'},{extraHead:true},{recent:()=>false},{log:()=>''}])
    assert.equal(check({...visual,...patch}).mode,'full');
  assert.equal(check(visual,f=>f.logs[12].suiteSources=digest('other')).mode,'full');
  assert.equal(check({},f=>{receipt(f);f.logs[11].missing=1;}).mode,'full');
  assert.equal(check({},f=>{receipt(f)[0].conclusion='failure';}).mode,'full');
  assert.equal(check({},f=>{receipt(f)[3].steps=[];}).mode,'full');
  const app={files:['src/composite/local-reminder-model.js','tests/unit/local-reminders.test.js']};
  assert.equal(check(app).mode,'integration');
  assert.equal(check({...app,...ready},open).mode,'verified');
  for(const path of ['scripts/ci-main-integration.cjs','package.json','firestore.rules','.github/workflows/ci.yml'])
    assert.equal(check({files:[...app.files,path]}).mode,'full');
  assert.equal(check({color:'#abcdef'}).mode,'integration');
  assert.equal(check({color:'red'}).mode,'full');
  const mixed={files:['one-ui.css','pantry-screen.js','diary-screen.js','metrics-screen.js']};
  assert.equal(check(mixed,minimum).mode,'full');
  assert.equal(check(mixed,receipt).mode,'integration');
  assert.equal(check({...mixed,...ready},open).mode,'verified');
  for(const extra of ['index.html','src/native-barcode-scanner.css','scripts/ci-impact.cjs','unknown-screen.js'])
    assert.equal(check({files:['one-ui.css',extra]}).mode,'full');
  assert.equal(check({files:['one-ui.css'],...ready},open).mode,'verified');
  const pantryStyle={files:['one-ui.css','tests/unit/pantry-screen.test.js'],docs:[
    'documentation/estado-atual/RESUMO-STATUS.md','documentation/estado-atual/UI-VISUALS-FATIAMENTO.md',
    'documentation/historico/2026-08-31-ui-campos-customizados.md']};
  assert.equal(check(pantryStyle).mode,'integration');
  assert.equal(check({...pantryStyle,...ready},open).mode,'verified');
  assert.equal(check({files:['one-ui.css','metrics-screen.js'],...ready},open).mode,'verified');
  for(const operation of ['A','D','T'])
    assert.equal(check({...pantryStyle,operation}).mode,'full');
  for(const extra of ['tests/unit/other.test.js','tests/smoke/test-helpers.js','package-lock.json'])
    assert.equal(check({files:[...pantryStyle.files,extra]}).mode,'full');
  assert.equal(check(pantryStyle,f=>f.logs[12].suiteSources=digest('other')).mode,'full');
  assert.equal(check({...pantryStyle,recent:()=>false}).mode,'full');
  assert.equal(check({...pantryStyle,extraHead:true}).mode,'full');
  assert.equal(check({files:['one-ui.css']},f=>f.logs[12].pending++).mode,'full');
  assert.equal(check({files:['one-ui.css'],now:Date.parse(when)+86400001}).mode,'full');
  assert.equal(check({files:['one-ui.css'],extraHead:true}).mode,'full');
  for(const files of [['metrics-screen.js'],['pantry-screen.js','tests/unit/pantry-screen.test.js'],
    ['diary-screen.js'],['diary-screen.js','tests/unit/diary-screen.test.js'],['one-ui.css'],
    ['tests/smoke/metrics-numeric-field.visual.spec.js']]){
    assert.equal(check({files,docs:['documentation/estado-atual/RESUMO-STATUS.md']}).mode,'integration');
    assert.equal(check({files,recent:()=>false}).mode,'full');
    assert.equal(check({files,log:()=>''}).mode,'full');
    assert.equal(check({files,extraHead:true}).mode,'full');
    assert.equal(check({files},f=>f.logs[12].environment=digest('other')).mode,'full');
  }
  for(const files of [['diary-screen.js','metrics-screen.js'],['tests/smoke/auth.setup.js'],['tests/smoke/ci-preparation.cjs'],
    ['metrics-screen.js','tests/smoke/app.smoke.spec.js'],['pantry-screen.js','metrics-screen.js'],
    ['metrics-screen.js','package.json'],['src/App.jsx'],['tests/smoke/unknown.spec.js']])
    assert.equal(check({files}).mode,'full');
  assert.equal(check({color:'#abcdef',recent:()=>false}).mode,'full');
  for(const key of ['environment','workflow','dependencies','suiteSources','buildInputs']){
    const phases=[];
    assert.equal(check({diagnose:p=>phases.push(p)},f=>f.logs[12][key]=digest('changed')).mode,'full');
    assert.deepEqual(phases,[key]);
  }
  assert.equal(check({docs:['documentation/historico/registro.md','documentation/estado-atual/RESUMO-STATUS.md']}).mode,'integration');
  assert.equal(check({docs:['documentation/PADRAO-DOCUMENTACAO.md']}).mode,'full');
  // A cheap diff never authorizes reuse of missing evidence or a stale branch.
  for(const extra of [{log:()=>''},{log:()=>{throw Error('offline');}},
    {recent:()=>{throw Error('cadence unavailable');}}])
    assert.equal(check({color:'#abcdef',...extra}).mode,'full');
  for(const mutate of [f=>f.data['commits/'+sha].parents.reverse(),
    f=>f.data['commits/'+sha].commit.tree.sha=digest('other').slice(0,40),
    f=>f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[2].labels=['ubuntu-latest']])
    assert.equal(check({color:'#abcdef'},mutate).mode,'full');
  assert.equal(check({extraHead:true}).mode,'full');
  for(const time of [undefined,'2026-12-26T13:59:59Z','2026-12-26T14:00:01Z']){
    assert.equal(check({},f=>{
      f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[1].steps.at(-1).started_at=time;
    }).mode,'full');
  }
  // A real checkout includes an SVG title in addition to the HTML head.
  const html=require('node:fs').readFileSync('index.html','utf8');
  const {classify}=require('../../scripts/ci-impact.cjs');
  const presentationOnly=(before,after)=>classify([{path:'index.html',status:'M',before,after}]).risk==='R1';
  const updated=html.replace(/<title>[^<]+<\/title>/,'<title>CI sample title</title>');
  assert.ok(presentationOnly(html,updated));
  assert.ok(!presentationOnly(html,updated+'<script></script>'));
  for(const key of ['globalErrors','missing'])
    assert.equal(check({},f=>delete f.logs[11][key]).mode,'full');
  for(const patch of [{recent:()=>false},{inputs:{}},{sha:head},{before:head},{api:()=>null},
    {now:Date.parse(when)+86400001},{git:()=>''}])assert.equal(check(patch).mode,'full');
  for(const mutate of [f=>f.logs[12].environment=digest('other'),f=>f.logs[11].reviewedSkips.pop(),
    f=>f.data['actions/runs/1/attempts/1/jobs?per_page=100'].jobs[1].steps.pop(),
    f=>f.data['actions/runs/1'].run_attempt++,f=>f.data['pulls/7'].merged=false])
    assert.equal(check({},mutate).mode,'full');
});

test('fallback separates unavailable logs from invalid evidence without forwarding raw errors',()=>{
  const {data}=fixture();
  for(const [log,stage] of [[()=>{throw Error('private');},'log-read'],[()=>'invalid','log-check']]){
    const phases=[];
    assert.deepEqual(review(data['actions/runs/2'].repository.full_name,2,p=>data[p],log,p=>phases.push(p)),{mode:'full',reuse:false,publish:false});
    assert.deepEqual(phases,['pr-legacy-'+stage]);
  }
});
test('PR/main assertion drift is not confused with deliberate runtime branches',()=>{
  const {data,logs}=fixture();
  function run(change){
    return review('org/repo',2,p=>data[p],id=>{
      const rows=Array.from({length:220},(_,i)=>'CI_OPT_ASSERTIONS '+JSON.stringify([
        digest(i),id%10===1&&i<10?null:digest([id%10,i,change&&id===22&&i===12])
      ]));
      return ['2026-12-26T14:00:00Z CI_OPT_OBSERVATION '+JSON.stringify(logs[id]),...rows].join('\n');
    });
  }
  const stable=run(false);
  assert.equal(stable.mode,'matched');
  assert.equal(stable.assertions.different,210);
  assert.equal(stable.integrationAssertions.legacy.unverified,10);
  assert.equal(stable.integrationAssertions.vite.matched,220);
  assert.equal(stable.assertionCohort.different,210);
  assert.equal(stable.assertionCohort.unverified,10);
  assert.equal(stable.assertionCohort.retire,false);
  const drift=run(true);
  assert.equal(drift.mode,'divergent');
  assert.equal(drift.integrationAssertions.vite.different,1);
  assert.deepEqual(drift.differences,['assertion-drift']);
  assert.equal(drift.reuse,false);
});

test('correlate both provider jobs without authorizing reuse or publishing',()=>{
  const f=fixture();
  assert.deepEqual(f.read(),{mode:'matched',reuse:false,publish:false,pr:7,run:1,differences:[]});
  for(const field of ['workflow','buildInputs','suiteSources','dependencies','environment']){
    const s=fixture();s.logs[22][field]=digest('changed');
    assert.deepEqual(s.read().differences,[field]);
  }
  f.logs[11].reviewedSkips[0]=digest('other');
  assert.deepEqual(f.read().differences,['exceptions']);
});
test('reject incomplete jobs, stale runs, mismatched trees and ambiguous or absent evidence',()=>{
  for(const change of [f=>f.data['actions/runs/1'].run_attempt++,f=>f.data['actions/runs/2'].event='pull_request',
    f=>f.logs[11].job=f.logs[21].job,f=>f.logs[12].tree='f'.repeat(40),
    f=>f.logs[12].missing++,f=>f.logs[22].observedIds=digest('wrong'),f=>delete f.logs[21],
    f=>f.data['pulls/7'].merged=false,f=>f.data['actions/runs/1'].head_repository={full_name:'fork/other'}]){
    const f=fixture();change(f);assert.deepEqual(f.read(),{mode:'full',reuse:false,publish:false});
  }
});
