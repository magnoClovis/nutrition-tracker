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
      storageState:async()=>state('first'), newPage:async()=>({role:'writer',isClosed:()=>false}), close:async()=>calls.push('closed')
    };
    const reader = {
      storageState:async()=>state('first'), newPage:async()=>({role:'reader'}), close:async()=>calls.push('reader closed')
    };
    const registerPlan = register => register(
      async page=>{ assert.equal(page.role,'writer'); calls.push('restore'); },
      async page=>calls.push('confirm '+page.role),
      async()=>calls.push('verified')
    );
    let opened = 0;
    const options = {
      baseURL, email, context:{storageState:async()=>state('first')},
      browser:{newContext:async()=>++opened===1?isolated:reader},
      closePage:async()=>calls.push('close original'),
      prepare:async page=>calls.push('prepare '+page.role),
      use:async register=>{
        await registerPlan(register);
        calls.push('write');
        options.context.storageState=async()=>({origins:[]});
      }
    };
    return {calls,isolated,reader,options,registerPlan};
  }
  const ready=['prepare writer','confirm writer'];
  const complete=[...ready,'write','close original','restore','prepare reader','confirm reader','reader closed','verified','closed'];
  if (port === 8766) {
    test('Vite preserves the SDK email hint but requires an independent Firebase session',async()=>{
      const {calls,options,isolated}=fixture();
      const current=state('first');
      current.origins[0].localStorage.push({name:'fb_email',value:email});
      options.context.storageState=isolated.storageState=async()=>structuredClone(current);
      await isolateCleanup(options);
      assert.deepEqual(calls,complete);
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
      assert.deepEqual(calls,complete);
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
    assert.deepEqual(calls,complete);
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
    assert.deepEqual(calls,['closed']);
  });
  test(port+' restore error cannot be retried or swallowed',async()=>{
    const {calls,options}=fixture();
    options.use=async register=>register(async()=>{calls.push('restore');throw Error('restore failed');},async()=>{});
    await assert.rejects(isolateCleanup(options),/restore failed/);
    assert.deepEqual(calls,['prepare writer','close original','restore','closed']);
  });
  test(port+' writer bootstrap failure prevents all fixture writes',async()=>{
    const {calls,options}=fixture();
    options.prepare=async()=>{throw Error('splash-hide');};
    await assert.rejects(isolateCleanup(options),/splash-hide/);
    assert.deepEqual(calls,['closed']);
  });
  test(port+' divergent snapshot stops registration without restoring stale data',async()=>{
    const {calls,options}=fixture();
    options.use=async register=>{
      await register(async()=>calls.push('restore'),async()=>{throw Error('snapshot mismatch');});
      calls.push('write');
    };
    await assert.rejects(isolateCleanup(options),/snapshot mismatch/);
    assert.deepEqual(calls,['prepare writer','closed']);
  });
  test(port+' reuses ready writer despite splash failure after mutation',async()=>{
    const {calls,options}=fixture();
    const use=options.use;
    options.use=async register=>{await use(register);throw Error('loading');};
    await assert.rejects(isolateCleanup(options),/loading/);
    assert.deepEqual(calls,complete);
  });
  test(port+' reader splash failure occurs after restoration and cannot permit retry',async()=>{
    const {calls,options}=fixture();
    const prepare=options.prepare;
    options.prepare=async page=>{
      await prepare(page);
      if(page.role==='reader')throw Error('splash-hide');
    };
    const use=options.use;
    options.use=async register=>{await use(register);throw Error('loading');};
    await assert.rejects(isolateCleanup(options),/splash-hide/);
    assert.deepEqual(calls,[...ready,'write','close original','restore','prepare reader','reader closed','closed']);
  });
  test(port+' cleanup is attempted even if the scenario page fails to close',async()=>{
    const {calls,options}=fixture();
    options.closePage=async()=>{throw Error('close failed');};
    await assert.rejects(isolateCleanup(options),/close failed/);
    assert.deepEqual(calls,[...ready,'write','restore','prepare reader','confirm reader','reader closed','closed']);
  });
  test(port+' changed writer blocks restoration to another identity',async()=>{
    const {calls,options,isolated}=fixture();
    const use=options.use;
    options.use=async register=>{await use(register);isolated.storageState=async()=>state('other');};
    await assert.rejects(isolateCleanup(options),/cleanup-account-changed/);
    assert.deepEqual(calls,[...ready,'write','close original','closed']);
  });
  test(port+' closed recovery page blocks the first write',async()=>{
    const {calls,options,isolated}=fixture();
    isolated.newPage=async()=>({role:'writer',isClosed:()=>true});
    await assert.rejects(isolateCleanup(options),/writer-unavailable/);
    assert.deepEqual(calls,[...ready,'closed']);
  });
  test(port+' unverified reader cannot authorize reuse',async()=>{
    const {calls,options,reader}=fixture();
    reader.storageState=async()=>state('other');
    await assert.rejects(isolateCleanup(options),/cleanup-account-changed/);
    assert.deepEqual(calls,[...ready,'write','close original','restore','reader closed','closed']);
  });
  test(port+' reads actual values in an independent session before allowing backup retry',async()=>{
    for (const corrupt of [false,true]) {
      const {calls,options}=fixture();
      const saved={log:{Dinner:[{id:'sample'}]},language:'es',tutorial:false};
      let stored=structuredClone(saved);
      options.use=async register=>{
        await register(async writer=>{
          assert.equal(writer.role,'writer');
          stored=structuredClone(saved);
          if(corrupt)stored.language='pt';
        },async page=>{
          calls.push('read '+page.role);
          if(!require('node:util').isDeepStrictEqual(stored,saved))throw Error('restore mismatch');
        },()=>calls.push('backup permit'));
        stored={log:{},language:'en',tutorial:true};
        throw Error('test deadline');
      };
      await assert.rejects(isolateCleanup(options),corrupt?/restore mismatch/:/test deadline/);
      assert.deepEqual(calls.filter(c=>c.startsWith('read ')),['read writer','read reader']);
      assert.equal(calls.includes('backup permit'),!corrupt);
      if(!corrupt)assert.deepEqual(stored,saved);
    }
  });
  test(port+' blocks incomplete and duplicate registrations',async()=>{
    for (const duplicate of [false,true]) {
      const {calls,options,registerPlan}=fixture();
      options.use=async register=>{
        if(duplicate)await registerPlan(register);
        await register(async()=>{},duplicate?async()=>{}:undefined);
      };
      await assert.rejects(isolateCleanup(options),/meal-cleanup-registration-invalid/);
      assert.equal(calls.filter(item=>item==='restore').length,Number(duplicate));
    }
  });
}
