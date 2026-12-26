const test=require('node:test');
const assert=require('node:assert/strict');
const {collect,render}=require('../../scripts/ci-duration-history.cjs');
const repo='owner/app';
function fixture(){
  const runs=Array.from({length:6},(_,i)=>({id:i+1,workflow_id:22,repository:{full_name:repo},
    head_repository:{full_name:repo},head_branch:'main',event:'push',path:'.github/workflows/ci.yml',
    run_attempt:1,status:'completed',conclusion:'success',head_sha:'a'.repeat(40),
    created_at:new Date(i*10000).toISOString(),updated_at:new Date(i*10000+9000).toISOString()}));
  const artifacts=runs.map(run=>['legacy','vite'].map((runtime,i)=>({
    name:'ci-duration-'+runtime+'-'+run.id+'-1',expired:false,size_in_bytes:100,id:run.id*2+i,
    workflow_run:{id:run.id,head_sha:run.head_sha}})));
  function api(path){
    if(path==='actions/runs/6')return runs[5];
    if(path.startsWith('actions/workflows/22/runs?'))return {workflow_runs:runs};
    const list=artifacts[Number(path.split('/')[2])-1];
    return {total_count:list.length,artifacts:list};
  }
  function unzip(a,name){
    const runId=a.workflow_run.id;
    return {version:1,runId,endedAt:(runId-1)*10000+5000,environment:'a'.repeat(64),
      suiteDigest:'b'.repeat(64),cases:[{id:'d'.repeat(64),kind:'clean',
        durationMs:name==='ci-duration-vite.json'&&runId===6?3000:1000}]};
  }
  return {runs,artifacts,api,unzip};
}
test('only same-matrix clean history triggers an anonymous advisory',()=>{
  const {api,unzip}=fixture();
  const lines=render(collect(repo,6,api,unzip));
  assert.equal(lines.length,3);
  assert.match(lines[2],/^::warning title=CI duration::vite d{64}$/);
});
test('foreign, retried, overlapping or missing history cannot create a baseline',()=>{
  for(const change of [f=>f.runs[1].event='pull_request',f=>f.runs[1].run_attempt++,
    f=>f.runs[1].head_repository.full_name='other/repo',f=>f.runs[1].updated_at=f.runs[5].created_at,
    f=>f.artifacts[1][1].expired=true,f=>f.artifacts[1][1].workflow_run.id=9,
    f=>f.artifacts[1].push(f.artifacts[1][1]),f=>f.artifacts[1][1].size_in_bytes=9999999]){
    const f=fixture();change(f);
    assert.match(render(collect(repo,6,f.api,f.unzip))[1],/insufficient history/);
  }
});
test('no historical substitution for malformed current artifact or untrusted source',()=>{
  const f=fixture();
  const rows=collect(repo,6,f.api,(a,n)=>({...f.unzip(a,n),private:'secret'}));
  assert.deepEqual(render(rows),['legacy: unavailable','vite: unavailable']);
  f.runs[5].head_branch='feature';
  assert.throws(()=>collect(repo,6,f.api,f.unzip));
});
test('independent advisory workflow has no deploy, test account or write permission',()=>{
  const y=require('node:fs').readFileSync('.github/workflows/ci-duration.yml','utf8');
  assert.match(y,/workflows: \[CI\][\s\S]*branches: \[main\]/);
  assert.match(y,/actions: read\s+contents: read/);
  assert.match(y,/persist-credentials: false/);
  assert.match(y,/fetch-depth: 0/);
  assert.match(y,/node scripts\/ci-cadence\.cjs "\$SOURCE_RUN"[\s\S]+run_attempt == 1[\s\S]+ci-duration-history\.cjs/);
  assert.doesNotMatch(y,/write|secrets\.|npm ci|playwright test|head_sha|upload-artifact/);
});
