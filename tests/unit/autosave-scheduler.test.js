const test = require("node:test");
const assert = require("node:assert/strict");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../autosave-scheduler.js"))],
  ["ESM", () => import("../../src/leaf/autosave-scheduler.js")]
];

function createTimerHarness() {
  let nextId = 1;
  const pending = new Map();
  const scheduled = [];
  const cleared = [];
  return {
    setTimer(callback, delay) {
      const id = nextId++;
      pending.set(id, callback);
      scheduled.push({ id, delay });
      return id;
    },
    clearTimer(id) {
      cleared.push(id);
      pending.delete(id);
    },
    fire(id) {
      const callback = pending.get(id);
      if (callback) callback();
    },
    pending,
    scheduled,
    cleared
  };
}

async function flushPromises() {
  await Promise.resolve();
  await Promise.resolve();
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => callback(await load()));
  });
}

contractTest("uses 800 ms by default and preserves the explicit 1500 ms notes delay", ({ createAutosaveScheduler }) => {
  const timer = createTimerHarness();
  const timersByKey = {};
  const { scheduleSave } = createAutosaveScheduler({
    storage: { set: async () => {} },
    setTimer: timer.setTimer,
    clearTimer: timer.clearTimer,
    timersByKey,
    onPersisted: () => {}
  });

  assert.equal(scheduleSave("log", {}, undefined), undefined);
  scheduleSave("notes", "note", 1500);

  assert.deepEqual(timer.scheduled, [
    { id: 1, delay: 800 },
    { id: 2, delay: 1500 }
  ]);
  assert.deepEqual(timersByKey, { log: 1, notes: 2 });
});

contractTest("replaces only the previous timer for the same key", ({ createAutosaveScheduler }) => {
  const timer = createTimerHarness();
  const timersByKey = {};
  const writes = [];
  const { scheduleSave } = createAutosaveScheduler({
    storage: { set: async (...args) => writes.push(args) },
    setTimer: timer.setTimer,
    clearTimer: timer.clearTimer,
    timersByKey,
    onPersisted: () => {}
  });

  scheduleSave("same", { version: 1 });
  scheduleSave("other", { version: 1 });
  scheduleSave("same", { version: 2 });

  assert.deepEqual(timer.cleared, [1]);
  assert.equal(timer.pending.has(1), false);
  assert.equal(timer.pending.has(2), true);
  assert.equal(timer.pending.has(3), true);
  assert.deepEqual(timersByKey, { same: 3, other: 2 });
  assert.deepEqual(writes, []);
});

contractTest("persists strings directly, JSON-serializes other values, and marks only successful keys", async ({ createAutosaveScheduler }) => {
  const timer = createTimerHarness();
  const timersByKey = {};
  const writes = [];
  const persisted = [];
  const { scheduleSave } = createAutosaveScheduler({
    storage: {
      set(key, value) {
        writes.push([key, value]);
        return key === "failed" ? Promise.reject(new Error("offline")) : Promise.resolve();
      }
    },
    setTimer: timer.setTimer,
    clearTimer: timer.clearTimer,
    timersByKey,
    onPersisted: key => persisted.push(key)
  });

  scheduleSave("string", "raw");
  scheduleSave("object", { value: 1 });
  scheduleSave("failed", [1, 2]);
  timer.fire(1);
  timer.fire(2);
  timer.fire(3);
  await flushPromises();

  assert.deepEqual(writes, [
    ["string", "raw"],
    ["object", JSON.stringify({ value: 1 })],
    ["failed", JSON.stringify([1, 2])]
  ]);
  assert.deepEqual(persisted, ["string", "object"]);
});

contractTest("keeps fired timer handles in the shared map without cleanup", async ({ createAutosaveScheduler }) => {
  const timer = createTimerHarness();
  const timersByKey = {};
  const { scheduleSave } = createAutosaveScheduler({
    storage: { set: async () => {} },
    setTimer: timer.setTimer,
    clearTimer: timer.clearTimer,
    timersByKey,
    onPersisted: () => {}
  });

  scheduleSave("key", "value");
  timer.fire(1);
  await flushPromises();

  assert.equal(timersByKey.key, 1);
});

contractTest("suspends stale saves until a backup import can safely win", async ({ createAutosaveScheduler }) => {
  const timer = createTimerHarness();
  const timersByKey = {};
  let remoteValue = "initial";
  let releaseInFlightWrite;
  const { scheduleSave, suspend, resume } = createAutosaveScheduler({
    storage: {
      set(key, value) {
        assert.equal(key, "notes_today");
        return new Promise(resolve => {
          releaseInFlightWrite = () => {
            remoteValue = value;
            resolve();
          };
        });
      }
    },
    setTimer: timer.setTimer,
    clearTimer: timer.clearTimer,
    timersByKey,
    onPersisted: () => {}
  });

  scheduleSave("notes_today", "stale-before-import");
  timer.fire(1);
  await Promise.resolve();
  const suspended = suspend();
  scheduleSave("notes_today", "must-not-be-scheduled");

  assert.deepEqual(timer.cleared, [1]);
  assert.deepEqual(timersByKey, {});
  assert.equal(timer.scheduled.length, 1);
  assert.equal(remoteValue, "initial");

  releaseInFlightWrite();
  await suspended;
  remoteValue = "restored-backup";
  resume();
  await flushPromises();

  assert.equal(remoteValue, "restored-backup");
  assert.equal(timer.pending.size, 0);
});

contractTest("explicit saves supersede queued data, serialize with in-flight writes and propagate failure", async ({createAutosaveScheduler})=>{
  const timer = createTimerHarness();
  const timersByKey = {}, writes = [];
  let release;
  const scheduler = () => createAutosaveScheduler({
    storage:{set:async (key,v)=>{
      writes.push(v);
      if(v==="pending") await new Promise(resolve=>{release=resolve});
      if(v==="failure") throw Error("offline");
    }},
    setTimer:timer.setTimer,clearTimer:timer.clearTimer,timersByKey,onPersisted:()=>{}
  });
  const first = scheduler();
  first.scheduleSave("weightHistory","pending");
  timer.fire(1);
  first.scheduleSave("weightHistory","stale");
  const next = scheduler();
  const saving = next.saveNow("weightHistory",[1]);
  timer.fire(2);
  assert.deepEqual(writes,["pending"]);
  release();
  await saving;
  assert.deepEqual(writes,["pending","[1]"]);
  await assert.rejects(next.saveNow("weightHistory","failure"),/offline/);
  await first.suspend();
  await assert.rejects(next.saveNow("weightHistory",[]),/suspended/);
  first.resume();
});

contractTest("publishes the same factory and requires every scheduler dependency", ({ createAutosaveScheduler }) => {
  assert.equal(typeof createAutosaveScheduler, "function");
  assert.throws(
    () => createAutosaveScheduler({
      storage: { set: async () => {} },
      setTimer: null,
      clearTimer: () => {},
      timersByKey: {},
      onPersisted: () => {}
    }),
    /requires storage, timer services, a timer map, and onPersisted/
  );
});
