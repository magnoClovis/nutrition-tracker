'use strict';
const {execFileSync} = require('node:child_process');
const {readFileSync} = require('node:fs');
const {argumentsFor} = require('./ci-focused.js');
const {audit,retirementTrial} = require('./ci-legacy-review.cjs');
const {analyze} = require('./ci-smoke-report.cjs');

const specs=['initial-loading','registration-progressive'].map(s=>'tests/smoke/'+s+'.visual.spec.js');
function run(suite,list) {
  const args=argumentsFor(suite,specs,undefined,4);
  if (!args.includes('--no-deps')) throw Error('Not a public suite');
  const env={...process.env,TROFIA_PUBLIC_SMOKE:'1'};
  for (const k of Object.keys(env)) if (/NUTRITION_TEST|APPCHECK|APP_CHECK|PLAYWRIGHT_JSON/i.test(k)) delete env[k];
  return JSON.parse(execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),
    ...args,'--reporter=json',...(list?['--list']:[])],
    {env,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16000000}));
}
function parity(read=run) {
  const discovery=audit(read('legacy',true),read('vite',true),file=>readFileSync('tests/smoke/'+file,'utf8'));
  if (discovery.common!==26 || discovery.changed || discovery.declaredSkips ||
      discovery.legacyOnly || discovery.viteOnly) throw Error('Inventory mismatch');
  const legacy=read('legacy',false), vite=read('vite',false);
  const trial=retirementTrial(discovery,legacy,vite,[]);
  if (trial.mode!=='manual-review') throw Error('Execution mismatch');
  const stats=(report,suite)=>{
    if (report.config.metadata.trofiaRuntime!==suite || report.config.workers!==4 ||
        !Number.isFinite(report.stats.duration) || report.stats.duration<=0) throw Error('Environment mismatch');
    const rows=analyze(report).rows;
    return {passed:rows.length,elapsedMs:Math.round(report.stats.duration),
      caseMs:rows.reduce((n,r)=>n+r.durationMs,0)};
  };
  return {scope:'public-only',legacy:stats(legacy,'legacy'),vite:stats(vite,'vite'),
    matched:discovery.common,retire:false,savingsMs:null};
}
if (require.main===module) {
  try { console.log(JSON.stringify(parity())); }
  catch { console.error('Public parity unconfirmed. Keep both suites.'); process.exitCode=1; }
}
module.exports={parity};
