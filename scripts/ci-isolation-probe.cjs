'use strict';
// No server, credentials, actual lock directory, or network. Independent contexts use
// the same synthetic origin and keys, including across reloads.
const {dispatch,rehearsalLocks}=require('./ci-pilot.cjs');
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
async function probe(workers){
  const browser=await chromium.launch();
  const locks=rehearsalLocks();
  try{
    const groups=Array.from({length:workers},(_,i)=>'context-'+i).map(name=>{
      const isolation=Object.fromEntries(['account','port','directory','fixture'].map(k=>[k,hash(name+k)]));
      return {id:hash(name),scope:'isolated',authenticated:true,ready:true,affected:true,
        failures:0,durationMs:1,requires:[],isolation,resources:Object.values(isolation)};
    });
    const contexts=new Map();
    // Same paths, independent synthetic principals. No real Firebase token or network.
    const records=new Map();
    const accounts=new Map(groups.map(g=>[g.id,g.isolation.account]));
    const conflict=structuredClone(groups);
    conflict[1].isolation.account=conflict[0].isolation.account;
    conflict[1].resources=Object.values(conflict[1].isolation);
    const inUse=new Set();
    const collision=await dispatch(conflict,workers,{...locks,run:async id=>{
      const {isolation}=conflict.find(g=>g.id===id);
      assert.ok(!inUse.has(isolation.account));
      inUse.add(isolation.account);
      await new Promise(resolve=>setImmediate(resolve));
      inUse.delete(isolation.account);
      return true;
    }});
    assert.equal(collision.status,'review');
    assert.equal(collision.completed.length,workers);
    const unlock=locks.acquire(groups[0].id,groups[0].resources);
    try{
      let launched=false;
      const held=await dispatch(groups,workers,{...locks,run:async()=>{launched=true;}});
      assert.equal(held.status,'blocked');
      assert.equal(launched,false);
    }finally{unlock();}
    let active=0,peak=0;
    const outcome=await dispatch(groups,workers,{...locks,run:async id=>{
      peak=Math.max(peak,++active);
      const context=await browser.newContext({serviceWorkers:'block'});
      const page=await context.newPage();
      contexts.set(id,page);
      await context.route('**/*',r=>{
        const request=r.request(),url=request.url();
        if(url==='https://probe.invalid/')return r.fulfill({contentType:'text/html',body:'<p>offline</p>'});
        if(url!=='https://probe.invalid/record')return r.abort();
        const account=accounts.get(request.headers()['x-probe']);
        if(!account)return r.fulfill({status:403,body:''});
        if(request.method()==='PUT')records.set(account,request.postData());
        if(request.method()==='DELETE')records.delete(account);
        return r.fulfill({body:records.get(account)||''});
      });
      await page.goto('https://probe.invalid/');
      await page.evaluate(async key=>{
        const denied=await fetch('/record');
        if(denied.status!==403)throw Error('Missing isolation');
        await fetch('/record',{method:'PUT',headers:{'x-probe':key},body:key});
      },id);
      await page.evaluate(value=>{
        localStorage.setItem('fixture',value);
        document.cookie='session='+value+'; Secure; SameSite=Strict';
        return caches.open('test').then(cache=>cache.put('/item',new Response(value)));
      },id);
      await page.evaluate(async value=>{
        const db=await new Promise((resolve,reject)=>{
          const request=indexedDB.open('probe',1);
          request.onupgradeneeded=()=>request.result.createObjectStore('session');
          request.onsuccess=()=>resolve(request.result);
          request.onerror=()=>reject(request.error);
        });
        const tx=db.transaction('session','readwrite');
        tx.objectStore('session').put(value,'id');
        await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject;});
        db.close();
      },id);
      active--;
      return true;
    }});
    assert.equal(outcome.status,'review');
    assert.equal(contexts.size,workers);
    assert.equal(peak,workers);
    assert.equal(active,0);
    assert.equal(records.size,workers);
    const verify=async(id,page)=>{
      await page.reload();
      assert.equal(await page.evaluate(async key=>
        (await fetch('/record',{headers:{'x-probe':key}})).text(),id),id);
      assert.equal(await page.evaluate(()=>new Promise((resolve,reject)=>{
        const open=indexedDB.open('probe');
        open.onerror=()=>reject(open.error);
        open.onsuccess=()=>{
          const db=open.result;
          if(!db.objectStoreNames.contains('session'))return reject(Error('missing store'));
          const get=db.transaction('session').objectStore('session').get('id');
          get.onsuccess=()=>{db.close();resolve(get.result);};
          get.onerror=()=>reject(get.error);
        };
      })),id);
      const ok=await page.evaluate(async value=>localStorage.getItem('fixture')===value &&
        document.cookie==='session='+value && await (await caches.match('/item')).text()===value,id);
      assert.equal(ok,true);
    };
    for(const [id,page] of contexts)await verify(id,page);
    // Teardown in one worker must not erase the other worker's state.
    const [[key,first],...survivors]=[...contexts];
    await first.evaluate(id=>fetch('/record',{method:'DELETE',headers:{'x-probe':id}}).then(r=>r.text()),key);
    assert.ok(!records.has(accounts.get(key))&&records.size===workers-1);
    await first.evaluate(async()=>{
      localStorage.clear();
      document.cookie='session=; Max-Age=0; Secure; SameSite=Strict';
      await caches.delete('test');
      await new Promise((resolve,reject)=>{
        const request=indexedDB.deleteDatabase('probe');
        request.onsuccess=resolve;
        request.onerror=request.onblocked=reject;
      });
    });
    await first.reload();
    assert.ok(await first.evaluate(async()=>!localStorage.length&&!document.cookie&&
      !(await caches.has('test'))&&!(await indexedDB.databases()).some(db=>db.name==='probe')));
    await first.context().close();
    for(const [id,page] of survivors)await verify(id,page);
    console.log('Offline Chromium: '+workers+' contexts, independent storage and cleanup verified; no real accounts.');
  }finally{await browser.close();locks.close();}
}
async function main(){
  for(const workers of [2,3,4])await probe(workers);
}
main().catch(()=>{console.error('Unconfirmed isolation. Keep authenticated jobs serial.');process.exitCode=1;});
