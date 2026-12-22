const test = require("node:test");
const assert = require("node:assert/strict");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../history-loaders.js"))],
  ["ESM", () => import("../../src/composite/history-loaders.js")]
];
const { createDateUtils } = require("../../date-utils.js");
const civilDates = createDateUtils({
  normalizeLanguage: value => value,
  pickLang: (_lang, pt) => pt,
  localeForLang: () => "pt-BR"
});
const { MEAL_KEYS, STRINGS } = require("../../i18n.js").createI18n();

function normalizeLocalizedMealKeys(rawLog) {
  const normalized = {};
  for (const [key, entries] of Object.entries(rawLog || {})) {
    const enIndex = STRINGS.en.meals.indexOf(key);
    const esIndex = STRINGS.es.meals.indexOf(key);
    const translatedIndex = enIndex >= 0 ? enIndex : esIndex;
    const canonicalKey = translatedIndex >= 0 ? MEAL_KEYS[translatedIndex] : key;
    normalized[canonicalKey] = (normalized[canonicalKey] || []).concat(entries || []);
  }
  return normalized;
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function baseDependencies(overrides = {}) {
  return {
    storage: { get: async () => null },
    normalizeMealKeys: log => ({ normalized: log }),
    aggregateWeekRows: snapshot => snapshot,
    aggregateMealAverages: snapshot => snapshot,
    monthDays: () => [],
    calendarMarkerFor: (log, goal) => ({ log, goal }),
    resolveHistoricalGoals: snapshot => ({ effectiveGoal: { date: snapshot.date } }),
    addCivilDays: civilDates.addCivilDays,
    warn: () => {},
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createHistoryLoaders } = await load();
      return callback(createHistoryLoaders);
    });
  });
}

contractTest("reads historical log, water and note in parallel and returns normalized data without setters", async createHistoryLoaders => {
  const logRead = deferred();
  const noteRead = deferred();
  const calls = [];
  let setterCalls = 0;
  const loaders = createHistoryLoaders(baseDependencies({
    storage: {
      get(key) {
        calls.push(key);
        if (key.startsWith("waterIntake_")) return Promise.resolve({ value: '[{"ml":250},{"ml":500}]' });
        return key.startsWith("log_") ? logRead.promise : noteRead.promise;
      }
    },
    setHistoryLog: () => setterCalls++,
    setHistoryNote: () => setterCalls++
  }));

  const pending = loaders.loadHistoricalDate({ date: "2026-07-20", today: "2026-07-22" });
  assert.deepEqual(calls, ["log_v2_2026-07-20", "notes_2026-07-20", "waterIntake_2026-07-20", "suppLog_2026-07-20"]);
  logRead.resolve({ value: JSON.stringify({ Almoço: [{ kcal: 500 }] }) });
  noteRead.resolve({ value: "nota" });

  assert.deepEqual(await pending, {
    isHistorical: true,
    historyLog: { normalized: { Almoço: [{ kcal: 500 }] } },
    historyWater: 750,
    historyWaterEntries: [{ml: 250}, {ml: 500}],
    historySupplements: [],
    historyNote: "nota"
  });
  assert.equal(setterCalls, 0);
});

contractTest("returns a neutral TODAY result without reading storage", async createHistoryLoaders => {
  let reads = 0;
  const { loadHistoricalDate } = createHistoryLoaders(baseDependencies({
    storage: { get: async () => { reads++; return null; } }
  }));

  assert.deepEqual(
    await loadHistoricalDate({ date: "2026-07-22", today: "2026-07-22" }),
    { isHistorical: false }
  );
  assert.equal(reads, 0);
});

contractTest("uses the retrocompatible granular reader instead of stale aggregate logs", async createHistoryLoaders => {
  const reads = [];
  const {loadHistoricalDate} = createHistoryLoaders(baseDependencies({
    storage: {
      async get(key) { reads.push(`get:${key}`); return {value: "nota"}; },
      async readDailyStateCompatible(date) {
        reads.push(`daily:${date}`);
        return {log: {Jantar: [{id: "granular"}]}, waterIntake: [{ml: 330, time: "09:15"}], supplementLog: [{name:"Zinc"}]};
      }
    }
  }));

  const result = await loadHistoricalDate({date: "2026-07-20", today: "2026-07-22"});
  assert.equal(result.historyWater, 330);
  assert.deepEqual(result.historyWaterEntries, [{ml: 330, time: "09:15"}]);
  assert.deepEqual(result.historySupplements, [{name:"Zinc"}]);
  assert.deepEqual(result.historyLog, {normalized: {Jantar: [{id: "granular"}]}});
  assert.deepEqual(reads, ["get:notes_2026-07-20", "daily:2026-07-20"]);
});

contractTest("distinguishes no historical water from an unreadable intake", async createHistoryLoaders => {
  for (const [value, expected] of [[undefined, 0], ["{", null], ['[{"ml":"125"},{"ml":-10},null]', 125]]) {
    const { loadHistoricalDate } = createHistoryLoaders(baseDependencies({
      storage: { get: async key => key.startsWith("waterIntake_") ? { value } : null }
    }));
    const result = await loadHistoricalDate({ date: "2026-07-20", today: "2026-07-22" });
    assert.equal(result.historyWater, expected);
  }
});

contractTest("keeps invalid historical JSON as a rejected loader promise", async createHistoryLoaders => {
  const { loadHistoricalDate } = createHistoryLoaders(baseDependencies({
    storage: {
      get: async key => key.startsWith("log_") ? { value: "{" } : { value: "note" }
    }
  }));

  await assert.rejects(
    loadHistoricalDate({ date: "2026-07-20", today: "2026-07-22" }),
    SyntaxError
  );
});

contractTest("loads weekly history in one grouped request from the supplied civil today", async createHistoryLoaders => {
  const groupedReads = [];
  let aggregateInput;
  const { loadWeekRows } = createHistoryLoaders(baseDependencies({
    storage: {
      async getMany(keys) {
        groupedReads.push(keys);
        return Object.fromEntries(keys.map((key, index) => [
          key,
          { value: JSON.stringify({ Outro: [{ protein: index + 1 }] }) }
        ]));
      }
    },
    aggregateWeekRows(snapshot) {
      aggregateInput = snapshot;
      return [{ aggregated: true }];
    }
  }));
  const goalContext = { marker: "goal-context" };
  const todayLog = { Hoje: [{ kcal: 1 }] };

  const result = await loadWeekRows({
    today: "2026-07-22",
    todayLog,
    trainingByDate: { "2026-07-21": false },
    goalContext
  });

  assert.deepEqual(result, [{ aggregated: true }]);
  assert.equal(groupedReads.length, 1);
  assert.equal(groupedReads[0].length, 7);
  assert.equal(aggregateInput.dayDescriptors.length, 8);
  assert.deepEqual(aggregateInput.dayDescriptors[0], { date: "2026-07-15", day: 15 });
  assert.deepEqual(aggregateInput.dayDescriptors.at(-1), { date: "2026-07-22", day: 22 });
  assert.strictEqual(aggregateInput.logsByDate["2026-07-22"], todayLog);
  assert.strictEqual(aggregateInput.goalContext, goalContext);
});

contractTest("normalizes canonical, EN, ES, mixed, and unknown meal keys only in the analysis copy", async createHistoryLoaders => {
  const groupedReads = [];
  let aggregateInput;
  const storedLogs = [
    { "Café da manhã": [{ id: "canonical", protein: 10 }] },
    { Breakfast: [{ id: "english", protein: 20 }] },
    { Desayuno: [{ id: "spanish", protein: 30 }] },
    {
      "Café da manhã": [{ id: "mixed-canonical", protein: 40 }],
      Breakfast: [{ id: "mixed-english", protein: 50 }],
      Desayuno: [{ id: "mixed-spanish", protein: 60 }],
      "Legacy brunch": [{ id: "unknown", protein: 70 }]
    }
  ];
  const storedSnapshot = structuredClone(storedLogs);
  const { loadMealAnalysisData } = createHistoryLoaders(baseDependencies({
    storage: {
      async getMany(keys) {
        groupedReads.push(keys);
        return Object.fromEntries(keys.map((key, index) => [
          key,
          index < storedLogs.length ? { value: JSON.stringify(storedLogs[index]) } : null
        ]));
      }
    },
    normalizeMealKeys: normalizeLocalizedMealKeys,
    aggregateMealAverages(snapshot) {
      aggregateInput = snapshot;
      return { done: true };
    }
  }));

  assert.deepEqual(await loadMealAnalysisData({ today: "2026-07-22", mealKeys: ["Café da manhã"] }), { done: true });
  assert.equal(groupedReads.length, 1);
  assert.equal(groupedReads[0].length, 30);
  assert.deepEqual(storedLogs, storedSnapshot);
  assert.notStrictEqual(aggregateInput.dailyLogs[0], storedLogs[0]);
  assert.deepEqual(aggregateInput.mealKeys, ["Café da manhã"]);
  assert.deepEqual(aggregateInput.dailyLogs, [
    { "Café da manhã": [{ id: "canonical", protein: 10 }] },
    { "Café da manhã": [{ id: "english", protein: 20 }] },
    { "Café da manhã": [{ id: "spanish", protein: 30 }] },
    {
      "Café da manhã": [
        { id: "mixed-canonical", protein: 40 },
        { id: "mixed-english", protein: 50 },
        { id: "mixed-spanish", protein: 60 }
      ],
      "Legacy brunch": [{ id: "unknown", protein: 70 }]
    }
  ]);
});

contractTest("keeps invalid weekly and meal JSON as rejected promises", async createHistoryLoaders => {
  const dependencies = baseDependencies({
    storage: { get: async () => ({ value: "{" }) }
  });
  const { loadWeekRows, loadMealAnalysisData } = createHistoryLoaders(dependencies);

  await assert.rejects(
    loadWeekRows({ today: "2026-07-22", todayLog: {}, trainingByDate: {}, goalContext: {} }),
    SyntaxError
  );
  await assert.rejects(loadMealAnalysisData({ today: "2026-07-22", mealKeys: [] }), SyntaxError);
});

contractTest("loads calendar days in parallel and keeps present, missing, invalid, and TODAY markers distinct only by input", async createHistoryLoaders => {
  const reads = new Map();
  const warnings = [];
  const goalCalls = [];
  const normalizerCalls = [];
  const storage = {
    get(key) {
      const item = deferred();
      reads.set(key, item);
      return item.promise;
    }
  };
  const { loadCalendarMonthData } = createHistoryLoaders(baseDependencies({
    storage,
    monthDays: () => [null, "2026-07-01", "2026-07-02", "2026-07-03", "2026-07-04", "2026-07-05"],
    normalizeMealKeys(log) {
      normalizerCalls.push(log);
      return { normalized: log };
    },
    resolveHistoricalGoals(snapshot) {
      goalCalls.push(snapshot);
      return { effectiveGoal: { protein: snapshot.dayIsTraining ? 100 : 80 } };
    },
    warn: (...args) => warnings.push(args)
  }));
  const todayLog = { Hoje: [{ protein: 10 }] };
  const goalContext = {
    weightHistory: [],
    currentWeight: 80,
    currentHeight: 180,
    profileData: {},
    nutritionPrefs: {},
    customGoals: {},
    goalHistory: { "2026-07-01": { protein: 90 } }
  };

  const pending = loadCalendarMonthData({
    calendarMonth: "2026-07",
    today: "2026-07-04",
    todayLog,
    trainingByDate: { "2026-07-01": false },
    goalContext
  });

  assert.deepEqual([...reads.keys()], [
    "log_v2_2026-07-01",
    "log_v2_2026-07-02",
    "log_v2_2026-07-03"
  ]);
  reads.get("log_v2_2026-07-01").resolve({ value: JSON.stringify({ Almoço: [{ kcal: 500 }] }) });
  reads.get("log_v2_2026-07-02").reject(new Error("offline"));
  reads.get("log_v2_2026-07-03").resolve({ value: "{" });

  const result = await pending;
  assert.deepEqual(result["2026-07-01"].log, { normalized: { Almoço: [{ kcal: 500 }] } });
  assert.deepEqual(result["2026-07-02"].log, {});
  assert.deepEqual(result["2026-07-03"].log, {});
  assert.strictEqual(result["2026-07-04"].log, todayLog);
  assert.equal(Object.hasOwn(result, "2026-07-05"), false);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][0], "Registro diário inválido no calendário:");
  assert.equal(warnings[0][1], "2026-07-03");
  assert.equal(normalizerCalls.length, 1);
  assert.equal(goalCalls.find(call => call.date === "2026-07-01").dayIsTraining, false);
  assert.deepEqual(goalCalls.find(call => call.date === "2026-07-01").frozenGoal, { protein: 90 });
});

contractTest("publishes the factory and requires every loader dependency", createHistoryLoaders => {
  assert.equal(typeof createHistoryLoaders, "function");
  assert.throws(
    () => createHistoryLoaders(baseDependencies({ addCivilDays: null })),
    /requires storage and all history-loader dependency functions/
  );
});

contractTest("groups recent, pattern, and report windows through the same port", async createHistoryLoaders => {
  const groups = [];
  const storage = {
    async getMany(keys) {
      groups.push(keys);
      return Object.fromEntries(keys.map(key => {
        if (key.startsWith("log_v2_")) return [key, {value: JSON.stringify({Outro: [{kcal: 1}]})}];
        if (key.startsWith("notes_")) return [key, {value: "nota"}];
        return [key, {value: "[]"}];
      }));
    }
  };
  const loaders = createHistoryLoaders(baseDependencies({storage}));
  const recent = await loaders.loadRecentMealDays({today: "2026-07-22", todayLog: {Hoje: []}, days: 3});
  const patterns = await loaders.loadEatingPatternDays({today: "2026-07-22", days: 2});
  const logs = await loaders.loadLogDays({
    dates: ["2026-07-21", "2026-07-22"],
    today: "2026-07-22",
    todayLog: {Hoje: []}
  });
  const reports = await loaders.loadReportDays({
    dates: ["2026-07-21", "2026-07-22"],
    today: "2026-07-22",
    todayRecords: {log: {Hoje: []}, note: "hoje", water: "[]", supplements: "[]"}
  });

  assert.equal(groups.length, 4);
  assert.equal(groups[0].length, 2);
  assert.equal(groups[1].length, 2);
  assert.equal(groups[2].length, 1);
  assert.equal(groups[3].length, 4);
  assert.equal(recent.length, 3);
  assert.equal(patterns.length, 2);
  assert.deepEqual(logs[0].log, {normalized: {Outro: [{kcal: 1}]}});
  assert.deepEqual(logs[1].log, {Hoje: []});
  assert.deepEqual(reports[0], {
    date: "2026-07-21",
    log: {normalized: {Outro: [{kcal: 1}]}},
    note: "nota",
    water: "[]",
    supplements: "[]"
  });
  assert.equal(reports[1].note, "hoje");
});

contractTest("reuses the storage subscription port for a complete history window", async createHistoryLoaders => {
  const calls = [];
  let subscribedListener;
  const stop = () => calls.push("stop");
  const loaders = createHistoryLoaders(baseDependencies({
    storage: {
      get: async () => null,
      subscribeMany(keys, listener) {
        calls.push(keys);
        subscribedListener = listener;
        return stop;
      }
    }
  }));
  const values = [];
  const unsubscribe = loaders.subscribeHistoryWindow({
    dates: ["2026-07-20", "2026-07-21"],
    prefixes: ["log_v2_", "notes_"],
    onValue: value => values.push(value)
  });
  assert.deepEqual(calls[0], [
    "log_v2_2026-07-20", "notes_2026-07-20",
    "log_v2_2026-07-21", "notes_2026-07-21"
  ]);
  subscribedListener({records: {}, complete: true, fromCache: true});
  assert.equal(values.length, 1);
  unsubscribe();
  assert.equal(calls.at(-1), "stop");
});

contractTest("week reuses granular water and distinguishes missing, zero, and today's intake", async createHistoryLoaders => {
  const reads=[];
  const {loadWeekRows}=createHistoryLoaders(baseDependencies({
    normalizeMealKeys: normalizeLocalizedMealKeys,
    storage:{
      get:async()=>assert.fail('unexpected extra read'),
      async readDailyStateCompatible(date) {
        reads.push(date);
        return {log:{Lunch:[{protein:30}],Dinner:[]},waterIntake:date.endsWith("21")?[{ml:0}]:[]};
      }
    },
    aggregateWeekRows:({dayDescriptors,today})=>dayDescriptors.map(({date})=>({date,isToday:date===today,waterGoal:date.endsWith("21")?2.65:undefined}))
  }));
  const rows=await loadWeekRows({today:"2026-07-22",todayLog:{},todayWater:[{ml:250},{ml:500}],waterGoal:2500,trainingByDate:{"2026-07-21":false},goalContext:{}});
  assert.equal(new Set(reads).size,7);
  assert.equal(reads.length,7);
  assert.equal(rows[5].water,null);
  assert.equal(rows[6].water,0);
  assert.equal(rows[6].waterGoal,2.65);
  assert.equal(rows[6].isTraining,false);
  assert.deepEqual(rows[6].mealNames,["Almoço"]);
  assert.equal(rows[7].water,.75);
  assert.equal(rows[7].waterGoal,2.5);
});
