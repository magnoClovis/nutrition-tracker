'use strict';
const {analyze} = require('./ci-smoke-report.cjs');
const {readFileSync} = require('node:fs');
const flows='authenticated-flows.spec.js';
const reviewed=[
  [flows,'Vite SDK serves a repeated unchanged record without another Firestore request','legacy runtime does not expose modular Firestore diagnostics'],
  [flows,'Vite SDK reads cached data while offline and reconnects cleanly','legacy runtime does not use the modular persistent cache'],
  [flows,'Vite SDK restores the authenticated cache in a second tab','legacy runtime does not use modular multi-tab persistence'],
  [flows,'opens the dedicated image-recognition flow from the real Add navigation','C24 is composed only by the production Vite runtime'],
  ['backup-preview-diagnostic.spec.js','reports preview settlement and Firestore reads without importing','requires the modular Vite Firestore runtime'],
  ['choice-field.visual.spec.js','matches the approved light/dark sheet on desktop and mobile',null]
];
function locations(read=file=>readFileSync(require('node:path').join(__dirname,'../tests/smoke',file),'utf8')){
  const found=new Map();
  for(const [file,title,reason] of reviewed){
    const lines=read(file).split('\n').flatMap((line,i)=>
      line.trimStart().startsWith("test('"+title+"',")?[i+1]:[]);
    check(lines.length===1);
    found.set(file+':'+lines[0],{reason,title});
  }
  check(found.size===reviewed.length);
  return found;
}
function check(ok) { if (!ok) throw Error('Incomplete authenticated evidence'); }

function inspect(report,runtime) {
  const reasons=locations();
  const {rows,globalErrors}=analyze(report);
  check(!globalErrors && report.config.metadata.trofiaRuntime===runtime && rows.length===13);
  const ids=new Map();
  function visit(suite) {
    for (const spec of suite.specs) for (const test of spec.tests) {
      const location=spec.file+':'+spec.line;
      const project=test.projectId;
      const setup=project==='auth-setup' && spec.file==='auth.setup.js';
      check(setup || (reasons.has(location) && reasons.get(location).title===spec.title &&
        ['desktop-chromium','mobile-chromium'].includes(project)));
      const key=setup?'setup':project+':'+location;
      check(!ids.has(key));
      const row=rows[ids.size];
      const reason=runtime==='legacy' && !setup && reasons.get(location).reason;
      if (reason) {
        const skips=test.annotations.filter(x=>x.type==='skip');
        check(skips.length===1 && skips[0].description===reason && row.status==='skipped' &&
          row.outcomes.length===1 && row.outcomes[0]==='skipped');
      } else check(row.clean);
      ids.set(key,row.id);
    }
    for (const child of suite.suites || []) visit(child);
  }
  report.suites.forEach(visit);
  check(ids.size===13 && ids.has('setup'));
  return ids;
}

function compare(legacy,vite) {
  const a=inspect(legacy,'legacy'), b=inspect(vite,'vite');
  for (const [key,id] of a) check(b.get(key)===id);
  return {matched:a.size,legacyPassed:3,legacySkipped:10,vitePassed:13,retire:false};
}

// Read each result before Playwright cleans its output for the next runtime.
function collect(run) {
  const vite=run('vite');
  inspect(vite,'vite');
  return compare(run('legacy'),vite);
}
if (require.main===module) {
  try {
    const read=p=>JSON.parse(readFileSync(p,'utf8'));
    if (process.argv[2]==='--run-pair') {
      check(!process.env.TROFIA_PUBLIC_SMOKE && !process.env.GITHUB_ACTIONS &&
        require('../tests/smoke/test-credentials').hasCredentials);
      const {argumentsFor}=require('./ci-focused.js');
      const specs=[...locations().keys()].map(x=>'tests/smoke/'+x);
      console.log(JSON.stringify(collect(runtime=>{
        const args=argumentsFor(runtime,specs);
        check(!args.includes('--no-deps'));
        const env={...process.env};
        for(const k of Object.keys(env)) if (/^PLAYWRIGHT_JSON/i.test(k)) delete env[k];
        return JSON.parse(require('node:child_process').execFileSync(process.execPath,
          [require.resolve('@playwright/test/cli'),...args,'--reporter=json'],
          {env,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16000000}));
      })));
    } else if (process.argv[2]==='--legacy-only') {
      const ids=inspect(read(process.argv[3]),'legacy');
      console.log(JSON.stringify({legacyChecked:ids.size,paired:false,retire:false}));
    } else console.log(JSON.stringify(compare(read(process.argv[2]),read(process.argv[3]))));
  } catch {
    console.error('Authenticated comparison unavailable; retain both suites.');
    process.exitCode=1;
  }
}
// Compact artifacts lack skip reasons. Match reviewed locations, but never
// mistake an "other" result for proof of the reason or equivalent assertions.
function compareCompact(pair,left,right,observations,read){
  check(pair.legacy.runId===pair.vite.runId);
  const index=(report,runtime)=>{
    const {rows,globalErrors}=analyze(report);
    check(!globalErrors&&report.config.metadata.trofiaRuntime===runtime);
    const cases=new Map(pair[runtime].cases.map(c=>[c.id,c.kind]));
    check(cases.size===pair[runtime].cases.length&&cases.size===rows.length);
    const map=new Map();
    function visit(s){
      for(const spec of s.specs)for(const test of spec.tests){
        const row=rows[map.size];
        check(!row.outcomes.length&&cases.has(row.id));
        map.set(row.id,{kind:cases.get(row.id),project:test.projectId,location:spec.file+':'+spec.line});
      }
      for(const child of s.suites||[])visit(child);
    }
    report.suites.forEach(visit);
    return map;
  };
  const a=index(left,'legacy'),b=index(right,'vite');
  check(a.size===b.size);
  const reviewed=new Set();
  for(const [location,{reason}] of locations(read))if(reason)
    for(const project of ['desktop-chromium','mobile-chromium'])reviewed.add(project+':'+location);
  let commonClean=0,modularOnly=0;
  for(const [id,x] of a){
    const y=b.get(id);
    check(y?.kind==='clean'&&x.project===y.project&&x.location===y.location);
    if(reviewed.delete(x.project+':'+x.location)){
      check(x.kind==='other');
      modularOnly++;
    }else{
      check(x.kind==='clean');
      commonClean++;
    }
  }
  check(!reviewed.size);
  if(observations){
    const {digest}=require('./ci-job-proof.cjs');
    const [legacy,vite]=observations;
    check(observations.length===2&&/^[a-f0-9]{40}$/.test(pair.sha)&&legacy.checkout===pair.sha&&vite.checkout===pair.sha&&
      require('./ci-integrated-review.cjs').comparePair(observations,legacy.tree,pair.sha));
    const skipped=[...a].filter(([,v])=>v.kind==='other').map(([id])=>id).sort();
    check(legacy.expected===a.size&&legacy.inventoryDigest===digest([...a.keys()].sort())&&
      JSON.stringify(skipped)===JSON.stringify(legacy.reviewedSkips));
    for(const key of ['workflow','dependencies','suiteSources','buildInputs'])check(legacy[key]===vite[key]);
  }
  return {matched:a.size,commonClean,modularOnly,skipReasonsVerified:!!observations,retire:false};
}
// Validate the full report, not just totals: a skipped setup or a different
// skipped case is not interchangeable with the reviewed Vite-only contracts.
function partition(runtime,report,diagnostic=false){
  check(['legacy','vite'].includes(runtime)&&report.config.metadata.trofiaRuntime===runtime);
  const {rows,globalErrors}=analyze(report);
  check(!globalErrors);
  const pending=new Map(),ignored=[];
  if(runtime==='legacy')for(const [key,entry] of locations()){
    if(entry.reason)for(const project of ['desktop-chromium','mobile-chromium'])
      pending.set(project+':'+key,entry);
  }
  let index=0,setup=0;
  function visit(s){
    for(const spec of s.specs)for(const t of spec.tests){
      const row=rows[index++];
      if(t.projectId==='auth-setup'){check(spec.file==='auth.setup.js');setup++;}
      else check(['desktop-chromium','mobile-chromium'].includes(t.projectId));
      const key=t.projectId+':'+spec.file+':'+spec.line;
      const entry=pending.get(key);
      if(!entry)check(row.clean||(diagnostic&&t.projectId!=='auth-setup'&&
        row.status==='unexpected'&&row.outcomes.length===1&&['failed','timedOut'].includes(row.outcomes[0])));
      else{
        const notes=t.annotations.filter(a=>a.type==='skip'||a.type==='fixme');
        check(entry.title===spec.title&&notes.length===1&&notes[0].type==='skip'&&
          notes[0].description===entry.reason&&row.status==='skipped'&&
          row.outcomes.length===1&&row.outcomes[0]==='skipped'&&!t.results[0].error&&
          !t.results[0].errors?.length&&(t.results[0].retry??0)===0);
        pending.delete(key);
        ignored.push(row.id);
      }
    }
    for(const child of s.suites||[])visit(child);
  }
  report.suites.forEach(visit);
  check(setup===1&&!pending.size);
  return ignored.sort();
}
module.exports={compare,collect,compareCompact,locations,partition};
