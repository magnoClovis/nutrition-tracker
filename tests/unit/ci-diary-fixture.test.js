const test=require('node:test');
const assert=require('node:assert/strict');
const {withDiaryFixture}=require('../smoke/diary-fixture.cjs');
function simulation({failOpen,failWrite,badRead,failClose,failScenario,identical}={}){
  const fixture=[{date:'a',log:{Breakfast:[{id:'controlled'}]}},{date:'b',log:{}}];
  const original={a:identical?fixture[0].log:{Lunch:[{id:'first'}]},b:{Dinner:[{id:'second'}]}};
  const state=structuredClone(original),writes=[],closed=[],tracked=[];
  let count=0;
  const session=page=>({page,context:{async close(){closed.push(page);if(failClose===page)throw Error('close');}}});
  const run=()=>withDiaryFixture({
    snapshotReader:session(0),fixture,check:async()=>{},
    open:async beforeWrite=>{
      if(beforeWrite)tracked.push({session:count+1,writes:writes.length});
      if(++count===failOpen)throw Error('bootstrap');
      return session(count);
    },
    read:async(page,date)=>badRead===page?null:state[date],
    write:async(page,date,value)=>{
      writes.push([page,date]);
      if(writes.length===failWrite)throw Error('private');
      state[date]=structuredClone(value);
    }
  },async()=>{
    assert.deepEqual(state,{a:fixture[0].log,b:{}});
    if(failScenario)throw Error('scenario');
  });
  return {original,state,run,writes,closed,tracked};
}
test('D2 preserves even an identical controlled log and verifies from a fresh reader',async()=>{
  const s=simulation({identical:true});
  await s.run();
  assert.deepEqual(s.state,s.original);
  assert.deepEqual(s.writes,[[1,'a'],[1,'b'],[0,'a'],[0,'b']]);
  assert.deepEqual(s.closed,[1,2,3,4,0]);
  assert.deepEqual(s.tracked,[{session:1,writes:0}]);
});
test('D2 cannot write on missing snapshot or unavailable fixture writer',async()=>{
  for(const options of [{badRead:0},{failOpen:1}]){
    const s=simulation(options);
    await assert.rejects(s.run(),/snapshot|bootstrap/);
    assert.equal(s.writes.length,0);
    assert.deepEqual(s.closed,[0]);
  }
});
test('D2 detects snapshot drift before any write, even a cleanup write',async()=>{
  const s=simulation({badRead:1});
  await assert.rejects(s.run(),/verification mismatch/);
  assert.deepEqual(s.writes,[]);
  assert.deepEqual(s.closed,[1,0]);
});
test('D2 restores both dates on failed write, boot, scenario and visual teardown',async()=>{
  for(const options of [{failWrite:1},{failOpen:2},{failOpen:3},{failScenario:true},{failClose:3}]){
    const s=simulation(options);
    await assert.rejects(s.run(),/incomplete|bootstrap|scenario|close/);
    assert.deepEqual(s.state,s.original);
    assert.deepEqual(s.writes.slice(-2),[[0,'a'],[0,'b']]);
  }
});
test('D2 never approves partial cleanup or unavailable final verification',async()=>{
  for(const options of [{failWrite:3},{failOpen:4}]){
    const s=simulation(options);
    await assert.rejects(s.run(),{message:'diary-restoration-unconfirmed'});
    assert.deepEqual(s.tracked,[{session:1,writes:0}]);
    assert.deepEqual(s.state.b,s.original.b);
    if(options.failOpen)assert.deepEqual(s.state,s.original);
  }
});
