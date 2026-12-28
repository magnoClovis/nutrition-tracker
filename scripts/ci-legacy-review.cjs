'use strict';
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {analyze} = require('./ci-smoke-report.cjs');

function inventory(list) {
  const {rows,globalErrors} = analyze(list);
  if (globalErrors || rows.some(r=>r.outcomes.length)) throw Error('Expected discovery only');
  const result = new Map();
  function visit(suite,parents) {
    const titles = [...parents,suite.title];
    for (const spec of suite.specs) for (const t of spec.tests) {
      const file = spec.file;
      const parts = [t.projectId,file,...titles,spec.title];
      // Playwright preserves test.describe(() => ...) as an empty nested
      // title. Keep its exact position in the identity, never flatten it.
      if (parts.some((s,i)=>typeof s !== 'string' ||
          (!s.trim() && !(s==='' && i>2 && i<parts.length-1))) ||
          !/^[a-z0-9.-]+\.js$/.test(file) || titles[0] !== file ||
          !Number.isSafeInteger(spec.line) || spec.line < 1 ||
          !Array.isArray(t.annotations)) throw Error('Invalid discovery metadata');
      const id = createHash('sha256').update(JSON.stringify(parts)).digest('hex');
      if (result.has(id)) throw Error('Ambiguous case');
      const skip = t.annotations.some(a=>['skip','fixme'].includes(a.type)) || t.expectedStatus === 'skipped';
      const contract = {identity:spec.id,line:spec.line,column:spec.column,status:t.expectedStatus,
        timeout:t.timeout,tags:spec.tags,annotations:t.annotations.map(a=>a.type)};
      result.set(id,{file,skip,contract});
    }
    for (const child of suite.suites || []) visit(child,titles);
  }
  list.suites.forEach(s=>visit(s,[]));
  return result;
}

function audit(legacy,vite,read) {
  const a = inventory(legacy), b = inventory(vite);
  const summary = {legacy:a.size,vite:b.size,common:0,legacyOnly:0,viteOnly:0,
    changed:0,changedFields:{},declaredSkips:0,review:[],equivalenceProven:false};
  const files = new Set();
  for (const id of new Set([...a.keys(),...b.keys()])) {
    const left = a.get(id), right = b.get(id);
    files.add((left || right).file);
    if (left?.skip || right?.skip) summary.declaredSkips++;
    if (!left) summary.viteOnly++;
    else if (!right) summary.legacyOnly++;
    else {
      summary.common++;
      const drift=Object.keys(left.contract).filter(key=>
        JSON.stringify(left.contract[key])!==JSON.stringify(right.contract[key]));
      if (drift.length) summary.changed++;
      for (const key of drift) summary.changedFields[key]=(summary.changedFields[key]||0)+1;
    }
  }
  for (const file of [...files].sort()) {
    const hints=hintsFor(read(file));
    if (hints.length) summary.review.push({file,hints});
  }
  summary.expectedIds = analyze(legacy).rows.map(r=>r.id).sort();
  return summary;
}

const runtimePattern=/legacyDish|requireModular|trofiaRuntime|usesFrozenLegacyLoader|usesModularRuntime|debugFirestoreReadMetrics|\b876[56]\b|index\.legacy\.html|script\[src\*=["']app\.js/i;
function runtimeSpecific(source){
  return typeof source!=='string'||!source.trim()||runtimePattern.test(source);
}
function hintsFor(source) {
    if (typeof source !== 'string' || !source.trim()) throw Error('Missing source');
    const hints = [];
    for (const [kind,re] of [
      ['credentials',/test\.skip\(\s*!hasCredentials/g],
      ['skip',/test\.(?:skip|fixme)\((?!\s*!hasCredentials)/g],
      ['runtime',new RegExp(runtimePattern.source,'gi')],
      ['fixed-wait',/\.waitForTimeout\s*\(/g],
      ['reload',/\.reload\s*\(/g],
      ['context',/\.newContext\s*\(/g],
      ['serial',/describe\.serial|mode:\s*['"]serial['"]/g]
    ]) {
      const lines = [...new Set([...source.matchAll(re)].map(m=>source.slice(0,m.index).split('\n').length))];
      if (lines.length) hints.push({kind,lines});
    }
    return hints;
}

// Run in a trusted, already installed checkout. --list imports specs, but never runs their hooks.
if (require.main === module) {
  try {
    const cli = require.resolve('@playwright/test/cli',{paths:[process.cwd()]});
    const list = config => JSON.parse(execFileSync(process.execPath,[cli,'test','--config='+config,
      '--list','--reporter=json'],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16000000}));
    console.log(JSON.stringify(audit(list('playwright.config.js'),list('playwright.vite.config.js'),
      file=>readFileSync(resolve('tests/smoke',file),'utf8'))));
  } catch {
    console.error('Incomplete discovery; retain both suites.');
    process.exitCode = 1;
  }
}
// Rehearse a smaller legacy lane only. Never return an executable skip decision.
function retirementTrial(discovery,legacy,vite,reviewedSkips) {
  const retain = {mode:'retain-both'};
  try {
    const left = analyze(legacy), right = analyze(vite);
    if (!discovery.common || discovery.legacy !== discovery.common || discovery.vite !== discovery.common ||
        discovery.changed !== 0 || discovery.declaredSkips !== 0 ||
        left.globalErrors || right.globalErrors || left.rows.length !== discovery.common ||
        right.rows.length !== discovery.common || !Array.isArray(reviewedSkips)) return retain;
    if (!Array.isArray(discovery.expectedIds) || discovery.expectedIds.length!==discovery.common) return retain;
    const expected = new Set(discovery.expectedIds);
    if (!left.rows.every(row=>expected.delete(row.id))) return retain;
    const approved = new Set(reviewedSkips);
    const clean = new Set(right.rows.filter(r=>r.clean).map(r=>r.id));
    if (clean.size !== right.rows.length || approved.size !== reviewedSkips.length) return retain;
    for (const row of left.rows) {
      if (!clean.delete(row.id)) return retain;
      if (!row.clean && (row.status !== 'skipped' || row.outcomes.some(s=>s!=='skipped') ||
          !approved.delete(row.id))) return retain;
    }
    if (approved.size || clean.size) return retain;
    return {mode:'manual-review',preserve:['legacy-bootstrap','vite-full','csp','cutover']};
  } catch { return retain; }
}
// Reuse existing discovery, not another browser run. Only count source lines,
// never infer obsolescence or expose paths, credentials, titles or test data.
function maintenance(list,read){
  const files=new Set([...inventory(list).values()].map(row=>row.file));
  const totals={files:files.size};
  for(const file of files){
    for(const {kind,lines} of hintsFor(read(file)))
      totals[kind]=(totals[kind]||0)+lines.length;
  }
  return totals;
}
// Estimate the exposure of a smaller legacy lane. Not an executable selector:
// fixture side effects and shared helpers still require manual review.
function exposure(list,cases,read){
  const rows=inventory(list),ids=analyze(list).rows;
  const byId=new Map(cases.map(c=>[c.id,c]));
  if(byId.size!==cases.length||rows.size!==cases.length)throw Error('Incomplete timing data');
  const keep=new Map(),result={preserved:0,review:0,reviewCaseMs:0,retire:false};
  let index=0;
  for(const {file} of rows.values()){
    const sample=byId.get(ids[index++].id);
    if(!sample||!Number.isSafeInteger(sample.durationMs)||sample.durationMs<0||
       !['clean','other'].includes(sample.kind))throw Error('Invalid sample');
    if(!keep.has(file))keep.set(file,runtimeSpecific(read(file))||
      ['auth.setup.js','initial-loading.visual.spec.js','app-orchestration.spec.js','app.smoke.spec.js'].includes(file));
    if(keep.get(file)||sample.kind!=='clean')result.preserved++;
    else {result.review++;result.reviewCaseMs+=sample.durationMs;}
  }
  if(!Number.isSafeInteger(result.reviewCaseMs))throw Error('Invalid total');
  return result;
}
// Triage only. Scan local CommonJS dependencies without executing helpers.
// A shared import is not proof that the platform-specific branch executed.
function reviewCases(list,cases,read){
  const expected=exposure(list,cases,read);
  const entries=[...inventory(list).values()],samples=new Map(cases.map(c=>[c.id,c]));
  const sources=new Map();
  function source(file){
    if(!sources.has(file))sources.set(file,read(file));
    return sources.get(file);
  }
  function dependencies(file,seen){
    if(seen.has(file))return;
    seen.add(file);
    const text=source(file);
    if(/\brequire\s*\(\s*[^'"\s]|\bimport\s*\(/.test(text))seen.add('?');
    for(const [,name] of text.matchAll(/\brequire\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g)){
      if(name==='../../firebase-config-internal.js'){seen.add('firebase-config-internal.js (root)');continue;}
      if(!/^\.\/[a-z0-9.-]+$/.test(name)){seen.add('?');continue;}
      const child=name.slice(2)+(/\.(c?js)$/.test(name)?'':'.js');
      try{dependencies(child,seen);}catch{seen.delete(child);seen.add('?');}
    }
  }
  const result=[];
  for(const [i,row] of analyze(list).rows.entries()){
    const {file}=entries[i],sample=samples.get(row.id);
    if(sample.kind!=='clean'||runtimeSpecific(source(file))||
       ['auth.setup.js','initial-loading.visual.spec.js','app-orchestration.spec.js','app.smoke.spec.js'].includes(file))continue;
    const deps=new Set();
    dependencies(file,deps);
    deps.delete(file);
    const indirect=[...deps].filter(d=>d==='?'||d.endsWith(' (root)')||runtimeSpecific(source(d))).sort();
    result.push({id:row.id,file,project:row.project,caseMs:sample.durationMs,indirect});
  }
  if(result.length!==expected.review||result.reduce((n,r)=>n+r.caseMs,0)!==expected.reviewCaseMs)
    throw Error('Partial case review');
  return result;
}
module.exports = {audit,retirementTrial,maintenance,runtimeSpecific,exposure,reviewCases};
