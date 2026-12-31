const test=require('node:test');
const assert=require('node:assert/strict');
const {eligible,parallel}=require('../../scripts/ci-auth-lanes.cjs');
const {lockFilePath}=require('../smoke/authenticated-suite-coordinator');
const {digest,reader}=require('../../scripts/ci-auth-evidence.cjs');
const specs=['tests/smoke/temporal-field.visual.spec.js'];
test('Vite identity reads encoded IndexedDB without mutation or ambiguous fallback',()=>{
  const {identity}=require('../../scripts/ci-auth-lanes.cjs');
  const origin='http://127.0.0.1:8766',email='fixture@example.invalid',key='firebase:authUser:stub';
  const user={o:[{k:'uid',v:'a'},{k:'email',v:email}]};
  const encoded={valueEncoded:{o:[{k:'fbase_key',v:key},{k:'value',v:user}]}};
  const records=[encoded];
  const state={origins:[{origin,localStorage:[],indexedDB:[{name:'firebaseLocalStorageDb',
    stores:[{name:'firebaseLocalStorage',records}]}]}]};
  const original=structuredClone(state);
  const read=()=>identity(state,origin,email);
  assert.equal(read(),'a');
  assert.deepEqual(state,original);
  state.origins.push({origin:'http://127.0.0.1:8765',localStorage:[]});
  assert.throws(read,{code:'ISOLATION'});
  state.origins.pop();
  const hint={name:'fb_email',value:email.toUpperCase()};
  state.origins[0].localStorage.push(hint);
  assert.equal(read(),'a');
  state.origins[0].localStorage.push(hint);
  assert.throws(read,{code:'ISOLATION'});
  state.origins[0].localStorage.pop();
  records.pop();
  assert.throws(read,{code:'ISOLATION'});
  records.push(encoded);
  state.origins[0].localStorage.pop();
  for(const name of ['fb_uid','fb_email','fb_refresh']){
    state.origins[0].localStorage.push({name,value:'stub'});
    assert.throws(read,{code:'ISOLATION'});
    state.origins[0].localStorage.pop();
  }
  records.push({value:{fbase_key:key,value:{uid:'b',email}}});
  assert.throws(read,{code:'ISOLATION'});
  records[1].value.value.uid='a';
  assert.equal(read(),'a');
  user.o.push({k:'uid',v:'a'});
  assert.throws(read,{code:'ISOLATION'});
  user.o.pop();
  encoded.value=records[1].value;
  assert.throws(read,{code:'ISOLATION'});
  delete encoded.value;
  user.o.pop();
  assert.throws(read,{code:'ISOLATION'});
});

test('manual benchmark holds the existing mutex and fails closed before parallel',async()=>{
  const {benchmark}=require('../../scripts/ci-auth-benchmark.cjs');
  const y=require('node:fs').readFileSync('.github/workflows/ci-auth-benchmark.yml','utf8');
  assert.match(y,/workflow_dispatch:[\s\S]*refs\/heads\/main[\s\S]*group: nutrition-authenticated-suite/);
  assert.doesNotMatch(y,/upload-artifact|pull_request:|push:|\$\{\{\s*inputs/);
  const workflow=require('playwright-core/lib/utilsBundle').yaml.parse(y);
  const inputs=workflow.on.workflow_dispatch.inputs;
  assert.deepEqual(Object.keys(inputs),['full_pair']);
  assert.equal(inputs.full_pair.type,'boolean');
  assert.equal(inputs.full_pair.default,false);
  assert.deepEqual(workflow.jobs.focused.steps.slice(-2).map(s=>s.if),
    ['success() && inputs.full_pair','success() && inputs.full_pair']);
  await assert.rejects(parallel(null,env,()=>assert.fail('wrong event')));
  const calls=[];
  const run=async(files,child,_execute,_read,observe)=>{
    assert.ok(eligible(files,child));
    calls.push(child.TROFIA_AUTH_PARALLEL);
    observe({restored:true,ids:['a','b','c','d'],overlapMs:calls.length===1?0:4});
    return {mode:calls.length===1?'serial':'parallel',common:4,wallMs:10,setupMs:2};
  };
  const results=await benchmark(env,run);
  const {delta}=require('../../scripts/ci-auth-benchmark.cjs');
  assert.deepEqual(delta(results),{wallSavedMs:0,scenariosSavedMs:0,promote:false});
  assert.deepEqual(delta([results[0],{wallMs:12,setupMs:5}]),
    {wallSavedMs:-2,scenariosSavedMs:1,promote:false});
  await assert.rejects(benchmark(env,async()=>({...results[0],wallMs:Infinity})));
  assert.deepEqual(calls,['baseline','1']);
  calls.length=0;
  await assert.rejects(benchmark(env,async(...args)=>({...await run(...args),common:3})));
  assert.deepEqual(calls,['baseline']);
});
test('benchmark rejects shifted IDs, missing evidence and concurrency without actual overlap',async()=>{
  const {benchmark}=require('../../scripts/ci-auth-benchmark.cjs');
  for(const fault of ['ids','absent','sequential','baseline','excess']){
    await assert.rejects(benchmark({},async(files,child,x,y,observe)=>{
      const first=child.TROFIA_AUTH_PARALLEL==='baseline';
      if(fault!=='absent')observe({restored:true,ids:['a','b','c',!first&&fault==='ids'?'other':'d'],
        overlapMs:first?(fault==='baseline'?1:0):fault==='sequential'?0:fault==='excess'?11:3});
      return {mode:first?'serial':'parallel',common:4,wallMs:12,setupMs:2};
    }));
  }
});
test('overlap excludes gaps, setup, skips and double counting of overlapping intervals',()=>{
  const {overlapMs}=require('../../scripts/ci-auth-lanes.cjs');
  const report=(...times)=>({suites:[{specs:[],suites:[{specs:[{tests:[{results:times.map(
    ([ms,duration,status='passed'])=>({startTime:new Date(ms).toISOString(),duration,status}))}]}]}]}]});
  const first=report([20,10],[0,10],[2,5],[10,10,'skipped']);
  assert.equal(overlapMs(first,report([5,20])),10);
  assert.equal(overlapMs(first,report([10,10])),0);
  assert.throws(()=>overlapMs(first,report([1,-1])));
});
const env={GITHUB_ACTIONS:'true',GITHUB_JOB:'focused',TROFIA_AUTH_PARALLEL:'1',
  TROFIA_DRAFT_RUNTIME:'both',FIREBASE_APPCHECK_DEBUG_TOKEN:'stub',
  NUTRITION_TEST_EMAIL:'a@example.invalid',NUTRITION_TEST_PASSWORD:'first',
  NUTRITION_TEST_SECONDARY_EMAIL:'b@example.invalid',NUTRITION_TEST_SECONDARY_PASSWORD:'second'};

test('only reviewed focused jobs split their runner mutex, never a local lease',()=>{
  assert.ok(eligible(specs,env));
  assert.ok(!eligible(['tests/smoke/authenticated-flows.spec.js'],env));
  const second={...env,TROFIA_AUTH_LANE:'secondary'};
  assert.notEqual(lockFilePath(second),lockFilePath(env));
  for(const key of ['GITHUB_ACTIONS','GITHUB_JOB','TROFIA_AUTH_PARALLEL']){
    const off={...second,[key]:''};
    assert.ok(!eligible(specs,off));
    assert.equal(lockFilePath(off),lockFilePath(env));
  }
  assert.ok(!eligible(specs,{...env,TROFIA_DRAFT_RUNTIME:'mixed'}));
});

test('full trial selects only the two consumer projects after isolated setup',async()=>{
  const s=simulation();
  const seen=[];
  const trial={...env,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main'};
  // The tiny fixture is deliberately not a full inventory; stop before discovery.
  await assert.rejects(parallel(null,trial,async(args,child)=>{
    seen.push(args.filter(a=>a.startsWith('--project=')));
    if(args.includes('--no-deps'))throw Error('stop');
    await s.execute(args,child);
  },s.read,undefined,proof),/Authenticated matrix incomplete/);
  const setup=['--project=auth-setup'];
  const consumers=['--project=desktop-chromium','--project=mobile-chromium'];
  assert.deepEqual(seen,[setup,setup,consumers,consumers]);
});

function proof(account){
  const first=account==='primary';
  const trusted={profile:'p',metrics:'m',backup:'b',mealTemplates:'t',pantry:'food',
    language:'lang',tutorials:'seen',diary:'day'};
  return {account,email:first?env.NUTRITION_TEST_EMAIL:env.NUTRITION_TEST_SECONDARY_EMAIL,
    uidHash:digest(first?'a':'b'),profileReady:true,metricsReady:true,backupReady:true,sessionReady:true,
    restored:true,trusted,current:{...trusted}};
}

function simulation(fault){
  const files=new Map(),calls=[];
  async function execute(args,child){
    const vite=args[1].includes('vite'),setup=args.includes('--project=auth-setup');
    assert.ok(!Object.keys(child).some(k=>k.includes('SECONDARY')));
    assert.ok(!Object.keys(child).some(k=>/^TROFIA_E5_/i.test(k)));
    assert.equal(child.NUTRITION_TEST_PASSWORD,vite?'first':'second');
    assert.equal(args.includes('--no-deps'),!setup);
    calls.push(args.find(a=>a.startsWith('--output=')));
    if(!setup){
      await new Promise(resolve=>setImmediate(resolve));
      assert.equal(calls.length,child.TROFIA_AUTH_PARALLEL==='baseline'&&vite?3:4);
      if(vite && fault==='failure')throw Error('failure');
    }
    const tests=Array.from({length:setup?1:4},(_,i)=>({id:String(i),
      file:setup?'auth.setup.js':fault==='wrong-file'?'other.spec.js':'temporal-field.visual.spec.js',tests:[{
      projectId:setup?'auth-setup':i%2||fault==='device'?'desktop-chromium':'mobile-chromium',
      expectedStatus:'passed',status:'expected',results:[{duration:1,status:fault==='skip'?'skipped':'passed'}]}]}));
    files.set(child.PLAYWRIGHT_JSON_OUTPUT_FILE,{errors:[],suites:[{specs:tests}],
      config:{metadata:{trofiaRuntime:vite?'vite':'legacy'}}});
  }
  function read(file){
    if(files.has(file))return files.get(file);
    const vite=file.endsWith('user.json');
    const value={uid:vite||fault==='same'?'a':'b',email:vite?env.NUTRITION_TEST_EMAIL:env.NUTRITION_TEST_SECONDARY_EMAIL};
    const name='firebase:authUser:stub';
    const tuple=[{name:'fb_uid',value:value.uid},{name:'fb_email',value:fault==='email'?'wrong':value.email},
      {name:'fb_refresh',value:'stub'}];
    if(fault==='missing')tuple.pop();
    if(fault==='duplicate')tuple.push(tuple[0]);
    if(fault==='mixed')tuple.push({name,value:JSON.stringify(value)});
    return {origins:[{origin:'http://127.0.0.1:'+(vite||fault==='origin'?8766:8765),
      localStorage:vite?[]:tuple,
      indexedDB:vite?[{stores:[{records:[{value:{fbase_key:name,value}}]}]}]:[]}]};
  }
  return {calls,execute,read};
}
test('invalid legacy REST state prevents either project from starting',async()=>{
  for(const fault of ['missing','duplicate','mixed','email','origin']){
    const s=simulation(fault);
    await assert.rejects(parallel(specs,env,s.execute,s.read,undefined,proof),{code:'ISOLATION'});
    assert.equal(s.calls.length,2);
  }
});
test('sequential setup, independent session formats and simultaneous project start',async()=>{
  const s=simulation();
  const timing=await parallel(specs,{...env,TROFIA_E5_REFERENCE_SHA256:'stub'},s.execute,s.read,undefined,proof);
  assert.equal(timing.mode,'parallel');
  assert.equal(timing.common,4);
  assert.equal(new Set(s.calls).size,4);
});
test('baseline uses both verified identities but never overlaps the two executions',async()=>{
  const s=simulation();
  const result=await parallel(specs,{...env,TROFIA_AUTH_PARALLEL:'baseline'},s.execute,s.read,undefined,proof);
  assert.deepEqual(Object.keys(result),['mode','common','setupMs','wallMs']);
  assert.equal(result.mode,'serial');
  assert.ok(result.wallMs>=result.setupMs);
  const files=require('../../scripts/ci-incremental').select(['metrics-screen.js'],true).specs;
  const mixed={...env,TROFIA_DRAFT_RUNTIME:'mixed'};
  assert.ok(eligible(files,mixed));
  assert.ok(!eligible(files.slice(1),mixed));
  assert.ok(!eligible([...files,files[0]],mixed));
  assert.ok(!eligible(files,env));
});
test('refuse missing credentials, account alias, skipped setup and failure on either side',async()=>{
  for(const email of ['',env.NUTRITION_TEST_EMAIL.toUpperCase()]){
    const s=simulation();
    await assert.rejects(parallel(specs,{...env,NUTRITION_TEST_SECONDARY_EMAIL:email},s.execute,s.read,undefined,proof));
    assert.equal(s.calls.length,0);
  }
  for(const [fault,n] of [['same',2],['skip',1],['failure',4],['device',4],['wrong-file',4]]){
    const s=simulation(fault);
    await assert.rejects(parallel(specs,env,s.execute,s.read,undefined,proof));
    assert.equal(s.calls.length,n);
  }
});

test('workflow flags alone cannot start setup, including the manual full pair',async()=>{
  for(const files of [specs,null]){
    const s=simulation();
    const trial={...env,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main'};
    await assert.rejects(parallel(files,trial,s.execute,s.read),{code:'ISOLATION'});
    assert.deepEqual(s.calls,[]);
  }
});

test('both accounts need independent identity, readiness and a trusted clean baseline',async()=>{
  for(const account of ['primary','secondary']){
    for(const field of Object.keys(proof(account))){
      const s=simulation();
      await assert.rejects(parallel(specs,env,s.execute,s.read,undefined,name=>{
        const row=proof(name);
        if(name===account)delete row[field];
        return row;
      }),{code:'ISOLATION'});
      assert.equal(s.calls.length,0);
    }
  }
  const s=simulation();
  await assert.rejects(parallel(specs,env,s.execute,s.read,undefined,
    name=>({...proof(name),uidHash:digest('same')})),{code:'ISOLATION'});
  assert.equal(s.calls.length,0);
});

test('fixture drift blocks consumers, next serial lane or measurement even with a shifted reference',async()=>{
  for(const [phase,count] of [['primary-ready',1],['prepared',2],['between',3],['after',4]]){
    for(const key of Object.keys(proof('primary').current)){
      const s=simulation();
      let observed=false;
      const source={...env,TROFIA_AUTH_PARALLEL:phase==='between'?'baseline':'1'};
      await assert.rejects(parallel(specs,source,s.execute,s.read,()=>{observed=true;},(name,step)=>{
        const row=proof(name);
        if(name==='secondary'&&step===phase){
          row.current[key]='changed';
          if(phase==='after')row.trusted[key]='changed';
        }
        return row;
      }),{code:'ISOLATION'});
      assert.equal(observed,false);
      assert.equal(s.calls.length,count);
    }
  }
});

test('setup and consumer failures still inspect both accounts and sanitize reader errors',async()=>{
  for(const fault of ['skip','failure']){
    const s=simulation(),checked=[];
    await assert.rejects(parallel(specs,env,s.execute,s.read,undefined,(name,step)=>{
      if(step==='after'){
        checked.push(name);
        if(name==='primary')throw Error('private');
      }
      return proof(name);
    }),{code:'ISOLATION',message:'Missing account isolation'});
    assert.deepEqual(checked,['primary','secondary']);
  }
});

test('benchmark cannot progress without confirmed restoration',async()=>{
  const {benchmark}=require('../../scripts/ci-auth-benchmark.cjs');
  let calls=0;
  await assert.rejects(benchmark(env,async(files,child,x,y,observe)=>{
    calls++;
    observe({ids:['a','b','c','d'],overlapMs:0});
    return {mode:'serial',common:4,wallMs:10,setupMs:2};
  }));
  assert.equal(calls,1);
});

function witness(t){
  const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'e5-'));
  const file=path.join(root,'trofia-e5-reference.json');
  t.after(()=>{fs.rmSync(file,{force:true});fs.rmdirSync(root);});
  const {publicKey,privateKey}=crypto.generateKeyPairSync('ed25519');
  const manifest={version:1,publicKey:publicKey.export({type:'spki',format:'pem'})};
  for(const name of ['primary','secondary']){
    const row=proof(name);
    manifest[name]={emailHash:digest(row.email),uidHash:row.uidHash,
      fixtures:Object.fromEntries(Object.keys(row.current).map(k=>[k,digest(name+k)]))};
  }
  const bytes=JSON.stringify(manifest);
  fs.writeFileSync(file,bytes);
  const source={...env,RUNNER_TEMP:root,GITHUB_RUN_ID:String(crypto.randomInt(100000000,999999999)),
    GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:'a'.repeat(40),TROFIA_E5_REFERENCE_SHA256:digest(bytes)};
  function reply(request,override={}){
    const {emailHash,uidHash,fixtures}=manifest[request.account];
    const payload=JSON.stringify({...request,emailHash,uidHash,current:fixtures,profileReady:true,
      metricsReady:true,sessionReady:true,backupReady:true,restored:true,...override});
    return JSON.stringify({payload,signature:crypto.sign(null,Buffer.from(payload),privateKey).toString('base64')});
  }
  return {source,reply,file};
}

test('focused falls back to primary serial only before setup, explicit benchmarks refuse missing proof',async t=>{
  const {focused}=require('../../scripts/ci-auth-lanes.cjs');
  const {source,file}=witness(t);
  const calls=[];
  const serial=(files,execute,runtime)=>require('../../scripts/ci-focused').runDraft(files,
    (suite,selected)=>calls.push([suite,selected]),runtime);
  await focused(specs,env,serial);
  await assert.rejects(focused(specs,{...source,TROFIA_E5_REFERENCE_SHA256:'0'.repeat(64)},serial),{code:'ISOLATION'});
  await focused(specs,source,serial); // no witness listening
  require('node:fs').unlinkSync(file);
  await focused(specs,source,serial);
  assert.deepEqual(calls,Array.from({length:3},()=>[['vite',specs],['legacy',specs]]).flat());
  await assert.rejects(require('../../scripts/ci-auth-benchmark.cjs').benchmark(source),{code:'EVIDENCE_UNAVAILABLE'});
});

test('pinned manifest, signed challenge and live fixture digests are independent',async t=>{
  const {source,reply}=witness(t);
  for(const override of [{nonce:'old'},{run:'other'},{sha:'other'},{attempt:'2'},{reference:'other'},
    {phase:'after'},{account:'other'},{emailHash:'wrong'},{uidHash:'wrong'},{restored:false},
    {current:{},trusted:{}}]){
    const s=simulation();
    await assert.rejects(parallel(specs,source,s.execute,s.read,undefined,
      reader(source,(_,q)=>reply(q,override))),{code:'ISOLATION'});
    assert.equal(s.calls.length,0);
  }
  const invalid=reader(source,(_,q)=>reply(q).replace('before','forged'));
  await assert.rejects(invalid('primary','before'));
  let cached;
  const replay=reader(source,(_,q)=>cached??=reply(q));
  await replay('primary','before');
  await assert.rejects(replay('primary','before'));
});

test('real local evidence transport with synthetic witness and simulated projects',async t=>{
  const {source,reply}=witness(t);
  const path=require('node:path');
  const pipe=process.platform==='win32'?'\\\\.\\pipe\\trofia-e5-'+source.GITHUB_RUN_ID+'-1':
    path.join(source.RUNNER_TEMP,'trofia-e5-'+source.GITHUB_RUN_ID+'-1.sock');
  const seen=[];
  const server=require('node:net').createServer(socket=>{
    let buffer='';
    socket.on('data',data=>{
      buffer+=data;
      if(!buffer.endsWith('\n'))return;
      const request=JSON.parse(buffer);
      seen.push(request);
      socket.end(reply(request));
    });
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(pipe,resolve));
  const s=simulation();
  let result;
  try { result=await parallel(specs,source,s.execute,s.read); }
  finally { await new Promise(resolve=>server.close(resolve)); }
  assert.equal(result.common,4);
  assert.equal(new Set(seen.map(r=>r.nonce)).size,8);
  assert.deepEqual([...new Set(seen.map(r=>r.phase))],['before','primary-ready','prepared','after']);
  for(const request of seen)assert.deepEqual(Object.keys(request).sort(),
    ['account','attempt','nonce','phase','reference','run','sha']);
});
