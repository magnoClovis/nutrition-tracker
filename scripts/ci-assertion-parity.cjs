'use strict';
// Diagnostic only. Never log step titles, selectors, arguments or assertion values.
const path=require('node:path');
const {createHash}=require('node:crypto');
const hash=parts=>createHash('sha256').update(JSON.stringify(parts)).digest('hex');
const check=ok=>{if(!ok)throw Error('Incomplete assertion sample');};
const marker='CI_OPT_ASSERTIONS ';
// Separate diagnostic only. Collapse a repeated direct leaf of a successful
// poll if every failed attempt points to the exact final assertion.
function pollSample(test,result,root){
  function normalize(steps){
    return steps.map(step=>{
      const children=step.steps||[];
      if(step.category==='expect' && /^Expect "poll /.test(step.title) &&
          !step.error && children.length>1){
        const last=children.at(-1);
        const same=child=>child.category==='expect'&&!child.steps?.length &&
          child.location?.file===last.location?.file && child.location?.line===last.location?.line &&
          child.location?.column===last.location?.column;
        if(!last.error && same(last) && children.slice(0,-1).every(c=>c.error&&same(c)))
          return {...step,steps:[last]};
      }
      return {...step,steps:normalize(children)};
    });
  }
  return sample(test,{...result,steps:normalize(result.steps)},root);
}
function sample(test,result,root,diagnose=()=>{}){
  const project=test.parent.project().name;
  if(!['desktop-chromium','mobile-chromium'].includes(project))return;
  const sequence=[];
  const gaps=new Set();
  function location(loc){
    if(!loc?.file||!path.isAbsolute(loc.file)||!Number.isSafeInteger(loc.line)||loc.line<=0||
        !Number.isSafeInteger(loc.column)||loc.column<=0)return null;
    const file=path.relative(root,loc.file).replaceAll('\\','/');
    return /^[\w.-]+\.(?:c?js)$/.test(file)?[file,loc.line,loc.column]:null;
  }
  function visit(steps,inPoll=false){
    for(const step of steps){
      if(step.category==='expect'){
        const point=location(step.location);
        if(!point)gaps.add(inPoll?'poll-location':'location');
        if(step.error)gaps.add(inPoll?'poll-attempt':'assertion-error');
        if(point&&!step.error)sequence.push(point);
      }
      visit(step.steps||[],inPoll||(step.category==='expect'&&/^Expect "poll /.test(step.title)));
    }
  }
  visit(result.steps);
  const clean=result.status==='passed'&&test.expectedStatus==='passed'&&!result.retry&&!result.errors.length;
  const point=location(test.location);
  check(point);
  const id=hash([project,point,test.titlePath()]);
  if(!clean)gaps.add(result.status==='skipped'?'skipped':'unclean');
  if(!sequence.length)gaps.add('empty');
  if(gaps.size)diagnose([id,[...gaps].sort()]);
  return [id,gaps.size?null:hash(sequence)];
}
function compare(left,right,count,inspect=()=>{}){
  check(Number.isSafeInteger(count)&&count>0);
  function parse(log){
    const rows=new Map();
    for(const line of log.split(/\r?\n/)){
      const bare=line.replace(/^[\dT:.Z-]+ /,'');
      if(!bare.startsWith(marker))continue;
      const pair=JSON.parse(bare.slice(marker.length));
      check(Array.isArray(pair)&&pair.length===2);
      const [id,value]=pair;
      const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
      check(digest(id)&&(value===null||digest(value))&&!rows.has(id));
      rows.set(id,value);
    }
    check(rows.size===count);
    return rows;
  }
  const a=parse(left),b=parse(right);
  const summary={matched:0,different:0,unverified:0,retire:false};
  for(const [id,value] of a){
    check(b.has(id));
    const kind=!value||!b.get(id)?'unverified':value===b.get(id)?'matched':'different';
    summary[kind]++;
    inspect(id,kind);
  }
  return summary;
}
// Crosswalk the reporter identity with the compact duration identity. Never
// join on titles alone: themes, projects and anonymous groups can repeat.
function prioritize(list,review,legacy,vite){
  const {rows,globalErrors}=require('./ci-smoke-report.cjs').analyze(list);
  check(!globalErrors&&rows.every(row=>!row.outcomes.length));
  const index=new Map(),seen=new Set();
  let cursor=0;
  function visit(s,parents=[]){
    const path=[...parents,s.title].filter(Boolean);
    for(const spec of s.specs)for(const test of spec.tests){
      const row=rows[cursor++],p=test.projectId;
      if(p==='auth-setup')continue;
      check(['desktop-chromium','mobile-chromium'].includes(p));
      const id=hash([p,[spec.file,spec.line,spec.column],['',p,...path,spec.title]]);
      check(!index.has(id));
      index.set(id,{id:row.id,file:spec.file});
    }
    for(const child of s.suites||[])visit(child,path);
  }
  list.suites.forEach(s=>visit(s));
  const kinds=new Map();
  compare(legacy,vite,index.size,(id,kind)=>{
    const row=index.get(id);
    check(row);
    kinds.set(row.id,{kind,file:row.file});
  });
  const groups=new Map();
  for(const row of review){
    const result=kinds.get(row.id);
    check(result&&result.file===row.file&&!seen.has(row.id)&&
      Number.isSafeInteger(row.caseMs)&&row.caseMs>=0&&Array.isArray(row.indirect));
    seen.add(row.id);
    const bucket=result.kind!=='matched'?result.kind:row.indirect.length?'indirect':'direct';
    const group=groups.get(bucket)||{bucket,cases:0,caseMs:0};
    group.cases++;
    group.caseMs+=row.caseMs;
    check(Number.isSafeInteger(group.caseMs));
    groups.set(bucket,group);
  }
  return {groups:[...groups.values()].sort((a,b)=>b.caseMs-a.caseMs),retire:false};
}
module.exports={sample,compare,marker,prioritize,pollSample};
