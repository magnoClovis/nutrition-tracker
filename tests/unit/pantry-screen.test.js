const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const React = require("../../vendor/react.production.min.js");
const { createI18n } = require("../../i18n.js");
const { createDateUtils } = require("../../date-utils.js");
const implementations = [
  ["UMD", () => Promise.resolve(require("../../pantry-screen.js"))],
  ["ESM", () => import("../../src/components/pantry-screen.js")]
];

const { pickLang, normalizeLanguage, localeForLang } = createI18n();
const { portionLabel } = createDateUtils({ normalizeLanguage, pickLang, localeForLang });
const oneUiCss = fs.readFileSync(path.join(__dirname, "..", "..", "one-ui.css"), "utf8");

const labels = {
  pantrySearch: "Search pantry",
  foodName: "Food name",
  foodNamePh: "Enter food",
  unit: "Unit",
  macros: "Macros",
  hideMicro: "Hide micros",
  showMicro: "Show micros",
  savePantry: "Save food",
  pantryTitle: "Pantry",
  noResults: "No results",
  pantryEmpty: "Pantry empty",
  editItem: "Edit",
  pantrySave: "Save",
  suppNameLabel: "Name",
  suppPantryTitle: "Supplements",
  suppDoseLabel: "Dose",
  suppSave: "Save supplement",
  defaultDose: "Default dose"
};
const text = key => labels[key] || key;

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

function ChoiceField() {
  return null;
}

const noOp = () => {};
const macroFields = [
  { key: "protein100", label: "Protein", unit: "g", required: true },
  { key: "kcal100", label: "Calories", unit: "kcal", required: true }
];

function baseProps(overrides = {}) {
  return {
    lang: "en",
    isMobileView: false,
    text,
    form: {
      name: "",
      unit: "g",
      unitWeightG: "",
      portionSize: "100",
      protein100: "",
      kcal100: ""
    },
    setForm: noOp,
    showMicroForm: false,
    setShowMicroForm: noOp,
    editingId: null,
    setEditingId: noOp,
    editForm: null,
    setEditForm: noOp,
    autoFillLoading: false,
    foodDbLoading: false,
    foodDbResults: [],
    barcodeModalOpen: false,
    setBarcodeModalOpen: noOp,
    barcodeInput: "",
    setBarcodeInput: noOp,
    barcodeLoading: false,
    barcodeScanning: false,
    barcodeTorchAvailable: false,
    barcodeTorchEnabled: false,
    barcodeMessage: "",
    setBarcodeMessage: noOp,
    scannerVideoElement: React.createElement("video", { "data-test-video": true }),
    closeBarcodeModal: noOp,
    startBarcodeScanner: noOp,
    stopBarcodeScanner: noOp,
    toggleBarcodeTorch: noOp,
    fetchBarcodeProduct: noOp,
    searchFoodDatabase: noOp,
    autoFillNutrition: noOp,
    pantrySearch: "",
    setPantrySearch: noOp,
    pantryView: "foods",
    setPantryView: noOp,
    pantryFilter: "all",
    setPantryFilter: noOp,
    pantryCategory: "",
    setPantryCategory: noOp,
    pantryItemsOpen: true,
    setPantryItemsOpen: noOp,
    mealTemplatesOpen: false,
    setMealTemplatesOpen: noOp,
    newFoodOpen: false,
    setNewFoodOpen: noOp,
    expandedTemplateIds: {},
    expandedPantryIds: {},
    setExpandedPantryIds: noOp,
    suppPantryOpen: false,
    setSuppPantryOpen: noOp,
    pantry: [],
    filteredPantry: [],
    sortedPantry: [],
    sortedAllPantry: [],
    mealTemplates: [],
    suppPantry: [],
    suppForm: { name: "", dose: "", unit: "un", notes: "" },
    setSuppForm: noOp,
    showSuppForm: false,
    setShowSuppForm: noOp,
    weightForm: { bodyFatPct: "", waistCm: "", muscleMassKg: "" },
    setWeightForm: noOp,
    bodyComposition: { currentFatPct: null, latest: null },
    macroFieldsOrdered: macroFields,
    macroFields,
    microFields: [],
    allFields: macroFields,
    addFood: noOp,
    startEdit: noOp,
    saveEdit: noOp,
    removeFood: noOp,
    addSuppToPantry: noOp,
    removeSuppPantry: noOp,
    SavedMealCard,
    goals: { protein: 100, kcal: 2000 },
    editingTemplateId: null,
    templateEditDraft: null,
    mealOptions: ["Caf\u00e9 da manh\u00e3"],
    getMealLabel: value => value,
    toggleTemplateExpanded: noOp,
    appendTemplateToStaged: noOp,
    beginTemplateEdit: noOp,
    loadTemplate: noOp,
    deleteTemplate: noOp,
    setTemplateEditDraft: noOp,
    updateTemplateDraftItem: noOp,
    removeTemplateDraftItem: noOp,
    addTemplateDraftItem: noOp,
    cancelTemplateEdit: noOp,
    saveTemplateEdit: noOp,
    ...overrides
  };
}

function contractTest(name, callback, dependencyOverrides = {}) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => {
      const { createPantryScreen } = await load();
      const { PantryScreen } = createPantryScreen({
        React,
        pickLang,
        portionLabel,
        ChoiceField,
        ...dependencyOverrides
      });
      return callback(PantryScreen);
    });
  });
}

test("limits the temporary navigation hide to mobile supplement inputs", () => {
  assert.match(oneUiCss, /@media\s*\(max-width:\s*1023px\)\s*\{\s*(?:\/\*[^*]*\*\/\s*)?\[data-one-ui-root\]:has\(\.fr-supp-form input:focus\) \[data-app-nav\]\s*\{\s*display:\s*none !important;/);
});

test("reserves label width before adding a third category column", () => {
  const grid = oneUiCss.match(/\.pantry-category-grid\s*\{([^}]+)\}/);
  assert.ok(grid);
  assert.match(grid[1], /repeat\(auto-fill,\s*minmax\(min\(100%,\s*max\(8\.5rem,/);
});

test("keeps the approved 40px pantry tabs above the compact desktop button rule", () => {
  const rule = oneUiCss.match(/\[data-one-ui-root\]\s+\.pantry-library-tabs button\s*\{([\s\S]*?)\}/);
  assert.ok(rule, "the pantry tab rule must include the app root to win the desktop cascade");
  assert.match(rule[1], /min-height:\s*40px/);
});

contractTest("avoids a second heading when the mobile shell supplies the title", PantryScreen => {
  for (const titleInHeader of [false, true]) {
    const view = PantryScreen(baseProps({ isMobileView: true, titleInHeader }));
    assert.equal(findNodes(view, node => node.type === "h1").length, titleInHeader ? 0 : 1);
    assert.ok(findNodes(view, node => node.type === "p").length);
  }
});

contractTest("renders empty and populated pantry states", PantryScreen => {
  const empty = PantryScreen(baseProps());
  assert.match(textContent(empty), /Pantry empty/);

  const food = {
    id: "food-1",
    name: "Oats",
    unit: "g",
    protein100: 13,
    kcal100: 389
  };
  const populated = PantryScreen(baseProps({
    pantry: [food],
    filteredPantry: [food],
    sortedPantry: [food],
    sortedAllPantry: [food]
  }));
  assert.match(textContent(populated), /Oats/);
  const stats = findNodes(populated, node => node.props?.className === "fr-stat fr-n1");
  assert.equal(stats.length, 1);
  assert.match(textContent(stats[0]), /13\s*g\s*protein/);
});

contractTest("renders the approved Foods shell with real counts and four views", PantryScreen => {
  const calls = [];
  const view = PantryScreen(baseProps({
    pantry: [{ id: "food-1", name: "Oats", unit: "g", protein100: 13, kcal100: 389 }],
    mealTemplates: [{ id: "meal-1", name: "Breakfast", items: [] }],
    suppPantry: [{ id: "supp-1", name: "Creatine", dose: 5, unit: "g" }],
    setPantryView(value) {
      calls.push(value);
    }
  }));

  assert.match(textContent(view), /1 food · 1 meal · 1 supplement/);
  const tabs = findNodes(view, node => node.props?.role === "tab");
  assert.deepEqual(tabs.map(textContent), ["Foods", "Meals", "Supps", "Categories"]);
  assert.equal(tabs[0].props["aria-selected"], true);
  tabs[3].props.onClick();
  assert.deepEqual(calls, ["categories"]);
});

contractTest("groups real categories without inferring missing metadata", PantryScreen => {
  const calls = [];
  const categorized = { id: "food-1", name: "Oats", category: "Grains", unit: "g", protein100: 13, kcal100: 389 };
  const uncategorized = { id: "food-2", name: "Yogurt", unit: "g", protein100: 8, kcal100: 90 };
  const view = PantryScreen(baseProps({
    pantryView: "categories",
    pantry: [categorized, uncategorized],
    filteredPantry: [categorized, uncategorized],
    sortedPantry: [categorized, uncategorized],
    sortedAllPantry: [categorized, uncategorized],
    setPantryCategory(value) {
      calls.push(value);
    }
  }));

  assert.match(textContent(view), /2 categories/);
  assert.match(textContent(view), /Grains/);
  assert.match(textContent(view), /Uncategorized/);
  const tiles = findNodes(view, node => node.props?.["data-pantry-category-tile"]);
  assert.equal(tiles.length, 2);
  tiles[0].props.onClick();
  assert.equal(calls.length, 1);
});

contractTest("exposes food filters only in the Foods view", PantryScreen => {
  const foodView = PantryScreen(baseProps());
  assert.equal(findNodes(foodView, node => node.props?.["data-pantry-filter"]).length, 4);

  const mealView = PantryScreen(baseProps({ pantryView: "meals" }));
  assert.equal(findNodes(mealView, node => node.props?.["data-pantry-filter"]).length, 0);
});

contractTest("RV-16 suspends hidden filters while searching without resetting the selection", PantryScreen => {
  const food = { id:"oats", name:"Oats", unit:"g", kcal100:389, protein100:13 };
  const props = baseProps({pantryFilter:"scanned", pantry:[food], sortedPantry:[food], sortedAllPantry:[food]});
  assert.match(textContent(PantryScreen({...props, pantrySearch:"oat"})), /Oats/);
  const cleared = PantryScreen(props);
  assert.doesNotMatch(textContent(cleared), /Oats/);
  assert.equal(findNodes(cleared, n => n.props?.["data-pantry-filter"] === "scanned")[0].props["aria-pressed"], true);
});

contractTest("preserves search result and no-result presentation", PantryScreen => {
  const withoutFoodDbResults = PantryScreen(baseProps({
    pantrySearch: "missing",
    pantryView: "categories",
    foodDbResults: []
  }));
  const withFoodDbResults = PantryScreen(baseProps({
    pantrySearch: "missing",
    foodDbResults: [{ code: "unused-result" }]
  }));
  assert.match(textContent(withoutFoodDbResults), /Nothing saved matches yet/);
  assert.match(textContent(withoutFoodDbResults), /In your library/);
  assert.equal(findNodes(withoutFoodDbResults, node => node.props?.role === "tab").length, 0);
  assert.equal(withoutFoodDbResults.props["data-pantry-search-mode"], "true");
  assert.equal(withoutFoodDbResults.props["data-pantry-view"], "foods");
  assert.equal(textContent(withFoodDbResults), textContent(withoutFoodDbResults));
  assert.doesNotMatch(textContent(withFoodDbResults), /unused-result/);
});

contractTest("passes template edit state and callbacks to SavedMealCard", PantryScreen => {
  const editDraft = { name: "Edited meal", items: [] };
  const template = { id: "template-1", name: "Lunch", items: [] };
  const saveTemplateEdit = () => {};
  const view = PantryScreen(baseProps({
    pantryView: "meals",
    mealTemplatesOpen: true,
    mealTemplates: [template],
    editingTemplateId: "template-1",
    templateEditDraft: editDraft,
    saveTemplateEdit
  }));
  const cards = findNodes(view, node => node.type === SavedMealCard);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].props.context, "pantry");
  assert.equal(cards[0].props.isEditing, true);
  assert.equal(cards[0].props.editDraft, editDraft);
  assert.equal(cards[0].props.onSaveEdit, saveTemplateEdit);
});

contractTest("delegates scanner controls and places the controller-owned video element", PantryScreen => {
  const calls = [];
  const scannerVideoElement = React.createElement("video", { "data-controller-video": true });
  const closeBarcodeModal = () => {
    calls.push(["close"]);
  };
  const view = PantryScreen(baseProps({
    newFoodOpen: true,
    barcodeModalOpen: true,
    scannerVideoElement,
    setBarcodeModalOpen(value) {
      calls.push(["open", value]);
    },
    setBarcodeMessage(value) {
      calls.push(["message", value]);
    },
    closeBarcodeModal,
    startBarcodeScanner() {
      calls.push(["start"]);
    },
    fetchBarcodeProduct() {
      calls.push(["lookup"]);
    }
  }));

  const buttons = findNodes(view, node => node.type === "button");
  buttons.find(node => node.props["data-tutorial"] === "barcode-scan-button").props.onClick();
  buttons.find(node => textContent(node) === "Use camera").props.onClick();
  buttons.find(node => textContent(node) === "Search").props.onClick();
  buttons.find(node => node.props.onClick === closeBarcodeModal).props.onClick();

  assert.deepEqual(calls, [["open", true], ["message", ""], ["start"], ["lookup"], ["close"]]);
  assert.equal(findNodes(view, node => node.props && node.props["data-controller-video"]).length, 1);
  assert.equal(findNodes(view, node => node.props?.className === "phrona-barcode-modal").length, 1);
  assert.equal(findNodes(view, node => node.props?.className === "phrona-barcode-manual-controls").length, 1);
});

contractTest("shows native flashlight control only while scanning and supported", PantryScreen => {
  const calls = [];
  const view = PantryScreen(baseProps({
    newFoodOpen: true,
    barcodeModalOpen: true,
    barcodeScanning: true,
    barcodeTorchAvailable: true,
    barcodeTorchEnabled: false,
    toggleBarcodeTorch() {
      calls.push(["torch"]);
    }
  }));

  const torchButton = findNodes(view, node => (
    node.type === "button" && textContent(node) === "Turn flashlight on"
  ))[0];
  assert.ok(torchButton);
  torchButton.props.onClick();
  assert.deepEqual(calls, [["torch"]]);
});

contractTest("portals active native controls directly to the injected viewport surface", PantryScreen => {
  const view = PantryScreen(baseProps({
    newFoodOpen: true,
    barcodeModalOpen: true,
    barcodeScanning: true,
    barcodeTorchAvailable: true
  }));

  const portal = findNodes(view, node => node.props?.["data-native-barcode-portal"])[0];
  assert.ok(portal);
  const modal = findNodes(portal, node => (
    typeof node.props?.className === "string"
    && node.props.className.includes("phrona-native-barcode-scanner-flow")
  ))[0];
  assert.ok(modal);
}, {
  nativeBarcodePortal: {
    isActive: () => true,
    render: node => React.createElement(
      "native-barcode-portal",
      { "data-native-barcode-portal": true },
      node
    )
  }
});

contractTest("shows the required supplement dose without exposing body-composition controls", PantryScreen => {
  const view = PantryScreen(baseProps({
    pantryView: "supplements",
    suppPantryOpen: true,
    showSuppForm: true
  }));
  const hiddenBlocks = findNodes(view, node => node.props && node.props.style
    && node.props.style.display === "none");
  assert.equal(hiddenBlocks.some(node => /Dose/.test(textContent(node))), false);
  assert.equal(findNodes(view, node => node.type === "input" && node.props["aria-label"] === "Dose").length, 1);
  assert.equal(hiddenBlocks.some(node => /Body fat/.test(textContent(node))), true);
});

contractTest("uses inline food-unit ChoiceFields for registration and editing", PantryScreen => {
  const formUpdates = [];
  const editUpdates = [];
  const food = {
    id: "food-1",
    name: "Oats",
    unit: "g",
    protein100: 13,
    kcal100: 389
  };
  const view = PantryScreen(baseProps({
    newFoodOpen: true,
    editingId: food.id,
    editForm: { ...food },
    pantry: [food],
    filteredPantry: [food],
    sortedPantry: [food],
    sortedAllPantry: [food],
    setForm(update) {
      formUpdates.push(update);
    },
    setEditForm(update) {
      editUpdates.push(update);
    }
  }));

  const fields = findNodes(view, node => node.type === ChoiceField);
  const registration = fields.find(node => node.props.id === "pantry-food-unit");
  const editing = fields.find(node => node.props.id === "pantry-edit-unit-food-1");
  assert.ok(registration);
  assert.ok(editing);
  assert.deepEqual(registration.props.options, [
    { value: "g", label: "g" },
    { value: "ml", label: "ml" },
    { value: "un", label: "unit" }
  ]);
  assert.equal(registration.props.options.some(option => option.description), false);
  assert.equal(findNodes(view, node => node.type === "select").length, 0);

  registration.props.onChange("un");
  editing.props.onChange("ml");
  assert.deepEqual(formUpdates[0]({ unit: "g", unitWeightG: "25" }), {
    unit: "un",
    unitWeightG: "25"
  });
  assert.deepEqual(editUpdates[0]({ ...food }), { ...food, unit: "ml" });
});

contractTest("uses a seven-option localized supplement-unit ChoiceField", PantryScreen => {
  const updates = [];
  const view = PantryScreen(baseProps({
    lang: "es",
    pantryView: "supplements",
    suppPantryOpen: true,
    showSuppForm: true,
    setSuppForm(update) {
      updates.push(update);
    }
  }));

  const field = findNodes(view, node => (
    node.type === ChoiceField && node.props.id === "pantry-supplement-unit"
  ))[0];
  assert.ok(field);
  assert.deepEqual(field.props.options.map(option => option.value), ["g", "mg", "UI", "µg", "ml", "un", "cáps"]);
  assert.deepEqual(field.props.options.map(option => option.label), ["g", "mg", "UI", "µg", "ml", "ud", "cáps"]);
  assert.equal(field.props.options.some(option => option.description), false);
  assert.equal(field.props.closeLabel, "Cerrar");
  assert.equal(findNodes(view, node => node.type === "select").length, 0);

  field.props.onChange("mg");
  assert.deepEqual(updates[0]({ name: "Creatina", unit: "un" }), {
    name: "Creatina",
    unit: "mg"
  });
});

contractTest("CSV import belongs only to the empty editor in the pantry library", PantryScreen => {
  const importCSV = () => {};
  for (const [editorOnly, name, count] of [[false, "", 1], [true, "", 0], [false, "Arroz", 0]]) {
    const props = baseProps({editorOnly, newFoodOpen: true, importCSV});
    const view = PantryScreen({...props, form: {...props.form, name}});
    assert.equal(findNodes(view, n => n.props?.onChange === importCSV).length, count);
  }
});

contractTest("RV-09 embeds just the editor without opening a camera or duplicating the pantry", PantryScreen => {
  for (const barcodeModalOpen of [false, true]) {
    const calls = [];
    const save = () => calls.push("save");
    const view = PantryScreen(baseProps({
      editorOnly: true, newFoodOpen: true, barcodeModalOpen,
      startBarcodeScanner: () => calls.push("camera"), addFood: save
    }));
    assert.equal(findNodes(view, n => n.props?.["data-screen"] === "despensa").length, 0);
    assert.equal(findNodes(view, n => n.props?.className === "phrona-barcode-modal").length, Number(barcodeModalOpen));
    assert.deepEqual(calls, []);
    findNodes(view, n => n.props?.onClick === save)[0].props.onClick();
    assert.deepEqual(calls, ["save"]);
  }
});

contractTest("Diary barcode entry prioritizes the scanner and restores the editor after lookup", PantryScreen => {
  const props = baseProps({editorOnly:true,newFoodOpen:true,barcodeModalOpen:true});
  const lookup = PantryScreen(props);
  assert.equal(findNodes(lookup, node => node.props?.className === "phrona-barcode-camera-button").length, 1);
  assert.equal(findNodes(lookup, node => node.props?.inputMode === "numeric").length, 1);
  assert.equal(findNodes(lookup, node => node.props?.["data-tutorial"] === "barcode-scan-button").length, 0);
  assert.equal(React.Children.toArray(lookup.props.children)[0].props["data-diary-barcode"], true);
  assert.match(textContent(lookup), /New food/);
  assert.match(textContent(PantryScreen({...props,barcodeModalOpen:false})), /New food/);
});

contractTest("RV-16 keeps one scanner, four reachable tabs and desktop previews from real entries", PantryScreen => {
  for (const isMobileView of [true, false]) {
    const calls = [];
    const view = PantryScreen(baseProps({
      isMobileView, libraryHeader: true,
      mealTemplates: [{ id: "m", name: "Lunch", items: [{name:"Rice"}] }],
      templateEntries: meal => meal.items,
      templateTotals: () => ({kcal: 184}),
      setBarcodeModalOpen: value => calls.push(value),
      setNewFoodOpen: value => calls.push(value)
    }));
    assert.equal(findNodes(view, node => node.type === "h1").length, 0);
    const buttons = name => findNodes(view, node => node.props?.className === name);
    const scanner = buttons("pantry-library-barcode-button");
    assert.equal(scanner.length, 1);
    scanner[0].props.onClick();
    assert.deepEqual(calls, [true, true]);
    assert.deepEqual(findNodes(view, node => node.props?.role === "tab").map(n => n.props.tabIndex), [0,-1,-1,-1]);
    assert.equal(buttons("foods-quick").length, isMobileView ? 0 : 2);
    if (!isMobileView) assert.match(textContent(view), /LunchRice184 kcal/);
  }
});

contractTest("RV-17 keeps a single draft portion and restores the default on collapse", PantryScreen => {
  const foods = [
    Object.freeze({id:"a", name:"Oil", unit:"g", portionSize:15, kcal100:900, fat100:100}),
    Object.freeze({id:"b", name:"Milk", unit:"ml", portionSize:200, kcal100:46, carbs100:5})
  ];
  let expanded = {}, added;
  const draw = () => PantryScreen(baseProps({
    isMobileView:true, pantry:foods, sortedPantry:foods, sortedAllPantry:foods,
    filteredPantry:foods, expandedPantryIds:expanded, pantryMealLabel:"Dinner",
    setExpandedPantryIds:update => { expanded = typeof update === "function" ? update(expanded) : update; },
    registerPantryFood:(food,qty) => { added = [food.id,qty]; }
  }));
  const buttons = cls => findNodes(draw(), node => node.props?.className === cls);
  const more = () => findNodes(draw(), node => node.props?.["aria-label"] === "More")[0].props.onClick();
  buttons("fr-toggle")[0].props.onClick();
  more();
  assert.deepEqual(expanded,{a:20});
  assert.match(textContent(buttons("fr-tiles")[0]),/180/);
  assert.match(textContent(buttons("fr-tiles")[0]),/—/);
  buttons("fr-toggle")[1].props.onClick();
  more();
  assert.deepEqual(expanded,{b:201});
  buttons("fr-add")[0].props.onClick();
  assert.deepEqual(added,["b",201]);
  buttons("fr-toggle")[1].props.onClick();
  assert.deepEqual(expanded,{});
  buttons("fr-toggle")[0].props.onClick();
  assert.deepEqual(expanded,{a:15});
  assert.equal(foods[0].portionSize,15);
});

contractTest("RV-19 meal portion drafts reset on collapse and never reach the food actions", PantryScreen => {
  const meal = Object.freeze({id:"m",name:"Rice",items:[{qty:50,kcal:65.5,protein:1.6,carbs:14,fat:0.2}]});
  let expanded = {}, added, edited, removed, starred;
  const draw = () => PantryScreen(baseProps({
    isMobileView:true, pantryView:"meals", mealTemplates:[meal], templateEntries:m=>m.items,
    expandedPantryIds:expanded, setExpandedPantryIds:update=>{expanded=typeof update==="function"?update(expanded):update;},
    registerSavedMeal:(m,n)=>{added=[m,n];},beginTemplateEdit:m=>{edited=m;},
    deleteTemplate:id=>{removed=id;},toggleMealFavorite:id=>{starred=id;}
  }));
  const get = cls=>findNodes(draw(),node=>node.props?.className===cls)[0];
  const click = cls=>get(cls).props.onClick();
  click("fr-toggle");
  assert.match(textContent(get("fr-step")),/1 meal/);
  findNodes(draw(),node=>node.props?.["aria-label"]==="More")[0].props.onClick();
  assert.match(textContent(get("fr-tiles")),/131/);
  click("fr-add");
  assert.deepEqual(added,[meal,2]);
  click("fr-toggle");
  click("fr-toggle");
  assert.match(textContent(get("fr-step")),/1 meal/);
  const actions=findNodes(get("fr-actions"),node=>node.type==="button");
  actions.forEach(action=>action.props.onClick());
  assert.equal(edited,meal);
  assert.equal(starred,"m");
  assert.equal(removed,"m");
  assert.equal(meal.items[0].qty,50);
});

contractTest("separates default dose, dated history and Diary action in the supplement list", PantryScreen => {
  const logged = [];
  const item = {id:"a",name:"D",dose:0.1,unit:"UI"};
  const draw = overrides => PantryScreen(baseProps({
    pantryView:"supplements", suppPantry:[item], today:"2026-12-19",
    expandedPantryIds:{"supp:a":3}, suppHistory:{dates:new Map(),complete:true},
    logSupp:(...args)=>logged.push(args),...overrides
  }));
  const view = draw({suppLog:[{...item,unit:"IU",time:"20:33"},{...item,time:"07:00"}]});
  assert.match(textContent(view),/0.1 IU.*taken today 20:33/);
  const action = findNodes(view,n=>n.props?.className==="fr-add")[0];
  assert.match(textContent(action),/Log 0.3 IU dose/);
  action.props.onClick();
  assert.deepEqual(logged,[["a",0.3]]);
  assert.match(textContent(draw({})),/never taken/);
  assert.match(textContent(draw({suppHistory:{dates:new Map([["a","2026-12-18"]])}})),/last taken yesterday/);
  assert.match(textContent(draw({suppHistory:{dates:new Map(),complete:false}})),/partial history/);
  assert.match(textContent(draw({suppPantry:[item,{...item,id:"b"}]})),/ambiguous history/);
});

contractTest("orders real category families, preserves their colors and opens uncategorized foods", PantryScreen => {
  const sortedAllPantry = ["Drinks","Proteínas","Protein","Dairy",null].map((category,i)=>({
    id:String(i), name:"Item "+i, category, unit:"g"
  }));
  let selected = "";
  const draw = () => PantryScreen(baseProps({pantryView:"categories",pantryCategory:selected,sortedAllPantry,
    pantryUses:new Map([["2",8]]),setPantryCategory:value=>{selected=value;}}));
  const tiles = findNodes(draw(),n=>n.props?.["data-pantry-category-tile"]);
  assert.deepEqual(tiles.map(n=>n.props["data-tint"]),["amber","plain","blue","plain"]);
  assert.match(textContent(tiles[0]),/Protein.*2 foods/);
  tiles[0].props.onClick();
  const names = findNodes(draw(),n=>n.props?.className==="fr-name").map(textContent);
  assert.deepEqual(names,["Item 2","Item 1"]);
  tiles.at(-1).props.onClick();
  assert.match(textContent(draw()),/Uncategorized.*1 food.*Item 4/);
  findNodes(draw(),n=>n.props?.["aria-label"]==="Back")[0].props.onClick();
  assert.equal(selected,"");
  selected = "Gone";
  assert.match(textContent(draw()),/No foods in this category yet/);
});

contractTest("the localized category field keeps the same stored label for new and edited foods", PantryScreen => {
  const food = {id:"x",name:"Rice",unit:"g",category:"Bebidas"};
  let saved;
  const update = fn=>{saved=fn(food);};
  const view = PantryScreen(baseProps({lang:"pt",newFoodOpen:true,form:food,editForm:food,editingId:"x",
    sortedPantry:[food],sortedAllPantry:[food],setEditForm:update,setForm:update}));
  for (const id of ["pantry-food-category","pantry-edit-category-x"]) {
    const field = findNodes(view,n=>n.props?.id===id)[0];
    assert.equal(field.props.value,"Drinks");
    field.props.onChange(field.props.options.find(o=>o.label==="Proteínas").value);
    assert.deepEqual(saved,{...food,category:"Protein"});
  }
});
