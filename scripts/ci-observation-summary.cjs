'use strict';
// Input: the log of ONE observation step, not the entire workflow.
// Never echo untrusted log lines or treat them as receipts.
function summarize(log,runtime) {
  const unavailable={mode:'unavailable',reuse:false};
  if(typeof log!=='string'||log.length>1000000||!['legacy','vite'].includes(runtime))return unavailable;
  const lines=log.split(/\r?\n/).filter(line=>/^(?:[\dT:.Z-]+\s+)?CI_OPT_OBSERVATION /.test(line));
  if(lines.length!==1||lines[0].length>4096)return unavailable;
  try {
    const item=JSON.parse(lines[0].split('CI_OPT_OBSERVATION ')[1]);
    const {expected,observed,clean,missing,pending,globalErrors}=item;
    if(item.version!==2||item.runtime!==runtime||item.trusted!==false||
       ![expected,observed,clean,missing,pending,globalErrors].every(n=>Number.isSafeInteger(n)&&n>=0)||
       !observed||clean>observed||expected-observed!==missing||expected-clean!==pending||
       item.allClean!==(pending===0&&globalErrors===0))return unavailable;
    return {mode:'diagnostic',runtime,expected,observed,clean,missing,pending,globalErrors,reuse:false};
  }catch{return unavailable;}
}
// gh run view --log prefixes every line with job and step, separated by tabs.
function fromJob(log,runtime){
  if(typeof log!=='string'||!['legacy','vite'].includes(runtime))return summarize('',runtime);
  const job=runtime==='vite'?'Vite Playwright and CSP':'Preflight, unit and legacy Playwright';
  const step='Observe '+(runtime==='vite'?'Vite':'legacy')+' smoke evidence (advisory)';
  const prefix=job+'\t'+step+'\t';
  const lines=log.split(/\r?\n/).filter(line=>line.startsWith(prefix));
  return summarize(lines.map(line=>line.slice(prefix.length)).join('\n'),runtime);
}
if(require.main===module){
  const [id,runtime]=process.argv.slice(2);
  let result={mode:'unavailable',reuse:false};
  try{
    if(/^[1-9]\d{0,15}$/.test(id)&&['legacy','vite'].includes(runtime)){
      const log=require('node:child_process').execFileSync('gh',['run','view','--job',id,'--log'],
        {encoding:'utf8',timeout:30000,maxBuffer:32000000,stdio:['ignore','pipe','pipe']});
      result=fromJob(log,runtime);
    }
  }catch{ /* no raw diagnostics */ }
  console.log(JSON.stringify(result));
  if(result.mode==='unavailable')process.exitCode=1;
}
module.exports={summarize,fromJob};
