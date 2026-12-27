'use strict';
const {isDeepStrictEqual} = require('node:util');
const {batch,waves,fullDue,superseded,cacheKey} = require('./ci-operations.cjs');
const {alerts} = require('./ci-efficiency.cjs');
const day = 86400000;
const positive = n => Number.isSafeInteger(n) && n > 0;

// Main history only. Merge identities are deduplicated; ambiguous evidence is not a waiver.
function periodic(context,history) {
  const {now} = context;
  const fallback = {due:true,action:'review'};
  if (!positive(now) || !Array.isArray(history) || context.complete !== true) return fallback;
  let last = 0, technicalMerges = 0;
  const merged = new Map();
  for (const entry of history) {
    if (!positive(entry?.at) || entry.at > now || entry.branch !== 'main' ||
        typeof entry.sha !== 'string' || !/^[a-f0-9]{40}$/.test(entry.sha)) return fallback;
    if (entry.type === 'merge') {
      if (typeof entry.technical !== 'boolean') return fallback;
      if (merged.has(entry.sha)) {
        if (!isDeepStrictEqual(entry,merged.get(entry.sha))) return fallback;
        continue;
      }
      merged.set(entry.sha,entry);
      if (entry.technical && now-entry.at < 15*day) technicalMerges++;
    } else if (entry.type === 'validation') {
      if (entry.integral === true && entry.verified === true && entry.conclusion === 'success')
        last = Math.max(last,entry.at);
    } else return fallback;
  }
  const due = fullDue({...context,last,technicalMerges});
  return {due,technicalMerges,action:!due?'wait':context.free===true?'propose-full':'defer'};
}

// Inventory only. The caller must attest cumulative scope and ancestry from
// the trusted planner. No cross-PR comparison or inferred coverage from age.
function obsoleteDrafts(runs,covered) {
  if (!Array.isArray(runs) || typeof covered !== 'function') return [];
  const index = new Map();
  for (const run of runs) {
    if (!positive(run?.id) || index.has(run.id)) return [];
    index.set(run.id,run);
  }
  const candidates = [];
  for (const old of runs) {
    if (old.state !== 'queued') continue;
    const successors = runs.filter(next=>superseded(old,{...next,coversPrevious:true}))
      .sort((a,b)=>b.sequence-a.sequence);
    if (!successors.length || successors[0].sequence===successors[1]?.sequence) continue;
    const next = successors[0];
    try {
      if (covered(old.id,old.sha,next.id,next.sha) === true)
        candidates.push({review:old.id,replacedBy:next.id});
    } catch { /* Missing evidence leaves the draft alone. */ }
  }
  return candidates;
}

// No cancellation endpoint: a queued job can start between two observations.
function replacement(oldId,nextId,read) {
  if (!positive(oldId) || !positive(nextId) || oldId===nextId) return null;
  try {
    const check = () => {
      const old = structuredClone(read(oldId)), next = structuredClone(read(nextId));
      if (old.id !== oldId || next.id !== nextId || !superseded(old,next)) return null;
      return {old,next};
    };
    const first = check();
    return first && isDeepStrictEqual(first,check()) ? {review:oldId,replacedBy:nextId} : null;
  } catch { return null; }
}

// Never restore a browser from an untrusted source. Keep npm ci and installation verification.
function cacheTrial(input,samples) {
  const key = cacheKey(input);
  if (!key || input.scope !== 'trusted' || input.kind !== 'chromium' ||
      !Array.isArray(samples) || samples.length < 3) return null;
  const seen = new Set(), deltas = [];
  for (const s of samples) {
    if (!s || s.key!==key || !positive(s.run) || seen.has(s.run) || s.verified!==true ||
        ![s.downloadMs,s.restoreMs,s.verifyMs].every(positive)) return null;
    seen.add(s.run);
    deltas.push(s.downloadMs-s.restoreMs-s.verifyMs);
  }
  deltas.sort((a,b)=>a-b);
  const medianMs = deltas[Math.floor((deltas.length-1)/2)];
  return {medianMs,trial:medianMs>0};
}

// Local rehearsal. No secrets: resources are opaque IDs supplied by an isolated adapter.
async function dispatch(groups,workers,adapter) {
  const plan = structuredClone(groups);
  if (!waves(plan,workers)) return {status:'invalid'};
  for (const g of plan) {
    if (g.authenticated === false) {
      if(g.isolation!=null)return {status:'invalid'};
      continue;
    }
    const ids = ['account','port','directory','fixture'].map(key=>g.isolation?.[key]);
    if (g.authenticated !== true || new Set(ids).size!==4 || !ids.every(id=>g.resources.includes(id)) ||
        new Set(g.resources).size!==g.resources.length)
      return {status:'invalid'};
  }
  const pending = new Map(plan.map(g=>[g.id,g]));
  const completed = [];
  while (pending.size) {
    const ready = [...pending.values()].filter(g=>g.requires.every(id=>!pending.has(id)));
    const held = [], resources = new Set();
    let shared = false;
    try {
      while (held.length < workers) {
        const [id] = batch(ready.filter(g=>!(shared && g.scope==='shared') &&
          !g.resources.some(r=>resources.has(r))),1);
        if (!id) break;
        const group = pending.get(id);
        const release = await adapter.acquire(id,[...group.resources]);
        if (typeof release !== 'function') return {status:'blocked',completed};
        held.push({id,release});
        shared ||= group.scope==='shared';
        group.resources.forEach(r=>resources.add(r));
      }
      if (!held.length) return {status:'blocked',completed};
      const results = await Promise.allSettled(held.map(async ({id})=>adapter.run(id)));
      if (!results.every(r=>r.status==='fulfilled' && r.value===true)) return {status:'failed',completed};
      for (const {id} of held) { pending.delete(id); completed.push(id); }
    } finally {
      const released = await Promise.allSettled(held.map(async h=>h.release()));
      if (released.some(r=>r.status!=='fulfilled' || r.value!==true)) throw Error('Unconfirmed release');
    }
  }
  return {status:'review',completed};
}

// Sandbox only: exercise the real local lock protocol, never the default
// account lock or remote lease. Every rehearsal owns a fresh private root.
function rehearsalLocks(){
  const fs=require('node:fs'),path=require('node:path');
  const {acquireLocalLock,releaseLocalLock}=require('../tests/smoke/authenticated-suite-coordinator');
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'trofia-ci-isolation-'));
  const keys=new Set();
  let closed=false;
  function acquire(id,resources){
    if(closed||!Array.isArray(resources)||!resources.length||
       !resources.every(k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k))||
       new Set(resources).size!==resources.length)throw Error('Invalid rehearsal');
    const locks=[];
    function release(){
      for(const lock of locks.reverse()){
        releaseLocalLock(lock);
        if(fs.existsSync(lock.lockPath))throw Error('Unconfirmed rehearsal release');
      }
      locks.length=0;
      return true;
    }
    try{
      for(const key of [...resources].sort()){
        keys.add(key);
        locks.push(acquireLocalLock({env:{LOCALAPPDATA:path.join(root,key)}}));
      }
      return release;
    }catch(error){
      release();
      if(error.code==='authenticated-smoke-local-run-active')return null;
      throw error;
    }
  }
  function close(){
    if(closed)return;
    for(const key of keys){
      const folder=path.join(root,key);
      fs.rmdirSync(path.join(folder,'Trofia'));
      fs.rmdirSync(folder);
      keys.delete(key);
    }
    fs.rmdirSync(root);
    closed=true;
  }
  return {acquire,close};
}
module.exports = {periodic,obsoleteDrafts,replacement,cacheTrial,alerts,dispatch,rehearsalLocks};
