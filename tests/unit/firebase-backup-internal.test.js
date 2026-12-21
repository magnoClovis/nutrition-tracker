const test = require("node:test");
const assert = require("node:assert/strict");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../firebase-backup-internal.js"))],
  ["ESM", () => import("../../src/firebase/firebase-backup-internal.js")]
];
const mergeHelpers = require("../../firebase-backup-merge-internal.js");

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function parseStorageJson(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (!text) return null;
  try { return JSON.parse(text); } catch (_) { return value; }
}

function loadBackup(createFirebaseBackup, {
  uid = "user-1",
  root = {},
  data = {},
  current = {},
  failures = {},
  prepareExport,
  completeRestore,
  exportDailyData,
  readBackupValue,
  createPreviewReadBackupValue,
  restoreDailyValue,
  missingData
} = {}) {
  const stored = new Map(Object.entries(current));
  const writes = [];
  const patches = [];
  const clearedFallbacks = [];
  const service = createFirebaseBackup({
    getUid: () => uid,
    async fbGet3(key) {
      if (failures.currentRead === true || failures.currentRead === key) throw new Error("current read failed");
      return stored.has(key) ? {value: stored.get(key)} : null;
    },
    async fbSet3(key, value) {
      if (failures.write === true || failures.write === key) throw new Error("write failed");
      writes.push({key, value});
      stored.set(key, value);
    },
    clearLocalFallback(key) {
      clearedFallbacks.push(key);
    },
    storageValue2: value => typeof value === "string" ? value : JSON.stringify(value),
    parseStorageJson3: parseStorageJson,
    async loadRootFields3() {
      if (failures.root) throw new Error("root failed");
      return root;
    },
    async listDataKeys3() {
      if (failures.dataList) throw new Error("data list failed");
      return Object.keys(data);
    },
    async getDataDoc3(key) {
      if (failures.dataRead === true || failures.dataRead === key) throw new Error("data read failed");
      if (missingData === true || missingData === key) return null;
      return Object.prototype.hasOwnProperty.call(data, key) ? {value: data[key]} : null;
    },
    async patchRootFields3(fields, deleteKeys) {
      if (failures.patch) throw new Error("patch failed");
      patches.push({fields, deleteKeys});
    },
    normalizedIdentity: mergeHelpers.normalizedIdentity,
    mergeArrayValues: mergeHelpers.mergeArrayValues,
    mergeArrayValuesPreservingExisting: mergeHelpers.mergeArrayValuesPreservingExisting,
    mergeObjectValues: mergeHelpers.mergeObjectValues,
    prepareExport,
    completeRestore,
    exportDailyData,
    readBackupValue,
    createPreviewReadBackupValue,
    restoreDailyValue
  });

  return { service, stored, writes, patches, clearedFallbacks };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createFirebaseBackup } = await load();
      return callback(options => loadBackup(createFirebaseBackup, options));
    });
  });
}

contractTest("publishes the namespaced factory and four exact backup operations", loadBackup => {
  const { service } = loadBackup();
  assert.equal(typeof service.exportFullAccountBackup3, "function");
  assert.equal(service.exportFullAccountBackup3.length, 0);
  assert.equal(service.validateFullAccountBackup3.length, 1);
  assert.equal(service.previewFullAccountBackupImport3.length, 1);
  assert.equal(service.importFullAccountBackup3.length, 2);
});

contractTest("exports only complete canonical root and data shapes", async loadBackup => {
  const fixture = loadBackup({
    root: {activityLevel: "moderate", userName: "Private", _schemaVersion: 4},
    data: {pantry_v2: '[{"id":"food"}]', "notes_2026-07-18": "note"}
  });
  const backup = await fixture.service.exportFullAccountBackup3();
  assert.equal(backup.schema, "nutrition-tracker-account-backup");
  assert.equal(backup.version, 3);
  assert.deepEqual(plain(backup.root), {activityLevel: "moderate"});
  assert.deepEqual(plain(backup.data), {
    pantry_v2: '[{"id":"food"}]',
    "notes_2026-07-18": "note"
  });
  assert.equal("legacy" in backup, false);
  assert.deepEqual(plain(backup.counts), {root: 1, data: 2});
});

contractTest("fails the export when any canonical account read is incomplete", async loadBackup => {
  const cases = [
    ["root", {root: {height: 180}, failures: {root: true}}],
    ["data-list", {root: {height: 180}, data: {pantry_v2: "[]"}, failures: {dataList: true}}],
    ["data-document", {
      root: {height: 180}, data: {pantry_v2: "[]"}, failures: {dataRead: "pantry_v2"}
    }],
    ["data-document", {
      root: {height: 180}, data: {pantry_v2: "[]"}, missingData: "pantry_v2"
    }],
    ["daily-data", {
      root: {height: 180}, exportDailyData: async () => { throw new Error("daily read failed"); }
    }]
  ];

  for (const [stage, options] of cases) {
    await assert.rejects(
      loadBackup(options).service.exportFullAccountBackup3(),
      error => error.code === "backup-export-read-failed" && error.stage === stage
    );
  }
});

contractTest("records whether pending writes were flushed or the export was created offline", async loadBackup => {
  const online = loadBackup({
    root: {height: 180},
    prepareExport: async () => ({mode: "online", pendingWrites: "flushed"})
  });
  assert.deepEqual(plain((await online.service.exportFullAccountBackup3()).consistency), {
    mode: "online",
    pendingWrites: "flushed"
  });

  const offline = loadBackup({
    root: {height: 180},
    prepareExport: async () => ({mode: "offline", pendingWrites: "included-from-local-cache"})
  });
  assert.deepEqual(plain((await offline.service.exportFullAccountBackup3()).consistency), {
    mode: "offline",
    pendingWrites: "included-from-local-cache"
  });
});

contractTest("exports granular daily state through the legacy-compatible backup shape", async loadBackup => {
  const fixture = loadBackup({
    data: {"log_v2_2026-08-29": '{"stale":[]}'},
    exportDailyData: async () => ({
      "log_v2_2026-08-29": {"Almoço": [{id: "meal-1"}]},
      "waterIntake_2026-08-29": [{id: "water-1", ml: 250}],
    }),
  });

  const backup = await fixture.service.exportFullAccountBackup3();
  assert.deepEqual(JSON.parse(backup.data["log_v2_2026-08-29"]), {
    "Almoço": [{id: "meal-1"}],
  });
  assert.deepEqual(JSON.parse(backup.data["waterIntake_2026-08-29"]), [
    {id: "water-1", ml: 250},
  ]);
});

contractTest("reads and restores granular daily values through dedicated backup ports", async loadBackup => {
  const restored = [];
  const fixture = loadBackup({
    readBackupValue: async key => key === "waterIntake_2026-08-29"
      ? {value: '[{"id":"old-water"}]'}
      : null,
    restoreDailyValue: async (key, value) => restored.push({key, value}),
  });
  const backup = {"waterIntake_2026-08-29": '[{"id":"new-water"}]'};
  const preview = await fixture.service.previewFullAccountBackupImport3(backup);
  assert.equal(preview.categories[0].existingKeys, 1);

  await fixture.service.importFullAccountBackup3(backup, {categories: {water: "replace"}});
  assert.deepEqual(restored, [{
    key: "waterIntake_2026-08-29",
    value: '[{"id":"new-water"}]',
  }]);
});

contractTest("waits for restored SDK writes before reporting online completion", async loadBackup => {
  const events = [];
  const fixture = loadBackup({
    completeRestore: async () => {
      events.push("flush");
      return {mode: "online", pendingWrites: "flushed"};
    }
  });
  const result = await fixture.service.importFullAccountBackup3(
    {pantry_v2: "[]"},
    {categories: {pantry: "replace"}}
  );
  assert.deepEqual(events, ["flush"]);
  assert.deepEqual(plain(result.sync), {mode: "online", pendingWrites: "flushed"});
});

contractTest("accepts legacy-flat backups and preserves legacy-root-data collision order", async loadBackup => {
  const { service } = loadBackup();
  assert.deepEqual(plain(service.validateFullAccountBackup3({pantry_v2: "[]"})), {
    ok: true,
    errors: [],
    counts: {root: 0, data: 0, legacy: 0, importable: 1}
  });

  const preview = await service.previewFullAccountBackupImport3({
    schema: "nutrition-tracker-account-backup",
    version: 3,
    legacy: {pantry_v2: '[{"id":"legacy"}]'},
    root: {pantry_v2: '[{"id":"root-1"},{"id":"root-2"}]'},
    data: {pantry_v2: '[{"id":"data-1"},{"id":"data-2"},{"id":"data-3"}]'}
  });
  assert.equal(preview.categories[0].total, 3);
});

contractTest("preview returns existingItems and fails closed when existing data cannot be read", async loadBackup => {
  const incoming = {pantry_v2: '[{"id":"existing"},{"id":"new"}]'};
  const existing = loadBackup({current: {pantry_v2: '[{"id":"existing"}]'}});
  const existingPreview = await existing.service.previewFullAccountBackupImport3(incoming);
  assert.deepEqual(plain(existingPreview.categories[0]), {
    id: "pantry",
    keys: ["pantry_v2"],
    total: 2,
    newItems: 1,
    existingItems: 1,
    existingKeys: 1,
    newKeys: 0
  });

  const failedRead = loadBackup({
    current: {pantry_v2: '[{"id":"existing"}]'},
    failures: {currentRead: "pantry_v2"}
  });
  await assert.rejects(
    failedRead.service.previewFullAccountBackupImport3(incoming),
    /Could not read existing data while previewing backup import/
  );
});

contractTest("creates an isolated reader per preview without changing content or counts", async loadBackup => {
  const incoming = {
    "log_v2_2026-09-27": '{"Almoço":[{"id":"meal-new"}]}',
    "waterIntake_2026-09-27": '[{"id":"water-new","ml":250}]',
    "suppLog_2026-09-27": '[{"id":"supp-new"}]'
  };
  const current = {
    "log_v2_2026-09-27": '{"Almoço":[{"id":"meal-old"}]}',
    "waterIntake_2026-09-27": '[{"id":"water-old","ml":200}]',
    "suppLog_2026-09-27": '[{"id":"supp-old"}]'
  };
  const baseline = loadBackup({current});
  const readerCreations = [];
  const isolated = loadBackup({
    current,
    createPreviewReadBackupValue() {
      readerCreations.push("created");
      return async key => Object.prototype.hasOwnProperty.call(current, key)
        ? {value: current[key]}
        : null;
    }
  });

  const expected = await baseline.service.previewFullAccountBackupImport3(incoming);
  const first = await isolated.service.previewFullAccountBackupImport3(incoming);
  const second = await isolated.service.previewFullAccountBackupImport3(incoming);

  assert.deepEqual(plain(first), plain(expected));
  assert.deepEqual(plain(second), plain(expected));
  assert.equal(readerCreations.length, 2);
});

contractTest("preserves append merges, existing daily records, replace writes, and schema flags", async loadBackup => {
  const dayKey = "log_v2_2026-07-18";
  const append = loadBackup({
    current: {
      pantry_v2: '[{"id":"existing","name":"Rice"}]',
      [dayKey]: '{"meals":{"Almoço":[]}}'
    }
  });
  const incoming = {
    pantry_v2: '[{"id":"new","name":"Beans"}]',
    [dayKey]: '{"meals":{"Almoço":[{"id":"new-meal"}]}}'
  };
  assert.deepEqual(
    plain(await append.service.importFullAccountBackup3(incoming, {categories: {pantry: "append", diary: "append"}})),
    {imported: 1, skipped: 1}
  );
  assert.match(JSON.stringify(append.stored.get("pantry_v2")), /existing/);
  assert.match(JSON.stringify(append.stored.get("pantry_v2")), /new/);
  assert.deepEqual(append.clearedFallbacks, ["pantry_v2"]);
  assert.equal(append.stored.get(dayKey), '{"meals":{"Almoço":[]}}');
  assert.equal(append.patches.length, 1);
  assert.equal(append.patches[0].fields._schemaVersion, 4);
  assert.equal(append.patches[0].fields._storageSchemaVerified, true);
  assert.equal(append.patches[0].fields._legacyCleanupDone, true);
  assert.deepEqual(plain(append.patches[0].deleteKeys), ["_legacyCleanupErrorAt"]);

  const replace = loadBackup({current: {[dayKey]: "old"}});
  assert.deepEqual(
    plain(await replace.service.importFullAccountBackup3({[dayKey]: "new"}, {categories: {diary: "replace"}})),
    {imported: 1, skipped: 0}
  );
  assert.equal(replace.stored.get(dayKey), "new");
  assert.deepEqual(replace.clearedFallbacks, [dayKey]);
});

contractTest("fails closed before any import write when an append read fails", async loadBackup => {
  const fixture = loadBackup({failures: {currentRead: "pantry_v2"}});
  await assert.rejects(
    fixture.service.importFullAccountBackup3(
      {height: 180, pantry_v2: '[{"id":"backup-food","name":"Beans"}]'},
      {categories: {profile: "replace", pantry: "append"}}
    ),
    error => error.code === "backup-import-read-failed" && error.targetKey === "pantry_v2"
  );
  assert.deepEqual(fixture.writes, []);
  assert.deepEqual(fixture.patches, []);
  assert.deepEqual(fixture.clearedFallbacks, []);
});

contractTest("preserves the current pantry item when append collides by identity", async loadBackup => {
  const fixture = loadBackup({
    current: {pantry_v2: '[{"id":"food-1","name":"Rice","kcal":100},{"id":"food-2","name":"Beans"}]'}
  });
  const result = await fixture.service.importFullAccountBackup3(
    {pantry_v2: '[{"id":"food-1","name":"Old rice","kcal":999,"protein":999},{"id":"food-3","name":"Oats"}]'},
    {categories: {pantry: "append"}}
  );
  const pantry = parseStorageJson(fixture.stored.get("pantry_v2"));
  assert.deepEqual(plain(result), {imported: 1, skipped: 0});
  assert.deepEqual(pantry.find(item => item.id === "food-1"), {id: "food-1", name: "Rice", kcal: 100});
  assert.deepEqual(pantry.find(item => item.id === "food-3"), {id: "food-3", name: "Oats"});
});

contractTest("pantry review cancels a mixed restore before writes and preserves protected IDs", async loadBackup => {
  const fixture = loadBackup({current: {pantry_v2: '[{"id":"old","name":"Rice"}]'}});
  const result = await fixture.service.importFullAccountBackup3(
    {height:180, pantry_v2:'[{"id":"old","name":"Different"},{"id":"new","name":"Rice"}]'},
    {categories:{profile:"replace",pantry:"append"}, reviewPantry: async (existing, incoming) => {
      assert.equal(existing[0].name,"Rice");
      assert.deepEqual(incoming.map(item=>item.id),["new"]);
      return null;
    }}
  );
  assert.equal(result.cancelled,true);
  assert.deepEqual(fixture.writes,[]);
  assert.deepEqual(fixture.patches,[]);
});

contractTest("pantry replacement reviews within the file without adding the old pantry", async loadBackup => {
  const fixture = loadBackup({current:{pantry_v2:'[{"id":"old"}]'}});
  await fixture.service.importFullAccountBackup3(
    {pantry:'[{"id":"a"},{"id":"b"}]'},
    {categories:{pantry:"replace"}, reviewPantry: async (existing, incoming) => {
      assert.deepEqual(existing,[]);
      return incoming.slice(0,1);
    }}
  );
  assert.deepEqual(parseStorageJson(fixture.stored.get("pantry_v2")),[{id:"a"}]);
});

contractTest("pantry review rejects concurrent changes before any backup write", async loadBackup => {
  const fixture = loadBackup({current:{pantry_v2:"[]"}});
  await assert.rejects(fixture.service.importFullAccountBackup3(
    {height:180, pantry_v2:'[{"id":"a"}]'},
    {categories:{profile:"replace",pantry:"append"}, reviewPantry: async (_, incoming) => {
      fixture.stored.set("pantry_v2",'[{"id":"b"}]');
      return incoming;
    }}
  ), /changed during review/);
  assert.deepEqual(fixture.writes,[]);
  assert.deepEqual(fixture.patches,[]);
});

contractTest("imports a legacy pantry alias into pantry_v2", async loadBackup => {
  const fixture = loadBackup();
  const result = await fixture.service.importFullAccountBackup3(
    {pantry: '[{"id":"legacy-food"}]'},
    {categories: {pantry: "replace"}}
  );
  assert.deepEqual(plain(result), {imported: 1, skipped: 0});
  assert.equal(fixture.writes[0].key, "pantry_v2");
  assert.deepEqual(fixture.clearedFallbacks, ["pantry_v2"]);
});

contractTest("preserves prior batches without rollback when a later write fails", async loadBackup => {
  const incoming = {};
  for (let day = 1; day <= 16; day++) {
    const key = `notes_2026-07-${String(day).padStart(2, "0")}`;
    incoming[key] = `note-${day}`;
  }
  const fixture = loadBackup({failures: {write: "notes_2026-07-16"}});
  await assert.rejects(
    fixture.service.importFullAccountBackup3(incoming, {categories: {notes: "replace"}}),
    /write failed/
  );
  assert.equal(fixture.writes.length, 15);
  assert.equal(fixture.clearedFallbacks.length, 15);
  assert.equal(fixture.patches.length, 0);
});
