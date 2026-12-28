const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const { createI18n } = require("../../i18n.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../week-screen.js"))],
  ["ESM", () => import("../../src/components/week-screen.js")]
];

const Recharts = {
  LineChart: "LineChart",
  Line: "Line",
  XAxis: "XAxis",
  YAxis: "YAxis",
  Tooltip: "Tooltip",
  ResponsiveContainer: "ResponsiveContainer",
  ReferenceLine: "ReferenceLine"
};
const { pickLang } = createI18n();
const chartTheme = { bg: "#fff", tick: "#555", border: "#ddd", label: "#777" };
const labels = {
  loading: "Loading",
  avgProtein: "Average protein",
  avgCalories: "Average calories",
  daysProtGoal: "Protein-goal days",
  protein: "Protein",
  calories: "Calories",
  analyzingPatterns: "Analyzing patterns",
  aiPatterns: "Analyze patterns",
  savedNote: "Save to notes",
  analyzing: "Analyzing feedback",
  aiAnalyzeWeek: "Analyze week",
  selectCopyManual: "Select and copy"
};
const text = key => labels[key] || key;

function visit(node, callback) {
  if (!node || typeof node !== "object") return;
  callback(node);
  React.Children.toArray(node.props && node.props.children).forEach(child => visit(child, callback));
}

function findNodes(node, predicate) {
  const found = [];
  visit(node, value => {
    if (predicate(value)) found.push(value);
  });
  return found;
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
    text,
    getMealLabel: meal => ({ "Caf\u00e9 da manh\u00e3": "Breakfast" }[meal] || meal),
    chartTheme,
    weekData: [
      {
        date: "2026-07-22",
        label: "Wed",
        isToday: false,
        hasData: true,
        metProtein: true,
        protein: 100,
        kcal: 1800,
        proteinGoal: 100,
        kcalGoal: 2000,
        proteinPastLine: 100,
        proteinTodayLine: null,
        kcalPastLine: 1800,
        kcalTodayLine: null
      },
      {
        date: "2026-07-23",
        label: "Today",
        isToday: true,
        hasData: true,
        metProtein: false,
        protein: 80,
        kcal: 1600,
        proteinGoal: 100,
        kcalGoal: 2000,
        proteinPastLine: null,
        proteinTodayLine: 80,
        kcalPastLine: null,
        kcalTodayLine: 1600
      }
    ],
    mealAverages: {
      "Caf\u00e9 da manh\u00e3": { count: 2, avgProtein: 25, avgKcal: 350 }
    },
    goals: { protein: 100, kcal: 2000 },
    latestWeekPoint: { proteinGoal: 100, kcalGoal: 2000 },
    weekSummary: {
      avgProtein: 90,
      avgKcal: 1700,
      daysMetProtein: 1,
      daysWithData: ["2026-07-22", "2026-07-23"],
      calorieBank: 600,
      calorieBankDays: [{ date: "2026-07-22" }, { date: "2026-07-23" }]
    },
    patternsLoading: false,
    patternsText: "Pattern result",
    patternsSaved: false,
    feedbackLoading: false,
    feedbackText: "Feedback result",
    feedbackPeriod: "week",
    feedbackSaved: false,
    showExportPanel: "week",
    exportResult: { filename: "week.txt", content: "payload", copied: false },
    onOpenDay() {},
    onToggleWeekExport() {},
    onRunWeekExport() {},
    onDismissExportResult() {},
    onCopyExportResult() {},
    onGeneratePatterns() {},
    onSavePatterns() {},
    onGenerateWeekFeedback() {},
    onSaveFeedback() {},
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createWeekScreen } = await load();
      const { WeekScreen } = createWeekScreen({ React, Recharts, pickLang });
      return callback(WeekScreen);
    });
  });
}

contractTest("excludes today from all summary metrics and keeps results available to the analysis", WeekScreen => {
  const view=WeekScreen(baseProps());
  assert.equal(view.props["data-screen"],"semana");
  assert.match(textContent(view),/1 of 7 days logged.*Calorie banki\+200 kcal.*Avg protein100 gAvg calories1,800Protein goal1\/1 days.*Breakfast/);
  const a=findNodes(view,n=>n.type?.name==="Analysis")[0];
  assert.equal(a.props.props.patternsText,"Pattern result");
  assert.equal(a.props.props.feedbackText,"Feedback result");
  assert.doesNotMatch(textContent(view),/week\.txt/);
});
contractTest("rolling window drops the oldest day and promotes yesterday exactly once", WeekScreen=>{
  const days=Array.from({length:9},(_,i)=>({...baseProps().weekData[0],date:"2026-07-"+(10+i),protein:99+i,kcal:1900+i}));
  const render=end=>WeekScreen(baseProps({weekData:days.slice(0,end).map((d,i)=>({...d,isToday:i===end-1}))}));
  for(const end of [8,9]){
    const view=render(end);
    const {past,days:visible}=findNodes(view,n=>n.type?.name==="Charts")[0].props.context;
    assert.equal(visible.length,8);
    assert.deepEqual(past.map(d=>d.date),days.slice(end-8,end-1).map(d=>d.date));
    assert.equal(new Set(visible.map(d=>d.date)).size,8);
    assert.ok(textContent(view).includes(end===8?"+679 kcal":"+672 kcal"));
    assert.ok(textContent(view).includes(end===8?"6/7 days":"7/7 days"));
  }
});
contractTest("preserves loading and empty-data rendering gates",WeekScreen=>{
  const loading=WeekScreen(baseProps({weekData:[]}));
  assert.equal(loading.props.role,"status");
  assert.equal(textContent(loading),"Loading");
  const empty=WeekScreen(baseProps({weekData:baseProps().weekData.map(d=>({...d,hasData:false}))}));
  assert.match(textContent(empty),/0 of 7 days logged.*Log a few days/);
  assert.doesNotMatch(textContent(empty),/Training vs rest|Meal averages/);
  assert.equal(findNodes(empty,n=>n.type?.name==="Analysis").length,0);
});
contractTest("distinguishes zero from absent intakes with exact targets",WeekScreen=>{
  const day=baseProps().weekData[0];
  const render=kcal=>WeekScreen(baseProps({weekData:[{...day,kcal,protein:99,metProtein:true}]}));
  assert.match(textContent(render(2000)),/banki0 kcal.*0\/1 days/);
  assert.match(textContent(render(2100)),/banki-100 kcalOver/);
  assert.match(textContent(render(0)),/banki\+2,000 kcal/);
});
contractTest("keeps daily navigation in chart context and compares only past logged days",WeekScreen=>{
  const calls=[];
  const view=WeekScreen(baseProps({onOpenDay:day=>calls.push(day)}));
  const {props,past}=findNodes(view,n=>n.type?.name==="Charts")[0].props.context;
  props.onOpenDay(past[0].date);
  assert.deepEqual(calls,["2026-07-22"]);
  assert.match(textContent(view),/Rest · 1 day1,800.*Breakfast25 g350 kcal/);
});

test("weekly analysis removes formatting from notes without dropping the full content", () => {
  const {weekText}=require("../../week-screen.js");
  assert.equal(weekText("### Título\r\n- **Resumo:** 2,65 L\n---\n1. **Final**"),"Título\n• Resumo: 2,65 L\n\n1. Final");
  assert.equal(weekText("**0 g**\n* sem dados\n-12 kcal"),"0 g\n• sem dados\n-12 kcal");
});
