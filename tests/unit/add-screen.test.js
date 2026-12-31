const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../vendor/react.production.min.js");
const { createI18n } = require("../../i18n.js");
const { createDateUtils } = require("../../date-utils.js");
const implementations = [
  ["UMD", async () => ({
    ...require("../../add-screen.js"),
    ...require("../../choice-field.js"),
    ...require("../../temporal-field.js"),
    ...require("../../manual-meal-result.js")
  })],
  ["ESM", async () => ({
    ...await import("../../src/components/add-screen.js"),
    ...await import("../../src/components/choice-field.js"),
    ...await import("../../src/components/temporal-field.js"),
    ...await import("../../src/components/manual-meal-result.js")
  })]
];

const { pickLang, normalizeLanguage, localeForLang } = createI18n();
const { quickQtys, divisor } = createDateUtils({
  normalizeLanguage,
  pickLang,
  localeForLang
});
const labels = {
  repeatRecent: "Recent meals",
  today: "Today",
  modeBatch: "Build meal",
  modeDescribe: "Describe dish",
  describeDish: "Describe dish",
  estimating: "Estimating",
  searchFood: "Search food",
  qty: "Quantity",
  logToDiary: "Log to diary",
  pantryEmpty: "Pantry empty"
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

function SavedMealCard() {
  return null;
}

function MealEstimateEditor({ estimate, onChange }) {
  return React.createElement("div", {
    "data-shared-estimate-editor": "true",
    onClick: () => onChange({ ...estimate, dishName: "Edited plate" })
  }, estimate.dishName);
}

function MealResultSheet() {
  return null;
}

function baseProps(overrides = {}) {
  const food = {
    id: "food-1",
    name: "Oats",
    unit: "g",
    protein100: 13,
    kcal100: 389,
    carbs100: 66,
    fat100: 7
  };
  return {
    section: "content",
    lang: "en",
    isMobileView: false,
    text,
    closeMealRegistration: noOp,
    showRecentMeals: false,
    setShowRecentMeals: noOp,
    recentMeals: [],
    MEALS: ["Café da manhã", "Almoço"],
    mealDisplay: value => value,
    loadRecentMealToStaged: noOp,
    repeatRecentMeal: noOp,
    TODAY: "2026-07-23",
    showSaveTemplateModal: false,
    setShowSaveTemplateModal: noOp,
    staged: {
      meal: "Café da manhã",
      items: [{
        id: "entry-1",
        foodId: food.id,
        name: food.name,
        qty: 100,
        unit: "g",
        protein: 13,
        kcal: 389,
        carbs: 66,
        fat: 7
      }]
    },
    templateName: "",
    setTemplateName: noOp,
    saveTemplate: noOp,
    addTemplatesOpen: false,
    describeMode: false,
    imageMealOpen: false,
    imageMealNode: null,
    pantry: [food],
    selectAddMode: noOp,
    mealTimeOpen: false,
    mealTimeValue: "",
    openMealTimeControl: noOp,
    setSelectedMealTime: noOp,
    mealRegistrationSaving: false,
    mealTemplates: [],
    addTemplateSearch: "",
    setAddTemplateSearch: noOp,
    SavedMealCard,
    goals: { protein: 120, kcal: 2200 },
    expandedTemplateIds: {},
    editingTemplateId: null,
    templateEditDraft: null,
    sortedAllPantry: [food],
    mealLabel: value => value,
    toggleTemplateExpanded: noOp,
    appendTemplateToStaged: noOp,
    beginTemplateEdit: noOp,
    deleteTemplate: noOp,
    setTemplateEditDraft: noOp,
    updateTemplateDraftItem: noOp,
    removeTemplateDraftItem: noOp,
    addTemplateDraftItem: noOp,
    cancelTemplateEdit: noOp,
    saveTemplateEdit: noOp,
    describeMeal: "Almoço",
    setMealRegistrationDestination: noOp,
    mealDescription: "",
    setMealDescription: noOp,
    describeLoading: false,
    estimateMealDescription: noOp,
    describeResult: null,
    addDescribedToLog: noOp,
    evaluateDescribedMeal: noOp,
    batchMode: true,
    addEntry: { foodId: food.id, qty: "100", meal: "Café da manhã" },
    setAddEntry: noOp,
    selectedFood: food,
    manualMealResult: null,
    setManualMealResult: noOp,
    confirmManualMealResult: noOp,
    stageManualMealResult: noOp,
    reviewManualMealResult: noOp,
    ALL_FIELDS: [
      { key: "protein100", label: "Protein", unit: "g" },
      { key: "kcal100", label: "Calories", unit: "kcal" },
      { key: "carbs100", label: "Carbs", unit: "g" }
    ],
    addToLog: noOp,
    addToStaged: noOp,
    setStaged: noOp,
    editStagedIdx: null,
    editStagedQty: "",
    setEditStagedQty: noOp,
    saveEditStaged: noOp,
    setEditStagedIdx: noOp,
    removeFromStaged: noOp,
    stagedTot: { protein: 13, kcal: 389, carbs: 66 },
    commitStaged: noOp,
    evaluateStagedMeal: noOp,
    openSaveTemplateModal: noOp,
    legacyTransferPanel: React.createElement("div", { "data-legacy-transfer": true }),
    ...overrides
  };
}

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createAddScreen, createChoiceField, createTemporalField, createManualMealEstimate, defaultManualQuantity } = await load();
      const { ChoiceField } = createChoiceField({ React });
      const { TemporalField, NumericField } = createTemporalField({ React });
      const { AddScreen } = createAddScreen({
        React, pickLang, quickQtys, divisor, ChoiceField, TemporalField, NumericField,
        MealEstimateEditor, MealResultSheet, createManualMealEstimate, defaultManualQuantity
      });
      return callback(AddScreen);
    });
  });
}

contractTest("uses the reusable ChoiceField for controlled meal selection", AddScreen => {
  let describedMeal = null;
  const describeView = AddScreen(baseProps({
    describeMode: true,
    describeResult: { dishName: "Rice", items: [] },
    setMealRegistrationDestination: value => { describedMeal = value; }
  }));
  const describeChoice = findNodes(
    describeView,
    node => typeof node.type === "function" && node.props?.id === "describe-meal-choice"
  )[0];

  assert.ok(describeChoice);
  assert.equal(describeChoice.props.label, "Meal");
  assert.deepEqual(describeChoice.props.options, [
    { value: "Café da manhã", label: "Café da manhã" },
    { value: "Almoço", label: "Almoço" }
  ]);
  assert.equal(findNodes(describeView, node => node.type === "select").length, 0);
  describeChoice.props.onChange("Café da manhã");
  assert.equal(describedMeal, "Café da manhã");

  let stagedDestination = null;
  const manualView = AddScreen(baseProps({
    batchMode: true,
    setMealRegistrationDestination: meal => { stagedDestination = meal; }
  }));
  const manualChoice = findNodes(
    manualView,
    node => typeof node.type === "function" && node.props?.id === "manual-meal-choice"
  )[0];

  manualChoice.props.onChange("Almoço");
  assert.equal(stagedDestination, "Almoço");
});

contractTest("renders staged meal assembly and invokes its controlled callbacks", AddScreen => {
  let committed = 0;
  let evaluated = 0;
  let removed = null;
  const view = AddScreen(baseProps({
    commitStaged: () => { committed += 1; },
    evaluateStagedMeal: () => { evaluated += 1; },
    removeFromStaged: index => { removed = index; }
  }));

  assert.match(textContent(view), /Oats/);
  assert.match(textContent(view), /13 g prot/);
  assert.match(textContent(view), /389 kcal/);

  const buttons = findNodes(view, node => node.type === "button");
  const logButton = buttons.find(node => /Log meal/.test(textContent(node)));
  const reviewButton = buttons.find(node => /Evaluate meal/.test(textContent(node)));
  const removeButton = buttons.find(node => textContent(node) === "×");
  logButton.props.onClick();
  reviewButton.props.onClick();
  removeButton.props.onClick();
  assert.equal(committed, 1);
  assert.equal(evaluated, 1);
  assert.equal(removed, 0);
});

contractTest("disables final registration while persistence is in progress", AddScreen => {
  const view = AddScreen(baseProps({ mealRegistrationSaving: true }));
  const logButton = findNodes(view, node =>
    node.type === "button" && /Log meal/.test(textContent(node))
  )[0];
  const header = AddScreen(baseProps({
    section: "header",
    mealRegistrationSaving: true
  }));
  const closeButton = findNodes(
    header,
    node => node.props?.["data-add-close"] === "true"
  )[0];

  assert.equal(logButton.props.disabled, true);
  assert.equal(logButton.props.style.cursor, "wait");
  assert.equal(closeButton.props.disabled, true);
});

contractTest("passes saved-template state and edit callback to SavedMealCard", AddScreen => {
  const template = { id: "template-1", name: "Workout meal", items: [] };
  let edited = null;
  const view = AddScreen(baseProps({
    addTemplatesOpen: true,
    mealTemplates: [template],
    beginTemplateEdit: value => { edited = value; }
  }));
  const cards = findNodes(view, node => node.type === SavedMealCard);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].props.context, "add");
  assert.equal(cards[0].props.template, template);
  cards[0].props.onEdit(template);
  assert.equal(edited, template);
});

contractTest("keeps the description separate from registration until review", AddScreen => {
  for (const [lang, text, portion] of [["pt", "Estimar", "cerca de 1 prato"], ["en", "Estimate", "about 1 plate"], ["es", "Estimar", "aprox. 1 plato"]]) {
    let draft = "Rice  ", back = 0, sent = 0;
    const props = baseProps({ describeMode: true, batchMode: false, lang, mealDescription: draft,
      onBackToMenu: () => back++, setMealDescription: value => { draft = value; },
      estimateMealDescription: () => sent++ });
    for (const section of ["header", "recent"]) assert.equal(AddScreen({ ...props, section }), null);
    const sheet = AddScreen(props);
    assert.equal(findNodes(sheet, node => node.type === "textarea")[0].props.value, draft);
    const buttons = findNodes(sheet, node => node.type === "button");
    assert.equal(buttons.length, 5);
    buttons[1].props.onClick();
    assert.equal(draft, "Rice, " + portion);
    buttons[0].props.onClick();
    assert.equal(back, 1);
    assert.equal(sent, 0);
    assert.equal(textContent(buttons[4]), text);
    buttons[4].props.onClick();
    assert.equal(sent, 1);
  }
});

contractTest("renders dish-description loading/result states and delegates actions", AddScreen => {
  let estimated = 0;
  let registered = 0;
  let reviewed = 0;
  const loading = AddScreen(baseProps({
    describeMode: true,
    describeLoading: true,
    estimateMealDescription: () => { estimated += 1; }
  }));
  assert.match(textContent(loading), /Estimating/);
  const estimateButton = findNodes(loading, node => node.type === "button")
    .find(node => /Estimating/.test(textContent(node)));
  estimateButton.props.onClick();
  assert.equal(estimated, 1);

  const result = AddScreen(baseProps({
    describeMode: true,
    mealDescription: "Rice and beans",
    describeResult: {
      status: "identified",
      dishName: "Estimated plate",
      overallConfidence: "high",
      assumptions: ["Approximate"],
      items: []
    },
    setDescribeResult: noOp,
    addDescribedToLog: () => { registered += 1; },
    evaluateDescribedMeal: () => { reviewed += 1; }
  }));
  const editors = findNodes(result, node => node.type === MealEstimateEditor);
  assert.equal(editors.length, 1);
  assert.equal(editors[0].props.estimate.dishName, "Estimated plate");
  const resultButtons = findNodes(result, node => node.type === "button");
  resultButtons.find(node => node.props.onClick && /Log meal/.test(textContent(node))).props.onClick();
  resultButtons.find(node => node.props.onClick && /Evaluate meal/.test(textContent(node))).props.onClick();
  assert.equal(registered, 1);
  assert.equal(reviewed, 1);

  const neutralAfterError = AddScreen(baseProps({
    describeMode: true,
    describeLoading: false,
    describeResult: null
  }));
  assert.doesNotMatch(textContent(neutralAfterError), /Estimated plate|Approximate/);
});

contractTest("exposes photo recognition as a real Add mode and renders its dedicated screen", AddScreen => {
  let selectedMode = null;
  const imageNode = React.createElement("div", { "data-image-meal-fixture": "true" }, "image-flow");
  const view = AddScreen(baseProps({
    imageMealOpen: true,
    imageMealNode: imageNode,
    describeMode: false,
    addTemplatesOpen: false,
    selectAddMode: mode => { selectedMode = mode; }
  }));

  const photoButton = findNodes(
    view,
    node => node.type === "button" && node.props?.["data-add-mode"] === "image"
  )[0];
  assert.ok(photoButton);
  assert.match(textContent(photoButton), /Recognize by photo/);
  photoButton.props.onClick();
  assert.equal(selectedMode, "image");
  assert.equal(findNodes(view, node => node.props?.["data-image-meal-fixture"] === "true").length, 1);
  assert.doesNotMatch(textContent(view), /Search food|Describe what you ate/);

  const mobile = AddScreen(baseProps({
    isMobileView: true,
    imageMealOpen: false
  }));
  const mobilePhotoButton = findNodes(
    mobile,
    node => node.type === "button" && node.props?.["data-add-mode"] === "image"
  )[0];
  assert.match(textContent(mobilePhotoButton), /Photo/);
});

contractTest("keeps active GA absent and places the legacy transfer panel as an opaque node", AddScreen => {
  function GaResultCard() {
    return React.createElement("div", null, "active-ga-result");
  }
  const legacyNode = React.createElement("div", { "data-legacy-transfer": true }, "legacy-only");
  const view = AddScreen(baseProps({
    legacyTransferPanel: legacyNode,
    GaResultCard,
    gaResult: { items: [{ name: "Should not render" }] }
  }));
  const legacy = findNodes(view, node => node.props && node.props["data-legacy-transfer"]);
  assert.equal(legacy.length, 1);
  assert.equal(textContent(legacy[0]), "legacy-only");
  assert.doesNotMatch(textContent(view), /active-ga-result|Should not render/);
});

contractTest("keeps meal time in the orchestration header and uses TemporalField without a native time input", AddScreen => {
  let opened = 0;
  let selected = null;
  const collapsed = AddScreen(baseProps({
    section: "header",
    openMealTimeControl: () => { opened += 1; }
  }));
  const openButton = findNodes(
    collapsed,
    node => node.type === "button" && node.props?.["data-add-time-chip"] === "now"
  )[0];

  assert.equal(findNodes(collapsed, node => node.props?.["data-meal-time-control"]).length, 0);
  openButton.props.onClick();
  assert.equal(opened, 1);

  const expanded = AddScreen(baseProps({
    section: "header",
    mealTimeOpen: true,
    mealTimeValue: "09:07",
    setSelectedMealTime: value => { selected = value; }
  }));
  const expandedControl = findNodes(
    expanded,
    node => node.props?.["data-meal-time-control"] === "open"
  )[0];
  const temporalField = findNodes(
    expandedControl,
    node => typeof node.type === "function" && node.props.id === "meal-registration-time"
  )[0];

  assert.ok(temporalField);
  assert.equal(temporalField.props.value, "09:07");
  assert.equal(temporalField.props.label, "Meal time");
  assert.equal(findNodes(expandedControl, node => node.type === "input").length, 0);
  temporalField.props.onChange("18:45");
  assert.equal(selected, "18:45");
});

contractTest("uses the reusable NumericField for the primary food quantity", AddScreen => {
  let quantityUpdater = null;
  const view = AddScreen(baseProps({
    setAddEntry: updater => { quantityUpdater = updater; }
  }));
  const quantityField = findNodes(
    view,
    node => typeof node.type === "function" && node.props?.id === "meal-food-quantity"
  )[0];

  assert.ok(quantityField);
  assert.equal(quantityField.props.label, "Quantity");
  assert.equal(quantityField.props.value, "100");
  assert.equal(quantityField.props.unit, "g");
  assert.equal(quantityField.props.minValue, 0.01);
  assert.equal(quantityField.props.maxDecimals, 2);
  assert.equal(findNodes(view, node => node.type === "input" && node.props?.type === "number").length, 0);

  quantityField.props.onChange("125.5");
  assert.deepEqual(quantityUpdater({ foodId: "food-1", qty: "100" }), {
    foodId: "food-1",
    qty: "125.5"
  });
});

contractTest("opens the shared result sheet from a saved-food search result", AddScreen => {
  let entryUpdater = null;
  let openedEstimate = null;
  const searchView = AddScreen(baseProps({
    addEntry: { foodId: "", foodSearch: "Oat", qty: "", meal: "Café da manhã" },
    selectedFood: null,
    setAddEntry: updater => { entryUpdater = updater; },
    setManualMealResult: estimate => { openedEstimate = estimate; }
  }));
  const result = findNodes(searchView, node => node.props?.["data-manual-food-result"] === "true")[0];

  assert.ok(result);
  assert.match(textContent(result), /Oats/);
  assert.match(textContent(result), /100 g default/);
  assert.match(textContent(result), /389kcal/);
  result.props.onClick();
  assert.equal(openedEstimate.resultSource, "saved-food");
  assert.equal(openedEstimate.items[0].sourceFoodId, "food-1");
  assert.deepEqual(entryUpdater({ foodId: "", foodSearch: "Oat", qty: "", meal: "Café da manhã" }), {
    foodId: "food-1",
    foodSearch: "Oats",
    qty: "100",
    meal: "Café da manhã"
  });

  let confirmed = null;
  let staged = null;
  let reviewed = null;
  const resultView = AddScreen(baseProps({
    manualMealResult: openedEstimate,
    confirmManualMealResult: (estimate, meal) => { confirmed = { estimate, meal }; },
    stageManualMealResult: estimate => { staged = estimate; },
    reviewManualMealResult: (estimate, meal) => { reviewed = { estimate, meal }; }
  }));
  const sheet = findNodes(resultView, node => node.type === MealResultSheet)[0];
  assert.ok(sheet);
  assert.equal(sheet.props.mealValue, "Café da manhã");
  sheet.props.onConfirm();
  sheet.props.onReview();
  assert.equal(staged, openedEstimate);
  assert.equal(confirmed, null);
  assert.equal(sheet.props.confirmLabel, "Add to meal");
  assert.equal(reviewed.estimate, openedEstimate);

  const directView = AddScreen(baseProps({
    batchMode: false,
    manualMealResult: openedEstimate,
    stageManualMealResult: (estimate, meal) => { staged = { estimate, meal }; },
    confirmManualMealResult: (estimate, meal) => { confirmed = { estimate, meal }; }
  }));
  const directSheet = findNodes(directView, node => node.type === MealResultSheet)[0];
  directSheet.props.onAddFood();
  assert.deepEqual(staged, { estimate: openedEstimate, meal: "Café da manhã" });
  assert.equal(confirmed, null);
  directSheet.props.onConfirm();
  assert.equal(confirmed.estimate, openedEstimate);
  assert.equal(confirmed.meal, "Café da manhã");
  assert.equal(directSheet.props.confirmLabel, "Log meal");
});

contractTest("recent meals and header remain controlled sections", AddScreen => {
  let repeated = null;
  let manualModes = [];
  let closed = 0;
  let helped = 0;
  let destination = null;
  const recentMeal = {
    meal: "Café da manhã",
    date: "2026-07-23",
    entries: [{ name: "Oats" }],
    protein: 13,
    kcal: 389
  };
  const recent = AddScreen(baseProps({
    section: "recent",
    showRecentMeals: true,
    recentMeals: [recentMeal],
    repeatRecentMeal: value => { repeated = value; },
    selectAddMode: mode => { manualModes.push(mode); }
  }));
  const recentRow = findNodes(recent, node => typeof node.props?.onClick === "function")
    .find(node => /Oats/.test(textContent(node)));
  recentRow.props.onClick();
  assert.equal(repeated, recentMeal);
  findNodes(recent, node => node.props?.["data-add-manual-entry"] === "true")[0].props.onClick();
  assert.deepEqual(manualModes, ["batch"]);

  const header = AddScreen(baseProps({
    section: "header",
    helpNode: React.createElement("button", {
      "data-contextual-help": "adicionar",
      onClick: () => { helped += 1; }
    }, "i"),
    closeMealRegistration: () => { closed += 1; },
    setMealRegistrationDestination: value => { destination = value; }
  }));
  const actions = findNodes(header, node => node.props?.["data-add-header-actions"] === "true")[0];
  const helpButton = findNodes(header, node => node.props?.["data-contextual-help"] === "adicionar")[0];
  const closeButton = findNodes(header, node => node.props?.["data-add-close"] === "true")[0];
  const actionButtons = findNodes(actions, node => node.type === "button");
  const destinationField = findNodes(
    header,
    node => typeof node.type === "function" && node.props?.id === "meal-registration-destination"
  )[0];

  assert.equal(actions.props.style.display, "flex");
  assert.equal(actions.props.style.gap, 8);
  destinationField.props.onChange("Almoço");
  assert.equal(destination, "Almoço");
  assert.deepEqual(actionButtons, [helpButton, closeButton]);
  helpButton.props.onClick();
  closeButton.props.onClick();
  assert.equal(helped, 1);
  assert.equal(closed, 1);
});

contractTest("RV-10 isolates mobile search and opens review without committing", AddScreen => {
  let commits = 0;
  let entry = {foodSearch: "Aveia", filter: "all"};
  const render = section => AddScreen(baseProps({
    mobileSearch: true, isMobileView: true, section, addEntry: entry,
    setAddEntry: change => { entry = change(entry); }, commitStaged: () => { commits++; }
  }));
  assert.equal(render("header"), null);
  assert.equal(render("recent"), null);
  const search = render("content");
  assert.equal(search.type.name, "SearchTray");
  entry = {...entry, review: true};
  const review = render("content");
  assert.equal(findNodes(review, n => n.props?.["data-add-staged-meal"]).length, 1);
  assert.equal(findNodes(review, n => n.props?.id === "meal-registration-destination").length, 1);
  assert.equal(findNodes(review, n => n.props?.id === "manual-meal-choice").length, 0);
  assert.equal(findNodes(review, n => n.props?.["data-legacy-transfer"]).length, 1);
  findNodes(review, n => n.props?.["data-return-search"])[0].props.onClick();
  assert.deepEqual(entry, {foodSearch:"Aveia", filter:"all", review:false});
  assert.equal(commits, 0);
});

contractTest("camera picker and recovery replace the header, recents and mode grid", AddScreen => {
  const panel = React.createElement("section", {role: "alert"}, "Camera unavailable");
  for (const isMobileView of [true, false]) {
    const props = baseProps({ isMobileView, cameraPickerVisible: true, imageMealOpen: true, imageMealNode: panel });
    for (const section of ["header", "recent"]) assert.equal(AddScreen({...props, section}), null);
    assert.equal(AddScreen({...props, section: "content"}), panel);
  }
});

contractTest("staged portions edit by entry identity through the shared quantity pad", AddScreen => {
  const calls = [];
  const view = AddScreen(baseProps({
    mobileSearch: true, addEntry: {review:true}, saveEditStaged: (...args) => calls.push(args)
  }));
  const [field] = findNodes(view, node => node.props?.quantityPad);
  assert.equal(field.props.value, "100");
  assert.equal(field.props.unit, "g");
  assert.equal(field.props.minValue, 0.01);
  assert.equal(field.props.maxDecimals, 2);
  field.props.onChange("225.5");
  assert.deepEqual(calls, [["entry-1","225.5"]]);
  const portion = findNodes(view, node => node.props?.["data-meal-result-portion"])[0];
  const steps = findNodes(portion, node => node.type === "button");
  steps.forEach(step => step.props.onClick());
  assert.deepEqual(calls.slice(1), [["entry-1",90],["entry-1",110]]);
  const metrics = findNodes(view, node => node.props?.["data-meal-result-metric"]);
  assert.deepEqual(metrics.map(node => node.props["data-meal-result-metric"]), ["kcal","carbs","protein","fat"]);
  const empty = AddScreen(baseProps({mobileSearch:true,addEntry:{review:true},staged:{...baseProps().staged,items:[]}}));
  assert.equal(findNodes(empty, node => node.props?.["data-add-orchestration-header"]).length,1);
  assert.equal(findNodes(empty, node => node.props?.quantityPad).length,0);
  const duplicate = baseProps().staged;
  duplicate.items.push({...duplicate.items[0],id:"second"});
  const batch = AddScreen(baseProps({mobileSearch:true,addEntry:{review:true},staged:duplicate}));
  assert.equal(findNodes(batch, node => node.props?.quantityPad).length,2);
  assert.equal(findNodes(batch, node => node.props?.["data-add-orchestration-header"]).length,1);
});

contractTest("opens the tray portion at the selected amount and cancels without changing the meal", AddScreen => {
  const staged = baseProps().staged;
  const item = {...staged.items[0], qty:2, unit:"un"};
  const food = {id:item.foodId, unit:"un", name:"Egg", kcal100:80, protein100:6};
  let estimate, removed;
  let entry = {foodSearch:"egg", filter:"all"};
  const render = () => AddScreen(baseProps({
    mobileSearch:true, manualMealResult:estimate, addEntry:entry,
    staged:{...staged,items:[item]}, setManualMealResult:next => {estimate = next;},
    setAddEntry:fn => {entry = fn(entry);}, removeFromStaged:index => {removed = index;}
  }));
  render().props.openPortion(food,item);
  assert.equal(estimate.items[0].estimatedGrams,2);
  assert.equal(entry.editingItemId,item.id);
  const edit = render().props.renderPortion();
  assert.equal(edit.props.confirmLabel,"Update quantity");
  edit.props.onDiscard();
  assert.equal(estimate,null);
  assert.equal(removed,undefined);
  assert.equal(entry.foodSearch,"egg");
  assert.equal(entry.filter,"all");
  render().props.openPortion(food,item);
  render().props.renderPortion().props.onRemoveSelection();
  assert.equal(removed,0);
  assert.equal(estimate,null);
});
