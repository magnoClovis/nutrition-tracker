const test = require('node:test');
const assert = require('node:assert/strict');
const {isolateCleanup} = require('../smoke/meal-cleanup.cjs');

for (const port of [8765,8766]) {
  const baseURL = 'http://127.0.0.1:' + port;
  const email = 'fixture@example.invalid';
  function state(uid) {
    const localStorage = port === 8765 ? [
      {name:'fb_uid',value:uid}, {name:'fb_email',value:email}, {name:'fb_refresh',value:'fixture'}
    ] : [];
    const indexedDB = port === 8766 ? [{stores:[{records:[{value:{
      fbase_key:'firebase:authUser:test', value:{email,uid}
    }}]}]}] : [];
    return {origins:[{origin:baseURL,localStorage,indexedDB}]};
  }
  function fixture() {
    const calls = [];
    const isolated = {
      storageState:async()=>state('first'), newPage:async()=>({}), close:async()=>calls.push('closed')
    };
    const options = {
      baseURL, email, context:{storageState:async()=>state('first')},
      browser:{newContext:async()=>isolated},
      closePage:async()=>calls.push('close original'),
      prepare:async()=>calls.push('prepare'),
      use:async register=>{
        await register(async()=>calls.push('restore'));
        calls.push('write');
        options.context.storageState=async()=>({origins:[]});
      }
    };
    return {calls,isolated,options};
  }
  if (port === 8766) {
    test('Vite preserves the SDK email hint but requires an independent Firebase session',async()=>{
      const {calls,options,isolated}=fixture();
      const current=state('first');
      current.origins[0].localStorage.push({name:'fb_email',value:email});
      options.context.storageState=isolated.storageState=async()=>structuredClone(current);
      await isolateCleanup(options);
      assert.deepEqual(calls,['write','close original','prepare','restore','closed']);
    });
    test('Vite rejects a conflicting email hint before touching shared data',async()=>{
      const {calls,options}=fixture();
      const current=state('first');
      current.origins[0].localStorage.push({name:'fb_email',value:'other@example.invalid'});
      options.context.storageState=async()=>current;
      await assert.rejects(isolateCleanup(options),/meal-cleanup-session-unverified/);
      assert.deepEqual(calls,[]);
    });
    function encoded(uid, duplicate = false) {
      const result = state(uid);
      const db = result.origins[0].indexedDB[0];
      db.name = 'firebaseLocalStorageDb';
      db.stores[0].name = 'firebaseLocalStorage';
      db.stores[0].records = [{valueEncoded:{o:[
        {k:'fbase_key',v:'firebase:authUser:test'},
        {k:'value',v:{o:[{k:'uid',v:uid},{k:'email',v:email},{k:'optional',v:{v:'undefined'}},
          ...(duplicate ? [{k:'uid',v:uid}] : [])]}}
      ]}}];
      return result;
    }
    test('Vite verifies encoded IndexedDB on registration and restoration',async()=>{
      const {calls,isolated,options}=fixture();
      isolated.storageState=options.context.storageState=async()=>encoded('first');
      await isolateCleanup(options);
      assert.deepEqual(calls,['write','close original','prepare','restore','closed']);
    });
    for(const duplicate of [true,false]) test('Vite blocks '+(duplicate?'duplicate UID':'different encoded account'),async()=>{
      const {calls,isolated,options}=fixture();
      isolated.storageState=async()=>encoded(duplicate?'first':'other',duplicate);
      await assert.rejects(isolateCleanup(options),/cleanup-(account-changed|session-unverified)/);
      assert.deepEqual(calls,['closed']);
    });
  }
  test(port+' cleanup survives loss of the original session',async()=>{
    const {calls,options}=fixture();
    await isolateCleanup(options);
    assert.deepEqual(calls,['write','close original','prepare','restore','closed']);
  });
  test(port+' rejects other account before mutation',async()=>{
    const {calls,isolated,options}=fixture();
    isolated.storageState=async()=>state('other');
    await assert.rejects(isolateCleanup(options),/cleanup-account-changed/);
    assert.deepEqual(calls,['closed']);
  });
  test(port+' refuses identity change during cleanup boot',async()=>{
    const {calls,isolated,options}=fixture();
    options.prepare=async()=>{isolated.storageState=async()=>state('other');};
    await assert.rejects(isolateCleanup(options),/cleanup-account-changed/);
    assert.deepEqual(calls,['write','close original','closed']);
  });
  test(port+' restore error cannot be retried or swallowed',async()=>{
    const {calls,options}=fixture();
    options.use=async register=>register(async()=>{calls.push('restore');throw Error('restore failed');});
    await assert.rejects(isolateCleanup(options),/restore failed/);
    assert.deepEqual(calls,['close original','prepare','restore','closed']);
  });
}
