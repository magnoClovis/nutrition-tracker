'use strict';
// Diagnostic only. Never log step titles, selectors, arguments or assertion values.
const path=require('node:path');
const {createHash}=require('node:crypto');
const hash=parts=>createHash('sha256').update(JSON.stringify(parts)).digest('hex');
const check=ok=>{if(!ok)throw Error('Incomplete assertion sample');};
const marker='CI_OPT_ASSERTIONS ';
// Separate diagnostic only. Playwright interleaves page.evaluate steps
// and matcher attempts. Require identical reads and a clean terminal.
function pollSample(test,result,root){
  function normalize(steps){
    return steps.map(step=>{
      const children=step.steps||[];
      if(step.category==='expect' && /^Expect "poll /.test(step.title) &&
          !step.error && children.length>1){
        const last=children.at(-1);
        const same=child=>child.category==='expect'&&!child.steps?.length && child.title===last.title &&
          child.location?.file===last.location?.file && child.location?.line===last.location?.line &&
          child.location?.column===last.location?.column;
        const reads=[], attempts=[];
        let valid=true;
        for(const c of children){
          if(c.category==='pw:api'&&c.title==='Evaluate'&&!c.steps?.length&&!c.error&&
              c.location?.file&&Number.isSafeInteger(c.location.line)&&c.location.line>0&&
              Number.isSafeInteger(c.location.column)&&c.location.column>0){
            reads.push([c.location.file,c.location.line,c.location.column]);
          }else if(same(c)){
            attempts.push({reads:JSON.stringify(reads),failed:!!c.error});
            reads.length=0;
          }else {valid=false;break;}
        }
        if(valid&&!reads.length&&attempts.length>1&&!last.error&&same(last)&&
            attempts.slice(0,-1).every(a=>a.failed&&a.reads===attempts.at(-1).reads))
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
function compare(left,right,count,inspect=()=>{},control=false){
  check(Number.isSafeInteger(count)&&count>0);
  function parse(log){
    const rows=new Map(),polls=new Map();
    for(const line of log.split(/\r?\n/)){
      const bare=line.replace(/^[\dT:.Z-]+ /,'');
      const poll='CI_OPT_POLL_CONTROL ';
      const prefix=control&&bare.startsWith(poll)?poll:marker;
      if(!bare.startsWith(prefix))continue;
      const pair=JSON.parse(bare.slice(prefix.length));
      check(Array.isArray(pair)&&pair.length===2);
      const [id,value]=pair;
      const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
      const target=prefix===marker?rows:polls;
      check(digest(id)&&(value===null||digest(value))&&!target.has(id));
      target.set(id,value);
    }
    check(rows.size===count);
    for(const [id,value] of polls){
      check(rows.get(id)===null&&value!==null);
      rows.set(id,value);
    }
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
function assertionIndex(list){
  const {rows,globalErrors}=require('./ci-smoke-report.cjs').analyze(list);
  check(!globalErrors&&rows.every(row=>!row.outcomes.length));
  const index=new Map();
  let cursor=0;
  function visit(s,parents=[]){
    const path=[...parents,s.title].filter(Boolean);
    for(const spec of s.specs)for(const test of spec.tests){
      const row=rows[cursor++],p=test.projectId;
      if(p==='auth-setup')continue;
      check(['desktop-chromium','mobile-chromium'].includes(p));
      const id=hash([p,[spec.file,spec.line,spec.column],['',p,...path,spec.title]]);
      check(!index.has(id));
      index.set(id,{id:row.id,file:spec.file,line:spec.line,project:p,title:spec.title});
    }
    for(const child of s.suites||[])visit(child,path);
  }
  list.suites.forEach(s=>visit(s));
  return index;
}
// Diagnostic only. Reviewed skips are not equivalent assertions.
function auditMinimum(list,minimum,legacy,vite,locations=require('./ci-auth-parity.cjs').locations()){
  const index=assertionIndex(list),subset=assertionIndex(minimum);
  for(const [id,row] of subset)check(index.get(id)?.id===row.id);
  const exceptions=new Set();
  for(const [key,value] of locations)if(value.reason)
    for(const project of ['desktop-chromium','mobile-chromium'])exceptions.add(project+':'+key);
  let retained=0,reviewed=0,outside=0;
  const summary=compare(legacy,vite,index.size,(id,kind)=>{
    const row=index.get(id);
    check(row);
    const key=row.file+':'+row.line;
    if(kind==='different'&&subset.has(id))retained++;
    else if(kind==='unverified'&&locations.get(key)?.title===row.title&&
        exceptions.delete(row.project+':'+key))reviewed++;
    else if(kind!=='matched')outside++;
  },true);
  return {...summary,retained,reviewed,outside,unconfirmed:exceptions.size};
}
function prioritize(list,review,legacy,vite){
  const index=assertionIndex(list),seen=new Set();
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
// Diagnostic only. Compare the same IDs in both trees, not just totals.
function cohort(pr,main,count){
  const index=(pair,control)=>{
    const kinds=new Map();
    compare(pair[0],pair[1],count,(id,kind)=>kinds.set(id,kind),control);
    return kinds;
  };
  const before=index(pr,false),after=index(main,false);
  const beforeControl=index(pr,true),afterControl=index(main,true);
  const result={matched:0,different:0,pollMatched:0,pollDifferent:0,unverified:0,changed:0,retire:false};
  for(const [id,kind] of before){
    check(after.has(id));
    const controlled=beforeControl.get(id);
    if(kind!==after.get(id)||controlled!==afterControl.get(id))result.changed++;
    else if(kind!=='unverified')result[kind]++;
    else if(controlled==='matched')result.pollMatched++;
    else if(controlled==='different')result.pollDifferent++;
    else result.unverified++;
  }
  return result;
}
module.exports={sample,compare,marker,prioritize,pollSample,cohort,auditMinimum};
