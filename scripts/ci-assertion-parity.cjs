'use strict';
// Diagnostic only. Never log step titles, selectors, arguments or assertion values.
const path=require('node:path');
const {createHash}=require('node:crypto');
const hash=parts=>createHash('sha256').update(JSON.stringify(parts)).digest('hex');
const check=ok=>{if(!ok)throw Error('Incomplete assertion sample');};
const marker='CI_OPT_ASSERTIONS ';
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
function compare(left,right,count){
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
    if(!value||!b.get(id))summary.unverified++;
    else if(value===b.get(id))summary.matched++;
    else summary.different++;
  }
  return summary;
}
module.exports={sample,compare,marker};
