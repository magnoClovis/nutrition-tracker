'use strict';
const {analyze}=require('./ci-smoke-report.cjs');
const check=value=>{if(!value)throw Error('Incomplete temporal evidence');};
function timing(report){
  const runtime=report.config.metadata.trofiaRuntime;
  check(['legacy','vite'].includes(runtime));
  const {rows,globalErrors}=analyze(report);
  check(!globalErrors);
  const projects=new Map();
  let index=0,mode;
  function collect(suite){
    for(const spec of suite.specs)for(const test of spec.tests){
      const row=rows[index++];
      if(spec.file!=='temporal-field.visual.spec.js'||
        spec.title!=='takes every visible label from the selected app language')continue;
      const key=test.projectId;
      check(row.clean&&['desktop-chromium','mobile-chromium'].includes(key)&&!projects.has(key));
      const data=test.annotations.filter(a=>a.type==='temporal-preparation').map(a=>JSON.parse(a.description));
      check(data.length===4);
      mode??=data[0].mode;
      check(['baseline','reduced'].includes(mode));
      const phases=data.map((a,i)=>{
        check(a.mode===mode&&a.phase===['open','pt','en','es'][i]&&Number.isSafeInteger(a.ms)&&a.ms>=0);
        return a.ms;
      });
      const preparationMs=phases.reduce((a,b)=>a+b,0);
      check(Number.isSafeInteger(preparationMs)&&preparationMs<=row.durationMs+4);
      projects.set(key,{id:row.id,phases,preparationMs,caseMs:row.durationMs});
    }
    for(const child of suite.suites||[])collect(child);
  }
  report.suites.forEach(collect);
  check(projects.size===2);
  return {runtime,mode,projects:Object.fromEntries(projects)};
}
function compare(before,after){
  const a=timing(before),b=timing(after);
  check(a.runtime===b.runtime&&a.mode==='baseline'&&b.mode==='reduced');
  const projects={};
  for(const [name,left] of Object.entries(a.projects)){
    const right=b.projects[name];
    check(left.id===right.id);
    projects[name]={preparationMs:[left.preparationMs,right.preparationMs],
      caseMs:[left.caseMs,right.caseMs]};
  }
  return {runtime:a.runtime,projects,savingsMs:null};
}
if(require.main===module){
  try{
    const nav=process.argv[2]==='--navigation';
    check(process.argv.length===(nav?5:4));
    console.log(JSON.stringify((nav?compareNavigation:compare)(...process.argv.slice(nav?3:2).map(f=>
      JSON.parse(require('node:fs').readFileSync(f,'utf8'))))));
  }catch{console.error('Temporal comparison unavailable');process.exitCode=1;}
}
function navigation(report){
  const {rows,globalErrors}=analyze(report);
  const runtime=report.config.metadata.trofiaRuntime;
  check(!globalErrors&&['legacy','vite'].includes(runtime));
  const selected=new Map();
  let index=0,mode;
  function visit(s){
    for(const spec of s.specs)for(const test of spec.tests){
      const row=rows[index++];
      if(spec.file!=='app.smoke.spec.js'||!/^opens the (diary|foods|week|metrics) tab in (Portuguese|English|Spanish)$/.test(spec.title))continue;
      const key=test.projectId+':'+spec.title;
      check(row.clean&&['desktop-chromium','mobile-chromium'].includes(test.projectId)&&!selected.has(key));
      const notes=test.annotations.filter(x=>x.type==='navigation-open');
      check(notes.length===1);
      const data=JSON.parse(notes[0].description);
      mode??=data.mode;
      check(['baseline','reduced'].includes(mode)&&data.mode===mode&&Number.isSafeInteger(data.ms)&&
        data.ms>=0&&data.ms<=row.durationMs+1);
      selected.set(key,{id:row.id,ms:data.ms,duration:row.durationMs});
    }
    for(const child of s.suites||[])visit(child);
  }
  report.suites.forEach(visit);
  check(selected.size===24);
  return {runtime,mode,selected};
}
function compareNavigation(before,after){
  const a=navigation(before),b=navigation(after);
  check(a.runtime===b.runtime&&a.mode==='baseline'&&b.mode==='reduced');
  const projects={};
  for(const [key,left] of a.selected){
    const right=b.selected.get(key);
    check(right?.id===left.id);
    const group=projects[key.split(':')[0]]??={cases:0,openMs:[0,0],caseMs:[0,0]};
    group.cases++;
    group.openMs[0]+=left.ms;group.openMs[1]+=right.ms;
    group.caseMs[0]+=left.duration;group.caseMs[1]+=right.duration;
    check([...group.openMs,...group.caseMs].every(Number.isSafeInteger));
  }
  return {runtime:a.runtime,projects,savingsMs:null};
}
module.exports={timing,compare,compareNavigation};
