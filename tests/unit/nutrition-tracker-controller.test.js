const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../nutrition-tracker-controller.js"))],
  ["ESM", () => import("../../src/controller/nutrition-tracker-controller.js")]
];

function createController(createNutritionTrackerController) {
  return createNutritionTrackerController({
    React,
    services: {
      resolveNutritionBackAction: () => null,
      resolveTabHistoryAfterNavigation: history => history
    },
    domain: {},
    screens: {},
    browser: {
      windowObject: {},
      documentObject: {},
      localStorageObject: {},
      navigatorObject: {},
      fetchRequest: async () => ({}),
      setTimeoutFn: setTimeout,
      clearTimeoutFn: clearTimeout,
      requestAnimationFrameFn: () => 0,
      consoleObject: console
    },
    constants: {}
  });
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createNutritionTrackerController } = await load();
      return callback(createNutritionTrackerController);
    });
  });
}

contractTest("keeps the complete hook protocol inside NutritionTracker", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.equal((source.match(/\buseState\s*\(/g) || []).length, 167); // RV-33 keeps the nutrient draft in the sheet.
  assert.equal((source.match(/\buseEffect\s*\(/g) || []).length, 46); // C26-B: hydration and notification destination.
  assert.equal((source.match(/\buseRef\s*\(/g) || []).length, 37); // RV-40 explicit meal choice plus both C26-B reminder refs.
});

contractTest("updates only the selected nutrient against the latest preferences", createControllerModule => {
  const { NutritionTracker } = createController(createControllerModule);
  const source = NutritionTracker.toString();
  const save = source.slice(source.indexOf("function saveGoals("), source.indexOf("// Persists nutrition"));
  let goals = Object.freeze({ protein: 130, fiber: 32 });
  const calls = [];
  const submit = new Function("editingGoals", "setCustomGoals", "setEditingGoals", "notify", "uiText",
    save + "return saveGoals;")("protein", update => { goals = update(goals); },
    key => calls.push(key), msg => calls.push(msg), (_, en) => en);
  for (const invalid of [NaN, Infinity, -1, 0, ""]) submit(invalid);
  assert.deepEqual(calls, []);
  assert.deepEqual(goals, { protein: 130, fiber: 32 });
  goals = Object.freeze({ ...goals, water: 2750 });
  submit(142.5);
  assert.deepEqual(goals, { protein: 142.5, fiber: 32, water: 2750 });
  submit(null);
  assert.deepEqual(goals, { fiber: 32, water: 2750 });
  assert.deepEqual(calls, [false, "Custom goal saved.", false, "Back to auto goal."]);
});

contractTest("ignores duplicate requests and stale dish estimates after returning to the menu", async createControllerModule => {
  const { NutritionTracker } = createController(createControllerModule);
  const source = NutritionTracker.toString();
  const estimate = source.slice(source.indexOf("async function estimateMealDescription"), source.indexOf("function currentDescribedEntries"));
  const close = source.slice(source.indexOf("async function closeMealRegistration"), source.indexOf("async function saveMealRegistration"));
  assert.match(close, /descriptionRequestRef.current = null/);
  const request = {current: null}, replies = [], results = [], loading = [];
  const submit = new Function("descriptionRequestRef", "requestDishEstimate", "setDescribeResult", "setDescribeLoading",
    'const mealDescription = "Rice", lang = "en"; ' + estimate + "return estimateMealDescription;")(
    request, () => new Promise(resolve => replies.push(resolve)), result => results.push(result), state => loading.push(state));
  const pending = submit();
  await submit();
  assert.equal(replies.length, 1);
  request.current = null;
  const next = submit();
  replies[0]({status: "success", result: "stale"});
  await pending;
  assert.deepEqual(results, [null, null]);
  assert.equal(loading.at(-1), true);
  replies[1]({status: "success", result: "current"});
  await next;
  assert.deepEqual(results, [null, null, "current"]);
  assert.equal(loading.at(-1), false);
});

contractTest("reuses the complete pantry ordering when search is empty", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.match(source, /const sortedAllPantry = \[\.\.\.pantry\]\.sort\(comparePantryName\)/);
  assert.match(source, /const sortedPantry = pantrySearch\.trim\(\) \? libraryMatches\(sortedAllPantry, pantrySearch\) : sortedAllPantry/);
});

contractTest("routes every I4 creation path through the existing Add contracts", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const start = source.indexOf("function selectCreateMode");
  const end = source.indexOf("const [trainingByDate", start);
  const block = source.slice(start, end);

  assert.ok(start >= 0);
  assert.match(block, /setCreateMenuOpen\(false\)/);
  assert.match(block, /openAddForMeal\(createMeal, mealChosen\.current\)/);
  assert.match(block, /selectAddMode\(mode\)/);
  assert.match(block, /function closeCreateMenu\(\)/);
  assert.match(block, /querySelector\('\[data-tutorial="open-log-sheet"\]'\)/);
  assert.match(source, /onSelectCreateMode: selectCreateMode/);
  assert.match(source, /onCloseCreateMenu: closeCreateMenu/);
  assert.equal((source.match(/section: "recent"/g) || []).length, 1);
});

contractTest("routes browser dialog decisions through the injected generic service", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.doesNotMatch(source, /window\.(?:alert|confirm|prompt)\s*\(/);
  assert.match(source, /await dialog\.prompt\(\{/);
  assert.equal((source.match(/await dialog\.confirm\(\{/g) || []).length, 6);
  assert.match(source, /async function removeWater[\s\S]*?await dialog\.confirm[\s\S]*?setWaterIntake/);
  assert.match(source, /tone: "danger"/);
});

contractTest("cuts aggregate daily autosaves only when granular persistence is available", createNutritionTrackerController => {
  const {NutritionTracker} = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.match(source, /dailyEntryPersistence\.persist\("meal", TODAY, log\)/);
  assert.match(source, /dailyEntryPersistence\.persist\("water", TODAY, waterIntake\)/);
  assert.match(source, /dailyEntryPersistence\.persist\("supplement", TODAY, suppLog\)/);
  assert.match(source, /if \(dailyEntryPersistence\.granular\)[\s\S]*?else \{[\s\S]*?scheduleSave\("log_v2_"/);
  assert.match(source, /dailyEntryPersistence\.persist\("meal", viewDate, nextLog\)/);
});

contractTest('publishes reminder water snapshots only after hydration or successful persistence', createNutritionTrackerController => {
  const {NutritionTracker} = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  assert.match(source, /waterReminderHydratedRef\.current = false/);
  assert.match(source, /waterReminderHydratedRef\.current = loadedResults\[6\]\.ok && loadedResults\[8\]\.ok/);
  assert.match(source, /dailyEntryPersistence\.persist\("water", TODAY, waterIntake\)\s*\.then\(/);
  assert.match(source, /onReminderWaterState\(reminderWaterSnapshotRef\.current\)/);
  assert.match(source, /persist\("meal", TODAY, log\)\s*\.then\(\(\) => confirmReminderMeals\(TODAY, log\)\)/);
  assert.match(source, /if \(key === 'log_v2_' \+ TODAY\) confirmReminderMeals\(TODAY, log\)/);
  assert.match(source, /snapshot\.date !== date/);
});

contractTest("routes historical screens and reports through grouped cache-first loaders", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  for (const loader of [
    "loadRecentMealDays",
    "loadEatingPatternDays",
    "loadLogDays",
    "loadReportDays",
    "subscribeHistoryWindow"
  ]) {
    assert.match(source, new RegExp(`\\b${loader}\\b`));
  }
  assert.doesNotMatch(source, /await\s+storage\.get\(["']log_v2_/);
});

contractTest("passes all nutrient coverage to AI feedback without raw profile fields", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const feedbackStart = source.indexOf("week: weekData.map(day => ({");
  const feedbackEnd = source.indexOf("}))", feedbackStart);
  const feedbackSnapshot = source.slice(feedbackStart, feedbackEnd);

  assert.ok(feedbackStart >= 0);
  assert.match(feedbackSnapshot, /protein: day\.protein/);
  assert.match(feedbackSnapshot, /kcal: day\.kcal/);
  assert.match(feedbackSnapshot, /sugars: day\.sugars/);
  assert.match(feedbackSnapshot, /satfat: day\.satfat/);
  assert.match(feedbackSnapshot, /nutrientCoverage: day\.nutrientCoverage/);
  const generatorStart = source.indexOf("async function generateFeedback(type)");
  const generatorEnd = source.indexOf("// Genetic Algorithm Meal Suggester", generatorStart);
  const generator = source.slice(generatorStart, generatorEnd);
  assert.doesNotMatch(generator, /userName|birthDate|gender|currentWeight|currentHeight|viewWeight|viewHeight/);
});

contractTest("uses structured pantry suggestions without fuzzy food-name matching", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const start = source.indexOf("async function generateMealSuggestions");
  const end = source.indexOf("function reportDateShift", start);
  const block = source.slice(start, end);

  assert.match(block, /requestPantrySuggestions\(\{/);
  assert.match(block, /remaining: \{\s*protein: remainProt,\s*kcal: remainKcal,\s*carbs: remainCarbs\s*\}/);
  assert.match(block, /buildEntry\(item\.food, item\.quantity\)/);
  assert.doesNotMatch(block, /callAI\(|JSON\.parse|\.includes\(item\.food|item\.food\.toLowerCase/);
});

contractTest("computes the next real local midnight across DST transitions", createNutritionTrackerController => {
  const { millisecondsUntilNextLocalDay } = createController(createNutritionTrackerController);
  const originalTimezone = process.env.TZ;
  try {
    const cases = [
      ["America/New_York", new Date(2026, 2, 8, 0, 0, 0), 23],
      ["America/New_York", new Date(2026, 10, 1, 0, 0, 0), 25],
      ["Europe/Madrid", new Date(2026, 2, 29, 0, 0, 0), 23],
      ["Europe/Madrid", new Date(2026, 9, 25, 0, 0, 0), 25]
    ];
    for (const [timezone, , expectedHours] of cases) {
      process.env.TZ = timezone;
      const localMidnight = timezone === "America/New_York"
        ? new Date(2026, expectedHours === 23 ? 2 : 10, expectedHours === 23 ? 8 : 1, 0, 0, 0)
        : new Date(2026, expectedHours === 23 ? 2 : 9, expectedHours === 23 ? 29 : 25, 0, 0, 0);
      assert.equal(millisecondsUntilNextLocalDay(localMidnight), expectedHours * 60 * 60 * 1000);
    }
  } finally {
    if (originalTimezone == null) delete process.env.TZ;
    else process.env.TZ = originalTimezone;
  }
});

contractTest("reacts to a fake midnight clock and foreground checks without duplicate transitions", async createNutritionTrackerController => {
  const { createLocalDayClock } = createController(createNutritionTrackerController);
  let now = new Date(2026, 6, 31, 23, 59, 59, 900);
  let today = "2026-07-31";
  let nextTimerId = 0;
  const timers = new Map();
  const cleared = [];
  const windowListeners = new Map();
  const documentListeners = new Map();
  const transitions = [];
  const clock = createLocalDayClock({
    initialDay: today,
    readToday: () => today,
    readNow: () => now,
    setTimer(callback, delay) {
      const id = ++nextTimerId;
      timers.set(id, {callback, delay});
      return id;
    },
    clearTimer(id) {
      cleared.push(id);
      timers.delete(id);
    },
    async onDayChange(nextDay, previousDay) {
      transitions.push([previousDay, nextDay]);
    },
    windowObject: {
      addEventListener(name, callback) { windowListeners.set(name, callback); },
      removeEventListener(name) { windowListeners.delete(name); }
    },
    documentObject: {
      visibilityState: "visible",
      addEventListener(name, callback) { documentListeners.set(name, callback); },
      removeEventListener(name) { documentListeners.delete(name); }
    }
  });

  assert.equal(timers.size, 1);
  assert.equal([...timers.values()][0].delay, 150);
  now = new Date(2026, 7, 1, 0, 0, 0, 50);
  today = "2026-08-01";
  await [...timers.values()][0].callback();
  assert.deepEqual(transitions, [["2026-07-31", "2026-08-01"]]);

  await windowListeners.get("focus")();
  await documentListeners.get("visibilitychange")();
  assert.equal(transitions.length, 1);
  assert.equal(timers.size, 1);

  clock.dispose();
  assert.equal(timers.size, 0);
  assert.equal(windowListeners.size, 0);
  assert.equal(documentListeners.size, 0);
  assert.ok(cleared.length >= 1);
});

contractTest("rehydrates only the new civil day's log, water, supplements, and note", async createNutritionTrackerController => {
  const {
    readDailyStateForDate,
    rolloverDailyStateSafely
  } = createController(createNutritionTrackerController);
  const records = new Map([
    ["log_v2_2026-08-01", {value: JSON.stringify({Lunch: [{id: "new-meal"}]})}],
    ["notes_2026-08-01", {value: "new note"}],
    ["waterIntake_2026-08-01", {value: JSON.stringify([{id: "new-water", ml: 250}])}],
    ["suppLog_2026-08-01", {value: JSON.stringify([{id: "new-supplement"}])}]
  ]);
  const reads = [];
  const events = [];
  let applied = null;

  const result = await rolloverDailyStateSafely({
    nextDate: "2026-08-01",
    async suspendAutosaves() { events.push("suspend"); },
    resumeAutosaves() { events.push("resume"); },
    readDailyState: date => readDailyStateForDate({
      storage: {
        async get(key) {
          reads.push(key);
          return records.get(key) || null;
        }
      },
      date,
      normalizeMealKeys: log => ({...log, normalized: true})
    }),
    async applyDailyState(dailyState) {
      events.push("apply");
      applied = dailyState;
    }
  });

  assert.deepEqual(reads, [
    "log_v2_2026-08-01",
    "notes_2026-08-01",
    "waterIntake_2026-08-01",
    "suppLog_2026-08-01"
  ]);
  assert.deepEqual(events, ["suspend", "apply", "resume"]);
  assert.deepEqual(applied.log, {Lunch: [{id: "new-meal"}], normalized: true});
  assert.equal(applied.note, "new note");
  assert.deepEqual(applied.waterIntake, [{id: "new-water", ml: 250}]);
  assert.deepEqual(applied.supplementLog, [{id: "new-supplement"}]);
  assert.equal(result, applied);

  const empty = await readDailyStateForDate({
    storage: {async get() { return null; }},
    date: "2026-08-02",
    normalizeMealKeys: log => log
  });
  assert.deepEqual({
    log: empty.log,
    note: empty.note,
    waterIntake: empty.waterIntake,
    supplementLog: empty.supplementLog
  }, {log: {}, note: "", waterIntake: [], supplementLog: []});
});

contractTest("keeps autosaves suspended when daily hydration fails and retries safely", async createNutritionTrackerController => {
  const { rolloverDailyStateSafely, NutritionTracker } = createController(createNutritionTrackerController);
  const events = [];
  await assert.rejects(rolloverDailyStateSafely({
    nextDate: "2026-08-01",
    async suspendAutosaves() { events.push("suspend"); },
    resumeAutosaves() { events.push("resume"); },
    async readDailyState() {
      events.push("read");
      throw new Error("offline");
    },
    async applyDailyState() { events.push("apply"); }
  }), /offline/);
  assert.deepEqual(events, ["suspend", "read", "resume"]);

  const source = NutritionTracker.toString();
  assert.ok(source.includes("const [TODAY, setToday] = useState(() => localToday())"));
  assert.ok(source.indexOf("await rolloverDailyStateSafely") < source.indexOf("setToday(nextDate)"));
  assert.ok(source.includes("setLog(dailyState.log)"));
  assert.ok(source.includes("setTodayNote(dailyState.note)"));
  assert.ok(source.includes("setWaterIntake(dailyState.waterIntake)"));
  assert.ok(source.includes("setSuppLog(dailyState.supplementLog)"));
  assert.ok(source.includes("viewDateRef.current === previousDate"));
});

contractTest("keeps all twelve render-scoped factories in their original order", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const factories = [
    "FoodEntry.createFoodEntry",
    "SavedMealCardModule.createSavedMealCard",
    "MealGA.createMealGA",
    "MealReviewAI.createMealReviewAI",
    "PantrySuggestionsAI.createPantrySuggestionsAI",
    "FoodAutofillAI.createFoodAutofillAI",
    "DishDescriptionAI.createDishDescriptionAI",
    "NutritionFeedbackAI.createNutritionFeedbackAI",
    "EatingPatternsAI.createEatingPatternsAI",
    "HistoryLoaders.createHistoryLoaders",
    "BarcodeScanner.createBarcodeScanner",
    "AutosaveScheduler.createAutosaveScheduler"
  ];

  const positions = factories.map(factoryName => source.indexOf(factoryName));
  positions.forEach((position, index) => {
    assert.notEqual(position, -1, `${factories[index]} must remain render-scoped`);
  });
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

contractTest("MealGA keeps the current-render updateActiveLog closure", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const mealGaPosition = source.indexOf("MealGA.createMealGA");
  const callbackPosition = source.indexOf(
    "updateActiveLog: updater => setActiveLog(updater)",
    mealGaPosition
  );
  const componentEnd = source.lastIndexOf("return");

  assert.ok(mealGaPosition >= 0);
  assert.ok(callbackPosition > mealGaPosition);
  assert.ok(callbackPosition < componentEnd);
});

contractTest("stores only sanitized AI status metadata for the current session", createNutritionTrackerController => {
  const {
    normalizeAIStatus,
    readAIStatus,
    writeAIStatus
  } = createController(createNutritionTrackerController);
  const values = new Map();
  const sessionStorage = {
    getItem(key) { return values.get(key) || null; },
    setItem(key, value) { values.set(key, value); }
  };
  const now = () => new Date("2026-07-31T12:34:56.000Z");

  assert.deepEqual(readAIStatus(sessionStorage), { status: "not-called" });
  assert.deepEqual(writeAIStatus(sessionStorage, {
    status: "rate-limited",
    scope: "daily",
    retryAfterSeconds: 61.2,
    prompt: "must not be stored",
    response: "must not be stored",
    token: "must not be stored"
  }, now), {
    status: "rate-limited",
    timestamp: "2026-07-31T12:34:56.000Z",
    scope: "daily",
    retryAfterSeconds: 62
  });
  assert.deepEqual(readAIStatus(sessionStorage), {
    status: "rate-limited",
    timestamp: "2026-07-31T12:34:56.000Z",
    scope: "daily",
    retryAfterSeconds: 62
  });
  assert.doesNotMatch([...values.values()][0], /must not be stored/);
  assert.deepEqual(normalizeAIStatus({
    status: "unexpected",
    timestamp: "2026-07-31T12:34:56.000Z"
  }), { status: "not-called" });
});

contractTest("records every requested local AI state and exposes the Trofia IA modal", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  for (const state of [
    "success",
    "session-expired",
    "service-unavailable",
    "invalid-response",
    "rate-limited",
    "not-called"
  ]) {
    assert.ok(source.includes(`"${state}"`), `missing ${state} state`);
  }
  assert.ok(source.includes('key: "trofia-ai"'));
  assert.ok(source.includes('label: "Trofia IA"'));
  assert.ok(source.includes("setAIStatusModal(readAIStatus(sessionStorage))"));
  assert.ok(source.includes('"data-ai-status-modal": "true"'));
  assert.ok(source.includes("error.retryAfterSeconds"));
  assert.ok(source.includes("error.scope"));
  assert.ok(source.includes('case "closeAIStatus"'));
});

contractTest("keeps contextual help in reserved flow and injects it into the Add header", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const helperStart = source.indexOf("function renderContextualHelpButton");
  const helperEnd = source.indexOf("useEffect", helperStart);
  const normalRowStart = source.indexOf('"data-contextual-help-row": "true"');
  const normalRowEnd = source.indexOf('tab === "diario"', normalRowStart);

  assert.ok(helperStart >= 0);
  assert.ok(source.slice(helperStart, helperEnd).includes('"data-contextual-help": tab'));
  assert.ok(source.includes("helpNode: renderContextualHelpButton()"));
  assert.ok(source.includes('tab !== "adicionar"'));
  assert.ok(normalRowStart >= 0);
  assert.ok(source.slice(normalRowStart, normalRowEnd).includes('justifyContent: "flex-end"'));
  assert.doesNotMatch(source.slice(normalRowStart, normalRowEnd), /position:\s*"absolute"/);
});

contractTest("suggests the meal at local time boundaries without suggesting workouts", factory => {
  const { suggestedMeal } = createController(factory);
  for (const [time, expected] of [
    ["00:00", "Ceia"], ["04:59", "Ceia"], ["05:00", "Café da manhã"], ["11:29", "Café da manhã"],
    ["11:30", "Almoço"], ["15:59", "Almoço"], ["16:00", "Café da tarde"], ["18:59", "Café da tarde"],
    ["19:00", "Jantar"], ["22:29", "Jantar"], ["22:30", "Ceia"], ["23:59", "Ceia"]
  ]) assert.equal(suggestedMeal(time), expected);
  assert.equal(suggestedMeal("", new Date(2026, 11, 31, 11, 53)), "Almoço");
});

contractTest("honors an explicit meal even after the clock changes and preserves a staged destination", factory => {
  const { NutritionTracker, suggestedMeal } = createController(factory);
  const source = NutritionTracker.toString();
  const functions = source.slice(source.indexOf("function openCreateMenu"), source.indexOf("function selectCreateMode"));
  const events = [];
  const staged = { items: [], meal: "Pré-treino" };
  const handlers = new Function("staged", "setCreateMeal", "suggestedMeal", `
    const viewDate = "2026-12-31", menuDateRef = {current: viewDate}, mealChosen = {current:false};
    const setCreateTime = () => {}, setCreateMenuOpen = () => {}, createTime = "11:53";
    ${functions}
    return { openCreateMenu, chooseCreateTime, chooseCreateMeal };
  `)(staged, meal => events.push(meal), suggestedMeal);
  handlers.openCreateMenu();
  handlers.chooseCreateTime("20:00");
  handlers.chooseCreateMeal("Outro");
  handlers.chooseCreateTime("06:30");
  handlers.openCreateMenu();
  assert.deepEqual(events, ["Almoço", "Jantar", "Outro"]);
  staged.items.push({id:"one"});
  handlers.openCreateMenu();
  handlers.chooseCreateTime("18:00");
  assert.equal(events.at(-1), "Pré-treino");
});

contractTest("updates all destinations until a manual choice and keeps staged items", factory => {
  const { NutritionTracker, suggestedMeal } = createController(factory);
  const source = NutritionTracker.toString();
  const part = (from, to) => source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from)));
  const actions = new Function("suggestedMeal", `
    const mealChosen = {current:false}, isValidMealRegistrationTime = () => true;
    let staged = {items:[{id:1}]}, add = {}, description;
    const setMealTimeControl = () => {}, setAddEntry = fn => add = fn(add),
      setStaged = fn => staged = fn(staged), setDescribeMeal = value => description = value;
    ${part("function setSelectedMealTime", "function resetMealTimeControl")}
    ${part("function setMealRegistrationDestination", "async function addToLog")}
    return {setSelectedMealTime, setMealRegistrationDestination, state:()=>[staged, add.meal, description]};
  `)(suggestedMeal);
  actions.setSelectedMealTime("12:35");
  assert.deepEqual(actions.state(), [{meal:"Almoço", items:[{id:1}]}, "Almoço", "Almoço"]);
  actions.setMealRegistrationDestination("Pós-treino");
  actions.setSelectedMealTime("22:30");
  assert.deepEqual(actions.state(), [{meal:"Pós-treino", items:[{id:1}]}, "Pós-treino", "Pós-treino"]);
});

contractTest("resolves one validated registration time and applies it immutably to every meal item", createNutritionTrackerController => {
  const {
    formatMealRegistrationTime,
    resolveMealRegistrationTime,
    buildMealOccurrenceDateTime,
    applyMealRegistrationTime
  } = createController(createNutritionTrackerController);
  const now = new Date(2026, 6, 31, 9, 7);
  const items = [{ id: "one", time: "08:00" }, { id: "two" }];

  assert.equal(formatMealRegistrationTime(now), "09:07");
  assert.equal(resolveMealRegistrationTime({ open: false, value: "18:45" }, now), "09:07");
  assert.equal(resolveMealRegistrationTime({ open: true, value: "18:45" }, now), "18:45");
  assert.equal(resolveMealRegistrationTime({ open: true, value: "25:99" }, now), "09:07");
  assert.equal(buildMealOccurrenceDateTime("2026-07-15", "18:45", now), "2026-07-15T18:45:00");
  assert.deepEqual(applyMealRegistrationTime(items, "18:45"), [
    { id: "one", time: "18:45" },
    { id: "two", time: "18:45" }
  ]);
  assert.deepEqual(items, [{ id: "one", time: "08:00" }, { id: "two" }]);
});

contractTest("captures a stable meal origin and surfaces persistence failures", async createNutritionTrackerController => {
  const {
    createMealRegistrationOrigin,
    persistMealRegistration
  } = createController(createNutritionTrackerController);
  const origin = createMealRegistrationOrigin({
    tab: "semana",
    viewDate: "2026-07-30",
    scrollY: 642
  });
  const writes = [];
  const nextLog = { Almoço: [{ id: "entry-1" }] };

  assert.deepEqual(origin, {
    tab: "semana",
    viewDate: "2026-07-30",
    scrollY: 642
  });
  assert.equal(createMealRegistrationOrigin({
    tab: "diario",
    viewDate: "2026-07-31",
    scrollY: -1
  }).scrollY, 0);
  assert.equal(await persistMealRegistration({
    storage: {
      async set(key, value) {
        writes.push([key, value]);
      }
    },
    key: "log_v2_2026-07-30",
    nextLog
  }), nextLog);
  assert.deepEqual(writes, [[
    "log_v2_2026-07-30",
    JSON.stringify(nextLog)
  ]]);
  await assert.rejects(
    persistMealRegistration({
      storage: { async set() { throw new Error("offline"); } },
      key: "log_v2_2026-07-30",
      nextLog
    }),
    /offline/
  );
});

contractTest("persists image entries before closing and keeps the screen open on failure", async createNutritionTrackerController => {
  const { completeImageMealRegistration } = createController(createNutritionTrackerController);
  const calls = [];
  const savedLog = { Lunch: [{ id: "image-1" }] };
  const result = await completeImageMealRegistration({
    buildRegistration: selection => {
      calls.push(["build", selection]);
      return { meal: "Lunch", items: [{ id: "image-1" }] };
    },
    estimate: { items: [{}] },
    meal: "Lunch",
    time: "13:10",
    saveMealRegistration: async (meal, items) => {
      calls.push(["save", meal, items]);
      return savedLog;
    },
    closeMealRegistration: async () => {
      calls.push(["close"]);
      return true;
    }
  });
  assert.equal(result, savedLog);
  assert.deepEqual(calls.map(call => call[0]), ["build", "save", "close"]);

  let closeCalls = 0;
  await assert.rejects(completeImageMealRegistration({
    buildRegistration: () => ({ meal: "Lunch", items: [{ id: "image-1" }] }),
    estimate: { items: [{}] },
    meal: "Lunch",
    time: "13:10",
    saveMealRegistration: async () => null,
    closeMealRegistration: async () => { closeCalls += 1; return true; }
  }), /image-meal-persistence-failed/);
  assert.equal(closeCalls, 0);
});

contractTest("keeps autosaves suspended until backup import and rehydration finish", async createNutritionTrackerController => {
  const { restoreAccountBackupSafely, NutritionTracker } = createController(createNutritionTrackerController);
  const events = [];

  const result = await restoreAccountBackupSafely({
    async suspendAutosaves() { events.push("suspend"); },
    resumeAutosaves() { events.push("resume"); },
    clearHydratedKeys() { events.push("clear-hydrated"); },
    async importBackup() {
      events.push("import");
      return { imported: 3 };
    },
    async reloadData() { events.push("reload"); }
  });

  assert.deepEqual(result, { imported: 3 });
  assert.deepEqual(events, ["suspend", "clear-hydrated", "import", "reload", "resume"]);

  const source = NutritionTracker.toString();
  assert.ok(source.includes("window._restoreFullAccountBackup = restoreFullAccountBackup"));
  assert.ok(source.indexOf("setLoaded(false)") < source.indexOf("restoreAccountBackupSafely({"));
});

contractTest("publishes only a hydrated TODAY snapshot for day export and removes the duplicate export bridge", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.match(source, /todaySnapshot:\s*\{[\s\S]*date:\s*TODAY[\s\S]*ready:\s*loaded[\s\S]*meals:\s*log[\s\S]*isTraining:\s*todayIsTraining[\s\S]*goals:\s*todayGoals/);
  assert.match(source, /const todayIsTraining = trainingByDate\[TODAY\] \?\? true/);
  assert.equal(source.includes("window._exportAndDownload"), false);
  assert.equal(source.includes("function exportAndDownload"), false);
});

contractTest("applies the selected time at every final meal-registration path", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const functionNames = [
    "addDescribedToLog",
    "addToLog",
    "commitStaged",
    "confirmMealReview"
  ];

  functionNames.forEach((functionName, index) => {
    const start = source.indexOf(`function ${functionName}`);
    const nextStart = index + 1 < functionNames.length
      ? source.indexOf(`function ${functionNames[index + 1]}`, start)
      : source.indexOf("const stagedTot", start);
    assert.ok(start >= 0, `${functionName} must exist`);
    const block = source.slice(start, nextStart);
    const appliesTime = functionName === "confirmMealReview"
      ? block.includes("applyMealRegistrationTime(mealReview.items, mealReview.registrationTime)")
      : block.includes("applySelectedMealTime");
    assert.ok(appliesTime, `${functionName} must apply the shared registration time`);
  });
});

contractTest("freezes the real meal occurrence across review, explanation retry, and persistence", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const reviewStart = source.indexOf("function openMealReview");
  const confirmStart = source.indexOf("async function confirmMealReview", reviewStart);
  const reviewBlock = source.slice(reviewStart, confirmStart);
  assert.match(reviewBlock, /buildMealOccurrenceDateTime\(viewDate, registrationTime, evaluatedAt\)/);
  assert.match(reviewBlock, /evaluateMealItems\(candidateItems, mealOccurredAt, evaluatedAt\)/);
  assert.match(source, /onRetryExplanation: \(\) => generateMealReviewExplanation\(mealReview\)/);
  assert.match(source, /applyMealRegistrationTime\(mealReview\.items, mealReview\.registrationTime\)/);
  assert.match(source, /window\.MealScore\.buildMealScoreSnapshot\(result\)/);
});

contractTest("keeps only the latest optional AI explanation and exposes retry only for that request", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const start = source.indexOf("async function generateMealReviewExplanation");
  const end = source.indexOf("function openMealReview", start);
  const block = source.slice(start, end);

  assert.match(block, /const requestId = \+\+mealReviewAiRequestRef\.current/);
  assert.match(block, /await requestMealReviewExplanation\(review, lang\)/);
  assert.match(block, /requestId !== mealReviewAiRequestRef\.current/);
  assert.match(block, /setMealReviewAiText\(null\)/);
  assert.match(source, /function closeMealReview\(\)[\s\S]*mealReviewAiRequestRef\.current \+= 1/);
  assert.match(source, /aiError: mealReviewAiText === null/);
  assert.doesNotMatch(source, /onReevaluate:/);
});

contractTest("describes the five-gram nutrient target as salt in English goal notifications", createNutritionTrackerController => {
  const source = createNutritionTrackerController.toString();
  assert.match(source, /Salt limit reached/);
  assert.doesNotMatch(source, /Sodium (?:limit|reached|notice|is|target)/);
});

contractTest("assigns stable daily-entry IDs and routes list changes through idempotent mutations", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.match(source, /createEntryId: \(\) => window\.DailyEntryModel\.createIdempotentEntryId\(\)/);
  assert.match(source, /setWaterIntake\(previous => window\.DailyEntryModel\.applyEntryListMutation/);
  assert.match(source, /setSuppLog\(previous => window\.DailyEntryModel\.applyEntryListMutation/);
  assert.match(source, /const nextLog = window\.DailyEntryModel\.applyMealLogMutation/);
  assert.match(source, /setActiveLog\(previous => window\.DailyEntryModel\.applyMealLogMutation/);
});

contractTest("repeats recent meals through persistence and exposes a persisted Undo action", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const start = source.indexOf("async function repeatRecentMeal");
  const end = source.indexOf("function saveEditStaged", start);
  const block = source.slice(start, end);

  assert.ok(start >= 0);
  assert.match(block, /stripMealEvaluationMetadata/);
  assert.match(block, /createIdempotentEntryId/);
  assert.match(block, /applySelectedMealTime/);
  assert.match(block, /await saveMealRegistration\(meal, items\)/);
  assert.match(block, /await closeMealRegistration\(\)/);
  assert.match(block, /notifyWithAction/);
  assert.match(block, /type: "remove", entryId: item\.id/);
  assert.match(block, /await dailyEntryPersistence\.persist\("meal", registrationDate, nextLog\)/);
  assert.match(block, /await persistMealRegistration/);
  assert.ok(block.indexOf("await saveMealRegistration") < block.indexOf("await closeMealRegistration"));
  assert.ok(block.indexOf("await closeMealRegistration") < block.indexOf("notifyWithAction"));
});

contractTest("invalidates accepted score snapshots conservatively when diary entries change", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  const editStart = source.indexOf("function saveEntryEdit");
  const editEnd = source.indexOf("function openAddForMeal", editStart);
  const removeStart = source.indexOf("function removeEntry");
  const removeEnd = source.indexOf("function duplicateEntry", removeStart);
  const duplicateStart = removeEnd;
  const duplicateEnd = source.indexOf("// Templates", duplicateStart);
  const editBlock = source.slice(editStart, editEnd);
  const removeBlock = source.slice(removeStart, removeEnd);
  const duplicateBlock = source.slice(duplicateStart, duplicateEnd);

  assert.match(editBlock, /invalidateMealEvaluationForEntry\(\s*previous\[sourceMeal\],\s*editEntryId\s*\)/);
  assert.ok(editBlock.indexOf("invalidateMealEvaluationForEntry") < editBlock.indexOf("updateMealLogEntry"));
  assert.match(editBlock, /updateMealLogEntry\(/);
  assert.match(editBlock, /sourceMeal,\s*targetMeal,\s*editEntryId/);
  assert.match(removeBlock, /invalidateMealEvaluationForEntry\(\s*previous\[meal\],\s*id\s*\)/);
  assert.ok(removeBlock.indexOf("invalidateMealEvaluationForEntry") < removeBlock.indexOf('type: "remove"'));
  assert.match(duplicateBlock, /stripMealEvaluationMetadata\(\{/);
  assert.doesNotMatch(duplicateBlock, /mealEvaluationId\s*:/);
  assert.doesNotMatch(duplicateBlock, /mealScoreSnapshot\s*:/);
});

contractTest("restores the captured tab, date, and scroll only after successful registration", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  function functionBlock(name, nextMarker) {
    const start = source.indexOf(`function ${name}`);
    const end = source.indexOf(nextMarker, start);
    assert.ok(start >= 0, `${name} must exist`);
    assert.ok(end > start, `${name} must end before ${nextMarker}`);
    return source.slice(start, end);
  }

  const suggestion = functionBlock("loadSuggestionToStaged", "function reportDateShift");
  const openAdd = functionBlock("openAddForMeal", "async function addToLog");
  const close = functionBlock("closeMealRegistration", "async function saveMealRegistration");
  const save = functionBlock("saveMealRegistration", "// Pantry");
  const imageSave = functionBlock("saveImageMealRegistration", "// Pantry");

  assert.ok(suggestion.indexOf("captureMealRegistrationOrigin()") < suggestion.indexOf('openTab("adicionar")'));
  assert.ok(openAdd.indexOf("captureMealRegistrationOrigin()") < openAdd.indexOf('openTab("adicionar")'));
  assert.match(close, /if \(mealRegistrationSavingRef\.current\) return false/);
  assert.match(close, /origin\.viewDate !== viewDate/);
  assert.match(close, /pendingScrollRestoreRef\.current = origin\.scrollY/);
  assert.match(close, /openTab\(origin\.tab, \{ skipTutorial: true, fromBack: true \}\)/);
  assert.match(save, /await persistMealRegistration/);
  assert.match(save, /return setActiveLog\(previous => window\.DailyEntryModel\.applyMealLogMutation/);
  const functionalUpdate = save.indexOf("return setActiveLog(previous");
  assert.ok(save.indexOf("await dailyEntryPersistence.persist") < functionalUpdate);
  assert.ok(save.indexOf("await persistMealRegistration") < functionalUpdate);
  assert.match(save, /catch \(_\)/);
  assert.match(save, /return null/);
  assert.match(imageSave, /completeImageMealRegistration/);
  assert.match(imageSave, /buildRegistration: imageMealFeature\.buildRegistration/);
  assert.match(imageSave, /saveMealRegistration/);
  assert.match(imageSave, /closeMealRegistration/);
  assert.ok(source.includes("onClick: closeMealRegistration"));
  assert.ok(source.includes('case "leaveAddScreen"'));

  const finalPaths = [
    ["addDescribedToLog", "// Water"],
    ["addToLog", "function addToStaged"],
    ["commitStaged", "function evaluateStagedMeal"],
    ["confirmMealReview", "const stagedTot"]
  ];
  finalPaths.forEach(([name, nextMarker]) => {
    const block = functionBlock(name, nextMarker);
    const saveIndex = block.indexOf("await saveMealRegistration");
    const guardIndex = block.indexOf("if (!savedLog) return");
    const closeIndex = block.indexOf("await closeMealRegistration()");
    assert.ok(saveIndex >= 0, `${name} must await persistence`);
    assert.ok(guardIndex > saveIndex, `${name} must preserve the modal after persistence failure`);
    assert.ok(closeIndex > guardIndex, `${name} must close only after success`);
  });
});

contractTest("delegates the image meal category to the shared result sheet", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const start = source.indexOf("React.createElement(imageMealFeature.ImageMealScreen");
  const end = source.indexOf("onClose: imageMealFromMenu.current ? backToCreateMenu : closeImageMealMode", start);
  assert.ok(end > start);
  assert.match(source, /imageMealFromMenu\.current = fromDiary/);
  const screenBlock = source.slice(start, end);

  assert.ok(start >= 0);
  assert.match(screenBlock, /mealValue: staged\.meal/);
  assert.match(screenBlock, /mealOptions: MEALS\.map/);
  assert.match(screenBlock, /onMealChange: setMealRegistrationDestination/);
  assert.match(source, /function setMealRegistrationDestination[\s\S]*?mealChosen.current = true;[\s\S]*?applyMealDestination\(meal\);[\s\S]*?setStaged\(current => \(\{.*meal/);
  assert.doesNotMatch(screenBlock, /React\.createElement\("select"/);
});

contractTest("changes the staged entry by identity without appending a duplicate", factory => {
  const { NutritionTracker } = createController(factory);
  const source = NutritionTracker.toString();
  const body = source.slice(source.indexOf("function stageManualMealResult"), source.indexOf("function reviewManualMealResult"));
  const edited = [];
  const stage = new Function("saveEditStaged", `
    const mealRegistrationSavingRef = {current:false}, mobileSearch = true, addEntry = {editingItemId:"second"};
    const resolveManualResultEntry = qty => ({entry:{qty}}), setBatchMode = () => {},
      setStaged = () => {throw Error("unexpected append")}, setManualMealResult = () => {}, setAddEntry = () => {};
    ${body}
    return stageManualMealResult;
  `)((id, qty) => edited.push([id, qty]));
  stage(2);
  assert.deepEqual(edited, [["second", 2]]);
});

contractTest("routes the saved-food result through existing persistence and review contracts", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();

  assert.match(source, /const \[manualMealResult, setManualMealResult\] = useState\(null\)/);
  assert.match(source, /function resolveManualResultEntry\(estimate\)[\s\S]*?buildEntry\(food, quantity\)/);
  assert.match(source, /async function confirmManualMealResult\(estimate, meal\)[\s\S]*?saveMealRegistration\(meal, \[entry\]\)/);
  assert.match(source, /function stageManualMealResult\(estimate, destination\)[\s\S]*?setBatchMode\(true\)[\s\S]*?meal: destination \|\| current\.meal,[\s\S]*?items: \[\.\.\.current\.items, resolved\.entry\]/);
  assert.match(source, /function reviewManualMealResult\(estimate, meal\)[\s\S]*?openMealReview\(meal, \[resolved\.entry\], "manual"\)/);
  assert.match(source, /mealReview\.source === "manual"[\s\S]*?setManualMealResult\(null\)/);
});

contractTest("wires the image flow into Add navigation without changing its persistence contract", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const openStart = source.indexOf("function openImageMealMode");
  const openEnd = source.indexOf("useEffect(() => () =>", openStart);
  const closeStart = source.indexOf("function closeImageMealMode");
  const closeEnd = source.indexOf("function openImageMealMode", closeStart);
  const openBlock = source.slice(openStart, openEnd);
  const closeBlock = source.slice(closeStart, closeEnd);

  assert.ok(openStart >= 0);
  assert.match(openBlock, /imageMealFeature\.createFlow/);
  assert.match(openBlock, /onReview: estimate =>/);
  assert.match(openBlock, /imageMealFeature\.buildRegistration/);
  assert.match(openBlock, /openMealReview\(registration\.meal, registration\.items, "image"/);
  assert.match(openBlock, /saveImageMealRegistration/);
  assert.match(openBlock, /resolveMealRegistrationTime/);
  assert.match(openBlock, /setImageMealOpen\(true\)/);
  assert.match(closeBlock, /function closeImageMealMode/);
  assert.match(closeBlock, /imageMealClosePromiseRef\.current/);
  assert.match(closeBlock, /await flow\.destroy\(\)/);
  assert.ok(closeBlock.indexOf("await flow.destroy()") < closeBlock.indexOf("setImageMealOpen(false)"));
  assert.match(source, /mode === "image"/);
  assert.doesNotMatch(source, /data-image-meal-registration-options/);
  assert.match(source, /imageMealFeature\.ImageMealScreen/);
  assert.match(source, /onReview: \(\) => imageMealFlowRef\.current\?\.review\(\)/);
  assert.match(source, /onRequestReauthentication: requestReauthenticationAfterSessionExpired/);
});

implementations.forEach(([format, load]) => {
  test(`${format}: destroys the temporary image flow before starting authentication and coalesces concurrent requests`, async () => {
    const { requestSessionExpiredReauthentication } = await load();
    const pendingRef = { current: null };
    const events = [];
    let releaseDestroy;
    const destroyGate = new Promise(resolve => { releaseDestroy = resolve; });
    const dependencies = {
      pendingRef,
      async destroyRecognitionFlow() {
        events.push('destroy:start');
        await destroyGate;
        events.push('destroy:done');
      },
      async transitionToAuthentication() {
        events.push('auth');
      },
    };

    const first = requestSessionExpiredReauthentication(dependencies);
    const concurrent = requestSessionExpiredReauthentication(dependencies);
    assert.equal(concurrent, first);
    assert.deepEqual(events, ['destroy:start']);

    releaseDestroy();
    await first;
    assert.deepEqual(events, ['destroy:start', 'destroy:done', 'auth']);
    assert.equal(pendingRef.current, null);
  });

  test(`${format}: exposes an authentication-transition failure and permits an explicit retry`, async () => {
    const { requestSessionExpiredReauthentication } = await load();
    const pendingRef = { current: null };
    const events = [];
    let fail = true;
    const dependencies = {
      pendingRef,
      async destroyRecognitionFlow() { events.push('destroy'); },
      async transitionToAuthentication() {
        events.push('auth');
        if (fail) throw Object.assign(new Error('unavailable'), { code: 'reauthentication-transition-failed' });
      },
    };

    await assert.rejects(
      requestSessionExpiredReauthentication(dependencies),
      error => error.code === 'reauthentication-transition-failed',
    );
    assert.deepEqual(events, ['destroy', 'auth']);
    assert.equal(pendingRef.current, null);

    fail = false;
    await requestSessionExpiredReauthentication(dependencies);
    assert.deepEqual(events, ['destroy', 'auth', 'destroy', 'auth']);
  });
});

test("ESM exports the exact UMD controller factory reference", async () => {
  const umd = require("../../nutrition-tracker-controller.js");
  const esm = await import("../../src/controller/nutrition-tracker-controller.js");

  assert.equal(esm.createNutritionTrackerController, umd.createNutritionTrackerController);
  assert.equal(esm.requestSessionExpiredReauthentication, umd.requestSessionExpiredReauthentication);
});

contractTest("keeps every render-scoped factory argument and current-render closure in its original block", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const contracts = [
    {
      factory: "FoodEntry.createFoodEntry",
      dependencies: [
        "divisor",
        "createEntryId: () => window.DailyEntryModel.createIdempotentEntryId()",
        "getEntryTime: () => new Date().toTimeString().slice(0,5)",
        "getPantry: () => pantry",
        "buildDayTotals"
      ]
    },
    {
      factory: "SavedMealCardModule.createSavedMealCard",
      dependencies: ["React", "pickLang", "templateEntries", "templateTotals", "templateItemEntry", "ChoiceField", "SearchableChoiceField"]
    },
    {
      factory: "MealGA.createMealGA",
      dependencies: [
        "buildEntry",
        "updateActiveLog: updater => setActiveLog(updater)",
        "random: Math.random",
        "setTimeout: window.setTimeout.bind(window)"
      ]
    },
    {
      factory: "MealReviewAI.createMealReviewAI",
      dependencies: ["callAI", "pickLang", "getEvaluationCount: mealScoreEvaluationCount"]
    },
    {
      factory: "PantrySuggestionsAI.createPantrySuggestionsAI",
      dependencies: ["requestStructuredPantrySuggestions"]
    },
    {
      factory: "FoodAutofillAI.createFoodAutofillAI",
      dependencies: ["requestStructuredFoodEstimate", "normalizeLanguage"]
    },
    {
      factory: "DishDescriptionAI.createDishDescriptionAI",
      dependencies: [
        "requestStructuredDishEstimate",
        "normalizeLanguage",
        "normalizeMealEstimate",
        "createEntryId: () => window.DailyEntryModel.createIdempotentEntryId()"
      ]
    },
    {
      factory: "NutritionFeedbackAI.createNutritionFeedbackAI",
      dependencies: ["callAI", "normalizeLanguage", "pickLang"]
    },
    {
      factory: "EatingPatternsAI.createEatingPatternsAI",
      dependencies: ["callAI", "pickLang", "computeGoals", "getWeightForDate"]
    },
    {
      factory: "HistoryLoaders.createHistoryLoaders",
      dependencies: [
        "storage",
        "normalizeMealKeys",
        "aggregateWeekRows",
        "aggregateMealAverages",
        "monthDays",
        "calendarMarkerFor",
        "resolveHistoricalGoals",
        "addCivilDays",
        "warn: (...args) => console.warn(...args)"
      ]
    },
    {
      factory: "BarcodeScanner.createBarcodeScanner",
      dependencies: [
        "windowObject: window",
        "navigatorObject: navigator",
        "documentObject: document",
        "setTimeoutFn: (callback, delay) => setTimeout(callback, delay)",
        "requestAnimationFrameFn: callback => requestAnimationFrame(callback)",
        "refs: {",
        "videoRef",
        "streamRef: barcodeStreamRef",
        "readerRef: barcodeReaderRef",
        "controlsRef: barcodeControlsRef",
        "scanRef: barcodeScanRef",
        "setScanning: setBarcodeScanning",
        "setMessage: setBarcodeMessage",
        "setInput: setBarcodeInput",
        "lookupBarcode: code => fetchBarcodeProduct(code)",
        "loadingCompatible: pickLang(lang,",
        "pointCamera: pickLang(lang,",
        "fallbackFailed: pickLang(lang,",
        "cameraUnavailable: pickLang(lang,",
        "startFailed: pickLang(lang,"
      ]
    },
    {
      factory: "AutosaveScheduler.createAutosaveScheduler",
      dependencies: [
        "storage",
        "setTimer: (callback, delay) => setTimeout(callback, delay)",
        "clearTimer: handle => clearTimeout(handle)",
        "timersByKey: saveTimeout.current",
        "onPersisted: key => {",
        "hydratedStorageKeysRef.current.add(key)",
        "onReminderWaterState(reminderWaterSnapshotRef.current)"
      ]
    }
  ];

  contracts.forEach((contract, index) => {
    const start = source.indexOf(contract.factory);
    const end = index + 1 < contracts.length
      ? source.indexOf(contracts[index + 1].factory)
      : source.lastIndexOf("return");
    const block = source.slice(start, end);

    assert.notEqual(start, -1, `${contract.factory} must remain render-scoped`);
    assert.ok(end > start, `${contract.factory} must remain before the next render-scoped factory`);
    contract.dependencies.forEach(dependency => {
      assert.ok(
        block.includes(dependency),
        `${contract.factory} must keep ${dependency}`
      );
    });
  });
});

contractTest("separates supplement creation from one valid daily dose using the granular payload", createNutritionTrackerController => {
  const { NutritionTracker } = createController(createNutritionTrackerController);
  const source = NutritionTracker.toString();
  const block = source.slice(source.indexOf("function openNewSupplement"), source.indexOf("function removeSuppLog"));
  let state = [];
  const calls = [];
  const make = new Function("window", "suppPantry", "setSuppLog", "setPantrySearch", "setPantryView",
    "setSuppForm", "setShowSuppForm", "openTab", "setSuppAddId", "setSuppAddDose", "setShowSuppAdd", "notify", "uiText",
    block + "; return {openNewSupplement, logSupp};");
  const track = v => calls.push(v);
  const api = make({ DailyEntryModel: require("../../daily-entry-model.js") },
    [{id: "a", name: "D", dose: 5, unit: "UI"}], f => { state = f(state); },
    track, track, track, track, track, track, track, track, track, pt => pt);
  api.openNewSupplement();
  assert.deepEqual(calls, [{name:"",dose:"",unit:"un",notes:""}, "", "supplements", true, "despensa"]);
  api.logSupp("unknown", 5);
  api.logSupp("a", -1);
  assert.equal(state.length, 0);
  api.logSupp("a", 2.5, "12:04");
  assert.equal(state.length, 1);
  assert.ok(state[0].id);
  assert.deepEqual(state[0], {id: state[0].id, name: "D", dose: 2.5, unit: "UI", time: "12:04"});
});

contractTest("only queues milestones for the active current day and marks them seen at display", create => {
  const { NutritionTracker } = createController(create);
  const src = NutritionTracker.toString();
  const gate = src.slice(src.indexOf("// Milestone copy"), src.indexOf("const dateStr = formatHeaderDate"));
  assert.match(gate, /!isToday \|\| viewDateRef.current !== viewDate/);
  assert.match(gate, /queueGoalToast\(\{\s*date: viewDate/);
  assert.doesNotMatch(gate, /setItem/);
  const show = src.slice(src.indexOf("function showNextGoalToast"), src.indexOf("function queueGoalToast"));
  assert.match(show, /next.date !== viewDateRef.current/);
  assert.match(show, /localStorage.setItem/);
  assert.match(src, /if \(date !== viewDateRef.current\) \{\s*clearGoalToasts\(\)/);
});

contractTest("meal actions protect the selected day, existing entries and reusable templates", create => {
  const { NutritionTracker } = createController(create);
  const source = NutritionTracker.toString();
  const start = source.indexOf("function storeMealTemplate");
  const block = source.slice(start, source.indexOf("// Templates", start));
  const make = new Function("window", "viewDate", "dailyLogSnapshotsRef", "setActiveLog",
    "setMealTemplates", "setEntryMenuId", "notify", "uiText", "MEALS", block + ";return applyMealAction;");
  const first = { id: "1", name: "Rice", time: "12:30", qty: 100, mealEvaluationId: "lunch",
    mealScoreSnapshot: { score: 4 }, foodSnapshot: { unit: "g" } };
  const lunch = [first, { id: "2", name: "Beans", qty: 50, time: "12:45" }];
  const other = {id: "3", name: "Tea"};
  const original = {Lunch: lunch, Dinner: [other], Breakfast: []};
  const day = "2026-10-10";
  const ref = { current: new Map([[day, original]]) };
  const writes = [];
  let templates = [];
  const noop = () => {};
  const run = make({ DailyEntryModel: require("../../daily-entry-model.js"), MealScore: require("../../meal-score.js") },
    day, ref, log => { writes.push(log); ref.current.set(day, log); },
    update => { templates = update(templates); }, noop, noop, pt => pt, Object.keys(original));
  assert.equal(run("Lunch", lunch, "save", "  "), false);
  assert.equal(run("Lunch", lunch, "save", "  Menu  "), true);
  assert.equal(templates[0].name, "Menu");
  assert.deepEqual(templates[0].items.map(e => e.qty), [100, 50]);
  assert.notEqual(templates[0].items[0].foodSnapshot, first.foodSnapshot);
  assert.equal("mealScoreSnapshot" in templates[0].items[0], false);
  assert.equal(run("Lunch", lunch, "move", "Lunch"), false);
  assert.equal(run("Lunch", lunch, "move", "Unknown"), false);
  assert.equal(run("Lunch", lunch, "time", "24:01"), false);
  assert.equal(writes.length, 0);
  assert.equal(run("Lunch", lunch, "time", "09:20"), true);
  assert.deepEqual(writes[0].Lunch.map(e => e.time), ["09:20", "09:20"]);
  assert.equal(writes[0].Lunch[0].mealScoreSnapshot, undefined);
  assert.equal(first.time, "12:30");
  assert.equal(run("Lunch", lunch, "delete"), false);
  assert.equal(run("Lunch", writes[0].Lunch, "move", "Dinner"), true);
  assert.deepEqual(writes[1].Dinner.map(e => e.id), ["3", "1", "2"]);
  assert.deepEqual(writes[1].Lunch, []);
  assert.equal(run("Dinner", writes[1].Dinner, "delete"), true);
  assert.deepEqual(writes[2].Dinner, []);
  assert.equal(writes[2].Breakfast, original.Breakfast);
  ref.current.set(day, {...original, Dinner: [first]});
  assert.equal(run("Lunch", lunch, "move", "Dinner"), false);
  assert.equal(writes.length, 3);
});

contractTest("RV-17 preserves metadata and requires confirmation before reversible deletion", async create => {
  const source = createController(create).NutritionTracker.toString();
  const code = source.slice(source.indexOf("function toggleFoodFavorite"), source.indexOf("function startEdit(food)"));
  const food = {id:"a", name:"A", isFavorite:true, unit:"g", barcode:"123"};
  let foods = [food, {id:"b"}], undo, confirmed = false;
  const actions = new Function("pantry", "setPantry", "dialog", "uiText", "notifyWithAction", "setExpandedPantryIds",
    code + ";return {toggleFoodFavorite, removeFood}")(foods, update => { foods = update(foods); },
    {confirm: async options => { assert.equal(options.tone, "danger"); return confirmed; }},
    pt => pt, (_, label, action) => { assert.equal(label,"Desfazer"); undo = action; }, () => {});
  actions.toggleFoodFavorite("a");
  assert.deepEqual(foods[0], {id:"a", name:"A", unit:"g", barcode:"123", favorite:false});
  actions.toggleFoodFavorite("a");
  assert.equal(foods[0].favorite, true);
  await actions.removeFood("a");
  assert.equal(foods.length, 2);
  assert.equal(undo, undefined);
  confirmed = true;
  await actions.removeFood("a");
  assert.deepEqual(foods, [{id:"b"}]);
  foods.push({id:"c"});
  undo();
  undo();
  assert.deepEqual(foods, [food, {id:"b"}, {id:"c"}]);
});

contractTest("RV-17 saves only the chosen portion, then undoes just its own entry", async create => {
  const source = createController(create).NutritionTracker.toString();
  const code = source.slice(source.indexOf("async function saveMealRegistration("), source.indexOf("async function saveImageMealRegistration("))
    + source.slice(source.indexOf("async function registerPantryFood("),source.indexOf("function saveEditStaged("));
  const food = Object.freeze({id:"a",name:"Egg",unit:"g",kcal100:165,portionSize:120});
  const {buildEntry} = require("../../food-entry.js").createFoodEntry({
    divisor:()=>100,createEntryId:()=>"new",getEntryTime:()=>"19:30",getPantry:()=>[food],buildDayTotals:()=>({})
  });
  const snapshots = new Map(), writes = [];
  let undo, closed = 0, fail = true;
  const ctx = {
    window:{DailyEntryModel:require("../../daily-entry-model.js")}, buildEntry, viewDate:"today", TODAY:"today",
    viewDateRef:{current:"today"}, activeLog:{Dinner:[{id:"old"}]}, pantryMeal:"Dinner",
    mealLabel:meal=>meal, uiText:(_,en)=>en, setExpandedPantryIds:()=>closed++,
    mealRegistrationSavingRef:{current:false}, setMealRegistrationSaving:()=>{}, menuDateRef:{},
    hydratedStorageKeysRef:{current:new Set()}, dailyLogSnapshotsRef:{current:snapshots},
    setActiveLog:update=>{const next=update(ctx.activeLog); snapshots.set("today",next); return next;},
    dailyEntryPersistence:{granular:true,persist:async(kind,date,log)=>{
      if(fail) throw Error("offline");
      writes.push({kind,date,log});
    }},
    notify:()=>{},setLog:()=>{},notifyWithAction:(message,label,action)=>{undo=action;}
  };
  const save = new Function(...Object.keys(ctx), code+";return registerPantryFood")(...Object.values(ctx));
  await save(food,130);
  assert.equal(closed,0);
  assert.equal(undo,undefined);
  fail=false;
  await Promise.all([save(food,130),save(food,130)]);
  assert.equal(closed,1);
  assert.equal(writes.length,1);
  assert.equal(writes[0].log.Dinner[1].qty,130);
  assert.equal(writes[0].log.Dinner[1].kcal,214.5);
  snapshots.set("today",{Dinner:[...writes[0].log.Dinner,{id:"later"}]});
  await undo();
  assert.deepEqual(writes[1],{kind:"meal",date:"today",log:{Dinner:[{id:"old"},{id:"later"}]}});
});

contractTest("RV-18 ranks accent-free local matches and keeps a single copy per external product", async create => {
  const source = createController(create).NutritionTracker.toString();
  const moduleSource = require("node:fs").readFileSync(require.resolve("../../nutrition-tracker-controller.js"), "utf8");
  const search = new Function(moduleSource.slice(moduleSource.indexOf("function libraryMatches("), moduleSource.indexOf("async function searchTrayDatabase("))+";return libraryMatches")();
  const items = ["Com café", "Café quente", "Café", "Chá"].map(name=>({name}));
  assert.deepEqual(search(items," CAFE "),[items[2],items[1],items[0]]);
  assert.equal(search(items,"  "),items);
  let foods = [];
  let accept = false;
  const save = new Function("setPantry","notify","uiText","pantry","reviewPantry",
    source.slice(source.indexOf("async function saveDatabaseFood("),source.indexOf("function toggleFoodFavorite("))+
    ";return saveDatabaseFood")(update=>{foods=update(foods);},()=>{},pt=>pt,foods,
      async (_,incoming)=>accept ? incoming : []);
  const external = Object.freeze({id:"off:1",name:"Café",kcal100:4,protein100:1,unit:"g"});
  await save(external,true);
  assert.equal(foods.length,0);
  accept = true;
  await save(external,true);
  await save(external,false);
  assert.equal(foods.length,1);
  assert.equal(foods[0].favorite,true);
  assert.equal(foods[0].databaseId,external.id);
  assert.notEqual(foods[0].id,external.id);
});

contractTest("RV-19 scales snapshots and legacy quantities without changing the saved recipe and undoes only those entries", async create => {
  const source = createController(create).NutritionTracker.toString();
  const code = source.slice(source.indexOf("async function registerSavedMeal("),source.indexOf("function saveEditStaged("));
  let id = 0, undo, closed = 0;
  const entry = require("../../food-entry.js").createFoodEntry({
    divisor:unit=>unit==="un"?1:100,createEntryId:()=>String(++id),getEntryTime:()=>"19:30",getPantry:()=>[],buildDayTotals:()=>({})
  });
  const snapshots = new Map(), writes = [];
  const ctx = {
    ...entry, window:{DailyEntryModel:require("../../daily-entry-model.js")},
    viewDate:"today", TODAY:"today", viewDateRef:{current:"today"}, activeLog:{Dinner:[{id:"old"}]},
    pantryMeal:"Dinner", mealLabel:meal=>meal, uiText:(_,en)=>en, setExpandedPantryIds:()=>closed++,
    dailyLogSnapshotsRef:{current:snapshots},
    saveMealRegistration:async (meal,items)=>{writes.push(items);return {[meal]:items};},
    dailyEntryPersistence:{granular:true,persist:async(kind,date,log)=>writes.push(log.Dinner)},
    notify:()=>{},setLog:()=>{},notifyWithAction:(message,label,action)=>{undo=action;}
  };
  const save = new Function(...Object.keys(ctx), code+";return registerSavedMeal")(...Object.values(ctx));
  const recipe = {name:"Lunch",items:[
    {qty:50,foodSnapshot:{id:"a",name:"Rice",unit:"g",kcal100:131,protein100:2}},
    {qty:1,name:"Egg",unit:"un",kcal:80,protein:7}
  ]};
  const before = structuredClone(recipe);
  await save(recipe,0);
  await save(recipe,1.5);
  await save({items:[]},1);
  assert.equal(writes.length,0);
  await save(recipe,2);
  assert.equal(closed,1);
  assert.deepEqual(writes[0].map(e=>[e.qty,e.kcal,e.protein]),[[100,131,2],[2,160,14]]);
  assert.notEqual(writes[0][0].id,writes[0][1].id);
  assert.deepEqual(writes[0].map(e=>e.time),["19:30","19:30"]);
  snapshots.set("today",{Dinner:[{id:"old"},...writes[0],{id:"later"}]});
  await undo();
  assert.deepEqual(writes[1],[{id:"old"},{id:"later"}]);
  assert.deepEqual(recipe,before);
});

contractTest("RV-19 editing preserves favorites and original legacy ratios, deletion is reversible", async create => {
  const source = createController(create).NutritionTracker.toString();
  const code = source.slice(source.indexOf("function beginTemplateEdit("),source.indexOf("function renderSavedMealCard("))
    + source.slice(source.indexOf("function toggleMealFavorite("),source.indexOf("function loadTemplate("));
  const entry = require("../../food-entry.js").createFoodEntry({
    divisor:()=>100,createEntryId:()=>"1",getEntryTime:()=>"19:30",getPantry:()=>[],buildDayTotals:()=>({})
  });
  const make = new Function("entry","confirm","undo",`
    const {templateItemEntry,recalcEntryQuantity}=entry, dialog={confirm}, uiText=pt=>pt;
    let mealTemplates=[{id:"a",name:"Lunch",items:[{name:"Rice",qty:100,kcal:130,unit:"g"}]}], editingTemplateId, templateEditDraft;
    const setMealTemplates=fn=>mealTemplates=fn(mealTemplates), setEditingTemplateId=value=>editingTemplateId=value;
    const setTemplateEditDraft=value=>templateEditDraft=typeof value==="function"?value(templateEditDraft):value;
    const setExpandedTemplateIds=()=>{},setExpandedPantryIds=()=>{},notify=()=>{},notifyWithAction=(_,label,fn)=>undo(fn);
    ${code}
    return {read:()=>mealTemplates,beginTemplateEdit,updateTemplateDraftItem,saveTemplateEdit,toggleMealFavorite,deleteTemplate};
  `);
  let allow=false,restore;
  const m=make(entry,async()=>allow,fn=>restore=fn);
  m.toggleMealFavorite("a");
  m.beginTemplateEdit(m.read()[0]);
  m.updateTemplateDraftItem(0,{qty:""});
  m.saveTemplateEdit();
  assert.equal(m.read()[0].items[0].qty,100);
  m.updateTemplateDraftItem(0,{qty:"50"});
  m.saveTemplateEdit();
  assert.equal(m.read()[0].items[0].kcal,65);
  assert.equal(m.read()[0].favorite,true);
  await m.deleteTemplate("a");
  assert.equal(m.read().length,1);
  allow=true;
  await m.deleteTemplate("a");
  assert.equal(m.read().length,0);
  restore(); restore();
  assert.equal(m.read().length,1);
});

contractTest("uses the last compatible supplement by name and unit, bounded to seven indexed days", async create => {
  const {readSupplementHistory} = createController(create);
  const items = [{id:1,name:"D",unit:"UI"},{id:2,name:"D",unit:"mg"}];
  const reads = [];
  const storage = {
    list: async prefix => ({keys:[prefix+"2026-12-17"]}),
    listDailyDates: async () => ["2026-12-19","2026-12-20","2026-12-18"],
    async listDailyEntriesCompatible(kind,date) {
      assert.equal(kind,"supplement");
      reads.push(date);
      return [{id:"entry",date,entry:{name:"D",unit:date.endsWith("18") ? "mg" : "UI"}}];
    }
  };
  const lookup = (list=items) => readSupplementHistory(storage,"2026-12-19",list,()=>false);
  const result = await lookup();
  assert.equal(result.complete,true);
  assert.deepEqual(reads,["2026-12-18","2026-12-17"]);
  assert.deepEqual([...result.dates],[[2,"2026-12-18"],[1,"2026-12-17"]]);
  assert.equal((await lookup([...items,{...items[0],id:3}])).dates.has(1),false);
  storage.listDailyDates = async () => Array.from({length:10},(_,i)=> "2026-11-"+(10+i));
  reads.length = 0;
  assert.equal((await lookup([{id:4,name:"C",unit:"g"}])).complete,false);
  assert.equal(reads.length,7);
  storage.list = async () => { throw Error("offline"); };
  assert.equal((await lookup()).complete,false);
});

contractTest("supplement removal requires confirmation and undo restores its position once", async create => {
  const source = createController(create).NutritionTracker.toString();
  const start = source.indexOf("async function removeSuppPantry");
  const block = source.slice(start,source.indexOf("// Custom goals",start));
  let items = [{id:1,name:"A"},{id:2,name:"B"}], undo, confirmed = false;
  const remove = new Function("suppPantry","setSuppPantry","setExpandedPantryIds","dialog","uiText","notifyWithAction",
    block+";return removeSuppPantry;")(items,fn=>{items=fn(items);},()=>{},
      {confirm:opts=>{assert.equal(opts.tone,"danger");return confirmed;}},pt=>pt,(_msg,_label,fn)=>{undo=fn;});
  await remove(1);
  assert.equal(items.length,2);
  confirmed = true;
  await remove(1);
  assert.deepEqual(items.map(item=>item.id),[2]);
  undo();
  undo();
  assert.deepEqual(items.map(item=>item.id),[1,2]);
});

contractTest("persists the selected category for custom and barcode foods without requiring it for old forms", async create => {
  const source = createController(create).NutritionTracker.toString();
  const block = source.slice(source.indexOf("async function addFood()"),source.indexOf("async function saveDatabaseFood("));
  const make = new Function("form","ALL_FIELDS","setPantry","setForm","emptyFood","setNewFoodOpen","addingFood","notify","uiText","pantry","reviewPantry",
    block+";return addFood;");
  const noop=()=>{};
  let items=[];
  for (const extra of [{category:"Dairy"},{category:"Drinks",barcode:"123"},{}]) {
    await make({name:"Milk",unit:"ml",protein100:"2",kcal100:"40",...extra},[],fn=>{items=fn(items);},
      noop,noop,noop,false,noop,noop,items,async(existing,incoming,context)=>{
        assert.equal(context,"create");
        assert.equal(existing,items);
        assert.equal(incoming[0].barcode,extra.barcode);
        return incoming;
      })();
  }
  assert.deepEqual(items.map(i=>[i.source,i.category]),[["custom","Dairy"],["scanned","Drinks"],["custom",undefined]]);
});

contractTest("a scan overrides the lookup code and name searches never inherit an old barcode", create => {
  const source = createController(create).NutritionTracker.toString();
  const block = source.slice(source.indexOf("function applyFoodDbProduct("), source.indexOf("function closeBarcodeModal("));
  let form = {barcode:"old", unit:"g"};
  const noop = () => {};
  const apply = new Function("setForm","mapOpenFoodFactsProductToForm","notify","pickLang","lang",
    block+";return applyFoodDbProduct")(update=>{form=update(form);}, (product,current)=>({...current,name:product.product_name}),noop,noop,"pt");
  apply({product_name:"Scan",code:"999"}, "00123");
  assert.equal(form.barcode,"00123");
  apply({product_name:"Search",code:" 00456 "});
  assert.equal(form.barcode,"00456");
  apply({product_name:"No code"});
  assert.equal(form.barcode,"");
  assert.equal(form.name,"No code");
});

test("weigh-ins preserve unrelated dates, protect the last entry and scope undo to the saved change", async () => {
  const src = require("node:fs").readFileSync(require.resolve("../../nutrition-tracker-controller.js"), "utf8");
  const vm = require("node:vm");
  const {createBodyMetricsModel}=require("../../body-metrics-model.js");
  const model=createBodyMetricsModel({computeGoals:()=>({bmr:1400}),formatDateDM:x=>x,differenceInCivilDays:()=>1,createMeasurementId:()=>"test"});
  const A={date:"2026-04-04",weight:72,id:"A",height:177,bodyFatPct:20,waistCm:83,extra:"test"};
  const B={date:"2026-04-06",weight:71,id:"B",height:180};
  const c={...model,TODAY:"2026-04-09",formatDateDMY:x=>x,currentHeight:181,bmrMeasurementContext:{},calculateBmrForMeasurement:()=>1400,
  weightHistory:[A,B],uiText:(a,b)=>b,notifyWithAction:(m,l,undo,ms,kind)=>{assert.equal(kind,"weigh-in");assert.equal(ms,3000);c.undo=undo;},setWeightHistory:f=>c.weightHistory=f(c.weightHistory),setWeighInField:()=>{},setEditingWeightId:k=>c.editingWeightId=k};
  vm.runInNewContext(src.slice(src.indexOf('function weightNotice'),src.indexOf('// Export/Import',src.indexOf('function weightNotice'))),c);
  c.saveWeight({date:"2026-04-08",weight:"70.3"});
  assert.equal(c.weightHistory[2].bodyFatPct,null);
  assert.equal(c.weightHistory[2].height,181);
  c.undo();
  assert.deepEqual(c.weightHistory,[A,B]);
  c.saveWeight({date:A.date,weight:"71.2"});
  assert.equal(c.weightHistory[0].waistCm,83);
  c.undo();
  assert.deepEqual(c.weightHistory,[A,B]);
  c.startEditWeight(A);
  c.saveWeightEdit({date:B.date,weight:"70"});
  assert.deepEqual(c.weightHistory,[A,B]);
  c.saveWeightEdit({date:"2026-04-05",weight:"71.5",waistCm:"84"});
  assert.equal(c.weightHistory[0].height,177);
  assert.equal(c.weightHistory[0].extra,"test");
  c.undo();
  assert.deepEqual(c.weightHistory,[A,B]);
  c.startEditWeight(A);
  c.savedDeletion={current:null};
  c.saveNow=async()=>{throw Error("offline")};
  assert.equal(await c.deleteWeight(),false);
  assert.deepEqual(c.weightHistory,[A,B]);
  c.saveNow=async(key,value)=>{assert.equal(key,"weightHistory");assert.deepEqual(value,[B])};
  await c.deleteWeight();
  assert.deepEqual(c.weightHistory,[B]);
  c.startEditWeight(B);
  await c.deleteWeight();
  assert.deepEqual(c.weightHistory,[B]);
  c.undo();
  assert.deepEqual(c.weightHistory,[A,B]);
  c.saveWeight({date:B.date,weight:"71.2"});
  c.weightHistory[1]={...c.weightHistory[1],weight:75};
  c.undo();
  assert.equal(c.weightHistory[1].weight,75);
});
