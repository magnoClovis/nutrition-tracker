'use strict';
// A focused draft never grants approval. Ignore a superseded head only
// before entering the test process. Never kill a lease or cancel a run.
function current(event,live,repo){
  const old=event.pull_request;
  if(!old?.draft||!Number.isSafeInteger(old.number)||old.number<=0||
     old.number!==live.number||old.base.ref!=='main'||live.base.ref!=='main'||
     ![old.head,old.base,live.head,live.base].every(ref=>ref.repo.full_name===repo&&/^[a-f0-9]{40}$/.test(ref.sha))||
     live.head.ref!==old.head.ref||!['open','closed'].includes(live.state))return true;
  return live.state==='open'&&old.head.sha===live.head.sha;
}
if(require.main===module){
  const fs=require('node:fs');
  let run=true;
  try{
    const event=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
    const repo=process.env.GITHUB_REPOSITORY,n=event.pull_request.number;
    if(!Number.isSafeInteger(n)||n<=0||!/^[-\w]+\/[.\w-]+$/.test(repo))throw Error('metadata');
    const live=JSON.parse(require('node:child_process').execFileSync('gh',['api','repos/'+repo+'/pulls/'+n],
      {timeout:10000,stdio:['ignore','pipe','pipe']}));
    run=current(event,live,repo);
  }catch{ /* Unknown state: keep the original selection. */ }
  fs.appendFileSync(process.env.GITHUB_OUTPUT,'current='+run+'\n');
  if(!run)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'Draft superseded or closed before smoke; no coverage transferred.\n');
}
module.exports={current};
