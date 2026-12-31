'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {analyze}=require('./ci-smoke-report.cjs');

const metrics=['app.smoke','i10-metrics-journey.visual','metrics-choice-field.visual','metrics-numeric-field.visual']
  .map(name=>'tests/smoke/'+name+'.spec.js');
function eligible(specs,env){
  return env.GITHUB_ACTIONS==='true' && env.GITHUB_JOB==='focused' &&
    ['1','baseline'].includes(env.TROFIA_AUTH_PARALLEL) &&
    !env.TROFIA_PUBLIC_SMOKE && Array.isArray(specs) && specs.length>0 &&
    new Set(specs).size===specs.length && (
      (env.TROFIA_DRAFT_RUNTIME==='mixed' && JSON.stringify(specs)===JSON.stringify(metrics)) ||
      (env.TROFIA_DRAFT_RUNTIME==='both' &&
        specs.every(file=>/^tests\/smoke\/(metrics-choice-field|choice-field|temporal-field)\.visual\.spec\.js$/.test(file))));
}
class EvidenceUnavailable extends Error {
  constructor(){
    super('Missing fixture evidence');
    this.code='EVIDENCE_UNAVAILABLE';
  }
}
function guard(valid){
  if(!valid)throw Object.assign(Error('Missing account isolation'),{code:'ISOLATION'});
}
// Playwright encodes the entire IndexedDB row when an optional value is
// undefined. Project only the identity, without modifying the saved session.
function encodedField(node,name){
  guard(Array.isArray(node?.o));
  const entries=node.o.filter(entry=>entry?.k===name);
  guard(entries.length===1);
  return entries[0].v;
}
function identity(state,origin,email){
  guard(typeof email==='string' && email.trim() && email===email.trim().toLowerCase());
  const legacy=origin==='http://127.0.0.1:8765';
  guard(legacy||origin==='http://127.0.0.1:8766');
  // An auth export belongs to one lane. Do not ignore a second origin:
  // Playwright would restore its storage too, including a sibling session.
  guard(Array.isArray(state?.origins)&&state.origins.length===1&&state.origins[0]?.origin===origin);
  const users=[];
  function collect(key,value){
    if(!String(key).startsWith('firebase:authUser:'))return;
    guard(!legacy);
    const user=typeof value==='string'?JSON.parse(value):value;
    guard(typeof user?.uid==='string' && user.uid.trim() && user.uid===user.uid.trim() && user.email?.toLowerCase()===email);
    users.push(user.uid);
  }
  for(const entry of state.origins){
    if(!legacy){
      // firebase-auth-sdk clears the REST credentials but retains fb_email
      // for verification UI. It can disqualify a session, never establish it.
      guard(!entry.localStorage.some(item=>['fb_uid','fb_refresh'].includes(item.name)));
      const hints=entry.localStorage.filter(item=>item.name==='fb_email');
      if(hints.length)guard(hints.length===1&&typeof hints[0].value==='string'&&
        hints[0].value.toLowerCase()===email);
    }
    // The legacy REST adapter persists a tuple, not a Firebase SDK record.
    function field(name){
      const rows=entry.localStorage.filter(item=>item.name===name);
      guard(rows.length===1 && typeof rows[0].value==='string' && rows[0].value.trim());
      return rows[0].value;
    }
    if(legacy){
      const uid=field('fb_uid');
      guard(uid===uid.trim() && field('fb_email').toLowerCase()===email);
      field('fb_refresh');
      users.push(uid);
    }
    for(const item of entry.localStorage)collect(item.name,item.value);
    for(const db of entry.indexedDB||[])for(const store of db.stores)
      for(const row of store.records){
        if(!('valueEncoded' in row)){
          collect(row.value?.fbase_key,row.value?.value);
          continue;
        }
        guard(!('value' in row));
        if(db.name!=='firebaseLocalStorageDb'||store.name!=='firebaseLocalStorage')continue;
        const key=encodedField(row.valueEncoded,'fbase_key');
        guard(typeof key==='string');
        if(!key.startsWith('firebase:authUser:'))continue;
        const user=encodedField(row.valueEncoded,'value');
        collect(key,{uid:encodedField(user,'uid'),email:encodedField(user,'email')});
      }
  }
  guard(new Set(users).size===1);
  return users[0];
}
function launch(args,env){
  return new Promise((resolve,reject)=>{
    const child=require('node:child_process').spawn(process.execPath,
      [require.resolve('@playwright/test/cli'),...args],{env,stdio:'inherit'});
    child.once('error',reject);
    child.once('close',code=>code===0?resolve():reject(Error('Playwright failed')));
  });
}
// Intersect the unions of passed case intervals, not browser process lifetimes.
function overlapMs(left,right){
  const intervals=report=>{
    const times=[];
    function visit(s){
      for(const spec of s.specs)for(const test of spec.tests)for(const result of test.results){
        if(result.status!=='passed')continue;
        const start=Date.parse(result.startTime);
        guard(Number.isSafeInteger(start)&&new Date(start).toISOString()===result.startTime&&
          Number.isSafeInteger(result.duration)&&result.duration>=0&&Number.isSafeInteger(start+result.duration));
        times.push([start,start+result.duration]);
      }
      for(const child of s.suites||[])visit(child);
    }
    report.suites.forEach(visit);
    const union=[];
    for(const interval of times.sort((a,b)=>a[0]-b[0])){
      const last=union.at(-1);
      if(last&&last[1]>=interval[0])last[1]=Math.max(last[1],interval[1]);
      else union.push(interval);
    }
    return union;
  };
  const a=intervals(left),b=intervals(right);
  let total=0,i=0,j=0;
  while(i<a.length&&j<b.length){
    total+=Math.max(0,Math.min(a[i][1],b[j][1])-Math.max(a[i][0],b[j][0]));
    if(a[i][1]<b[j][1])i++;else j++;
  }
  return total;
}
// One focused job owns the shared lock. Serialize fixture preparation; only
// overlap the projects after inspecting both newly issued persisted sessions.
async function parallel(specs,source,execute=launch,read=file=>JSON.parse(fs.readFileSync(file,'utf8')),observe,probe){
  const full=specs===null && source.GITHUB_ACTIONS==='true' && source.GITHUB_JOB==='focused' &&
    source.GITHUB_EVENT_NAME==='workflow_dispatch' && source.GITHUB_REF==='refs/heads/main' &&
    source.TROFIA_AUTH_PARALLEL==='1' && source.TROFIA_DRAFT_RUNTIME==='both' && !source.TROFIA_PUBLIC_SMOKE;
  guard((full||eligible(specs,source)) && source.FIREBASE_APPCHECK_DEBUG_TOKEN?.trim());
  const lanes=['vite','legacy'].map((runtime,i)=>{
    const env={...source,TROFIA_AUTH_LANE:i?'secondary':'primary'};
    for(const key of Object.keys(env))if(/NUTRITION_TEST|PLAYWRIGHT_JSON|PLAYWRIGHT_HTML|^TROFIA_E5_/i.test(key))delete env[key];
    const prefix=i?'NUTRITION_TEST_SECONDARY_':'NUTRITION_TEST_';
    const email=source[prefix+'EMAIL']?.trim().toLowerCase();
    const password=source[prefix+'PASSWORD'];
    guard(email && password?.trim());
    env.NUTRITION_TEST_EMAIL=email;
    env.NUTRITION_TEST_PASSWORD=password;
    const state=path.resolve('playwright','.auth',i?'user-secondary.json':'user.json');
    const files=i&&source.TROFIA_DRAFT_RUNTIME==='mixed'?require('./ci-incremental').legacySubset(specs):specs;
    // --no-deps alone still selects auth-setup as an independent project.
    const args=full?['test','--config='+(i?'playwright.config.js':'playwright.vite.config.js'),
      '--project=desktop-chromium','--project=mobile-chromium']:
      require('./ci-focused').argumentsFor(runtime,files);
    return {env,state,email,runtime,args,files,origin:'http://127.0.0.1:'+(i?8765:8766)};
  });
  guard(lanes[0].email!==lanes[1].email);
  async function stage(lane,setup){
    const {runtime,env,args}=lane;
    const name='test-results/auth-'+runtime+(setup?'-setup':'');
    const file=path.join(path.dirname(lane.state),require('node:crypto').randomUUID()+'.json');
    await execute([...(setup?[...args.slice(0,2),'--project=auth-setup']:[...args,'--no-deps']),
      '--output='+name,'--reporter=list,json'],{...env,PLAYWRIGHT_JSON_OUTPUT_FILE:file});
    const report=read(file);
    const {rows,globalErrors}=analyze(report);
    guard(report.config.metadata.trofiaRuntime===runtime && !globalErrors);
    if(!setup&&observe)lane.report=report;
    if(full&&!setup)return report;
    guard(rows.every(r=>r.clean));
    // A matching total in both runtimes can still hide a missing device.
    const pending=new Map();
    if(setup)pending.set('auth-setup:auth.setup.js',1);
    else for(const spec of lane.files)for(const project of ['desktop-chromium','mobile-chromium'])
      pending.set(project+':'+path.basename(spec),spec.endsWith('/app.smoke.spec.js')?26:2);
    const shared=[];
    let cursor=0;
    function inspect(suite){
      for(const spec of suite.specs)for(const test of spec.tests){
        const key=test.projectId+':'+spec.file;
        guard(pending.get(key)>0);
        pending.set(key,pending.get(key)-1);
        if(!setup&&lanes[1].files.includes('tests/smoke/'+spec.file))shared.push(rows[cursor].id);
        cursor++;
      }
      for(const child of suite.suites||[])inspect(child);
    }
    report.suites.forEach(inspect);
    guard([...pending.values()].every(n=>n===0));
    return setup?report:shared.sort();
  }
  const {reader,digest}=require('./ci-auth-evidence.cjs');
  if(execute===launch || !probe){
    try { probe=reader(source); }
    catch(error){
      if(error.code==='ENOENT')throw new EvidenceUnavailable();
      guard(false);
    }
  }
  async function check(phase,baseline){
    // Inspect both accounts even if the first inspection fails. Never forward
    // reader errors or private values to Playwright, summaries or assertions.
    const results=await Promise.allSettled(lanes.map(async lane=>{
      const account=lane.env.TROFIA_AUTH_LANE;
      const proof=await probe(account,phase);
      guard(proof.account===account && proof.email===lane.email &&
        typeof proof.uidHash==='string' && /^[a-f0-9]{64}$/.test(proof.uidHash) &&
        proof.profileReady===true && proof.metricsReady===true && proof.backupReady===true &&
        proof.sessionReady===true && proof.restored===true);
      const values=[proof.uidHash];
      for(const key of ['profile','metrics','backup','mealTemplates','pantry','language','tutorials','diary']){
        const value=proof.current?.[key];
        guard(typeof value==='string' && value.length>0 && value.trim()===value &&
          value===proof.trusted?.[key]);
        values.push(value);
      }
      return values;
    }));
    if(phase==='before' && results.some(r=>r.status==='rejected') &&
      results.every(r=>r.status==='fulfilled'||['ENOENT','ECONNREFUSED'].includes(r.reason?.code)))throw new EvidenceUnavailable();
    guard(results.every(r=>r.status==='fulfilled'));
    const pair=results.map(r=>r.value);
    guard(pair[0][0]!==pair[1][0]);
    if(baseline)guard(require('node:util').isDeepStrictEqual(pair,baseline));
    return pair;
  }
  const baseline=await check('before');
  const started=performance.now();
  const serial=source.TROFIA_AUTH_PARALLEL==='baseline';
  let pair,ready;
  try {
    for(const [index,lane] of lanes.entries()){
      lane.setup=await stage(lane,true);
      guard(digest(identity(read(lane.state),lane.origin,lane.email))===baseline[index][0]);
      await check(index===0?'primary-ready':'prepared',baseline);
    }
    ready=performance.now();
    if(serial){
      const first=await stage(lanes[0],false);
      await check('between',baseline);
      pair=[first,await stage(lanes[1],false)];
    }else{
      const results=await Promise.allSettled(lanes.map(lane=>stage(lane,false)));
      if(results.some(r=>r.status!=='fulfilled'))throw Error('Authenticated matrix incomplete');
      pair=results.map(r=>r.value);
    }
  } finally {
    await check('after',baseline);
  }
  if(full)pair=pair.map((report,i)=>fullInventory(lanes[i].runtime,lanes[i].setup,report));
  guard(pair[0].length>0);
  require('node:assert/strict').deepEqual(...pair);
  const end=performance.now();
  if(observe)observe({restored:true,ids:pair[0],overlapMs:overlapMs(lanes[0].report,lanes[1].report)});
  return {mode:serial?'serial':'parallel',common:pair[0].length,
    setupMs:Math.round(ready-started),wallMs:Math.round(end-started)};
}
function fullInventory(runtime,setup,report,discover=require('./ci-smoke-observation.cjs').discover){
  guard(setup.config.metadata.trofiaRuntime===runtime&&report.config.metadata.trofiaRuntime===runtime);
  const combined={...report,suites:[...setup.suites,...report.suites],errors:[...setup.errors,...report.errors]};
  const coverage=require('./ci-smoke-observation.cjs').coverage(runtime,discover(runtime),combined);
  guard(!coverage.missing&&coverage.pending===(runtime==='legacy'?10:0));
  require('./ci-auth-parity.cjs').partition(runtime,combined);
  return analyze(combined).rows.map(r=>r.id).sort();
}
// Only the ordinary focused entry point may fall back. Never replay a
// started matrix, a failed identity check or a negative fixture attestation.
async function focused(specs,source,serial){
  if(!eligible(specs,source) || !source.TROFIA_E5_REFERENCE_SHA256 ||
    !source.NUTRITION_TEST_SECONDARY_EMAIL?.trim() || !source.NUTRITION_TEST_SECONDARY_PASSWORD?.trim()){
    serial(specs,undefined,source.TROFIA_DRAFT_RUNTIME);
    return;
  }
  try { return await parallel(specs,source); }
  catch(error){
    if(!(error instanceof EvidenceUnavailable))throw error;
    serial(specs,undefined,source.TROFIA_DRAFT_RUNTIME);
  }
}
module.exports={focused,eligible,identity,parallel,fullInventory,overlapMs};
