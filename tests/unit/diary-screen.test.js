const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const MealScore = require("../../meal-score.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../diary-screen.js"))],
  ["ESM", () => import("../../src/components/diary-screen.js")]
];

function Ring() {
  return React.createElement("span", { "data-test-ring": true });
}

function Bar({ label }) {
  return React.createElement("span", { "data-test-bar": label }, label);
}

function GaResultCard({ result, onAdd, evaluateMealItems }) {
  return React.createElement("div", { "data-test-ga-result": result.id },
    React.createElement("button", { onClick: () => onAdd(result) }, "Add GA result"),
    React.createElement("button", { onClick: () => evaluateMealItems(result.items) }, "Evaluate GA result")
  );
}

function TemporalField() { return null; }
function ChoiceField() {
  return null;
}
function SearchableChoiceField() {
  return null;
}
function CheckboxField() {
  return null;
}
function SliderField() {
  return null;
}

const labels = {
  water: "Water",
  suppTitle: "Supplements",
  notesTitle: "Notes",
  notesPlaceholder: "Write a note",
  analyzeDayBtn: "Analyze day",
  savedNote: "Save as note",
  noRecords: "No records",
  protein: "Protein",
  calories: "Calories",
  carbs: "Carbs",
  fat: "Fat",
  fiber: "Fiber",
  salt: "Salt",
  satfat: "Saturated fat",
  sugars: "Sugars",
  kcalUnit: "kcal",
  currentGoal: "Current goal",
  microLabel: "Micronutrients",
  suggesting: "Suggesting",
  suggestBtn: "Suggest meal"
};
const text = key => labels[key] || key;
const noOp = () => {};

function visit(node, callback) {
  if (!node || typeof node !== "object") return;
  callback(node);
  React.Children.toArray(node.props && node.props.children).forEach(child => visit(child, callback));
}

function findNodes(node, predicate) {
  const result = [];
  visit(node, value => {
    if (predicate(value)) result.push(value);
  });
  return result;
}

function textContent(node) {
  const parts = [];
  function collect(value) {
    if (value == null || typeof value === "boolean") return;
    if (typeof value === "string" || typeof value === "number") {
      parts.push(String(value));
      return;
    }
    React.Children.toArray(value.props && value.props.children).forEach(collect);
  }
  collect(node);
  return parts.join("");
}

function baseProps(overrides = {}) {
  const meal = "Lunch";
  const entry = {
    id: "entry-1",
    name: "Rice",
    qty: 100,
    unit: "g",
    protein: 4,
    kcal: 130,
    time: "12:30"
  };
  return {
    section: "content",
    tab: "diario",
    lang: "en",
    isMobileView: false,
    darkMode: false,
    text,
    uiText: (_pt, en) => en,
    tickerPhase: "idle",
    tickerDirection: 1,
    safeTickerIndex: 0,
    activeTickerSlide: { icon: "★", text: "Daily status", tone: "neutral" },
    tickerTimerReset: 0,
    handleTickerPointerDown: noOp,
    handleTickerPointerMove: noOp,
    finishTickerPointer: noOp,
    tickerToneColor: "#333",
    tickerDragOffset: 0,
    tickerSlides: [{ key: "status", text: "Daily status" }],
    setTickerTimerReset: noOp,
    moveTicker: noOp,
    greetingText: "Good morning!",
    greetingLine: "Keep going.",
    tot: { protein: 40, kcal: 900, carbs: 100, sugars: 0, fat: 25, satfat: 5, fiber: 12, salt: 2 },
    goals: { protein: 100, kcal: 2000, carbs: 220, fat: 70, fiber: 30, salt: 5, water: 2500 },
    remainProtein: 60,
    remainKcal: 1100,
    allEntries: [entry],
    dayProteinPct: 40,
    dayKcalPct: 45,
    openMealSuggestions: noOp,
    gaRunning: false,
    suggestLoading: false,
    showGA: false,
    setShowGA: noOp,
    gaTolerance: 0,
    setGATolerance: noOp,
    gaTargetMeal: meal,
    setGATargetMeal: noOp,
    MEALS: [meal],
    mealLabel: value => value,
    gaUseAll: true,
    setGAUseAll: noOp,
    runGASafely: noOp,
    gaProgress: 0,
    gaResults: [],
    gaHasSearched: false,
    expandMicros: false,
    setExpandMicros: noOp,
    dailyMicros: [],
    hasMicros: false,
    getAutomaticMealSuggestionLimits: () => ({ kcalMax: 500, proteinMax: 35, hoursLeft: 6, timeShare: 0.25 }),
    gaKcalMin: "",
    setGAKcalMin: noOp,
    gaProtMin: "",
    setGAProtMin: noOp,
    gaKcalMax: "",
    setGAKcalMax: noOp,
    gaProtMax: "",
    setGAProtMax: noOp,
    gaFoodSearch: "",
    setGAFoodSearch: noOp,
    pantry: [{ id: "food-1", name: "Rice", kcal100: 130, protein100: 4 }],
    gaSelIds: {},
    setGASelIds: noOp,
    gaAdvancedOpen: false,
    setGAAdvancedOpen: noOp,
    gaGlobalMax: 5,
    setGAGlobalMax: noOp,
    gaUseProtTol: false,
    setGAUseProtTol: noOp,
    gaProtTolerance: 20,
    setGAProtTolerance: noOp,
    activeLog: { [meal]: [entry] },
    evaluateMealItems: noOp,
    mealScoreBrief: () => "",
    mealScoreEvaluationText: () => "",
    mealScoreLabel: value => ({ protein: "Protein", kcal: "Calories", fiber: "Fiber", salt: "Salt" })[value] || value,
    addGAResultToDiary: noOp,
    TODAY: "2026-07-23",
    diaryStatus: { tone: "neutral", title: "Day started", detail: "Keep logging" },
    dateLabel: value => value,
    viewDate: "2026-07-23",
    calendarOpen: false,
    setCalendarOpen: noOp,
    changeViewDate: noOp,
    setCalendarMonth: noOp,
    calendarMonth: "2026-07",
    calendarData: {},
    calendarLoading: false,
    isToday: true,
    viewWeight: 70,
    isTraining: true,
    totalWater: 500,
    waterExpanded: false,
    setWaterExpanded: noOp,
    editWaterGoal: false,
    setEditWaterGoal: noOp,
    waterGoalInput: "",
    setWaterGoalInput: noOp,
    setWaterGoal: noOp,
    addWater: noOp,
    waterCustomPreset: 750,
    configureWaterCustomPreset: noOp,
    waterInput: "",
    setWaterInput: noOp,
    waterIntake: [{ id: "water-1", ml: 500, time: "09:00" }],
    removeWater: noOp,
    suppLog: [{ id: "supp-1", name: "Creatine", dose: 5, unit: "g", time: "08:00" }],
    removeSuppLog: noOp,
    entryMenuId: null,
    editEntryId: null,
    editEntryQty: "",
    editEntryMeal: "",
    setEditEntryQty: noOp,
    setEditEntryMeal: noOp,
    saveEntryEdit: noOp,
    cancelEntryEdit: noOp,
    openAddForMeal: noOp,
    createMenuOpen: false,
    onOpenCreateMenu: noOp,
    onCloseCreateMenu: noOp,
    onSelectCreateMode: noOp,
    setEntryMenuId: noOp,
    detailFood: null,
    setDetailFood: noOp,
    diaryMealEvaluationDetail: null,
    setDiaryMealEvaluationDetail: noOp,
    startEditEntry: noOp,
    duplicateEntry: noOp,
    removeEntry: noOp,
    notesOpen: true,
    setNotesOpen: noOp,
    todayNote: "Remember vegetables",
    historyNote: "",
    setTodayNote: noOp,
    setHistoryNote: noOp,
    suppPantry: [{ id: "supp-food", name: "Creatine", dose: 5, unit: "g" }],
    showSuppAdd: false,
    setShowSuppAdd: noOp,
    suppAddId: "",
    setSuppAddId: noOp,
    suppAddDose: "",
    setSuppAddDose: noOp,
    logSupp: noOp,
    feedbackLoading: false,
    feedbackPeriod: "",
    generateFeedback: noOp,
    feedbackText: "",
    feedbackSaved: false,
    saveFeedbackAsNote: noOp,
    setTab: noOp,
    opaqueTrailingNode: React.createElement("div", { "data-opaque-tail": true }),
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createDiaryScreen } = await load();
      const api = createDiaryScreen({
        React,
        pickLang: (lang, pt, en, es) => lang === "en" ? en : lang === "es" ? es : pt,
        sortLocaleForLang: () => "en",
        localeForLang: lang => ({ pt: "pt-BR", es: "es-ES", en: "en-US" })[lang] || "en-US",
        addDays: (date, amount) => {
          const value = new Date(date + "T12:00:00");
          value.setDate(value.getDate() + amount);
          return value.toISOString().slice(0, 10);
        },
        monthDays: month => {
          const [year, monthNumber] = month.split("-").map(Number);
          const firstDay = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
          const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
          return Array.from({ length: firstDay + lastDay }, (_, index) => {
            if (index < firstDay) return null;
            return `${month}-${String(index - firstDay + 1).padStart(2, "0")}`;
          });
        },
        shiftMonth: value => value,
        calendarMonthStats: () => ({
          registered: 0,
          proteinDays: 0,
          avgKcalMonth: 0,
          avgProteinMonth: 0,
          kcalOverDays: 0
        }),
        Ring,
        Bar,
        GaResultCard,
        TemporalField,
        ChoiceField,
        SearchableChoiceField,
        CheckboxField,
        SliderField,
        collectValidMealEvaluationGroups: MealScore.collectValidMealEvaluationGroups
      });
      return callback(api.DiaryScreen, api);
    });
  });
}

contractTest("renders meals, water, supplements, notes, and the opaque legacy tail", DiaryScreen => {
  const view = DiaryScreen(baseProps());
  const content = textContent(view);

  assert.match(content, /Rice/);
  assert.match(content, /Add water2 L to go/);
  assert.match(content, /Creatine/);
  assert.equal(findNodes(view, node => node.type === "textarea")[0].props.value, "Remember vegetables");
  assert.equal(findNodes(view, node => node.props && node.props["data-opaque-tail"]).length, 1);
});

contractTest("keeps water compact by default while exposing the reference quick amounts", DiaryScreen => {
  let toggle = null;
  const view = DiaryScreen(baseProps({
    waterExpanded: false,
    setWaterExpanded: updater => { toggle = updater; }
  }));
  const summary = findNodes(
    view,
    node => node.props?.["data-water-summary"] === "true"
  )[0];
  const progress = findNodes(
    view,
    node => node.props?.["data-water-progress"] === "true"
  )[0];

  assert.equal(summary.props["aria-expanded"], false);
  assert.equal(findNodes(view, node=>node.props?.["data-water-edit"]==="water-1").length,1);
  assert.match(textContent(summary), /Add water2 L to go/);
  assert.equal(progress.props.style.height, 4);
  assert.equal(progress.props.style.marginBottom, 0);
  assert.equal(findNodes(view, node => node.props?.["data-water-details"] === "true").length, 0);
  assert.ok(findNodes(view, node => node.props?.["data-water-quick-visible"] === 150)[0]);
  assert.ok(findNodes(view, node => node.props?.["data-water-custom-open"] === "true")[0]);
  assert.doesNotMatch(textContent(view), /other value in ml/);
  summary.props.onClick();
  assert.equal(typeof toggle, "function");
  assert.equal(toggle(false), true);
});

contractTest("expands all existing water controls and delegates their actions", DiaryScreen => {
  const added = [];
  const removed = [];
  let configured = 0;
  let customValue = null;
  let goalValue = null;
  let goalDraft = null;
  const editChanges = [];
  const view = DiaryScreen(baseProps({
    waterExpanded: true,
    editWaterGoal: true,
    waterGoalInput: "3000",
    addWater: value => added.push(value),
    removeWater: id => removed.push(id),
    configureWaterCustomPreset: () => { configured += 1; },
    setWaterInput: value => { customValue = value; },
    setWaterGoal: value => { goalValue = value; },
    setWaterGoalInput: value => { goalDraft = value; },
    setEditWaterGoal: updater => { editChanges.push(updater); }
  }));
  const summary = findNodes(view, node => node.props?.["data-water-summary"] === "true")[0];
  const details = findNodes(view, node => node.props?.["data-water-details"] === "true")[0];
  const goalInput = findNodes(details, node => node.props?.["data-water-goal-input"] === "true")[0];
  const customInput = findNodes(details, node => node.props?.["data-water-custom-value"] === "true")[0];
  const quick150 = findNodes(details, node => node.props?.["data-water-quick"] === 150)[0];
  const quickCustom = findNodes(details, node => node.props?.["data-water-quick"] === 750)[0];
  const configure = findNodes(details, node => node.props?.["data-water-configure"] === "true")[0];
  const addCustom = findNodes(details, node => node.props?.["data-water-add-custom"] === "true")[0];
  const remove = findNodes(view, node => node.props?.["data-water-remove"] === "water-1")[0];
  const adjustGoal = findNodes(
    details,
    node => node.type === "button" && node.props?.["aria-label"] === "Adjust water goal"
  )[0];
  const confirmGoal = findNodes(details, node => node.type === "button" && textContent(node) === "ok")[0];

  assert.equal(summary.props["aria-expanded"], true);
  assert.ok(details);
  assert.match(textContent(details), /150ml/);
  assert.match(textContent(view), /09:00 · 500 ml/);
  assert.equal(remove.props["aria-label"], "Delete water 500 ml · 09:00");
  quick150.props.onClick();
  quickCustom.props.onClick();
  configure.props.onClick();
  customInput.props.onChange({ target: { value: "425" } });
  addCustom.props.onClick();
  remove.props.onClick();
  adjustGoal.props.onClick();
  confirmGoal.props.onClick();

  assert.deepEqual(added, [150, 750, undefined]);
  assert.deepEqual(removed, ["water-1"]);
  assert.equal(configured, 1);
  assert.equal(customValue, "425");
  assert.equal(goalValue, 3000);
  assert.equal(goalDraft, "");
  assert.equal(editChanges[0](false), true);
  assert.equal(editChanges[1], false);
  assert.equal(goalInput.props.value, "3000");
});

contractTest("orders visible meal categories by their oldest valid entry time", (_DiaryScreen, api) => {
  const meals = ["Breakfast", "Lunch", "Snack", "Dinner", "Other"];
  const activeLog = {
    Breakfast: [{ id: "breakfast-legacy" }],
    Lunch: [
      { id: "lunch-late", time: "13:15" },
      { id: "lunch-early", time: "12:05" }
    ],
    Snack: [],
    Dinner: [{ id: "dinner", time: "19:30" }],
    Other: [{ id: "other-invalid", time: "25:00" }]
  };

  assert.deepEqual(api.getVisibleMealCategories(meals, activeLog), [
    "Lunch",
    "Dinner",
    "Breakfast",
    "Other"
  ]);
  assert.deepEqual(api.getVisibleMealCategories(meals, {
    Breakfast: [{ time: "08:00" }],
    Lunch: [{ time: "08:00" }]
  }), ["Breakfast", "Lunch"]);
});

contractTest("shows one global Add action and opens the approved creation menu", DiaryScreen => {
  let opened = 0;
  const meals = ["Breakfast", "Lunch", "Dinner"];
  const view = DiaryScreen(baseProps({
    MEALS: meals,
    activeLog: { Breakfast: [], Lunch: [], Dinner: [] },
    allEntries: [],
    onOpenCreateMenu: () => { opened += 1; }
  }));
  const globalAdd = findNodes(
    view,
    node => node.props?.["data-diary-global-add"] === "empty-day"
  )[0];
  const addButtons = findNodes(
    view,
    node => node.type === "button" && node.props?.["data-tutorial"] === "open-log-sheet"
  );

  assert.equal(findNodes(view, node => node.props?.["data-diary-meal-card"] === "true").length, 0);
  assert.equal(globalAdd.props.style.justifyContent, "center");
  assert.equal(addButtons.length, 1);
  assert.equal(textContent(addButtons[0]), "+Add first meal");
  addButtons[0].props.onClick();
  assert.equal(opened, 1);
});

contractTest("defers the inline Add action when the reference navigation owns it", DiaryScreen => {
  const view = DiaryScreen(baseProps({ hasNavigationAdd: true }));
  assert.equal(findNodes(view, node => node.props?.["data-diary-global-add"]).length, 0);
  assert.equal(findNodes(
    view,
    node => node.type === "button" && node.props?.["data-tutorial"] === "open-log-sheet"
  ).length, 0);
});

contractTest("renders the five shared creation paths and delegates the selected mode", DiaryScreen => {
  const selected = [];
  let closed = 0;
  const view = DiaryScreen(baseProps({
    createMenuOpen: true,
    onCloseCreateMenu: () => { closed += 1; },
    onSelectCreateMode: mode => selected.push(mode)
  }));
  const dialog = findNodes(view, node => node.props?.["data-diary-create-menu"] === "popover")[0];
  const options = findNodes(view, node => node.props?.["data-create-menu-option"]);

  const close = findNodes(view, node => node.props?.["data-create-menu-close"] === "true")[0];

  assert.equal(dialog.props.role, "dialog");
  assert.deepEqual(options.map(option => option.props["data-create-menu-option"]), [
    "image", "manual", "barcode", "describe", "entry"
  ]);
  assert.match(textContent(dialog), /Take a photo/);
  assert.match(textContent(dialog), /Describe meal/);
  assert.match(textContent(dialog), /Search pantry/);
  assert.match(textContent(dialog), /Manual entry/);
  assert.match(textContent(dialog), /Scan barcode/);
  for (const option of options) assert.ok(findNodes(option, node => node.type === "svg").length);
  let firstFocused = 0;
  let lastFocused = 0;
  let prevented = 0;
  const first = { focus: () => { firstFocused += 1; } };
  const last = { focus: () => { lastFocused += 1; } };
  const currentTarget = { querySelectorAll: () => [first, last] };
  dialog.props.onKeyDown({
    key: "Tab",
    shiftKey: false,
    target: last,
    currentTarget,
    preventDefault: () => { prevented += 1; }
  });
  dialog.props.onKeyDown({
    key: "Tab",
    shiftKey: true,
    target: first,
    currentTarget,
    preventDefault: () => { prevented += 1; }
  });
  dialog.props.onKeyDown({
    key: "Escape",
    currentTarget,
    preventDefault: () => { prevented += 1; }
  });
  options.forEach(option => option.props.onClick());
  close.props.onClick();
  assert.equal(firstFocused, 1);
  assert.equal(lastFocused, 1);
  assert.equal(prevented, 3);
  assert.deepEqual(selected, ["image", "manual", "barcode", "describe", "entry"]);
  assert.equal(closed, 2);
});

contractTest("renders filled categories chronologically after the sole global Add button", DiaryScreen => {
  const meals = ["Breakfast", "Lunch", "Dinner"];
  const activeLog = {
    Breakfast: [{ id: "breakfast", name: "Oats", qty: 1, unit: "un", time: "09:00" }],
    Lunch: [],
    Dinner: [{ id: "dinner", name: "Soup", qty: 1, unit: "un", time: "08:30" }]
  };
  const view = DiaryScreen(baseProps({
    MEALS: meals,
    activeLog,
    allEntries: [...activeLog.Breakfast, ...activeLog.Dinner]
  }));
  const globalAdd = findNodes(
    view,
    node => node.props?.["data-diary-global-add"] === "with-meals"
  )[0];
  const cards = findNodes(
    view,
    node => node.props?.["data-diary-meal-card"] === "true"
  );
  const addButtons = findNodes(
    view,
    node => node.type === "button" && node.props?.["data-tutorial"] === "open-log-sheet"
  );
  const mealLayout = findNodes(
    view,
    node => node.props?.["data-diary-global-add"]
      || node.props?.["data-diary-meal-card"] === "true"
  );

  assert.equal(globalAdd.props.style.justifyContent, "flex-start");
  assert.deepEqual(cards.map(card => card.props["data-diary-meal"]), ["Dinner", "Breakfast"]);
  assert.equal(mealLayout[0].props["data-diary-global-add"], "with-meals");
  assert.deepEqual(
    mealLayout.slice(1).map(card => card.props["data-diary-meal"]),
    ["Dinner", "Breakfast"]
  );
  assert.equal(addButtons.length, 1);
  cards.forEach(card => {
    assert.equal(findNodes(
      card,
      node => node.type === "button" && node.props?.["data-tutorial"] === "open-log-sheet"
    ).length, 0);
  });
});

contractTest("renders one accepted-assessment badge per valid evaluation group", DiaryScreen => {
  const snapshot = MealScore.buildMealScoreSnapshot(MealScore.calculateMealScore({
    goals: { protein: 150, kcal: 2000, carbs: 240, fat: 70, fiber: 30, salt: 5 },
    candidateEntries: [{ protein: 35, kcal: 420, carbs: 48, fat: 14, fiber: 8, salt: 1 }],
    consumedEntries: [{ protein: 80, kcal: 1200, carbs: 140, fat: 40, fiber: 12, salt: 2 }],
    mealOccurredAt: "2026-07-13T20:00:00-03:00",
    evaluatedAt: "2026-07-13T20:05:00-03:00"
  }));
  const entries = [
    { id: "a", name: "Rice", qty: 100, unit: "g", protein: 4, kcal: 130, mealEvaluationId: "review-1", mealScoreSnapshot: snapshot },
    { id: "b", name: "Beans", qty: 100, unit: "g", protein: 8, kcal: 120, mealEvaluationId: "review-1", mealScoreSnapshot: snapshot },
    { id: "c", name: "Salad", qty: 80, unit: "g", protein: 1, kcal: 30 }
  ];
  const boundary = { ...snapshot, score: 2.05 };
  const mobileEntries = entries.slice(0, 2).map(entry => ({ ...entry, mealScoreSnapshot: boundary }));
  for (const [lang, rounded, precise] of [["pt", "2,1", "2,05"], ["en", "2.1", "2.05"], ["es", "2,1", "2,05"]]) {
    const mobile = DiaryScreen(baseProps({
      lang, isMobileView: true, activeLog: { Lunch: mobileEntries }, allEntries: mobileEntries
    }));
    const { renderMeal } = findNodes(mobile, node => node.props?.renderMeal)[0].props;
    const badge = findNodes(renderMeal("Lunch"), node => node.props?.["data-meal-evaluation-badge"])[0];
    assert.equal(textContent(badge), "★ " + rounded);
    assert.ok(badge.props["aria-label"].endsWith(precise + "/5"));
    assert.equal(boundary.score, 2.05);
    const many = Array.from({length:6}, (_, i) => ({...mobileEntries[0], id: String(i), mealEvaluationId: "review-" + i}));
    const openedIds = [];
    const diary = DiaryScreen(baseProps({lang, isMobileView:true, activeLog:{Lunch:many}, allEntries:many,
      setDiaryMealEvaluationDetail: group => openedIds.push(group.evaluationId)}));
    const card = findNodes(diary, node => node.props?.renderMeal)[0].props.renderMeal("Lunch");
    assert.equal(findNodes(card, node => node.props?.className === "event-score").length, 0);
    const history = findNodes(card, node => node.props?.className === "event-history")[0];
    const buttons = findNodes(history, node => node.type === "button");
    assert.equal(buttons.length, 6);
    buttons.forEach(button => button.props.onClick());
    assert.deepEqual(openedIds, many.map(entry => entry.mealEvaluationId));
  }
  let opened = null;
  const view = DiaryScreen(baseProps({
    activeLog: { Lunch: entries },
    allEntries: entries,
    setDiaryMealEvaluationDetail: value => { opened = value; }
  }));
  const badges = findNodes(view, node => node.props?.["data-meal-evaluation-badge"]);
  assert.equal(badges.length, 1);
  assert.equal(textContent(badges[0]), `★ ${snapshot.score.toFixed(2)}/5 · Partially aligned`);
  badges[0].props.onClick();
  assert.equal(opened.evaluationId, "review-1");
  assert.deepEqual(opened.entryIds, ["a", "b"]);
  assert.equal(opened.meal, "Lunch");
});

contractTest("hides malformed or inconsistent stored evaluation groups", DiaryScreen => {
  const first = { algorithmVersion: "meal-score-v2", score: 4.25 };
  const second = { algorithmVersion: "meal-score-v2", score: 2.5 };
  const entries = [
    { id: "a", name: "Rice", qty: 100, unit: "g", mealEvaluationId: "broken", mealScoreSnapshot: first },
    { id: "b", name: "Beans", qty: 100, unit: "g", mealEvaluationId: "broken", mealScoreSnapshot: second }
  ];
  const view = DiaryScreen(baseProps({ activeLog: { Lunch: entries }, allEntries: entries }));
  assert.equal(findNodes(view, node => node.props?.["data-meal-evaluation-badge"]).length, 0);
});

contractTest("opens accepted assessment as read-only detail and explains provisional coverage", DiaryScreen => {
  let closed = 0;
  const detail = {
    evaluationId: "review-1",
    entryIds: ["a", "b"],
    meal: "Lunch",
    snapshot: {
      algorithmVersion: "meal-score-v2",
      score: 3.75,
      coverage: 0.75,
      confidence: "medium",
      provisional: true,
      provisionalReasons: [{ nutrient: "fiber", scope: "candidate", missingItemCount: 1, totalItemCount: 2 }],
      components: {
        protein: { key: "protein", available: true, score: 0.8 },
        fiber: { key: "fiber", available: false }
      }
    }
  };
  const view = DiaryScreen(baseProps({
    diaryMealEvaluationDetail: detail,
    setDiaryMealEvaluationDetail: value => { if (value === null) closed += 1; }
  }));
  const modal = findNodes(view, node => node.props?.["data-diary-meal-evaluation-modal"] === "true")[0];
  assert.ok(modal);
  const copy = textContent(modal);
  assert.match(copy, /Saved assessment/);
  assert.match(copy, /3\.75/);
  assert.match(copy, /Data confidence: Medium/);
  assert.match(copy, /Coverage: 75%/);
  assert.match(copy, /Provisional score/);
  assert.match(copy, /Fiber: data is missing for 1 of 2 foods in this meal\./);
  assert.equal(/Edit|Log meal|Evaluate meal/.test(copy), false);
  findNodes(modal, node => node.type === "button" && textContent(node) === "Close").at(-1).props.onClick();
  assert.equal(closed, 1);
});

contractTest("opens the selected diary entry from the Details menu action", DiaryScreen => {
  let selected = null;
  const view = DiaryScreen(baseProps({
    entryMenuId: "entry-1",
    setDetailFood: value => { selected = value; }
  }));
  const detailsButton = findNodes(
    view,
    node => node.type === "button" && textContent(node) === "Details"
  )[0];

  assert.ok(detailsButton);
  detailsButton.props.onClick();
  assert.equal(selected, "entry-1");
});

contractTest("opens one unified editor for amount and meal category", DiaryScreen => {
  const entry = {
    id: "entry-edit", name: "Rice", qty: 100, unit: "g", time: "12:30",
    mealEvaluationId: "evaluation-1", mealScoreSnapshot: {algorithmVersion: "meal-score-v2"}
  };
  let selectedMeal = null;
  let savedMeal = null;
  let cancelled = 0;
  const view = DiaryScreen(baseProps({
    MEALS: ["Breakfast", "Lunch", "Dinner"],
    activeLog: {Lunch: [entry]},
    allEntries: [entry],
    editEntryId: entry.id,
    editEntryQty: "150",
    editEntryMeal: "Dinner",
    setEditEntryMeal: value => { selectedMeal = value; },
    saveEntryEdit: meal => { savedMeal = meal; },
    cancelEntryEdit: () => { cancelled += 1; }
  }));

  const editor = findNodes(view, node => node.props?.["data-diary-entry-editor"] === entry.id)[0];
  assert.ok(editor);
  const category = findNodes(editor, node => node.type === ChoiceField)[0];
  assert.equal(category.props.id, `diary-entry-meal-${entry.id}`);
  assert.equal(category.props.value, "Dinner");
  assert.deepEqual(category.props.options, [
    {value: "Breakfast", label: "Breakfast"},
    {value: "Lunch", label: "Lunch"},
    {value: "Dinner", label: "Dinner"}
  ]);
  category.props.onChange("Breakfast");
  assert.equal(selectedMeal, "Breakfast");
  assert.match(textContent(editor), /remove.*saved assessment/i);

  const buttons = findNodes(editor, node => node.type === "button");
  buttons.find(button => textContent(button) === "Confirm").props.onClick();
  buttons.find(button => textContent(button) === "Cancel").props.onClick();
  assert.equal(savedMeal, "Lunch");
  assert.equal(cancelled, 1);
});

contractTest("renames the Diary menu action to Edit and passes its source category", DiaryScreen => {
  const entry = {id: "entry-menu", name: "Soup", qty: 1, unit: "un"};
  let started = null;
  const view = DiaryScreen(baseProps({
    MEALS: ["Lunch", "Dinner"],
    activeLog: {Dinner: [entry]},
    allEntries: [entry],
    entryMenuId: entry.id,
    startEditEntry: (meal, selected) => { started = {meal, selected}; }
  }));
  const editButton = findNodes(
    view,
    node => node.type === "button" && textContent(node) === "Edit"
  )[0];
  assert.ok(editButton);
  editButton.props.onClick();
  assert.deepEqual(started, {meal: "Dinner", selected: entry});
});

contractTest("renders read-only entry details, hides missing nutrients, and closes accessibly", DiaryScreen => {
  const entry = {
    id: "entry-1",
    name: "Estimated soup",
    qty: 250,
    unit: "g",
    time: "19:45",
    protein: 8.5,
    kcal: 180,
    fiber: null,
    salt: 0,
    _estimated: true,
    _estimateSource: "description"
  };
  const closed = [];
  const view = DiaryScreen(baseProps({
    activeLog: { Lunch: [entry] },
    allEntries: [entry],
    detailFood: "entry-1",
    setDetailFood: value => closed.push(value)
  }));
  const modal = findNodes(
    view,
    node => node.props?.["data-diary-entry-detail-modal"] === "true"
  )[0];

  assert.ok(modal);
  assert.equal(modal.props.role, "dialog");
  assert.equal(modal.props["aria-modal"], "true");
  assert.equal(modal.props.autoFocus, true);
  assert.ok(findNodes(modal, node => node.props?.["data-diary-entry-detail-panel"] === "true")[0]);
  assert.ok(findNodes(modal, node => node.props?.["data-diary-entry-detail-header"] === "true")[0]);
  assert.ok(findNodes(modal, node => node.props?.["data-diary-entry-detail-meta"] === "true")[0]);
  let focused = 0;
  modal.ref({focus: () => { focused += 1; }});
  assert.equal(focused, 1);
  const copy = textContent(modal);
  assert.match(copy, /Food details/);
  assert.match(copy, /Estimated soup/);
  assert.match(copy, /CategoryLunch/);
  assert.match(copy, /Amount250 g/);
  assert.match(copy, /Time19:45/);
  assert.match(copy, /AI estimate from description\./);
  assert.deepEqual(
    findNodes(modal, node => node.props?.["data-diary-entry-nutrient"])
      .map(node => node.props["data-diary-entry-nutrient"]),
    ["protein", "kcal", "salt"]
  );
  assert.doesNotMatch(copy, /Fiber/);
  assert.match(copy, /Salt0 g/);

  modal.props.onClick();
  modal.props.onKeyDown({key: "Enter", stopPropagation: () => assert.fail("unexpected")});
  modal.props.onKeyDown({key: "Escape", stopPropagation: () => {}});
  const closeButton = findNodes(
    modal,
    node => node.type === "button" && textContent(node) === "Close"
  ).at(-1);
  closeButton.props.onClick();
  assert.deepEqual(closed, [null, null, null]);
});

contractTest("does not render stale detail state when the entry is absent", DiaryScreen => {
  const view = DiaryScreen(baseProps({detailFood: "missing-entry"}));
  assert.equal(findNodes(
    view,
    node => node.props?.["data-diary-entry-detail-modal"] === "true"
  ).length, 0);
});

contractTest("opens the shared nutrient dialog from every desktop metric", DiaryScreen => {
  const changes = [];
  const render = expandMicros => DiaryScreen(baseProps({
    section: "summary", isMobileView: false, expandMicros, setExpandMicros: value => changes.push(value)
  }));
  const view = render(false);
  const metrics = findNodes(view, node => node.props?.["data-metric-category"]);
  assert.equal(metrics.length, 4);
  for (const tile of metrics) {
    assert.equal(tile.props.role, "button");
    assert.equal(tile.props["aria-label"], "All nutrients");
    tile.props.onClick();
    tile.props.onKeyDown({key:"Enter", preventDefault() {}});
  }
  assert.deepEqual(changes, Array(8).fill(true));
  assert.equal(findNodes(view, node => node.props?.["data-tutorial"] === "microLabel").length, 1);
  assert.equal(findNodes(view, node => node.type?.name === "NutrientSheet").length, 0);
  assert.equal(findNodes(render(true), node => node.type?.name === "NutrientSheet").length, 1);
});

contractTest("keeps desktop line icons while the reference mobile summary includes water", DiaryScreen => {
  const desktop = DiaryScreen(baseProps({ section: "summary", isMobileView: false }));
  const mobile = DiaryScreen(baseProps({ section: "summary", isMobileView: true }));
  const metricKeys = view => findNodes(
    view,
    node => Boolean(node.props?.["data-metric-category"])
  ).map(node => node.props["data-metric-category"]);
  const iconKeys = view => findNodes(
    view,
    node => Boolean(node.props?.["data-metric-icon"])
  ).map(node => node.props["data-metric-icon"]);

  assert.deepEqual(metricKeys(desktop), ["kcal", "protein", "carbs", "water"]);
  assert.deepEqual(iconKeys(desktop), ["kcal", "protein", "carbs", "water"]);
  assert.deepEqual(metricKeys(mobile), ["protein", "kcal", "water"]);
  assert.deepEqual(iconKeys(mobile), []);
  assert.match(textContent(desktop), /100gCarbs/);
  assert.match(textContent(desktop), /500mlWater/);
});

contractTest("keeps training and nutrient details accessible in the mobile balance", DiaryScreen => {
  const events = [];
  const props = baseProps({ isMobileView: true, section: "summary",
    onToggleDayType: () => events.push("training"), setExpandMicros: value => events.push(value) });
  const view = DiaryScreen(props);
  assert.equal(DiaryScreen({ ...props, tab: "adicionar" }), null);
  const switches = findNodes(view, node => node.props?.role === "switch");
  assert.equal(switches.length, 1);
  assert.equal(switches[0].props["aria-checked"], true);
  switches[0].props.onClick();
  const tiles = findNodes(view, node => node.props?.["data-metric-category"]);
  tiles.forEach(tile => tile.props.onClick());
  assert.deepEqual(events, ["training", true, true, true]);
  assert.match(textContent(tiles[2]), /0.5 Lof 2.5 L/);
  assert.equal(findNodes(view, node => node.props?.["data-diary-greeting"] || node.props?.["data-diary-suggestion-block"]).length, 0);
  const today = DiaryScreen({ ...props, section: "content" });
  assert.equal(findNodes(today, node => node.props?.["data-diary-suggestion-block"]).length, 1);
  const past = DiaryScreen({ ...props, section: "content", isToday: false });
  assert.equal(findNodes(past, node => node.props?.["data-diary-suggestion-block"]).length, 0);
});

contractTest("uses dated totals, keeps excess visible and caps the fills", DiaryScreen => {
  const render = overrides => DiaryScreen(baseProps({ isMobileView: true, section: "summary", ...overrides }));
  const widths = view => findNodes(view, n => n.props?.["data-metric-progress"]).map(n => n.props.children.props.style.width);
  const empty = render({ allEntries: [], tot: { protein: 0, kcal: 0 }, totalWater: 0 });
  assert.deepEqual(widths(empty), ["0%", "0%", "0%"]);
  assert.match(textContent(empty), /Nothing logged yet/);
  const past = render({ isToday: false, isTraining: false, tot: { protein: 146, kcal: 1900 }, totalWater: 2500 });
  assert.match(textContent(past), /Day summaryGoals met this dayRest day/);
  assert.deepEqual(widths(past), ["100%", "95%", "100%"]);
  const over = render({ tot: { protein: 155, kcal: 2420 }, totalWater: 3250 });
  assert.deepEqual(widths(over), ["100%", "100%", "100%"]);
  assert.match(textContent(over), /155 g.*2,420.*3.25 L/);
  const loading = render({ isToday: false, summaryLoading: true });
  assert.doesNotMatch(textContent(loading), /900|0.5 L/);
  assert.deepEqual(widths(loading), ["0%", "0%", "0%"]);
});

contractTest("historical navigation remains callback-driven and keeps current supplements visible", DiaryScreen => {
  const dates = [];
  const view = DiaryScreen(baseProps({
    isToday: false,
    viewDate: "2026-07-20",
    activeLog: { Lunch: [] },
    allEntries: [],
    changeViewDate: value => dates.push(value)
  }));

  const dateView = DiaryScreen(baseProps({ section: "desktop-date", isToday: false, viewDate: "2026-07-20", changeViewDate: value => dates.push(value) }));
  const todayButton = findNodes(dateView, node => node.type === "button" && textContent(node) === "Today")[0];
  const week = DiaryScreen(baseProps({ section: "week", isToday: false, viewDate: "2026-07-20", changeViewDate: value => dates.push(value) }));
  for (const date of ["2026-07-19", "2026-07-21"]) {
    const day = findNodes(week, node => node.props?.["data-diary-date"] === date)[0];
    day.props.onClick();
  }
  todayButton.props.onClick();
  assert.deepEqual(dates, ["2026-07-19", "2026-07-21", "2026-07-23"]);
  assert.equal(findNodes(view, node => node.props?.["data-diary-date-primary"]).length, 0);
  assert.match(textContent(view), /Creatine/);
  assert.doesNotMatch(textContent(view), /500ml/);

  const todayView = DiaryScreen(baseProps({ section: "desktop-date" }));
  assert.equal(findNodes(todayView, node => node.props?.["data-diary-today-row"] === "true").length, 0);
});

contractTest("renders the seven-day timeline strip with status, selection, and week navigation", DiaryScreen => {
  const dates = [];
  const view = DiaryScreen(baseProps({
    isToday: false,
    viewDate: "2026-07-20",
    section: "week", allEntries: [{ id: "logged" }],
    dayProteinPct: 100,
    dayKcalPct: 100,
    changeViewDate: value => dates.push(value)
  }));

  const days = findNodes(view, node => node.props?.["data-diary-week-day"]);
  const selected = days.find(node => node.props["data-diary-week-day"] === "selected");
  const previousWeek = findNodes(view, node => node.props?.["data-diary-week-shift"] === "previous")[0];

  assert.equal(days.length, 7);
  assert.equal(selected.props["data-diary-week-status"], "met");
  assert.equal(selected.props["aria-current"], "date");
  previousWeek.props.onClick();
  assert.deepEqual(dates, ["2026-07-13"]);
});

contractTest("the mobile week browses without changing the log and blocks future days", DiaryScreen => {
  const changes = [];
  const props = baseProps({
    isMobileView: true, section: "week", weekStart: "2026-07-19",
    weekMarkers: { "2026-07-21": { hasData: true, proteinMet: true, kcalGood: true } },
    changeViewDate: date => changes.push(date),
    onBrowseWeek: date => changes.push("week " + date)
  });
  const week = DiaryScreen(props);
  const days = findNodes(week, node => node.props?.["data-diary-date"]);
  const arrows = findNodes(week, node => node.props?.["data-diary-week-shift"]);
  assert.equal(days.length, 7);
  assert.equal(days[2].props["data-diary-week-status"], "met");
  assert.equal(days[4].props["aria-current"], "date");
  assert.deepEqual(days.map(day => day.props.disabled), [false, false, false, false, false, true, true]);
  assert.equal(arrows[1].props.disabled, true);
  arrows[0].props.onClick();
  arrows[1].props.onClick();
  days[2].props.onClick();
  assert.deepEqual(changes, ["week 2026-07-12", "2026-07-21"]);
  const body = DiaryScreen({ ...props, section: "content", isToday: false });
  assert.equal(findNodes(body, node => node.props?.["data-diary-week-strip"] ||
    node.props?.["data-diary-date-primary"] || node.props?.["data-diary-today-row"]).length, 0);
});

contractTest("desktop opens the shared calendar at the viewed month", DiaryScreen => {
  const events = [];
  const render = calendarOpen => DiaryScreen(baseProps({
    section: calendarOpen ? "content" : "desktop-date",
    isMobileView: false, calendarOpen, viewDate: "2026-07-20", isToday: false,
    setCalendarMonth: month => events.push(month), setCalendarOpen: open => events.push(open)
  }));
  const trigger = findNodes(render(false), n => n.props?.["data-diary-calendar-trigger"])[0];
  trigger.props.onClick();
  assert.deepEqual(events, ["2026-07", true]);
  assert.equal(findNodes(render(true), n => n.type?.name === "DiaryCalendar").length, 1);
});

contractTest("active GA result delegates execution, evaluation, and diary insertion callbacks", DiaryScreen => {
  let opened = 0;
  let ran = 0;
  let added = null;
  let evaluated = 0;
  const result = { id: "ga-1", items: [{ name: "Rice" }] };
  const view = DiaryScreen(baseProps({
    section: "content",
    showGA: true,
    gaResults: [result],
    gaHasSearched: true,
    openMealSuggestions: () => { opened += 1; },
    runGASafely: () => { ran += 1; },
    addGAResultToDiary: value => { added = value; },
    evaluateMealItems: () => { evaluated += 1; }
  }));

  findNodes(view, node => node.type === "button" && textContent(node) === "Suggest meal")[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node) === "Find suggestions")[0].props.onClick();
  const card = findNodes(view, node => node.type === GaResultCard)[0];
  card.props.onAdd(result);
  card.props.evaluateMealItems(result.items);

  assert.equal(opened, 1);
  assert.equal(ran, 1);
  assert.equal(added, result);
  assert.equal(evaluated, 1);
});

contractTest("uses the reusable ChoiceField for the GA target meal", DiaryScreen => {
  let selected = null;
  const view = DiaryScreen(baseProps({
    section: "content",
    showGA: true,
    MEALS: ["Breakfast", "Lunch"],
    gaTargetMeal: "Lunch",
    setGATargetMeal: value => { selected = value; }
  }));
  const field = findNodes(view, node => node.type === ChoiceField)[0];

  assert.equal(field.props.id, "ga-target-meal-choice");
  assert.equal(field.props.value, "Lunch");
  assert.deepEqual(field.props.options, [
    { value: "Breakfast", label: "Breakfast" },
    { value: "Lunch", label: "Lunch" }
  ]);
  field.props.onChange("Breakfast");
  assert.equal(selected, "Breakfast");
});

contractTest("uses native-semantic CheckboxField and SliderField controls for meal suggestions", DiaryScreen => {
  const checkboxChanges = [];
  const sliderChanges = [];
  const selectedFoods = [];
  const view = DiaryScreen(baseProps({
    section: "content",
    showGA: true,
    gaUseAll: false,
    setGAUseAll: value => checkboxChanges.push(["all", value]),
    gaAdvancedOpen: true,
    gaUseProtTol: true,
    setGAUseProtTol: value => checkboxChanges.push(["protein", value]),
    setGATolerance: value => sliderChanges.push(["size", value]),
    setGAProtTolerance: value => sliderChanges.push(["protein", value]),
    setGASelIds: updater => selectedFoods.push(updater({ "food-1": false }))
  }));
  const checkboxes = findNodes(view, node => node.type === CheckboxField);
  const sliders = findNodes(view, node => node.type === SliderField);
  const byId = id => checkboxes.find(node => node.props.id === id);

  assert.deepEqual(checkboxes.map(node => node.props.id), [
    "ga-use-all-pantry-foods",
    "ga-food-food-1",
    "ga-protein-flexibility-toggle"
  ]);
  assert.deepEqual(sliders.map(node => node.props.id), [
    "ga-meal-size-slider",
    "ga-protein-flexibility-slider"
  ]);
  byId("ga-use-all-pantry-foods").props.onChange(true);
  byId("ga-food-food-1").props.onChange(true);
  byId("ga-protein-flexibility-toggle").props.onChange(false);
  sliders[0].props.onChange(15);
  sliders[1].props.onChange(30);

  assert.deepEqual(checkboxChanges, [["all", true], ["protein", false]]);
  assert.deepEqual(selectedFoods, [{ "food-1": true }]);
  assert.deepEqual(sliderChanges, [["size", 15], ["protein", 30]]);
  assert.equal(sliders[0].props.min, -40);
  assert.equal(sliders[0].props.max, 40);
  assert.equal(sliders[1].props.min, 5);
  assert.equal(sliders[1].props.max, 50);
});

contractTest("desktop groups quick actions and caps only the ring fill above the calorie goal", DiaryScreen => {
  const view = DiaryScreen(baseProps({ section: "content", isToday: true, isMobileView: false, dayKcalPct: 123 }));
  const [panel] = findNodes(view, node => node.props?.["data-day-progress-summary"]);
  const [ring] = findNodes(panel, node => node.props?.className === "desktop-ring");
  assert.equal(ring.props.style["--progress"], "100%");
  assert.match(textContent(ring), /123%kcal/);
  for (const key of ["data-log-notes", "data-log-supplement"]) {
    assert.equal(findNodes(panel, node => node.props?.[key]).length, 1);
    assert.equal(findNodes(view, node => node.props?.[key]).length, 1);
  }
  assert.equal(findNodes(view, node => node.props?.["data-tutorial"] === "suggest-meal-button").length, 1);
});

contractTest("uses the shared dose chooser for desktop supplements only on the current day", DiaryScreen => {
  const render = isToday => DiaryScreen(baseProps({ section: "content", isToday, isMobileView: false, showSuppAdd: true }));
  assert.equal(findNodes(render(true), node => node.type?.name === "SupplementSheet").length, 1);
  assert.equal(findNodes(render(false), node => node.type?.name === "SupplementSheet").length, 0);
});

contractTest("daily feedback remains controlled and no meal-review modal is invented", DiaryScreen => {
  let generated = null;
  let saved = 0;
  const view = DiaryScreen(baseProps({
    feedbackText: "Daily feedback",
    feedbackPeriod: "day",
    generateFeedback: period => { generated = period; },
    saveFeedbackAsNote: () => { saved += 1; }
  }));

  findNodes(view, node => node.type === "button" && textContent(node) === "Analyze day")[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node) === "Save as note")[0].props.onClick();

  assert.equal(generated, "day");
  assert.equal(saved, 1);
  assert.equal(findNodes(view, node => node.props && node.props["data-meal-review-modal"]).length, 0);
});

contractTest("ticker delegates gestures without owning its timers", DiaryScreen => {
  let pointerDown = 0;
  const view = DiaryScreen(baseProps({
    section: "ticker",
    handleTickerPointerDown: () => { pointerDown += 1; }
  }));

  assert.equal(view.props["data-header-ticker"], "true");
  view.props.onPointerDown({});
  assert.equal(pointerDown, 1);
  assert.match(textContent(view), /Daily status/);
});

contractTest("RV-01 shares the creation menu without rendering Diary content on other tabs", DiaryScreen => {
  let closed = 0;
  let mode;
  const menu = DiaryScreen({
    section: "create-menu", isMobileView: true, uiText: pt => pt,
    onCloseCreateMenu: () => { closed += 1; },
    onSelectCreateMode: value => { mode = value; }
  });
  const dialogs = findNodes(menu, n => n.props?.role === "dialog");
  assert.equal(dialogs.length, 1);
  assert.equal(dialogs[0].props.id, "diary-create-menu");
  assert.equal(findNodes(menu, n => n.props?.["data-screen"]).length, 0);
  findNodes(menu, n => n.props?.["data-create-menu-option"] === "manual")[0].props.onClick();
  assert.equal(mode, "manual");
  dialogs[0].props.onKeyDown({key: "Escape", preventDefault() {}});
  assert.equal(closed, 1);
});

contractTest("mobile water actions select only the tapped entry and stay hidden in history", (_, api) => {
  const events = [];
  const waterIntake = ["a","b"].map(id => ({ id, ml:250, time:"11:20" }));
  const props = baseProps({ isToday:true, waterIntake,
    setWaterAmountOpen: entry => events.push(entry), removeWater: id => events.push(id) });
  const timeline = api.renderTimeline(props, [], noOp, new Date());
  for (const action of ["edit","remove"]) {
    const buttons = findNodes(timeline, node => node.props?.["data-water-" + action] === "b");
    assert.equal(buttons.length, 1);
    buttons[0].props.onClick();
  }
  assert.deepEqual(events,[waterIntake[1],"b"]);
  const history = api.renderTimeline({...props,isToday:false},[],noOp);
  assert.equal(findNodes(history,node => node.props?.className === "water-actions").length,0);
});

contractTest("interleaves meals, water, supplements and the local clock without inventing timestamps", (DiaryScreen, api) => {
  const view = DiaryScreen(baseProps({
    isMobileView: true, isToday: true,
    activeLog: { Lunch: [{ id: "food", name: "Rice", time: "12:30", kcal: 400 }] },
    waterIntake: [{ time: "9:04", ml: 250 }, { ml: 200 }, { ml: 0 }],
    suppLog: [{ time: "11:00", name: "Creatine", dose: 5, unit: "g" }]
  }));
  const {diary, meals, renderMeal} = findNodes(view, n => n.props?.renderMeal)[0].props;
  const timeline = api.renderTimeline(diary, meals, renderMeal, new Date(2026, 9, 10, 12, 30));
  const events = findNodes(timeline, n => n.props?.["data-event"]);
  assert.deepEqual(events.map(n => n.props["data-event"]), ["water", "supplement", "meal", "now", "water"]);
  assert.match(textContent(events[0]), /^09:04Water · 250 ml/);
  assert.match(textContent(events[4]), /^—Water · 200 ml/);
  assert.equal(findNodes(timeline, n => n.type === "summary").length, 1);
  assert.equal(findNodes(timeline, n => n.props?.["data-diary-meal-items"]).length, 1);
});

contractTest("keeps historical events read-only and shows the dated empty state without Now", (_, api) => {
  const props = baseProps({isToday: false, waterIntake: [], viewDate: "2026-07-20"});
  const view = api.renderTimeline(props, [], noOp);
  assert.equal(findNodes(view, n => n.props?.["data-event"] === "now" || n.type === "button").length, 0);
  assert.match(textContent(view), /Creatine/);
  const empty = api.renderTimeline({...props, suppLog: []}, [], noOp);
  assert.match(textContent(empty), /Nothing logged this day.*Jul 20/);
});

contractTest("mobile water uses the reference bottle by default and respects the saved volume", DiaryScreen => {
  for (const [preset, amount] of [[null, 750], [425, 425]]) {
    let saved;
    const view = DiaryScreen(baseProps({isMobileView: true, waterCustomPreset: preset, addWater: ml => { saved = ml; }}));
    const first = findNodes(view, n => n.props?.["data-water-quick-visible"])[0];
    assert.equal(textContent(first), "★ " + amount + " ml");
    first.props.onClick();
    assert.equal(saved, amount);
  }
});

contractTest("calendar counts only registered days through today and preserves missing month data", (_, api) => {
  const full = {hasData: true, proteinMet: true, kcalGood: true};
  const diary = {
    TODAY: "2026-07-04", calendarMonth: "2026-07",
    calendarData: {"2026-07": {
      "2026-07-01": full,
      "2026-07-02": {...full, kcalGood: false},
      "2026-07-03": {hasData: false},
      "2026-07-04": {...full, proteinMet: false},
      "2026-07-05": full
    }}
  };
  const summary = api.calendarOverview(diary);
  assert.deepEqual([summary.met, summary.partial], [1, 2]);
  assert.equal(summary.status("2026-07-03"), "none");
  assert.equal(summary.status("2026-07-05"), "future");
  const missing = api.calendarOverview({...diary, calendarData: {}});
  assert.equal(missing.data, undefined);
  assert.equal(missing.status("2026-07-02"), "unknown");
  const empty = api.calendarOverview({...diary, calendarData: {"2026-07": {}}});
  assert.equal(empty.status("2026-07-02"), "none");
  assert.equal(empty.met + empty.partial, 0);
});

contractTest("mounts a single responsive calendar only while open in the Diary", DiaryScreen => {
  const render = overrides => DiaryScreen(baseProps({isMobileView: true, calendarOpen: true, ...overrides}));
  const sheets = view => findNodes(view, n => n.type?.name === "DiaryCalendar");
  assert.equal(sheets(render({})).length, 1);
  assert.equal(sheets(render({calendarOpen: false})).length, 0);
  assert.equal(sheets(render({tab: "semana"})).length, 0);
  assert.equal(sheets(render({isMobileView: false})).length, 1);
});

contractTest("mounts the mobile nutrient dialog only on demand and keeps a tutorial target", DiaryScreen => {
  const render = expandMicros => DiaryScreen(baseProps({ section: "summary", isMobileView: true, expandMicros }));
  const sheets = view => findNodes(view, node => node.type?.name === "NutrientSheet");
  assert.equal(sheets(render(false)).length, 0);
  assert.equal(sheets(render(true)).length, 1);
  assert.equal(findNodes(render(false), node => node.props?.["data-tutorial"] === "microLabel").length, 1);
});

contractTest("allows a first mobile supplement without enabling historical logging", DiaryScreen => {
  const view = isToday => DiaryScreen(baseProps({
    section: "content", isMobileView: true, isToday, suppPantry: [], showSuppAdd: true
  }));
  assert.equal(findNodes(view(true), n => n.type?.name === "SupplementSheet").length, 1);
  assert.equal(findNodes(view(false), n => n.props?.["data-log-supplement"]).length, 0);
});

contractTest("keeps personalized water and day notes in separate mobile dialogs", DiaryScreen => {
  let opened = false;
  const content = overrides => DiaryScreen(baseProps({
    section: "content", isToday: true, isMobileView: true, notesOpen: false,
    setWaterAmountOpen: value => { opened = value; }, ...overrides
  }));
  const trigger = findNodes(content({}), node => node.props?.["data-water-custom-open"])[0];
  assert.equal(trigger.props["aria-haspopup"], "dialog");
  trigger.props.onClick();
  assert.equal(opened, true);
  const sheets = overrides => findNodes(content(overrides), node =>
    ["NoteSheet", "WaterAmountSheet"].includes(node.type?.name)).map(node => node.type.name);
  assert.deepEqual(sheets({ waterAmountOpen: true }), ["WaterAmountSheet"]);
  assert.deepEqual(sheets({ notesOpen: true }), ["NoteSheet"]);
  assert.deepEqual(sheets({ waterAmountOpen: true, isToday: false }), []);
  assert.deepEqual(sheets({ notesOpen: true, isMobileView: false }), []);
  const past = content({ isToday: false, summaryLoading: true });
  const note = findNodes(past, node => node.props?.["data-log-notes"])[0];
  assert.ok(findNodes(note, node => node.type === "button")[0].props.disabled);
});

contractTest("steps gram drafts using the original portion without saving or changing other units", DiaryScreen => {
  for (const [qty, unit, expected] of [[15, "g", ["13", "17"]], [100, "g", ["90", "110"]], [1, "un", []]]) {
    const changes = [];
    const entry = { id: "food", name: "Rice", time: "12:30", qty, unit };
    const view = DiaryScreen(baseProps({
      isMobileView: true, isToday: true, editEntryId: entry.id, editEntryQty: String(qty),
      activeLog: { Lunch: [entry] }, setEditEntryQty: value => changes.push(value),
      saveEntryEdit: () => assert.fail("draft committed without confirmation")
    }));
    const {renderMeal} = findNodes(view, n => n.props?.renderMeal)[0].props;
    const steps = findNodes(renderMeal("Lunch"), n => n.props?.className === "event-step");
    steps.forEach(button => button.props.onClick());
    assert.deepEqual(changes, expected);
  }
});

contractTest("RV-09 keeps context, routes and recent actions distinct on mobile", DiaryScreen => {
  const calls = [];
  const record = value => calls.push(value);
  const recent = { date: "2026-10-10", meal: "Lunch", entries: [{name:"Rice"}], kcal: 215 };
  const render = overrides => DiaryScreen(baseProps({
    section: "create-menu", isMobileView: true, MEALS: ["Lunch", "Dinner"], createMeal: "Lunch",
    TODAY: recent.date, mealLabel: m => m, recentMeals: [recent],
    onCreateMeal: record, onCreateTime: record, onRepeatFromMenu: record, onSelectCreateMode: record,
    ...overrides
  }));
  const menu = render();
  const options = findNodes(menu, n => n.props?.["data-create-menu-option"]);
  findNodes(menu, n => n.props?.id === "log-destination")[0].props.onChange("Dinner");
  findNodes(menu, n => n.type === TemporalField && n.props?.id === "log-time")[0].props.onChange("12:30");
  options.forEach(n => n.props.onClick());
  const cards = view => findNodes(view, n => n.props?.className === "log-recent");
  findNodes(cards(menu)[0], n => n.type === "button")[0].props.onClick();
  assert.deepEqual(calls, ["Dinner", "12:30", "image", "manual", "barcode", "describe", "entry", recent]);
  assert.equal(findNodes(cards(render({recentMeals: []}))[0], n => n.type === "button").length, 0);
  assert.ok(findNodes(render({mealRegistrationSaving: true}), n => n.type === "button").every(n => n.props.disabled));
});
