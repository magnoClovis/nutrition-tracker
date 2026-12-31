const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const { createI18n } = require("../../i18n.js");
const { createDateUtils } = require("../../date-utils.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../metrics-screen.js"))],
  ["ESM", () => import("../../src/components/metrics-screen.js")]
];

function BodyMetricChart() { return null; }
function WeightTrendChart() { return null; }
function BmrTrendChart() { return null; }
function BodyFatTrendChart() { return null; }
function DateField() { return null; }
function ChoiceField() { return null; }
function NumericField() { return null; }

const { pickLang, normalizeLanguage, localeForLang } = createI18n();
const { formatDateDMY } = createDateUtils({ normalizeLanguage, pickLang, localeForLang });

const copy = {
  customGoals: "Custom goals",
  editGoals: "Edit goals",
  protein: "Protein",
  calories: "Calories",
  kcalUnit: "kcal",
  carbs: "Carbs",
  fat: "Fat",
  fiber: "Fiber",
  salt: "Salt",
  water: "Water",
  logMeasurements: "Log measurements",
  weightPh: "Weight",
  heightPh: "Height",
  suppLogToday: "Save measurement",
  weight: "Weight",
  heightLabel: "Height",
  bmiUnderweight: "Underweight",
  bmiNormal: "Normal",
  bmiOverweight: "Overweight",
  bmiObese: "Obese",
  goalProtTrain: "Training protein",
  goalProtRest: "Rest protein",
  goalKcalTrain: "Training calories",
  goalKcalRest: "Rest calories",
  bmi: "BMI",
  editItem: "Edit",
  noWeightData: "No weight data"
};
const text = key => copy[key] || key;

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
  return {
    lang: "en",
    isMobileView: false,
    metricsSection: "tracking",
    setMetricsSection() {},
    text,
    activityLevels: {
      moderate: {
        pt: "Moderado", en: "Moderate", es: "Moderado",
        descPt: "Ativo", descEn: "Active", descEs: "Activo"
      }
    },
    nutritionPrefs: {
      activityLevel: "moderate",
      goalType: "maintenance",
      goalKg: "",
      goalWeeks: "",
      manualAdjustment: "",
      proteinMultiplier: "",
      bodyFatGoal: ""
    },
    saveNutritionPrefs() {},
    profileData: { height: "175", birthDate: "1990-01-01", gender: "male" },
    saveProfileHeight() {},
    currentHeight: 175,
    bodyComposition: {
      currentFatPct: null,
      latest: null,
      measured: [],
      targetPct: null,
      fatKg: null,
      leanMassKg: null,
      weightTarget: null,
      fatToLose: 0,
      weeksRemaining: null,
      fatChartData: []
    },
    updateBodyFatGoalTarget() {},
    bodyFatGoalAutoKg: "",
    baseGoals: {
      bmr: 1650, protein: 120, kcal: 2200, carbs: 250,
      fat: 70, fiber: 30, salt: 5, water: 2500
    },
    calorieBase: 2200,
    calorieAdjustment: 0,
    goals: {
      protein: 120, kcal: 2200, carbs: 250,
      fat: 70, fiber: 30, salt: 5, water: 2500
    },
    automaticGoalAdjustment: 0,
    automaticProteinMultiplier: "1.6",
    editingGoals: false,
    saveGoals() {},
    startEditGoals() {},
    customGoals: {},
    calorieAdjustmentWarning: "",
    weightForm: {
      weight: "",
      height: "",
      bodyFatPct: "",
      waistCm: "",
      muscleMassKg: "",
      date: "2026-07-23"
    },
    setWeightForm() {},
    currentWeight: null,
    today: "2026-07-23",
    saveWeight() {},
    bmi: null,
    bmiNum: null,
    currentBmr: null,
    currentTrainingGoals: { protein: 120, kcal: 2200 },
    currentRestGoals: { protein: 110, kcal: 1900 },
    weightChartData: [],
    bmrChartData: [],
    bodyMetricChartConfigs: [],
    chartTheme: { bg: "#fff", tick: "#555", border: "#ddd", label: "#777" },
    bodyMetrics: { hasWeightHistory: false },
    normalizedWeightEntries: [],
    editingWeightId: null,
    editWeightForm: {
      weight: "", height: "", bodyFatPct: "",
      waistCm: "", muscleMassKg: "", date: ""
    },
    setEditWeightForm() {},
    expandedWeightHistoryIds: {},
    setExpandedWeightHistoryIds() {},
    historyFieldAvailability: {
      bmi: false, bodyFatPct: false, muscleMassKg: false, waistCm: false
    },
    saveWeightEdit() {},
    startEditWeight() {},
    setWeightHistory() {},
    weightHistory: [],
    bodyCompositionOpen: false,
    setBodyCompositionOpen() {},
    bodyGoalForm: { currentFatPct: "", targetFatPct: "", weeks: "" },
    setBodyGoalForm() {},
    suggestedBodyGoalWeeks: "",
    saveBodyFatGoal() {},
    weeklyProgress: {
      plannedWeek: 0, deficit: 0, surplus: 0, adherence: 0, days: 0
    },
    weightTrend: {
      hasEnough: false, weeklyRate: 0, weeksRemaining: null, avg14: null
    },
    metricsProgressOpen: false,
    setMetricsProgressOpen() {},
    metricsProgressInfoOpen: false,
    setMetricsProgressInfoOpen() {},
    reportsEnabled: false,
    onOpenAdvancedReports() {},
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createMetricsScreen } = await load();
      const { MetricsScreen } = createMetricsScreen({
        React,
        pickLang,
        formatDateDMY,
        BodyMetricChart,
        WeightTrendChart,
        BmrTrendChart,
        BodyFatTrendChart,
        DateField,
        ChoiceField,
        NumericKeypad: NumericField
      });
      return callback(MetricsScreen, createMetricsScreen);
    });
  });
}

contractTest("avoids a second heading when the mobile shell supplies the title", MetricsScreen => {
  for (const titleInHeader of [false, true]) {
    const view = MetricsScreen(baseProps({ isMobileView: true, titleInHeader }));
    assert.equal(findNodes(view, node => node.type === "h1").length, titleInHeader ? 0 : 1);
    assert.ok(findNodes(view, node => node.type === "p").length);
  }
});

contractTest("renders complete goal profile and delegates profile decisions", MetricsScreen => {
  const saved = [];
  let height;
  let fatTarget;
  const notices = [];
  const props = baseProps({
    metricsSection: "goals",
    notify: message => notices.push(message),
    activityLevels: { ...baseProps().activityLevels, light: { en:"Light", descEn:"Light activity" } },
    nutritionPrefs: {
      activityLevel: "moderate",
      goalType: "loss",
      goalKg: "5",
      goalWeeks: "10",
      manualAdjustment: "-300",
      proteinMultiplier: "1.8",
      bodyFatGoal: "14"
    },
    bodyComposition: {
      ...baseProps().bodyComposition,
      currentFatPct: 20,
      fatToLose: 4,
      targetPct: 14
    },
    bodyFatGoalAutoKg: 4,
    calorieAdjustment: -300,
    calorieAdjustmentWarning: "This is a high adjustment.",
    saveNutritionPrefs: value => saved.push(value),
    saveProfileHeight: value => { height = value; },
    updateBodyFatGoalTarget: value => { fatTarget = value; }
  });
  const screen = MetricsScreen(props);
  const rendered = textContent(screen);
  assert.match(rendered, /Daily targetsfrom your profile/);
  assert.match(rendered, /Training day2,200 kcal120 g/);
  assert.match(rendered, /Rest day1,900 kcal110 g/);
  assert.match(rendered, /This is a high adjustment/);

  const activity = findNodes(screen, node => node.type === ChoiceField && node.props.id === "metrics-activity")[0];
  const goal = findNodes(screen, node => node.type === ChoiceField && node.props.id === "metrics-goal")[0];
  assert.ok(activity);
  assert.ok(goal);
  assert.equal(activity.props.options.length, 2);
  assert.equal(activity.props.options[0].description, "Active");
  assert.equal(goal.props.options.length, 3);
  assert.ok(goal.props.options.every(option => option.description));
  assert.equal(findNodes(screen, node => node.type === "select").length, 0);
  assert.equal(activity.props.radioSheet, true);
  assert.equal(goal.props.radioSheet, true);
  activity.props.onChange("moderate");
  assert.equal(saved.length, 0);
  activity.props.onChange("light");
  goal.props.onChange("gain");
  assert.deepEqual(notices, ["Physical activity set to Light. Targets updated.", "Goal set to Weight gain. Targets updated."]);
  const rows = findNodes(screen, node => node.type?.name === "ProfileNumber");
  const field = key => rows.find(row => row.props.field === key).props;
  assert.equal(rows.length, 6);
  assert.equal(field("manualAdjustment").display, "−300 kcal");
  assert.equal(field("goalKg").display, "5 kg");
  field("height").save("180");
  field("bodyFatGoal").save("13");

  assert.equal(saved[0].activityLevel, "light");
  assert.equal(saved[1].goalType, "gain");
  assert.equal(saved[1].manualAdjustment, "300");
  assert.equal(height, "180");
  assert.equal(fatTarget, "13");
});

contractTest("matches the Diary for both day types and keeps conditional profile fields", MetricsScreen => {
  const { computeGoals } = require("../../goal-calculator.js").createGoalCalculator();
  const { resolveHistoricalGoals } = require("../../historical-goals-model.js").createHistoricalGoalsModel({
    computeGoals, getWeightForDate: () => null
  });
  const date = "2026-10-05";
  const { profileData } = baseProps();
  for (const goalType of ["maintenance", "gain", "loss"]) {
    const nutritionPrefs = { ...baseProps().nutritionPrefs, goalType, manualAdjustment: 0 };
    const options = { ...profileData, prefs: nutritionPrefs, referenceDate: date };
    for (const customGoals of [{}, { kcal: 2175, carbs: 200, protein: 130, fat: 65 }]) {
      const view = MetricsScreen(baseProps({
        metricsSection: "goals", nutritionPrefs, customGoals,
        currentTrainingGoals: computeGoals(78, true, options),
        currentRestGoals: computeGoals(78, false, options)
      }));
      const rows = findNodes(view, node => node.type?.name === "ProfileNumber").map(n => n.props);
      assert.equal(rows.some(r => r.field === "bodyFatGoal"), goalType === "loss");
      for (const field of ["goalKg", "goalWeeks"]) {
        assert.equal(rows.some(r => r.field === field), goalType !== "maintenance");
      }
      assert.equal(rows.find(r => r.field === "manualAdjustment").display, "0 kcal");
      for (const dayIsTraining of [true, false]) {
        const { effectiveGoal: goal } = resolveHistoricalGoals({
          today: date, date, currentWeight: 78, currentHeight: profileData.height, profileData,
          dayIsTraining, nutritionPrefs, customGoals, weightHistory: []
        });
        const day = findNodes(view, n => n.props?.["data-training"] === dayIsTraining)[0];
        assert.equal(textContent(day), (dayIsTraining ? "Training day" : "Rest day") +
          goal.kcal.toLocaleString("en-US") + " kcal" + goal.protein + " g prot · " +
          goal.carbs + " g carbs · " + goal.fat + " g fat");
      }
    }
  }
});

contractTest("renders and delegates the custom-goal and hidden body-goal editors", MetricsScreen => {
  let selected, saved, bodyPatch, bodySaved = 0;
  const screen = MetricsScreen(baseProps({
    metricsSection: "goals",
    editingGoals: "protein",
    customGoals: { protein: 140 },
    startEditGoals: key => { selected = key; },
    saveGoals: value => { saved = value; },
    bodyCompositionOpen: true,
    bodyGoalForm: { currentFatPct: "20", targetFatPct: "15", weeks: "12" },
    suggestedBodyGoalWeeks: 10,
    setBodyGoalForm: updater => { bodyPatch = updater({ currentFatPct: "20" }); },
    saveBodyFatGoal: () => { bodySaved += 1; }
  }));
  const rows = findNodes(screen, node => node.props?.["data-nutrient"]);
  assert.deepEqual(rows.map(node=>node.props["data-nutrient"]), ["protein","kcal","carbs","fat","fiber","salt","water"]);
  assert.equal(textContent(rows[0]), "ProteinCustom140 g");
  rows[0].props.onClick();
  assert.equal(selected, "protein");
  assert.equal(saved, undefined);
  const sheet = findNodes(screen, node => node.type?.name === "GoalNumberSheet")[0];
  assert.equal(sheet.props.item.hint, "120 g");
  sheet.props.close();
  assert.equal(selected, false);
  assert.equal(saved, undefined);
  sheet.props.save(145);
  assert.equal(saved, 145);
  sheet.props.save(null);
  assert.equal(saved, null);

  const bodyFatCurrent = findNodes(
    screen,
    node => node.type === "input" && node.props.value === "20"
  )[0];
  bodyFatCurrent.props.onChange({ target: { value: "21" } });
  findNodes(
    screen,
    node => node.type === "button" && textContent(node) === "Save body-fat goal"
  )[0].props.onClick();

  assert.equal(bodyPatch.currentFatPct, "21");
  assert.equal(bodySaved, 1);
  assert.match(textContent(screen), /Suggested healthy pace: about 10 weeks/);
});

contractTest("RV-33 separates current defaults from frozen dates and ignores zero targets", MetricsScreen => {
  const view = MetricsScreen(baseProps({
    metricsSection:"goals", goals:{water:1500, protein:99},
    customGoals:{salt:4.5, water:0, kcal:"", protein:null},
    nutrientDefaults:{water:3100, protein:135, kcal:2350, carbs:0}
  }));
  const rows = findNodes(view, n=>n.props?.["data-nutrient"]).map(textContent);
  assert.deepEqual(rows, ["ProteinAuto135 g","CaloriesAuto2,350 kcal","CarbsAuto—","FatAuto—",
    "FiberAuto—","SaltCustom4.5 g","WaterAuto3,100 ml"]);
});

contractTest("RV-34 shares one keypad, keeps signed adjustments and separates daily protein from grams per kg", (_, createMetricsScreen) => {
  let draft;
  const hooks = {...React, useEffect() {}, useRef: () => ({current:null}),
    useState: initial => [typeof initial === "string" ? draft : initial, () => {}]};
  const { MetricsScreen } = createMetricsScreen({
    React:hooks, pickLang, formatDateDMY, BodyMetricChart, WeightTrendChart, BmrTrendChart,
    BodyFatTrendChart, DateField, ChoiceField, NumericKeypad: NumericField
  });
  const results = [];
  function sheet(field, input, goalType="loss", manualAdjustment="") {
    draft = input;
    const screen = MetricsScreen(baseProps({
      metricsSection:"goals", editingGoals:field, bodyComposition:{...baseProps().bodyComposition,currentFatPct:18,targetPct:15},
      nutritionPrefs:{...baseProps().nutritionPrefs, goalType, manualAdjustment},
      saveNutritionPrefs:v=>results.push(v), saveGoals:v=>results.push(v)
    }));
    const nodes = findNodes(screen,n=>n.type?.name==="ProfileNumber" && n.props.open);
    const tree = nodes.length ? nodes[0].type(nodes[0].props) : screen;
    const sheets = findNodes(tree,n=>n.type?.name==="GoalNumberSheet");
    assert.equal(nodes.length + findNodes(screen,n=>n.type?.name==="GoalNumberSheet").length,1);
    const view = sheets[0].type(sheets[0].props);
    return {unit:sheets[0].props.item.unit, button:findNodes(view,n=>n.props?.className==="mw-save")[0].props,
      keypad:findNodes(view,n=>n.type===NumericField)[0].props};
  }
  for (const [field,input] of [["height","251"],["height","79"],["bodyFatGoal","2.9"],["bodyFatGoal","61"],
    ["goalWeeks","1.5"],["goalKg","0"],["proteinMultiplier","0.7"],["protein","0"],["water","2."]]) {
    assert.equal(sheet(field,input).button.disabled,true);
  }
  assert.equal(sheet("height","250").button.disabled,false);
  assert.equal(sheet("goalWeeks","3").keypad.allowDecimal,false);
  assert.equal(sheet("proteinMultiplier","1.8").unit,"g/kg");
  assert.equal(sheet("protein","140").unit,"g");
  assert.equal(sheet("water","2500").unit,"ml");
  assert.equal(sheet("kcal","2100").unit,"kcal");
  sheet("manualAdjustment","400","loss","400").button.onClick();
  sheet("manualAdjustment","400","gain","-400").button.onClick();
  sheet("manualAdjustment","0","maintenance").button.onClick();
  assert.deepEqual(results.map(r=>r.manualAdjustment),["-400","400","0"]);
});

contractTest("reviews a possible decimal slip once per draft without rejecting valid weights", (_, createMetricsScreen) => {
  const values = [];
  let cursor = 0;
  const hooks = {...React, useEffect() {}, useRef: () => ({current:null}),
    useState(initial) {
      const i = cursor++;
      if (i >= values.length) values.push(initial);
      return [values[i], next => { values[i] = typeof next === "function" ? next(values[i]) : next; }];
    }};
  const {MetricsScreen} = createMetricsScreen({
    React:hooks, pickLang, formatDateDMY, BodyMetricChart, WeightTrendChart, BmrTrendChart,
    BodyFatTrendChart, DateField, ChoiceField, NumericKeypad: NumericField
  });
  const saved = [];
  const sheet = findNodes(MetricsScreen(baseProps({
    normalizedWeightEntries:[{date:"2026-07-21",weight:75}], weighInField:"weight",
    saveWeight: draft => saved.push(draft.weight)
  })), n=>n.type?.name==="WeighInSheet")[0];
  values.length = 0;
  function render() { cursor=0; return sheet.type(sheet.props); }
  const enter = value => findNodes(render(), n=>n.type===NumericField)[0].props.onDraftChange(value);
  const submit = () => findNodes(render(), n=>n.props?.className==="mw-save")[0].props.onClick();
  enter("1");
  submit();
  assert.deepEqual(saved,[]);
  assert.match(textContent(render()),/Confirm 1 kg/);
  enter("2");
  submit();
  assert.deepEqual(saved,[]);
  submit();
  assert.deepEqual(saved,["2"]);
  enter("74.5");
  submit();
  assert.deepEqual(saved,["2","74.5"]);
});

contractTest("editing only enables saving for a valid change, including the date", (_, createMetricsScreen) => {
  const entry = {date:"2026-07-22",weight:70,waistCm:80};
  let draft;
  const hooks = {...React, useEffect() {}, useRef: () => ({current:null}),
    useState: initial => [typeof initial === "object" ? {...initial,...draft} : initial, () => {}]};
  const {MetricsScreen} = createMetricsScreen({
    React:hooks, pickLang, formatDateDMY, BodyMetricChart, WeightTrendChart, BmrTrendChart,
    BodyFatTrendChart, DateField, ChoiceField, NumericField, NumericKeypad: NumericField
  });
  const sheet = findNodes(MetricsScreen(baseProps({
    normalizedWeightEntries:[entry], editingWeightId:entry.date
  })), n=>n.type?.name==="WeighInSheet")[0];
  function disabled(changes) {
    draft=changes;
    return findNodes(sheet.type(sheet.props), n=>n.props?.className==="mw-save")[0].props.disabled;
  }
  const picker = findNodes(sheet.type(sheet.props), n=>n.type===DateField)[0];
  assert.equal(picker.props.value,entry.date);
  assert.equal(picker.props.max,sheet.props.today);
  assert.equal(picker.props.nested,true);
  assert.equal(disabled({}),true);
  assert.equal(disabled({weight:"70.00"}),true);
  assert.equal(disabled({weight:"70."}),true);
  assert.equal(disabled({weight:"70.1"}),false);
  assert.equal(disabled({waistCm:""}),false);
  assert.equal(disabled({waistCm:"2"}),true);
  assert.equal(disabled({date:"2026-07-20"}),false);
  assert.equal(disabled({date:"2026-07-24"}),true);
});

contractTest("weigh-in uses four draft fields and preloads the exact historical entry", MetricsScreen => {
  const entry = {id:"measurement-1", date:"2026-07-22", weight:70, height:175, bodyFatPct:18, waistCm:80, muscleMassKg:55};
  const sheet = overrides => findNodes(MetricsScreen(baseProps({
    normalizedWeightEntries:[entry], ...overrides
  })),n=>n.type?.name==="WeighInSheet")[0].props;
  const create = sheet({weighInField:"weight"});
  const edit = sheet({editingWeightId:entry.date});
  assert.equal(create.initial.weight,"");
  assert.equal(create.initial.date,"2026-07-23");
  assert.deepEqual(edit.initial,{date:entry.date,weight:"70",bodyFatPct:"18",waistCm:"80",muscleMassKg:"55"});
  for(const props of [create,edit]){
    assert.deepEqual(props.fields.map(f=>[f.id,f.min,f.max]),[
      ["weight",.01,400],["body-fat",1,70],["waist",30,Infinity],["muscle-mass",.01,Infinity]
    ]);
  }
  assert.equal(sheet({weighInField:"bodyFatPct"}).activeKey,"bodyFatPct");
});

contractTest("preserves absent tracking data and complete history/chart presentation", MetricsScreen => {
  const empty = MetricsScreen(baseProps());
  assert.match(textContent(empty), /No weight data/);
  assert.doesNotMatch(textContent(empty), /Current metrics/);

  const entry = {
    id: "measurement-1",
    date: "2026-07-22",
    weight: 70,
    height: 175,
    bodyFatPct: 18,
    waistCm: 80,
    muscleMassKg: 55,
    bmr: 1650
  };
  const completeProps = baseProps({
    currentWeight: 70,
    currentBmr: 1650,
    bmi: "22.9",
    bmiNum: 22.9,
    bodyMetrics: { hasWeightHistory: true },
    normalizedWeightEntries: [entry],
    weightHistory: [entry],
    expandedWeightHistoryIds: { "2026-07-22": true },
    historyFieldAvailability: {
      bmi: true, bodyFatPct: true, muscleMassKg: true, waistCm: true
    },
    bodyComposition: {
      currentFatPct: 18,
      latest: entry,
      measured: [entry],
      targetPct: 15,
      fatKg: 12.6,
      leanMassKg: 57.4,
      weightTarget: 67.5,
      fatToLose: 2.5,
      weeksRemaining: 8,
      fatChartData: [{ label: "22/07", bodyFatPct: 18 }]
    },
    bodyMetricChartConfigs: [{
      key: "bodyFatPct",
      title: "Body fat",
      label: "Body fat",
      unit: "%",
      color: "#c86e8e",
      data: [{ date: "22/07", value: 18 }]
    }],
    weeklyProgress: {
      plannedWeek: 2100, deficit: 1800, surplus: 0, adherence: 86, days: 6
    },
    weightTrend: {
      hasEnough: true, weeklyRate: -0.4, weeksRemaining: 8, avg14: 70.2
    },
    bodyCompositionOpen: true,
    metricsProgressOpen: true
  });
  const complete = MetricsScreen(completeProps);
  const rendered = textContent(complete);
  assert.match(rendered, /Current metrics/);
  assert.match(rendered, /22\.9Normal/);
  assert.match(rendered, /Body composition/);
  assert.match(rendered, /Progress & forecast/);
  assert.equal(findNodes(complete, node => node.type === WeightTrendChart).length, 1);
  assert.equal(findNodes(complete, node => node.type === BmrTrendChart).length, 1);
  assert.equal(findNodes(complete, node => node.type === BodyMetricChart).length, 1);
  assert.equal(findNodes(complete, node => node.type === BodyFatTrendChart).length, 1);
});

contractTest("renders the approved I10-A journey shell and semantic section tabs", MetricsScreen => {
  const sections = [];
  const entries = [
    { id: "start", date: "2026-04-12", weight: 82.4 },
    { id: "latest", date: "2026-10-04", weight: 78 }
  ];
  const screen = MetricsScreen(baseProps({
    setMetricsSection: section => sections.push(section),
    nutritionPrefs: {
      ...baseProps().nutritionPrefs,
      goalType: "loss",
      goalKg: "7.4",
      goalWeeks: "36"
    },
    currentWeight: 78,
    currentBmr: 1743,
    bmi: "24.6",
    bmiNum: 24.6,
    normalizedWeightEntries: entries,
    bodyMetrics: { hasWeightHistory: true },
    bodyComposition: { ...baseProps().bodyComposition, weightTarget: 75 },
    weightTrend: { hasEnough: true, weeklyRate: -0.21, weeksRemaining: 14, avg14: 79.1 }
  }));
  const rendered = textContent(screen);
  const tabs = findNodes(screen, node => node.props?.role === "tab");
  const progress = findNodes(screen, node => node.props?.role === "progressbar")[0];

  assert.match(rendered, /Metrics/);
  assert.match(rendered, /2 weigh-ins/);
  assert.match(rendered, /Weight loss · 36-week plan/);
  assert.match(rendered, /78\.0 kg/);
  assert.match(rendered, /3\.0 kg to go · about 14 weeks/);
  assert.deepEqual(tabs.map(textContent), ["Progress", "Goals"]);
  assert.equal(tabs[0].props["aria-selected"], true);
  tabs[1].props.onClick();
  assert.deepEqual(sections, ["goals"]);
  assert.equal(progress.props["aria-valuenow"], 59);
  const journey = findNodes(screen, node => node.props?.["data-i10-journey"])[0];
  assert.match(journey.props["aria-label"], /Weight 78\.0 kg\. 59% of the way from 82\.4 to 75\.0 kg\. 3\.0 kg to go\./);
  assert.equal(findNodes(screen, node => node.props?.className === "metrics-journey-change is-positive").length, 1);
  assert.equal(findNodes(screen, node => node.props?.["data-tutorial"] === "metrics-current").length, 1);
  assert.equal(findNodes(screen, node => node.props?.["data-tutorial"] === "metrics-measures").length, 1);
});

contractTest("marks movement away from the selected goal without relying on color alone", MetricsScreen => {
  const screen = MetricsScreen(baseProps({
    nutritionPrefs: { ...baseProps().nutritionPrefs, goalType: "loss", goalKg: "5" },
    currentWeight: 72,
    normalizedWeightEntries: [
      { id: "start", date: "2026-09-01", weight: 70 },
      { id: "latest", date: "2026-10-01", weight: 72 }
    ],
    bodyMetrics: { hasWeightHistory: true }
  }));
  assert.equal(findNodes(screen, node => node.props?.className === "metrics-journey-change is-warning").length, 1);
  assert.match(textContent(screen), /\+2\.0 kg since/);
});

contractTest("renders honest empty and missing-height I10-A states", MetricsScreen => {
  const empty = MetricsScreen(baseProps({ currentHeight: null, profileData: { height: "" } }));
  const rendered = textContent(empty);
  assert.match(rendered, /Log your first weigh-in to start tracking/);
  assert.match(rendered, /Add height/);
  assert.match(rendered, /Log weigh-in/);
  assert.equal(findNodes(empty, node => node.props?.role === "progressbar").length, 0);
});

contractTest("keeps the advanced-reports card disabled or callback-only without a modal", MetricsScreen => {
  let opened = 0;
  const disabled = MetricsScreen(baseProps({ reportsEnabled: false }));
  const disabledButton = findNodes(
    disabled,
    node => node.type === "button" && textContent(node) === "Unavailable"
  )[0];
  assert.equal(disabledButton.props.disabled, true);
  assert.match(textContent(disabled), /Under maintenance/);
  assert.equal(disabledButton.props.onClick, undefined);

  const enabledProps = baseProps({
    reportsEnabled: true,
    onOpenAdvancedReports: () => { opened += 1; }
  });
  const enabled = MetricsScreen(enabledProps);
  const generate = findNodes(
    enabled,
    node => node.type === "button" && textContent(node) === "Generate report"
  )[0];
  generate.props.onClick();
  assert.equal(opened, 1);
  assert.equal(findNodes(enabled, node => node.props.role === "dialog").length, 0);
  assert.doesNotMatch(textContent(enabled), /Report generated|Report format|Download report/);
  assert.equal(textContent(MetricsScreen(enabledProps)), textContent(enabled));
});

contractTest("RV-25 distinguishes maintenance, crossed targets and incompatible trends", MetricsScreen => {
  function journey(goalType, goalKg, weight, weeklyRate) {
    const screen = MetricsScreen(baseProps({
      nutritionPrefs: { ...baseProps().nutritionPrefs, goalType, goalKg },
      normalizedWeightEntries: [{date:"2026-04-12",weight:80},{date:"2026-07-20",weight}],
      weightTrend: {hasEnough:true,weeklyRate}
    }));
    return findNodes(screen, node => node.props?.["data-i10-journey"])[0];
  }
  assert.match(textContent(journey("maintenance","",80.2,0)), /Within range/);
  assert.match(textContent(journey("maintenance","",81.4,0)), /0\.4 kg above range/);
  assert.match(textContent(journey("loss",5,74,-0.5)), /Target reached.*Set a new target/);
  assert.match(textContent(journey("gain",4,82,-0.2)), /50%.*Not enough trend/);
  assert.match(textContent(journey("loss","",79,-0.5)), /Set a target in Goals/);
});

contractTest("RV-26 shows only measured values and delegates target editing", MetricsScreen => {
  const props = baseProps({normalizedWeightEntries:[{weight:78,date:"2026-10-04"}],bodyMetrics:{hasWeightHistory:true}});
  const card = tree => findNodes(tree,n=>n.props?.className==="mj-composition")[0];
  const empty = card(MetricsScreen(props));
  assert.equal((textContent(empty).match(/—/g)||[]).length,4);
  assert.match(textContent(empty),/Log body fat/);
  let saved;
  const full = card(MetricsScreen({...props, updateBodyFatGoalTarget:v=>{saved=v;},
    bodyComposition:{...props.bodyComposition,currentFatPct:18.2,targetPct:15,fatKg:14.2,leanMassKg:63.8,
      weightTarget:75.1,fatToLose:2.9,fatChartData:[{bodyFatPct:22.4},{bodyFatPct:18.2}]}}));
  assert.match(textContent(full),/2 measurements.*18.2%.*14.2 kg.*63.8 kg.*75.1 kg.*Not enough body-fat/);
  assert.equal(findNodes(full,n=>n.props?.role==="progressbar")[0].props["aria-valuenow"],57);
  const target=findNodes(full,n=>n.props?.id==="metrics-fat-target")[0];
  assert.deepEqual([target.props.limits.min,target.props.limits.max],[3,60]);
  target.props.save("14.5");
  assert.equal(saved,"14.5");
});

contractTest("RV-27 uses the remaining weight and keeps the full adherence value above the scale", MetricsScreen => {
  const card = (adherence, goalType = "loss", rate = -0.21, days = 7) => findNodes(MetricsScreen(baseProps({
    normalizedWeightEntries: [{weight:82.4,date:"2026-04-12"},{weight:78,date:"2026-10-04"}],
    nutritionPrefs: {...baseProps().nutritionPrefs, goalType, goalKg:7.4},
    weeklyProgress: {days, plannedWeek:3500, deficit:2940, surplus:0, adherence},
    weightTrend: {hasEnough:true, weeklyRate:rate, avg14:80.2},
    metricsProgressInfoOpen:true
  })), n=>n.props?.className==="mj-forecast")[0];
  const forecast = textContent(card(84));
  assert.match(forecast,/−3,500 kcal/);
  assert.match(forecast,/−0.21 kg\/wk/);
  assert.match(forecast,/about 14 weeks/);
  assert.match(forecast,/2-entry average/);
  for (const value of [0,79,80,84,120,121,175]) {
    const node = card(value);
    const label = findNodes(node, n=>n.type==="b" && textContent(n)===value+"%")[0];
    assert.equal(label.props.className, value>=80 && value<=120 ? "mf-good" : "mf-warn");
    const fill = findNodes(node,n=>n.type==="i")[0];
    assert.equal(fill.props.style.width, Math.min(100,value/150*100)+"%");
  }
  assert.match(textContent(card(100,"gain",0.31)),/\+3,500 kcal/);
  assert.match(textContent(card(100,"loss",0.31)),/Not enough trend/);
  assert.doesNotMatch(textContent(card(0,"maintenance")),/Weekly target|Adherence/);
  assert.match(textContent(card(0,"loss",0,0)),/Log past days/);
});

contractTest("uses descending history, adjacent changes and safe paging", MetricsScreen => {
  const entries = Array.from({length:95}, (_,i)=>({
    date:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),weight:80-i/10
  }));
  let selected, limit;
  const render = (overrides={}) => MetricsScreen(baseProps({
    normalizedWeightEntries:entries, today:"2026-04-05", historyLimit:limit,
    startEditWeight:e=>{ selected=e; }, setHistoryLimit:n=>{ limit=n; }, ...overrides
  }));
  const rows = view=>findNodes(view,n=>n.props?.className==="mh-row");
  const button = view=>findNodes(view,n=>n.props?.className==="mh-more")[0];
  const preview=render();
  assert.equal(rows(preview).length,5);
  assert.match(textContent(rows(preview)[4]),/−0.1/);
  rows(preview)[0].props.onClick();
  assert.equal(selected, entries[94]);
  button(preview).props.onClick();
  assert.equal(rows(render()).length,30);
  button(render()).props.onClick();
  assert.equal(rows(render()).length,60);
  assert.equal(rows(render({normalizedWeightEntries:[]})).length,0);
  assert.match(textContent(rows(render({historyLimit:120}))[94]),/first/);
});
