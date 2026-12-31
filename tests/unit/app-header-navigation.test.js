const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../app-header-navigation.js"))],
  ["ESM", () => import("../../src/components/app-header-navigation.js")]
];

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

const noOp = () => {};

function baseProps(overrides = {}) {
  return {
    activeTab: "diario",
    isMobileView: false,
    title: "Nutrition diary",
    dateText: "Saturday, July 25",
    menuOpen: false,
    languageMenuOpen: false,
    onToggleMenu: noOp,
    onCloseMenu: noOp,
    onToggleLanguageMenu: noOp,
    darkMode: false,
    languageLabel: "Language",
    languageOptions: [
      { code: "pt", flag: "🇧🇷", label: "Português", isCurrent: false },
      { code: "en", flag: "🇬🇧", label: "English", isCurrent: true },
      { code: "es", flag: "🇪🇸", label: "Español", isCurrent: false }
    ],
    onSelectLanguage: noOp,
    darkModeLabel: "Dark mode",
    onToggleDarkMode: noOp,
    menuActions: [],
    tickerNode: React.createElement("div", { "data-test-ticker": true }, "Ticker"),
    dayOfLabel: "Day type",
    isTraining: true,
    onToggleDayType: noOp,
    trainingLabel: "Training",
    restLabel: "Rest",
    currentWeight: 70,
    bmi: "22.5",
    bmiLabel: "BMI",
    metricsTitle: "Open metrics",
    onOpenMetrics: noOp,
    navItems: [
      { key: "diario", label: "Diary" },
      { key: "despensa", label: "Pantry" },
      { key: "semana", label: "Week" },
      { key: "metricas", label: "Metrics" }
    ],
    onOpenTab: noOp,
    miniProgressItems: [
      { label: "Protein", value: 50, goal: 100, unit: "g", color: "green" }
    ],
    summaryNode: React.createElement("div", { "data-test-summary": true }, "Summary"),
    goalToast: null,
    notification: "",
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createAppHeaderNavigation } = await load();
      const { AppHeaderNavigation } = createAppHeaderNavigation({ React });
      return callback(AppHeaderNavigation);
    });
  });
}

contractTest("renders the diary header, status controls, summary, and one primary navigation", AppHeaderNavigation => {
  let dayToggles = 0;
  let metricsOpens = 0;
  const openedTabs = [];
  const view = AppHeaderNavigation(baseProps({
    onToggleDayType: () => { dayToggles += 1; },
    onOpenMetrics: () => { metricsOpens += 1; },
    onOpenTab: tab => openedTabs.push(tab)
  }));

  const header = findNodes(view, node => node.props && node.props["data-app-header"])[0];
  const rootChildren = React.Children.toArray(view.props.children);
  assert.equal(header.props["data-app-header"], "true");
  assert.equal(header.props["data-active-tab"], "diario");
  assert.equal(rootChildren[0].props["data-app-header"], "true");
  assert.equal(rootChildren.some(node => node.props && node.props["data-app-nav"]), true);
  assert.equal(findNodes(header, node => node.props && node.props["data-app-nav"]).length, 0);
  assert.match(textContent(view), /Nutrition diary/);
  assert.match(textContent(view), /Ticker/);
  assert.match(textContent(view), /Summary/);
  const navigation = findNodes(view, node => node.props && node.props["data-app-nav"])[0];
  assert.equal(findNodes(view, node => node.props && node.props["data-app-nav"]).length, 1);
  assert.equal(navigation.props["data-app-nav-placement"], "standalone");

  findNodes(view, node => node.props && node.props["data-tutorial"] === "day-type")[0].props.onClick();
  findNodes(view, node => node.type === "button" && node.props.title === "Open metrics")[0].props.onClick();
  findNodes(view, node => node.props && node.props["data-tutorial"] === "tab-semana")[0].props.onClick();

  assert.equal(dayToggles, 1);
  assert.equal(metricsOpens, 1);
  assert.deepEqual(openedTabs, ["semana"]);
});

contractTest("keeps both ephemeral menu states controlled and delegates resolved actions", AppHeaderNavigation => {
  const events = [];
  const view = AppHeaderNavigation(baseProps({
    menuOpen: true,
    darkMode: true,
    languageMenuOpen: true,
    onToggleMenu: () => events.push("menu"),
    onCloseMenu: () => events.push("close"),
    onToggleLanguageMenu: () => events.push("language-menu"),
    onSelectLanguage: code => events.push(`language:${code}`),
    onToggleDarkMode: () => events.push("theme"),
    menuActions: [{
      key: "backup",

      label: "Backup",
      onClick: () => events.push("backup")
    }]
  }));

  const menu = findNodes(view, n => n.props?.["data-account-menu"])[0];
  assert.equal(findNodes(menu, n => n.props?.role === "switch")[0].props["aria-checked"], true);
  assert.equal(findNodes(menu, n => n.props?.["data-account-action"] === "backup")[0].props.children[0].type, "svg");
  assert.doesNotMatch(textContent(menu), /🇬🇧|🇧🇷|🇪🇸/u);
  assert.equal(view.props.children[0].props.style.zIndex, 900);
  findNodes(view, node => node.props && node.props["data-tutorial"] === "menu-settings")[0].props.onClick();
  findNodes(view, node => node.type === "div" && node.props.style && node.props.style.zIndex === 99)[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node).includes("Language"))[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node).includes("Español"))[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node).includes("Dark mode"))[0].props.onClick();
  findNodes(view, node => node.type === "button" && textContent(node).includes("Backup"))[0].props.onClick();

  assert.deepEqual(events, [
    "menu",
    "close",
    "language-menu",
    "language:es",
    "theme",
    "backup"
  ]);
});

contractTest("keeps notifications and navigation without diary progress on mobile metrics", AppHeaderNavigation => {
  const view = AppHeaderNavigation(baseProps({
    activeTab: "metricas",
    titleInHeader: true,
    isMobileView: true,
    isAddOpen: true,
    currentWeight: null,
    goalToast: {
      tone: "warning",
      visible: true,
      text: "Goal reached",
      detail: "100 / 100g"
    },
    notification: "Error loading data"
  }));

  const navigation = findNodes(view, node => node.props && node.props["data-app-nav"])[0];
  assert.equal(findNodes(view, node => node.props && node.props["data-app-nav"]).length, 1);
  assert.equal(navigation.props["data-app-nav-placement"], "header");
  assert.doesNotMatch(textContent(view), /Protein50 \/ 100g/);
  assert.match(textContent(view), /Goal reached/);
  assert.match(textContent(view), /Error loading data/);
  const goalToast = findNodes(view, node => node.props?.["data-goal-toast"] === "true")[0];
  assert.equal(goalToast.props["data-safe-area-toast"], "true");
  assert.equal(goalToast.props.role, "status");
  assert.equal(goalToast.props["aria-live"], "polite");
  assert.equal(findNodes(view, node => node.type === "button" && node.props.title === "Open metrics").length, 0);
});

contractTest("places one week before the integrated summary with calendar and Today actions", AppHeaderNavigation => {
  const events = [];
  const props = baseProps({
    isMobileView: true,
    diaryDate: { isToday: false, todayLabel: "Today", goToday: () => events.push("today"),
      openCalendar: () => events.push("calendar"), calendarOpen: false },
    weekNode: React.createElement("div", null, "Week range")
  });
  const view = AppHeaderNavigation(props);
  assert.match(textContent(view), /Week range.*Summary/);
  assert.doesNotMatch(textContent(view), /Ticker|Training/);
  assert.equal(findNodes(view, node => node.props?.["data-tutorial"] === "day-type").length, 0);
  findNodes(view, node => node.props?.["data-diary-calendar-trigger"])[0].props.onClick();
  findNodes(view, node => node.props?.["data-diary-today"])[0].props.onClick();
  assert.deepEqual(events, ["calendar", "today"]);
  const today = AppHeaderNavigation({ ...props, diaryDate: { ...props.diaryDate, isToday: true } });
  assert.equal(findNodes(today, node => node.props?.["data-diary-today"]).length, 0);
});

contractTest("isolates each mobile tab heading and retains help and settings", AppHeaderNavigation => {
  for (const { key, label } of baseProps().navItems.slice(1)) {
    const helpNode = React.createElement("button", { "data-contextual-help": key }, "Help");
    const view = AppHeaderNavigation(baseProps({ activeTab: key, isMobileView: true, titleInHeader: true, helpNode, settingsLabel: "Settings" }));
    const heading = findNodes(view, node => node.type === "h1");
    assert.equal(heading.length, 1);
    assert.equal(textContent(heading[0]), label);
    assert.doesNotMatch(textContent(view), /Ticker|Summary|Nutrition diary|Saturday|Protein|Training/);
    assert.equal(findNodes(view, node => node.props?.["data-contextual-help"] === key).length, 1);
    assert.equal(findNodes(view, node => node.props?.["aria-label"] === "Settings").length, 1);
    const desktop = AppHeaderNavigation(baseProps({ activeTab: key }));
    assert.match(textContent(desktop), /Protein50 \/ 100g/);
    assert.match(textContent(desktop), /Summary/);
  }
});

contractTest("renders an optional accessible notification action without changing string notifications", AppHeaderNavigation => {
  let actions = 0;
  const view = AppHeaderNavigation(baseProps({
    notification: {
      text: "Meal logged again",
      actionLabel: "Undo",
      onAction: () => { actions += 1; }
    }
  }));

  const notification = findNodes(view, node => node.props?.["data-app-notification"] === "action")[0];
  const action = findNodes(notification, node => node.props?.["data-notification-action"] === "true")[0];
  assert.equal(notification.props.role, "status");
  assert.equal(notification.props["aria-live"], "polite");
  assert.equal(notification.props["data-weigh-in-notice"], undefined);
  const weight = AppHeaderNavigation(baseProps({
    notification: {text:"Saved", presentation:"weigh-in", actionLabel:"Undo", onAction:noOp}
  }));
  assert.equal(findNodes(weight, node => node.props?.["data-weigh-in-notice"] === "true").length, 1);
  assert.match(textContent(notification), /Meal logged againUndo/);
  action.props.onClick();
  assert.equal(actions, 1);
});

contractTest("keeps Add as a pseudo-tab absent from the primary navigation", AppHeaderNavigation => {
  const view = AppHeaderNavigation(baseProps({ activeTab: "adicionar" }));
  const tabButtons = findNodes(view, node => node.props && String(node.props["data-tutorial"] || "").startsWith("tab-"));

  assert.deepEqual(tabButtons.map(node => node.props["data-tutorial"]), [
    "tab-diario",
    "tab-despensa",
    "tab-semana",
    "tab-metricas"
  ]);
  assert.equal(tabButtons.some(node => node.props.style.borderBottom === "2px solid #c8a96e"), false);
});

contractTest("places the Diary creation action at the centre of the bottom dock", AppHeaderNavigation => {
  let opened = 0;
  const view = AppHeaderNavigation(baseProps({
    isMobileView: true,
    isAddOpen: true,
    onOpenAdd: () => { opened += 1; }
  }));
  const navigation = findNodes(view, node => node.props?.["data-app-nav-placement"] === "standalone")[0];
  const addButton = findNodes(view, node => node.props?.["data-diary-nav-add"] === "true")[0];

  assert.ok(addButton);
  assert.equal(
    React.Children.toArray(navigation.props.children)[2].props["data-diary-nav-add"],
    "true"
  );
  assert.equal(addButton.props["data-tutorial"], "open-log-sheet");
  assert.equal(addButton.props["aria-expanded"], true);
  addButton.props.onClick();
  assert.equal(opened, 1);
});

contractTest("RV-01 renders a single labelled action and four destination icons on every primary tab", Header => {
  for (const {key} of baseProps().navItems) {
    let calls = 0;
    const view = Header(baseProps({
      activeTab: key, isMobileView: true, addLabel: "Añadir alimento",
      onOpenAdd: () => { calls += 1; }
    }));
    const dock = findNodes(view, n => n.props?.["data-app-nav"])[0];
    const buttons = React.Children.toArray(dock.props.children);
    assert.equal(buttons.length, 5);
    assert.equal(buttons[2].props["aria-label"], "Añadir alimento");
    assert.equal(buttons[2].props["aria-controls"], "diary-create-menu");
    assert.deepEqual(buttons.filter(b => b.props["aria-current"] === "page")
      .map(b => b.props["data-tutorial"]), ["tab-" + key]);
    buttons.forEach((button, index) => {
      const icons = findNodes(button, n => n.type === "svg");
      assert.equal(icons.length, 1);
      assert.equal(icons[0].props["aria-hidden"], "true");
      assert.equal(icons[0].props.width, index === 2 ? 24 : 20);
    });
    buttons[2].props.onClick();
    assert.equal(calls, 1);
  }
  const add = Header(baseProps({activeTab: "adicionar", onOpenAdd: noOp}));
  assert.equal(findNodes(add, n => n.props?.["data-diary-nav-add"]).length, 0);
});

contractTest("description backdrop keeps the Diary identity without interactive navigation", AppHeaderNavigation => {
  for (const isMobileView of [true, false]) {
    const view = AppHeaderNavigation(baseProps({isMobileView, activeTab:"diario", backgroundOnly:true}));
    const header = findNodes(view, node => node.props?.["data-app-header"])[0];
    assert.equal(header.props.inert, "");
    assert.equal(header.props["aria-hidden"], true);
    assert.equal(findNodes(view, node => node.props?.["data-app-nav"]).length, 0);
  }
});

contractTest("Foods uses library counts instead of diary controls in both layouts", AppHeaderNavigation => {
  for (const isMobileView of [true, false]) {
    const changes = [];
    const view = AppHeaderNavigation(baseProps({
      activeTab: "despensa", titleInHeader: isMobileView, isMobileView,
      library: { counts: [1, 2000, 3], uiText: (_, en) => en, newFoodOpen: false,
        setNewFoodOpen: change => changes.push(change(false)) }
    }));
    assert.equal(findNodes(view, node => node.type === "h1").length, 1);
    assert.equal(findNodes(view, node => node.props?.["data-app-nav"]).length, 1);
    assert.doesNotMatch(textContent(view), /Ticker|Summary|Training|Protein/);
    const heading = findNodes(view, node => node.props?.className === "foods-heading")[0];
    if (isMobileView) {
      assert.deepEqual(findNodes(heading, node => node.type === "span").map(textContent),
        ["1 food", "2000 meals", "3 supplements"]);
      findNodes(heading, node => node.type === "button")[0].props.onClick();
      assert.deepEqual(changes, [true]);
    } else {
      assert.deepEqual(findNodes(heading, node => node.type === "strong").map(textContent),
        ["1 saved", "2000 templates"]);
    }
  }
});
