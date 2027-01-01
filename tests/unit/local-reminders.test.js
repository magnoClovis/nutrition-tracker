const test = require('node:test');
const assert = require('node:assert/strict');

const loadModel = () => import('../../src/composite/local-reminder-model.js');
const loadRuntime = () => import('../../src/composite/local-reminders-runtime.js');

test('local reminders are opt-in and never use exact alarms or private progress', async () => {
  const {buildLocalReminderPlan} = await loadModel();
  const now = new Date(2026, 9, 11, 8, 0);
  assert.deepEqual(buildLocalReminderPlan({now}), []);
  const plan = buildLocalReminderPlan({
    now,
    preferences: {enabled: true, water: true, daily: true},
    waterState: {date: '2026-10-11', goal: 2500, intake: [{ml: 200}]},
    language: 'es',
  });
  assert.equal(plan.length, 8);
  assert.equal(plan.filter(item => item.extra.kind === 'water').length, 2);
  assert.ok(plan.every(item => item.isExactNotification === false));
  assert.ok(plan.every(item => !/2500|200|2026-10-11/.test(item.body + JSON.stringify(item.extra))));
  assert.ok(plan.some(item => item.body.includes('agua')));
});

test('only today’s midday and evening check-ins adapt to confirmed activity without exposing nutrition', async () => {
  const {buildLocalReminderPlan} = await loadModel();
  for (const language of ['pt','en','es']) {
    const options = {now:new Date(2026,9,11,8), language, preferences:{enabled:true,water:false,daily:true}};
    const generic = buildLocalReminderPlan(options);
    const state = {date:'2026-10-11',hasMeals:true,kcal:1234};
    const active = buildLocalReminderPlan({...options,waterState:state});
    assert.deepEqual(active.map((row,i) => row.body !== generic[i].body), [false,true,true,false,false,false]);
    assert.ok(active.every(row => !row.body.includes('1234') && Object.keys(row.extra).join() === 'kind'));
    for (const patch of [{date:'2026-10-10'},{hasMeals:false},{hasMeals:'true'}]) {
      assert.deepEqual(buildLocalReminderPlan({...options,waterState:{...state,...patch}}),generic);
    }
  }
});

test('water reminders use only a confirmed current day and stop at the goal', async () => {
  const {buildLocalReminderPlan} = await loadModel();
  const base = {now: new Date(2026, 9, 11, 10, 0), preferences: {enabled:true, water:true, daily:false}};
  assert.equal(buildLocalReminderPlan({...base, waterState:{date:'2026-10-10',goal:2500,intake:[]}}).length, 0);
  assert.equal(buildLocalReminderPlan({...base, waterState:{date:'2026-10-11',goal:2500,intake:[{ml:2500}]}}).length, 0);
  assert.equal(buildLocalReminderPlan({...base, waterState:{date:'2026-10-11',goal:2500,intake:[{ml:-1}]}}).length, 0);
  assert.equal(buildLocalReminderPlan({...base, waterState:{date:'2026-10-11',goal:2500,intake:[{ml:2000}]}}).length, 1);
});

test('civil-time quiet window, tomorrow horizon and invalid preferences are bounded', async () => {
  const {buildLocalReminderPlan, normalizeReminderPreferences} = await loadModel();
  assert.deepEqual(normalizeReminderPreferences({enabled:true,activeStart:'23:30',activeEnd:'02:00'}),
    {enabled:true,water:true,daily:false,activeStart:'09:00',activeEnd:'20:00'});
  const plan = buildLocalReminderPlan({
    now: new Date(2026, 9, 11, 22, 0),
    preferences: {enabled:true,water:true,daily:true,activeStart:'09:00',activeEnd:'20:00'},
    waterState: {date:'2026-10-11',goal:2500,intake:[]},
  });
  assert.equal(plan.length, 3);
  assert.ok(plan.every(item => item.schedule.at.getHours() >= 9 && item.schedule.at.getHours() < 20));
});

function fakePlugin({permission = 'granted'} = {}) {
  const calls = [];
  let pending = [{id:99,title:'Other app feature',schedule:{at:new Date(2026, 9, 12, 12, 0)}}];
  let delivered = [];
  return {
    calls,
    get pending() { return pending; },
    set delivered(value) { delivered = value; },
    async getPending() { return {notifications:pending}; },
    async getDeliveredNotifications() { return {notifications:delivered}; },
    async checkPermissions() { calls.push('check'); return {display:permission}; },
    async requestPermissions() { calls.push('request'); permission = 'granted'; return {display:permission}; },
    async createChannel() { calls.push('channel'); },
    async schedule({notifications}) { calls.push('schedule'); pending.push(...notifications); },
    async cancel({notifications}) { calls.push('cancel'); pending = pending.filter(item => !notifications.some(cancelled => cancelled.id === item.id)); },
    async removeDeliveredNotifications({notifications}) { calls.push('remove-delivered'); delivered = delivered.filter(item => !notifications.some(removed => removed.id === item.id)); },
    async addListener() { return {remove() {}}; },
  };
}

test('resume preserves upcoming alarms without allowing new short-notice reminders', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  let now = new Date(2026,9,11,8);
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>now});
  const input = {uid:'a',preferences:{enabled:true,daily:true},
    waterState:{date:'2026-10-11',goal:2000,intake:[]}};
  await runtime.reconcile(input);
  const morning = plugin.pending.find(n=>n.id===2601010);
  now = new Date(2026,9,11,9,29);
  await runtime.reconcile(input);
  assert.ok(plugin.pending.includes(morning));
  await runtime.clearOwned();
  await runtime.reconcile(input);
  assert.ok(!plugin.pending.some(n=>n.id===2601010));
  const water = plugin.pending.find(n=>n.id===2601001);
  now = new Date(2026,9,11,12,39);
  await runtime.reconcile(input);
  assert.ok(plugin.pending.includes(water));
  await runtime.reconcile({...input,waterState:{...input.waterState,intake:[{ml:2000}]}});
  assert.ok(!plugin.pending.some(n=>n.extra?.kind==='water'));
});

test('direct account change removes old displayed and imminent reminders, not unrelated ones', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  let now = new Date(2026,9,11,8);
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>now});
  const preferences={enabled:true,daily:true};
  await runtime.reconcile({uid:'a',preferences});
  plugin.delivered=[{id:2601011},{id:98}];
  now = new Date(2026,9,11,9,29);
  await runtime.reconcile({uid:'b',preferences});
  assert.deepEqual((await plugin.getDeliveredNotifications()).notifications,[{id:98}]);
  assert.ok(!plugin.pending.some(n=>n.id===2601010));
  assert.ok(plugin.pending.some(n=>n.id===99));
});

test('array-shaped time values cannot break preference normalization', async () => {
  const {normalizeReminderPreferences} = await loadModel();
  assert.equal(normalizeReminderPreferences({activeStart:['07:00']}).activeStart,'09:00');
});

test('native reconciliation is idempotent and cancels only owned IDs', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>new Date(2026,9,11,8,0)});
  const input = {uid:'account-1',preferences:{enabled:true,water:false,daily:true},language:'en'};
  assert.deepEqual(await runtime.reconcile(input), {status:'enabled',count:6});
  await runtime.reconcile(input);
  assert.equal(plugin.calls.filter(call => call === 'schedule').length, 1);
  plugin.delivered = [{id:2601010},{id:98}];
  await runtime.reconcile({...input,uid:null});
  assert.deepEqual(plugin.pending.map(item => item.id), [99]);
  assert.ok(plugin.calls.includes('remove-delivered'));
});

test('reconciliation repairs stale tap destinations and exact or repeating alarms', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>new Date(2026,9,11,8,0)});
  const input = {uid:'account-1',preferences:{enabled:true,water:false,daily:true}};
  await runtime.reconcile(input);
  const [,first,second,third] = plugin.pending;
  first.extra.kind = 'water';
  second.isExactNotification = true;
  third.schedule.repeats = true;
  await runtime.reconcile(input);
  assert.equal(plugin.calls.filter(call => call === 'schedule').length, 2);
  assert.equal(plugin.pending.length, 7);
  assert.ok(plugin.pending.filter(item => item.id !== 99).every(item =>
    item.extra.kind === 'diary' && item.isExactNotification === false && !item.schedule.repeats));
});

test('a silent cancellation failure cannot confirm opt-out or an empty plan', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>new Date(2026,9,11,8,0)});
  await runtime.reconcile({uid:'a',preferences:{enabled:true,daily:true}});
  const cancel = plugin.cancel;
  plugin.cancel = async () => {};
  await assert.rejects(runtime.reconcile({uid:'a',preferences:{enabled:true,daily:false}}), /not confirmed/);
  await assert.rejects(runtime.reconcile({uid:'a',preferences:{enabled:false}}), /not confirmed/);
  plugin.cancel = cancel;
  await runtime.clearOwned();
  assert.deepEqual(plugin.pending.map(item => item.id), [99]);
});

test('logout detects a silently retained visible reminder and preserves unrelated notifications', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  const runtime = createLocalReminderRuntime({plugin, isNativeAndroid:()=>true});
  const other = {id:98,tag:'other'};
  plugin.delivered = [{id:2601010,tag:'daily'}, other];
  const remove = plugin.removeDeliveredNotifications;
  plugin.removeDeliveredNotifications = async () => {};
  await assert.rejects(runtime.reconcile({uid:null}), /removal was not confirmed/);
  plugin.removeDeliveredNotifications = remove;
  await runtime.clearOwned();
  assert.deepEqual((await plugin.getDeliveredNotifications()).notifications, [other]);
});

test('invalid water quantities do not produce reminders for an unconfirmed deficit', async () => {
  const {buildLocalReminderPlan} = await loadModel();
  for (const ml of [null, '', ' ', false, [], 'NaN']) {
    const plan = buildLocalReminderPlan({now:new Date(2026,9,11,8), preferences:{enabled:true,daily:true},
      waterState:{date:'2026-10-11',goal:2000,intake:[{ml}]}});
    assert.equal(plan.length, 6);
    assert.ok(plan.every(item => item.extra.kind === 'diary'));
  }
});

test('permission is requested only by an explicit opt-in action', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin({permission:'denied'});
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>true,now:()=>new Date(2026,9,11,9,0)});
  const input = {uid:'account-1',preferences:{enabled:true,water:false,daily:true}};
  assert.equal((await runtime.reconcile(input)).status, 'permission-denied');
  assert.equal(plugin.calls.includes('request'), false);
  assert.equal(await runtime.requestPermission(), true);
  assert.equal(plugin.calls.filter(call => call === 'request').length, 1);
  assert.equal((await runtime.reconcile(input)).status, 'enabled');
});

test('web runtime is inert and preferences remain per account', async () => {
  const {createLocalReminderRuntime,readLocalReminderPreferences,saveLocalReminderPreferences} = await loadRuntime();
  const plugin = fakePlugin();
  const runtime = createLocalReminderRuntime({plugin,isNativeAndroid:()=>false});
  const memory = new Map();
  const storage = {getItem:key=>memory.get(key) || null,setItem:(key,value)=>memory.set(key,value)};
  saveLocalReminderPreferences(storage,'a',{enabled:true,water:false,daily:true});
  assert.equal(readLocalReminderPreferences(storage,'a').enabled,true);
  assert.equal(readLocalReminderPreferences(storage,'b').enabled,false);
  assert.equal((await runtime.reconcile({uid:'a',preferences:{enabled:true}})).status,'unsupported');
  assert.equal(await runtime.requestPermission(),false);
  assert.deepEqual(plugin.calls,[]);
});

test('six situations each offer thirty unique natural messages per locale', async () => {
  const {REMINDER_COPY} = await import('../../src/composite/local-reminder-copy.js');
  assert.deepEqual(Object.keys(REMINDER_COPY).sort(),
    ['evening','eveningActive','midday','middayActive','morning','water']);
  for (const column of [0,1,2]) {
    const all = new Set();
    for (const rows of Object.values(REMINDER_COPY)) {
      assert.equal(rows.length, 30);
      for (const row of rows) {
        assert.equal(row.length, 3);
        const text = row[column];
        assert.ok(text && text.trim() === text && text.length <= 110);
        assert.doesNotMatch(text, /\d|kcal|\bml\b|\bkg\b|@/i);
        all.add(text.normalize('NFC').toLowerCase());
      }
    }
    assert.equal(all.size, 180);
  }
});

test('asking twice for one instant consumes a single message even before saving', async () => {
  const {createReminderRotation} = await import('../../src/composite/local-reminder-rotation.js');
  const now=new Date(2026,9,11,8);
  const rotation=createReminderRotation(null,()=>0);
  assert.equal(rotation.choose('water',now),rotation.choose('water',new Date(now)));
  assert.equal(rotation.snapshot(now).water.remaining.length,29);
});

test('a damaged deck cannot repeat the last reminder or invalidate an existing slot', async () => {
  const {createReminderRotation} = await import('../../src/composite/local-reminder-rotation.js');
  const at=new Date(2026,1,1,9);
  const next=new Date(2026,1,1,12);
  for(const remaining of [[0],[0,0],[0,31],null]){
    const saved={water:{last:0,remaining,slots:{[at.getTime()]:0}}};
    const rotation=createReminderRotation(saved,()=>0);
    assert.equal(rotation.choose('water',at),0);
    assert.notEqual(rotation.choose('water',next),0);
    assert.equal(rotation.snapshot(at).water.remaining.length,29);
  }
});

test('each situation draws without replacement across restarts and cycle boundaries', async () => {
  const {createReminderRotation} = await import('../../src/composite/local-reminder-rotation.js');
  const {REMINDER_COPY} = await import('../../src/composite/local-reminder-copy.js');
  for (const kind of Object.keys(REMINDER_COPY)) {
    const seen = [];
    let saved;
    for (let day = 0; day < 90; day++) {
      const now = new Date(2026,1,day+1,8);
      const rotation = createReminderRotation(saved, () => day % 2 ? 0.99 : 0);
      const row = rotation.choose(kind, new Date(2026,1,day+1,12));
      assert.notEqual(row, seen.at(-1));
      seen.push(row);
      saved = rotation.snapshot(now);
      assert.equal(Object.keys(saved[kind].slots).length, 1);
      if (seen.length % 30 === 0) assert.equal(new Set(seen.slice(-30)).size, 30);
    }
  }
});

test('rotation follows the scheduled instant, not native id, and persists across account and language changes', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  const memory = new Map();
  const storage = {getItem:k=>memory.get(k), setItem:(k,v)=>memory.set(k,v)};
  let now = new Date(2026,9,11,8);
  let draws = 0;
  const start = () => createLocalReminderRuntime({plugin,storage,isNativeAndroid:()=>true,now:()=>now,
    random:()=>{draws++;return 0;}});
  const input = {uid:'first',preferences:{enabled:true,daily:true},language:'pt',
    waterState:{date:'2026-10-11',goal:2000,intake:[]}};
  const bodies = () => plugin.pending.filter(n=>n.id!==99).sort((a,b)=>a.id-b.id).map(n=>n.body);
  const runtime = start();
  await runtime.reconcile(input);
  const original = bodies();
  assert.equal(draws, 8);
  assert.equal(new Set(original).size,8);
  assert.ok(plugin.pending.filter(n=>n.id!==99).every(n=>Object.keys(n.extra).join() === 'kind'));
  await start().reconcile(input);
  assert.equal(plugin.calls.filter(c=>c==='schedule').length,1);
  await runtime.reconcile({...input,language:'en-US'});
  assert.ok(bodies().every((text,i)=>text!==original[i]));
  await runtime.reconcile(input);
  assert.deepEqual(bodies(),original);
  assert.equal(draws,8);
  await runtime.reconcile({...input,waterState:{...input.waterState,hasMeals:true}});
  assert.equal(draws,10);
  await runtime.reconcile(input);
  assert.equal(draws,10);
  assert.deepEqual(bodies(),original);
  await runtime.reconcile({...input,uid:'second'});
  assert.equal(memory.size,2);
  assert.equal(draws,18);
  await runtime.reconcile(input);
  assert.equal(draws,18);
  now = new Date(2026,9,11,13);
  await runtime.reconcile(input);
  assert.equal(plugin.pending.find(n=>n.id===2601001).body,original[1]);
  now = new Date(2026,9,12,8);
  await start().reconcile(input);
  assert.deepEqual(bodies().slice(0,3),original.slice(-3));
  assert.equal(draws,21);
});

test('only confirmed schedules advance the deck; storage errors do not reschedule', async () => {
  const {createLocalReminderRuntime} = await loadRuntime();
  const plugin = fakePlugin();
  let writes = 0;
  const storage = {getItem:()=>'{',setItem:()=>{writes++;throw Error('quota');}};
  const runtime = createLocalReminderRuntime({plugin,storage,isNativeAndroid:()=>true,now:()=>new Date(2026,9,11,8)});
  const input = {uid:'a',preferences:{enabled:true,daily:true}};
  const schedule = plugin.schedule;
  plugin.schedule = async () => {};
  await assert.rejects(runtime.reconcile(input),/not confirmed/);
  assert.equal(writes,0);
  plugin.schedule = schedule;
  await runtime.reconcile(input);
  await runtime.reconcile(input);
  assert.equal(plugin.calls.filter(c=>c==='schedule').length,1);
});
