const test=require('node:test');
const assert=require('node:assert/strict');
const {review}=require('../../scripts/ci-integrated-review.cjs');
const {digest}=require('../../scripts/ci-job-proof.cjs');
function fixture(){
  const repo='org/repo',repository={full_name:repo};
  const [merge,head,base,checkout,tree]=['a','b','c','d','e'].map(x=>x.repeat(40));
  const when='2026-12-26T14:00:00Z';
  const pr={number:7,merged:true,merged_at:when,merge_commit_sha:merge,
    head:{ref:'feature',repo:repository,sha:head},base:{ref:'main',repo:repository,sha:base}};
  const data={'pulls/7':pr,['commits/'+merge+'/pulls']:[pr]},logs={};
  for(const sha of [merge,checkout])data['commits/'+sha]={sha,commit:{tree:{sha:tree}},parents:[{sha:base},{sha:head}]};
  for(const id of [1,2]){
    const path='actions/runs/'+id;
    const run=data[path]={id,repository,head_repository:repository,head_sha:id===1?head:merge,
      head_branch:id===1?'feature':'main',event:id===1?'pull_request':'push',path:'.github/workflows/ci.yml',
      run_started_at:when,updated_at:when,run_attempt:1,status:'completed',conclusion:'success'};
    const jobs=['plan','Preflight, unit and legacy Playwright','Vite Playwright and CSP','Trofia - integral']
      .map((name,i)=>({name,id:10*id+i,run_id:id,head_sha:run.head_sha,run_attempt:1,
        started_at:when,completed_at:when,status:'completed',conclusion:'success',steps:[]}));
    data[path+'/attempts/1/jobs?per_page=100']={jobs,total_count:jobs.length};
    for(const [index,runtime] of [[1,'legacy'],[2,'vite']]){
      const job=jobs[index],legacy=index===1;
      job.steps.push({name:'Observe '+(legacy?'legacy':'Vite')+' smoke evidence (advisory)',
        started_at:when,completed_at:when,conclusion:'success'});
      const key=digest([['GITHUB_REPOSITORY',repo],['GITHUB_RUN_ID',String(id)],
        ['GITHUB_RUN_ATTEMPT','1'],['GITHUB_JOB',legacy?'test':'vite-smoke']]);
      const h=digest('input');
      logs[job.id]={version:2,trusted:false,job:key,tree,checkout:id===1?checkout:merge,runtime,
        expected:221,clean:legacy?211:221,observed:221,missing:0,pending:legacy?10:0,globalErrors:0,
        allClean:!legacy,reviewedSkips:legacy?Array.from({length:10},(_,i)=>digest(i)):[],
        inventoryDigest:h,observedIds:h,workflow:h,buildInputs:h,reportDigest:h,suiteSources:h,environment:h,dependencies:h};
    }
  }
  data['actions/workflows/ci.yml/runs?event=pull_request&per_page=100&head_sha='+head]=
    {total_count:1,workflow_runs:[data['actions/runs/1']]};
  return {data,logs,read:()=>review(repo,2,p=>data[p],id=>when+' CI_OPT_OBSERVATION '+JSON.stringify(logs[id]))};
}
test('correlate both provider jobs without authorizing reuse or publishing',()=>{
  const f=fixture();
  assert.deepEqual(f.read(),{mode:'matched',reuse:false,publish:false,pr:7,run:1,differences:[]});
  for(const field of ['workflow','buildInputs','suiteSources','dependencies','environment']){
    const s=fixture();s.logs[22][field]=digest('changed');
    assert.deepEqual(s.read().differences,[field]);
  }
  f.logs[11].reviewedSkips[0]=digest('other');
  assert.deepEqual(f.read().differences,['exceptions']);
});
test('reject incomplete jobs, stale runs, mismatched trees and ambiguous or absent evidence',()=>{
  for(const change of [f=>f.data['actions/runs/1'].run_attempt++,f=>f.data['actions/runs/2'].event='pull_request',
    f=>f.logs[11].job=f.logs[21].job,f=>f.logs[12].tree='f'.repeat(40),
    f=>f.logs[12].missing++,f=>f.logs[22].observedIds=digest('wrong'),f=>delete f.logs[21],
    f=>f.data['pulls/7'].merged=false,f=>f.data['actions/runs/1'].head_repository={full_name:'fork/other'}]){
    const f=fixture();change(f);assert.deepEqual(f.read(),{mode:'full',reuse:false,publish:false});
  }
});
