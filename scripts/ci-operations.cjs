'use strict';
const {createHash} = require('node:crypto');
const valid = n => Number.isSafeInteger(n) && n >= 0;
const digest = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);

// A pure recommendation, not an API call. Never cancel a job using the shared lease.
function superseded(old, next) {
  const keys = ['repo','branch','workflow','pr'];
  return [old,next].every(r => r?.event === 'pull_request' && r.draft === true &&
    r.internal === true && r.scope === 'public' && r.hasLease === false &&
    r.cleanupPending === false && valid(r.sequence) && typeof r.sha === 'string' &&
    /^[a-f0-9]{40}$/.test(r.sha) && Number.isSafeInteger(r.pr) && r.pr > 0) &&
    keys.every(k => old[k] === next[k] && (k === 'pr' || (typeof old[k] === 'string' && old[k].trim()))) &&
    old.state === 'queued' && ['queued','in_progress'].includes(next.state) &&
    next.coversPrevious === true && next.sequence > old.sequence && old.sha !== next.sha;
}

function cacheKey(input) {
  if (!input || !['npm','chromium'].includes(input.kind) ||
      !['trusted','untrusted'].includes(input.scope) || !digest(input.lockDigest)) return null;
  const fields = ['repo','os','arch','node','npm','playwright','revision','installDigest'];
  if (!digest(input.installDigest) || fields.some(k => typeof input[k] !== 'string' || !input[k].trim())) return null;
  const hash = createHash('sha256').update(JSON.stringify(fields.map(k => input[k]).concat(input.lockDigest))).digest('hex');
  return ['ci-v1',input.scope,input.kind,hash].join('-');
}

// A release or incident always wins. Ten technical merges in 15 days is a proposed threshold.
function fullDue({now,last,technicalMerges,critical,release,incident}) {
  if (![critical,release,incident].every(v => v === false) || !valid(now) || !valid(last) ||
      !last || last > now || !valid(technicalMerges)) return true;
  return now-last >= (technicalMerges >= 10 ? 15 : 30)*86400000;
}

// Schedule independent, ready *groups* only. The caller retains ordered members.
function batch(groups, workers) {
  if (!Array.isArray(groups) || !valid(workers) || !workers || workers > 4) return null;
  const seen = new Set();
  for (const g of groups) {
    if (!digest(g?.id) || seen.has(g.id) || !valid(g.failures) || !valid(g.durationMs) ||
        typeof g.affected !== 'boolean' || typeof g.ready !== 'boolean' ||
        !['isolated','shared'].includes(g.scope)) return null;
    seen.add(g.id);
  }
  const ready = groups.filter(g => g.ready).sort((a,b) => b.affected-a.affected ||
    b.failures-a.failures || b.durationMs-a.durationMs || a.id.localeCompare(b.id));
  const result = [];
  let shared = false;
  for (const g of ready) {
    if (g.scope === 'shared') {
      if (shared) continue;
      shared = true;
    }
    result.push(g.id);
    if (result.length === workers) break;
  }
  return result;
}

// Offline estimate only: the next wave assumes all previous groups succeeded.
// Each group is atomic. Two groups must not claim the same exclusive resource.
function waves(groups, workers) {
  if (!Array.isArray(groups) || !groups.length || !batch(groups,workers)) return null;
  const pending = new Map(groups.map(g=>[g.id,g]));
  for (const g of groups) {
    if (!g.ready || !Array.isArray(g.requires) || !Array.isArray(g.resources) ||
        new Set(g.requires).size !== g.requires.length ||
        g.requires.some(id=>!pending.has(id)) || !g.resources.every(digest) ||
        !g.resources.length) return null;
  }
  const result = [];
  while (pending.size) {
    const available = [...pending.values()].filter(g=>g.requires.every(id=>!pending.has(id)));
    const occupied = new Set(), ids = [];
    let shared = false;
    while (ids.length < workers) {
      const candidates = available.filter(g=>!(shared && g.scope === 'shared') &&
        !g.resources.some(id=>occupied.has(id)));
      const [id] = batch(candidates,1);
      if (!id) break;
      const group = pending.get(id);
      ids.push(id);
      group.resources.forEach(r=>occupied.add(r));
      shared ||= group.scope === 'shared';
    }
    if (!ids.length) return null;
    ids.forEach(id=>pending.delete(id));
    result.push(ids);
  }
  return result;
}

// Never authorizes publishing. Only a trusted external verifier can supply
// the PR association, verified receipt and the current base/environment.
function postMerge(target, trustedLookup) {
  const fallback = {mode:'full', publish:false};
  // Only an independent adapter may provide evidence. JSON flags are not authority.
  if (typeof trustedLookup !== 'function' || typeof target?.merge !== 'string' ||
      !/^[a-f0-9]{40}$/.test(target.merge)) return fallback;
  let proof;
  try { proof = trustedLookup(target.merge); } catch { return fallback; }
  const receipt = proof?.receipt;
  if (proof?.merge !== target.merge || proof?.base !== target.base ||
      proof?.head !== target.head || proof?.tree !== target.tree ||
      proof?.pr !== target.pr || proof?.repository !== target.repository ||
      typeof target.repository !== 'string' || !target.repository.trim() ||
      receipt?.repository !== target.repository) return fallback;
  if (target?.event !== 'push' || target.branch !== 'main' || target.due !== false ||
      receipt?.verified !== true || receipt.integral !== true || receipt.conclusion !== 'success' ||
      receipt.event !== 'pull_request' || !Number.isSafeInteger(target.pr) ||
      target.pr <= 0 || target.pr !== receipt.pr || target.trustedMerge !== true) return fallback;
  for (const field of ['tree','base','head']) {
    if (typeof target[field] !== 'string' || !/^[0-9a-f]{40}$/.test(target[field]) ||
        target[field] !== receipt[field]) return fallback;
  }
  for (const field of ['environment','workflow','dependencies','suite','buildInputs']) {
    if (!digest(target[field]) || target[field] !== receipt[field]) return fallback;
  }
  return {mode:'integration-candidate', publish:false};
}

module.exports = {superseded,cacheKey,fullDue,batch,waves,postMerge};
