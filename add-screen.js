/**
 * Controlled Add-meal pseudo-screen for recent meals, saved templates, dish
 * description, manual food selection, and staged-meal review.
 *
 * React, `pickLang` from i18n.js, plus `quickQtys` and `divisor` from
 * date-utils.js are injected explicitly. NutritionTracker retains ownership of
 * all durable state, persistence, AI/GA calls, review confirmation, navigation,
 * and cross-screen data shared with Diary and Pantry.
 *
 * The hidden legacy transfer/export panel is supplied as an opaque React node.
 * This intentionally preserves its disconnected duplicate GA controls without
 * introducing any new connection to the active meal-ga.js flow.
 *
 * Known preserved behavior: dish-description and review requests can resolve
 * out of order, and closing the pseudo-screen does not cancel work or clear
 * staged state. Those request-lifecycle inconsistencies remain backlog items.
 *
 * @module AddScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AddScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the controlled Add pseudo-screen with explicit dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {function(string,string,string,string): string} dependencies.pickLang Language picker from i18n.js.
   * @param {function(string): Array<number>} dependencies.quickQtys Quantity presets from date-utils.js.
   * @param {function(string): number} dependencies.divisor Unit divisor from date-utils.js.
   * @param {function(Object): Object} dependencies.ChoiceField Controlled app-local list selector.
   * @param {function(Object): Object} dependencies.TemporalField Controlled app-local time selector.
   * @param {function(Object): Object} dependencies.NumericField Controlled app-local numeric selector.
   * @returns {{AddScreen: function(Object): Object}} Add-screen API.
   */
  function createAddScreen({
    React,
    pickLang,
    quickQtys,
    divisor,
    ChoiceField,
    TemporalField,
    NumericField,
    MealEstimateEditor,
    MealResultSheet,
    createManualMealEstimate,
    defaultManualQuantity
  }) {
    if (!React || typeof React.createElement !== "function"
      || typeof pickLang !== "function" || typeof quickQtys !== "function"
      || typeof divisor !== "function" || typeof ChoiceField !== "function"
      || typeof TemporalField !== "function" || typeof NumericField !== "function"
      || typeof MealEstimateEditor !== "function" || typeof MealResultSheet !== "function"
      || typeof createManualMealEstimate !== "function" || typeof defaultManualQuantity !== "function") {
      throw new TypeError("AddScreen requires React, fields, meal editors, and the manual result adapter");
    }

    const inp = {
      width: "100%",
      background: "var(--input)",
      border: "1px solid var(--border2)",
      color: "var(--text2)",
      padding: "9px 12px",
      borderRadius: 6,
      fontSize: 14,
      fontFamily: "inherit",
      boxSizing: "border-box",
      outline: "none",
      marginTop: 3
    };
    const lbl = {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      display: "block"
    };
    const btn = {
      width: "100%",
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      padding: "11px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      marginTop: 4
    };
    const aiButtonStyle = {
      background: "var(--ai-bg)",
      border: "1px solid var(--ai-border)",
      color: "var(--ai-text)",
      borderRadius: 8,
      letterSpacing: 1,
      textTransform: "uppercase",
      fontWeight: 650
    };
    const caloriesColor = "var(--calories)";

    function useTrayViewport(tray) {
      React.useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;
        const panel = tray.current.parentElement;
        const resize = () => {
          panel.style.setProperty("--tray-view", viewport.height + "px");
          panel.style.setProperty("--tray-offset", Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + "px");
        };
        resize();
        viewport.addEventListener("resize", resize);
        viewport.addEventListener("scroll", resize);
        return () => {
          viewport.removeEventListener("resize", resize);
          viewport.removeEventListener("scroll", resize);
          panel.style.removeProperty("--tray-view");
          panel.style.removeProperty("--tray-offset");
        };
      }, []);
    }

    function DescriptionSheet({ children, onBack, busy }) {
      const tray = React.useRef(null);
      useTrayViewport(tray);
      React.useEffect(() => { tray.current.focus({ preventScroll: true }); }, []);
      return React.createElement("section", {
        ref: tray, tabIndex: -1, "data-description-sheet": true, role: "dialog", "aria-modal": true,
        "aria-labelledby": "description-title", "aria-busy": busy,
        onKeyDown(event) {
          if (event.nativeEvent.isComposing || event.defaultPrevented) return;
          if (event.key === "Escape") {
            event.preventDefault();
            onBack();
          }
          if (event.key !== "Tab") return;
          const controls = tray.current.querySelectorAll("button:enabled,textarea:enabled");
          const first = controls[0], last = controls[controls.length - 1];
          if (event.target === tray.current || event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }
      }, children);
    }

    // The local query and filter never modify the registration or the pantry.
    function SearchTray({ model, renderSaved, renderPortion, openPortion }) {
      const h = React.createElement;
      const { lang, sortedAllPantry, staged, stagedTot, mealLabel, mealTemplates, onBackToMenu,
        searchDatabase, setAddEntry, addEntry, mealRegistrationSaving } = model;
      const t = (pt, en, es) => pickLang(lang, pt, en, es);
      const filter = addEntry.filter || (model.addTemplatesOpen ? "saved" : "all");
      const [remote, setRemote] = React.useState({ rows: [] });
      const tray = React.useRef(null);
      const query = addEntry.foodSearch || "";
      const term = query.trim();
      const database = filter === "database";
      useTrayViewport(tray);
      const request = React.useRef(0);
      async function submitSearch() {
        if (!database || term.length < 2 || (remote.term === term && remote.pending)) return;
        const id = ++request.current;
        setRemote({ term, rows: [], pending:true });
        try {
          const rows = await searchDatabase(term);
          if (id === request.current) setRemote({ term, rows });
        } catch (error) {
          if (id === request.current) setRemote({ term, rows: [], error: true, status:error?.status });
        }
      }
      const normalized = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const matches = f => normalized(f.name).includes(normalized(term));
      const saved = mealTemplates.filter(matches);
      const rows = database ? (term.length >= 2 && remote.term === term ? remote.rows : []) : sortedAllPantry.filter(matches);
      const count = staged.items.length;
      const placeholder = database ? t("Buscar na base online", "Search online database", "Buscar en la base en línea")
        : filter === "saved" ? t("Buscar refeições salvas", "Search saved meals", "Buscar comidas guardadas")
        : t("Buscar na despensa", "Search pantry", "Buscar en la despensa");
      const icon = (path, size = 20, circle = false) => h("svg", {
        width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        strokeWidth: size === 18 ? 1.9 : 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
      }, circle && h("circle", {cx:11, cy:11, r:6.5}), h("path", {d:path}));
      function row(food) {
        const item = staged.items.find(e => e.foodId === food.id);
        const qty = item?.qty ?? defaultManualQuantity(food);
        const amount = key => {
          const value = item ? item[key.replace("100", "")] : food[key] == null ? null : food[key] * qty / divisor(food.unit);
          return value == null ? "—" : Math.round(value);
        };
        const kind = food.kind || (food.kcal100 != null && food.kcal100 < 50 ? "veg"
          : food.fat100 > Math.max(food.protein100 || 0, food.carbs100 || 0) ? "fat"
          : food.protein100 > (food.carbs100 || 0) ? "prot" : "carb");
        const label = item ? t("Editar quantidade de", "Edit quantity of", "Editar cantidad de") : t("Adicionar", "Add", "Agregar");
        return h("div", {key:food.id, className:"tray-row", "data-picked":!!item},
          h("i", {"data-kind":kind, "aria-hidden":true}),
          h("div", {className:"tray-name"},
            h("strong", null, food.name),
            h("small", null, qty, " ", food.unit, " · ", h("b", null, amount("kcal100"), " kcal"), " · ", amount("protein100"), " g prot")),
          h("button", {type:"button", className:"tray-toggle", "aria-label":label + " " + food.name,
            "aria-haspopup":"dialog", disabled:mealRegistrationSaving, onClick:()=>openPortion(item?.foodSnapshot?.id ? item.foodSnapshot : food, item)},
            icon(item ? "M5 12.5l4.5 4.5L19 7" : "M12 5v14M5 12h14")));
      }
      const empty = database && term.length < 2 ? t("Digite ao menos 2 caracteres para consultar Open Food Facts.", "Type at least 2 characters to search Open Food Facts.", "Escribe al menos 2 caracteres para buscar en Open Food Facts.")
        : database && remote.term !== term ? ""
        : database && remote.pending ? t("Buscando…", "Searching…", "Buscando…")
        : database && remote.status === 429 ? t("Limite de buscas atingido. Aguarde um minuto.","Search limit reached. Wait a minute.","Límite de búsquedas alcanzado. Espera un minuto.")
        : database && remote.error ? t("Base indisponível.", "Database unavailable.", "Base no disponible.")
        : t("Nenhum alimento encontrado. Tente descrever a refeição ou ler o código de barras.", "No foods found. Try describing your meal or scanning a barcode.", "Sin resultados. Prueba a describir la comida o leer el código de barras.");
      const filters = [
        ["all", t("Minha despensa", "My pantry", "Mi despensa")],
        ["saved", t("Refeições salvas", "Saved meals", "Comidas guardadas")],
        ["database", t("Base online", "Online database", "Base en línea")]
      ];
      return h("section", { "data-search-tray":true, "aria-label":placeholder,
        ref:tray },
        h("div",{className:"tray-head"},
          h("div",{className:"tray-grip"}),
          h("div",{className:"tray-bar"},
            h("button",{type:"button","data-add-close":true,"aria-label":t("Voltar","Back","Volver"),onClick:onBackToMenu},icon("M19 12H5M11 6l-6 6 6 6")),
            h("label",null,icon("M20 20l-4.2-4.2",18,true),
              h("input",{type:"search",value:query,placeholder,"aria-label":placeholder,
                enterKeyHint:"search",onKeyDown:e=>{
                  if (database && e.key==="Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); submitSearch(); }
                },
                onChange:e=>{const value=e.target.value; request.current++; setRemote({rows:[]}); setAddEntry(a=>({...a,foodSearch:value,foodId:""}));}}))),
          h("div",{className:"tray-filters"},filters.map(([id,label])=>h("button",{key:id,type:"button",
            "aria-pressed":filter===id,onClick:()=>setAddEntry(a=>({...a,filter:id}))},label)))),
        h("div",{className:"tray-list",key:filter+term},
          filter==="saved" ? (saved.length ? saved.map(renderSaved) : h("p",{role:"status"},t("Nenhuma refeição salva encontrada.","No saved meals found.","No se encontraron comidas guardadas.")))
            : rows.length ? rows.map(row) : h("p",{role:"status"},empty,
              database && term.length >= 2 && (remote.term !== term || remote.error) &&
                h("button",{type:"button","data-db-submit":true,onClick:submitSearch},
                  remote.error ? t("Tentar novamente","Try again","Reintentar") : t("Buscar na base","Search database","Buscar en la base")))),
        h("div",{className:"tray-foot"},
          h("div",{"aria-live":"polite"},
            h("strong",null,mealLabel(staged.meal)," · ",count," ", count===1?t("item","item","elemento"):t("itens","items","elementos")),
            h("small",null,Math.round(stagedTot.kcal)," kcal · ",Math.round(stagedTot.protein),t(" g proteína"," g protein"," g proteína"))),
          h("button",{type:"button",disabled:!count || mealRegistrationSaving,onClick:()=>setAddEntry(a=>({...a,review:true}))},t("Revisar","Review","Revisar"))),
        renderPortion());
    }


    /**
     * Renders one of the three existing non-contiguous Add-screen regions.
     * The section split preserves the original DOM ordering around shared
     * controller overlays while all Add markup remains owned by this module.
     *
     * @param {Object} props Controlled Add state, derived data, callbacks, and section name.
     * @returns {Object|null} React element tree for the requested Add region.
     */
    function AddScreen(props) {
      const {
        section,
        lang,
        isMobileView,
        text,
        closeMealRegistration,
        helpNode,
        showRecentMeals,
        setShowRecentMeals,
        recentMeals,
        MEALS,
        mealDisplay,
        loadRecentMealToStaged,
        repeatRecentMeal,
        TODAY,
        showSaveTemplateModal,
        setShowSaveTemplateModal,
        staged,
        templateName,
        setTemplateName,
        saveTemplate,
        addTemplatesOpen,
        describeMode,
        imageMealOpen,
        imageMealNode,
        pantry,
        selectAddMode,
        mealTimeOpen,
        mealTimeValue,
        openMealTimeControl,
        setSelectedMealTime,
        setMealRegistrationDestination,
        mealRegistrationSaving,
        mealTemplates,
        addTemplateSearch,
        setAddTemplateSearch,
        SavedMealCard,
        goals,
        expandedTemplateIds,
        editingTemplateId,
        templateEditDraft,
        sortedAllPantry,
        mealLabel,
        toggleTemplateExpanded,
        appendTemplateToStaged,
        beginTemplateEdit,
        deleteTemplate,
        setTemplateEditDraft,
        updateTemplateDraftItem,
        removeTemplateDraftItem,
        addTemplateDraftItem,
        cancelTemplateEdit,
        saveTemplateEdit,
        describeMeal,
        mealDescription,
        setMealDescription,
        describeLoading,
        estimateMealDescription,
        describeResult,
        setDescribeResult,
        addDescribedToLog,
        evaluateDescribedMeal,
        batchMode,
        addEntry,
        setAddEntry,
        selectedFood,
        manualMealResult,
        setManualMealResult,
        confirmManualMealResult,
        stageManualMealResult,
        reviewManualMealResult,
        ALL_FIELDS,
        addToLog,
        addToStaged,
        saveEditStaged,
        removeFromStaged,
        stagedTot,
        commitStaged,
        evaluateStagedMeal,
        openSaveTemplateModal,
        legacyTransferPanel
      } = props;
      const uiText = (pt, en, es) => pickLang(lang, pt, en, es);

      function openManualMealResult(food, selected) {
        const quantity = selected?.qty ?? defaultManualQuantity(food);
        setAddEntry(current => ({
          ...current,
          foodId: food.id,
          foodSearch: props.mobileSearch ? current.foodSearch : food.name,
          ...(props.mobileSearch ? {searchFood:food, editingItemId:selected?.id} : {}),
          qty: String(quantity)
        }));
        setManualMealResult(createManualMealEstimate(food, quantity));
      }

      function renderMealChoice({ id, value, onChange }) {
        return React.createElement(ChoiceField, {
          id,
          label: uiText("Refeição", "Meal", "Comida"),
          value,
          options: MEALS.map(meal => ({ value: meal, label: mealLabel(meal) })),
          onChange,
          helperText: uiText("Escolha uma opção", "Choose an option", "Elige una opción"),
          closeLabel: uiText("Fechar seletor", "Close selector", "Cerrar selector")
        });
      }

      function renderHeader(compact = false) {
        const destinationField = React.createElement(ChoiceField, {
          id: "meal-registration-destination",
          label: uiText("Destino", "Destination", "Destino"),
          value: staged.meal,
          options: MEALS.map(meal => ({value: meal, label: mealLabel(meal)})),
          onChange: setMealRegistrationDestination,
          helperText: uiText("Escolha uma refeição", "Choose a meal", "Elige una comida"),
          closeLabel: uiText("Fechar seletor", "Close selector", "Cerrar selector")
        });
        const timeField = mealTimeOpen ? React.createElement("div", {
          "data-meal-time-control": "open",
          style: {flex: "1 0 100%", maxWidth: 320}
        }, React.createElement(TemporalField, {
          id: "meal-registration-time",
          label: uiText("Horário da refeição", "Meal time", "Hora de la comida"),
          value: mealTimeValue,
          onChange: setSelectedMealTime,
          title: uiText("Escolher horário", "Choose time", "Elegir hora"),
          hourLabel: uiText("Hora", "Hour", "Hora"),
          minuteLabel: uiText("Minutos", "Minutes", "Minutos"),
          increaseHourLabel: uiText("Aumentar hora", "Increase hour", "Aumentar hora"),
          decreaseHourLabel: uiText("Diminuir hora", "Decrease hour", "Disminuir hora"),
          increaseMinuteLabel: uiText("Aumentar minutos", "Increase minutes", "Aumentar minutos"),
          decreaseMinuteLabel: uiText("Diminuir minutos", "Decrease minutes", "Disminuir minutos"),
          editHourLabel: uiText("Digitar hora", "Type hour", "Escribir hora"),
          editMinuteLabel: uiText("Digitar minutos", "Type minute", "Escribir minuto"),
          nowLabel: uiText("Agora", "Now", "Ahora"),
          cancelLabel: uiText("Cancelar", "Cancel", "Cancelar"),
          confirmLabel: uiText("Confirmar", "Confirm", "Confirmar"),
          backspaceLabel: uiText("Apagar dígito", "Delete digit", "Borrar dígito"),
          invalidHourLabel: uiText("Digite um valor de 0 a 23.", "Enter a value from 0 to 23.", "Escribe un valor de 0 a 23."),
          invalidMinuteLabel: uiText("Digite um valor de 0 a 59.", "Enter a value from 0 to 59.", "Escribe un valor de 0 a 59.")
        })) : null;
        return React.createElement("div", {
          "data-add-orchestration-header": "true",
          style: {
            display: "grid", gap: 12, marginBottom: 16, paddingBottom: 12,
            borderBottom: "1px solid var(--border3)", position: "sticky",
            top: isMobileView ? -18 : -22, background: "var(--surface)", zIndex: 3
          }
        }, React.createElement("div", {
          style: {display: "flex", alignItems: "center", gap: 12}
        }, compact ? React.createElement("strong", null, uiText("Destino e horário", "Destination and time", "Destino y hora")) : React.createElement("div", {
          style: {flex: "1 1 auto", minWidth: 0}
        }, React.createElement("div", {
          style: {fontSize: 20, fontWeight: 650, color: "var(--text)", marginBottom: 3}
        }, uiText("Adicionar alimento", "Add food", "Añadir alimento")), React.createElement("div", {
          style: {fontSize: 12.5, color: "var(--text3)"}
        }, uiText("Defina o destino e o horário antes de registrar.", "Set the destination and time before logging.", "Define el destino y la hora antes de registrar."))), React.createElement("div", {
          "data-add-header-actions": "true",
          style: {display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto"}
        }, helpNode, React.createElement("button", {
          "data-add-close": "true",
          "aria-label": uiText("Fechar registro de refeição", "Close meal logging", "Cerrar registro de comida"),
          onClick: closeMealRegistration,
          disabled: mealRegistrationSaving,
          style: {
            background: "var(--btn-inactive)", border: "1px solid var(--btn-inactive-border)",
            color: "var(--muted)", borderRadius: 999, width: 34, height: 34,
            cursor: mealRegistrationSaving ? "wait" : "pointer",
            opacity: mealRegistrationSaving ? 0.65 : 1, fontSize: 18, lineHeight: "30px"
          }
        }, "\u00D7"))), React.createElement("div", {
          "data-add-orchestration-controls": "true",
          style: {display: "flex", alignItems: "flex-start", gap: 8, flexWrap: "wrap"}
        }, React.createElement("div", {"data-add-destination-chip": "true"},
        React.createElement("span", {"data-add-destination-prefix": "true"}, uiText("Para", "To", "Para")),
        destinationField), React.createElement("button", {
          type: "button",
          "data-add-time-chip": mealTimeOpen ? "selected" : "now",
          onClick: openMealTimeControl,
          disabled: mealRegistrationSaving
        }, React.createElement("span", null, uiText("Às", "At", "A las")), " ",
        mealTimeOpen && mealTimeValue ? mealTimeValue : uiText("Agora", "Now", "Ahora"), " ▾"), timeField));
      }

      function renderRecentMeals() {
        return React.createElement("div", {
    "data-add-repeat-recent": "true",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-add-repeat-heading": "true"
  }, /*#__PURE__*/React.createElement("strong", null, text('repeatRecent')), /*#__PURE__*/React.createElement("span", null, uiText("Um toque registra novamente", "One tap logs it again", "Un toque la registra de nuevo"))), /*#__PURE__*/React.createElement("div", {
    "data-add-repeat-list": "true",
    style: {
      display: "flex",
      gap: 8,
      overflowX: "auto",
      padding: "2px 1px 8px"
    }
  }, recentMeals.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "12px",
      color: "var(--dim)",
      fontSize: 14,
      fontStyle: "italic",
      textAlign: "center"
    }
  }, uiText("Sem refeições recentes.", "No recent meals.", "No hay comidas recientes.")) : recentMeals.slice(0, 8).map((r, i) => /*#__PURE__*/React.createElement("button", {
      key: `${r.date}-${r.meal}-${i}`,
      type: "button",
      "data-add-repeat-card": "true",
      onClick: () => repeatRecentMeal(r),
      disabled: mealRegistrationSaving,
      style: {
        flex: "0 0 156px",
        minHeight: 96,
        padding: 12,
        border: "1px solid var(--border3)",
        borderRadius: 20,
        background: "var(--surface3)",
        color: "var(--text)",
        cursor: mealRegistrationSaving ? "wait" : "pointer",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "stretch",
        textAlign: "left"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11.5,
        color: "var(--muted)"
      }
    }, (r.date === TODAY ? text('today') : r.date), " · ", mealDisplay(r.meal)), /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 14,
        lineHeight: 1.3,
        marginTop: 5
      }
    }, r.entries.map(e => e.name).join(", ").slice(0, 46), r.entries.map(e => e.name).join(", ").length > 46 ? "…" : ""), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: "var(--calories)",
        fontWeight: 700,
        marginTop: 7
      }
    }, r.kcal, " kcal · ", r.protein, "g")))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-add-manual-entry": "true",
    onClick: () => selectAddMode("batch")
  }, /*#__PURE__*/React.createElement("span", {"aria-hidden": "true"}, "+"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, uiText("Entrada manual", "Manual entry", "Entrada manual")), /*#__PURE__*/React.createElement("small", null, uiText("Busque um alimento e ajuste a porção", "Find a food and adjust the serving", "Busca un alimento y ajusta la porción"))), /*#__PURE__*/React.createElement("i", {"aria-hidden": "true"}, "›")));
      }

      function renderPortion() {
        if (!manualMealResult) return null;
        const editing = props.mobileSearch && addEntry.editingItemId != null
          ? staged.items.findIndex(item => item.id === addEntry.editingItemId) : -1;
        return /*#__PURE__*/React.createElement(MealResultSheet, {
    estimate: manualMealResult,
    registerBackHandler: props.registerBackHandler,
    backHandlerPriority: props.backHandlerPriority,
    photoUrl: "",
    lang,
    disabled: mealRegistrationSaving,
    errors: [],
    mealValue: batchMode ? staged.meal : addEntry.meal,
    mealOptions: MEALS.map(meal => ({ value: meal, label: mealLabel(meal) })),
    onMealChange: setMealRegistrationDestination,
    onChange: setManualMealResult,
    onRemoveSelection: editing < 0 ? undefined : () => {
      removeFromStaged(editing);
      setManualMealResult(null);
    },
    onAddFood: props.mobileSearch ? undefined : () => stageManualMealResult(manualMealResult, batchMode ? staged.meal : addEntry.meal),
    onConfirm: () => batchMode
      ? stageManualMealResult(manualMealResult)
      : confirmManualMealResult(manualMealResult, addEntry.meal),
    confirmLabel: editing >= 0 ? uiText("Atualizar quantidade", "Update quantity", "Actualizar cantidad") : batchMode
      ? uiText("Adicionar à refeição", "Add to meal", "Agregar a la comida")
      : uiText("Registrar refeição", "Log meal", "Registrar comida"),
    onReview: editing >= 0 ? undefined : () => reviewManualMealResult(manualMealResult, batchMode ? staged.meal : addEntry.meal),
    onDiscard: () => {
      setManualMealResult(null);
      if (props.mobileSearch) setAddEntry(current => ({
        ...current, foodId:"", searchFood:null, editingItemId:null, qty:""
      }));
    }
  });
      }

      function renderStagedPortion(item, idx) {
        const h = React.createElement;
        const quantity = h(NumericField, {
            label: uiText("Quantidade", "Quantity", "Cantidad") + " · " + item.name,
            unit: item.unit, value: String(item.qty), disabled: mealRegistrationSaving,
            quantityPad: true, minValue: 0.01, maxDecimals: 2,
            registerBackHandler: props.registerBackHandler, backHandlerPriority: props.backHandlerPriority,
            quantityTitle: uiText("Digite a quantidade", "Enter quantity", "Introduce la cantidad"),
            strings: {
              cancel: uiText("Cancelar", "Cancel", "Cancelar"),
              confirm: uiText("Confirmar", "Confirm", "Confirmar"),
              backspace: uiText("Apagar", "Delete", "Eliminar"),
              decimal: uiText("Separador decimal", "Decimal separator", "Separador decimal"),
              invalid: uiText("Digite uma quantidade válida.", "Enter a valid amount.", "Introduce una cantidad válida.")
            },
            onChange: value => saveEditStaged(item.id, value)
          });
        const remove = h("button", {type:"button", disabled:mealRegistrationSaving,
            "aria-label":uiText("Remover ", "Remove ", "Quitar ") + item.name,
            onClick:()=>removeFromStaged(idx)}, "×");
        if (props.mobileSearch && staged.items.length === 1) {
          const step = /^(g|ml)$/i.test(item.unit) ? 10 : 1;
          const amount = Number(item.qty);
          function adjust(direction) {
            saveEditStaged(item.id, Math.max(1, Math.round((amount + direction * step) * 100) / 100));
          }
          function metric(key, label) {
            const value = Number.isFinite(item[key]) ? Math.round(item[key] * 10) / 10 : "—";
            return h("div", {"data-meal-result-metric":key, "data-wide-value":String(value).length > 4 || undefined,
              "data-meal-result-highlight":key === "kcal" || undefined}, h("strong",null,value), h("span",null,label));
          }
          return h("div", {"data-staged-single":true, "data-tutorial":"pantry-food-name", key:item.id},
            h("div", {className:"staged-heading"}, h("strong",null,item.name), remove),
            h("div", {"data-meal-result-portion":true},
              h("span",null,uiText("Porção","Portion","Porción")),
              h("div",null,quantity,
                h("button",{type:"button",disabled:mealRegistrationSaving || amount <= 1,
                  "aria-label":uiText("Diminuir porção","Decrease portion","Reducir porción"),onClick:()=>adjust(-1)},"−"),
                h("button",{type:"button",disabled:mealRegistrationSaving,
                  "aria-label":uiText("Aumentar porção","Increase portion","Aumentar porción"),onClick:()=>adjust(1)},"+"))),
            h("div",{"data-meal-result-metrics":true},metric("kcal","kcal"),
              metric("carbs",uiText("Carb. g","carbs g","Carb. g")),
              metric("protein",uiText("Proteína g","protein g","Proteína g")),
              metric("fat",uiText("Gordura g","fat g","Grasa g"))));
        }
        return h("div", {key: item.id, "data-tutorial":"pantry-food-name", "data-staged-portion":true},
          h("strong", null, item.name),
          quantity,
          h("span", null, Math.round(item.protein ?? 0), " g"),
          h("span", null, Math.round(item.kcal ?? 0), " kcal"),
          remove);
      }

      function renderStaged(header = null) {
        const single = props.mobileSearch && staged.items.length === 1;
        return React.createElement("div", {
    "data-add-staged-meal": "true",
    style: { marginTop: 14 }
  }, staged.items.length === 0 && header, staged.items.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--faint)",
      fontSize: 14,
      fontStyle: "italic",
      textAlign: "center",
      marginTop: 8
    }
  }, uiText("Selecione alimentos e vá adicionando.", "Select foods and add them one by one.", "Selecciona alimentos y agrégalos uno por uno.")) : /*#__PURE__*/React.createElement(React.Fragment, null, !single && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      marginBottom: 8
    }
  }, uiText("Na refeição — ", "In meal — ", "En la comida — "), mealLabel(staged.meal)), staged.items.map(renderStagedPortion), header, !single && React.createElement("div", {
    "data-staged-totals": true
  }, React.createElement("span", null, "Total:"),
     React.createElement("span", null, Math.round(stagedTot.protein), " g prot"),
     React.createElement("span", null, Math.round(stagedTot.kcal), " kcal"),
     stagedTot.carbs > 0 && React.createElement("span", null, Math.round(stagedTot.carbs), " g carbs")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 8,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    "data-staged-confirm":true,
    onClick: commitStaged,
    disabled: mealRegistrationSaving,
    style: {
      ...btn,
      marginTop: 0,
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      opacity: mealRegistrationSaving ? 0.65 : 1,
      cursor: mealRegistrationSaving ? "wait" : "pointer"
    }
  }, uiText("Registrar", "Log meal", "Registrar")), /*#__PURE__*/React.createElement("button", {
    onClick: evaluateStagedMeal,
    "data-action-insight": "true",
    style: {
      ...btn,
      marginTop: 0,
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: "var(--btn-info-text)"
    }
  }, uiText("Avaliar refeição", "Evaluate meal", "Evaluar comida"))),
  /*#__PURE__*/React.createElement("button", {
    "data-staged-save":true,
    onClick: openSaveTemplateModal,
    disabled: !staged.items.length,
    style: {
      ...btn,
      marginTop: 6,
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: "var(--btn-info-text)",
      opacity: staged.items.length ? 1 : 0.4
    }
  }, uiText("Salvar como refeição", "Save as meal template", "Guardar como comida")), !props.mobileSearch && pantry.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      color: "var(--faint)",
      fontSize: 14,
      textAlign: "center",
      fontStyle: "italic"
    }
  }, text('pantryEmpty'))));
      }

      function renderSave() {
        return /*#__PURE__*/React.createElement("div", {
    "data-safe-area-dialog":"16",
    style:{position:"fixed",inset:0,zIndex:100003,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(3px)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:16},
    onClick: e => { if(e.target===e.currentTarget) setShowSaveTemplateModal(false); }
  },
    /*#__PURE__*/React.createElement("div", {
      style:{background:"var(--surface)",borderRadius:14,padding:"24px",
        width:"100%",maxWidth:380,border:"1px solid var(--border2)",
        boxShadow:"0 8px 32px rgba(0,0,0,0.4)"}
    },
      /*#__PURE__*/React.createElement("h3", {
        style:{margin:"0 0 6px",fontSize:16,color:"var(--text)",fontWeight:600}
      }, uiText("Salvar refeição", "Save meal template", "Guardar plantilla")),
      /*#__PURE__*/React.createElement("p", {
        style:{margin:"0 0 16px",fontSize:13,color:"var(--muted)"}
      }, staged.items.map(i=>i.name).join(", ")),
      /*#__PURE__*/React.createElement("input", {
        type:"text", value:templateName,
        onChange: e => setTemplateName(e.target.value),
        onKeyDown: e => { if(e.key==='Enter'){ saveTemplate(); }},
        placeholder: uiText("Nome (ex: Shake pré-treino)", "Name (e.g. Pre-workout shake)", "Nombre (ej.: batido preentreno)"),
        autoFocus: true,
        style:{...inp,marginBottom:14}
      }),
      /*#__PURE__*/React.createElement("div",{style:{display:"flex",gap:8}},
        /*#__PURE__*/React.createElement("button",{
          onClick:()=>setShowSaveTemplateModal(false),
          style:{flex:1,padding:"10px",borderRadius:8,background:"none",
            border:"1px solid var(--border2)",color:"var(--text2)",
            cursor:"pointer",fontFamily:"inherit",fontSize:13}
        }, uiText("Cancelar", "Cancel", "Cancelar")),
        /*#__PURE__*/React.createElement("button",{
          onClick: saveTemplate,
          disabled: !templateName.trim(),
          style:{flex:2,padding:"10px",borderRadius:8,
            background:templateName.trim()?"var(--btn-ok)":"var(--btn-inactive)",
            border:"none",color:templateName.trim()?"var(--btn-ok-text)":"var(--muted)",
            cursor:templateName.trim()?"pointer":"default",fontFamily:"inherit",
            fontSize:13,fontWeight:600}
        }, uiText("Salvar", "Save", "Guardar"))
      )
    )
  );
      }

      function renderSaved(tmpl) {
        return React.createElement(SavedMealCard, {
      key: tmpl.id,
      template: tmpl,
      context: "add",
      goals,
      lang,
      expanded: !!expandedTemplateIds[tmpl.id],
      isMobileView,
      isEditing: editingTemplateId === tmpl.id,
      editDraft: templateEditDraft,
      pantryFoods: sortedAllPantry,
      onToggleExpanded: toggleTemplateExpanded,
      onAppend: appendTemplateToStaged,
      onEdit: beginTemplateEdit,
      onDelete: deleteTemplate,
      onEditDraftChange: setTemplateEditDraft,
      onUpdateItem: updateTemplateDraftItem,
      onRemoveItem: removeTemplateDraftItem,
      onAddItem: addTemplateDraftItem,
      onCancelEdit: cancelTemplateEdit,
      onSaveEdit: saveTemplateEdit
    });
      }

      function renderDescription() {
        const h = React.createElement;
        const t = uiText;
        const suggestions = [
          [t("tamanho da porção", "portion size", "tamaño de la porción"), t("cerca de 1 prato", "about 1 plate", "aprox. 1 plato")],
          [t("modo de preparo", "how it was cooked", "preparación"), t("grelhado, sem empanar", "grilled, no breading", "a la plancha, sin empanar")],
          [t("molhos ou óleo", "sauces or oil", "salsas o aceite"), t("1 colher de chá de azeite", "1 tsp olive oil", "1 cucharadita de aceite de oliva")]
        ];
        function append(value) {
          const draft = mealDescription.trimEnd();
          setMealDescription(draft + (draft ? ", " : "") + value);
        }
        return h(DescriptionSheet, { onBack: props.onBackToMenu, busy: describeLoading },
          h("div", { className: "tray-grip", "aria-hidden": true }),
          h("header", null,
            h("button", { type: "button", "data-add-close": true,
              "aria-label": t("Voltar", "Back", "Volver"), onClick: props.onBackToMenu },
              h("svg", { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
                strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
                h("path", { d: "M19 12H5M11 6l-6 6 6 6" }))),
            h("label", { id: "description-title", htmlFor: "dish-description" },
              t("Descreva o prato", "Describe the dish", "Describe el plato"))),
          h("textarea", { id: "dish-description", value: mealDescription, readOnly: describeLoading,
            "aria-describedby": "description-help", onChange: e => setMealDescription(e.target.value),
            placeholder: t("Ex.: frango grelhado com arroz e salada", "e.g. grilled chicken with rice and salad", "Ej.: pollo a la plancha con arroz y ensalada") }),
          h("div", { className: "description-hints" }, suggestions.map(([label, value]) =>
            h("button", { type: "button", key: label, disabled: describeLoading, onClick: () => append(value) }, "+ " + label))),
          h("div", { id: "description-help" }, t(
            "Mais detalhes melhoram a estimativa. Você revisa tudo antes de registrar.",
            "More detail gives a closer estimate. You'll review everything before it's logged.",
            "Más detalles mejoran la estimación. Revisarás todo antes de registrarlo.")),
          h("button", { type: "button", className: "description-estimate", disabled: describeLoading,
            onClick: estimateMealDescription }, describeLoading ? text("estimating") : t("Estimar", "Estimate", "Estimar")));
      }

      function renderContent() {
        return React.createElement(React.Fragment, null, showSaveTemplateModal && renderSave(), /*#__PURE__*/React.createElement("div", {
    "data-tutorial": "add-modes",
    style: {
      display: "flex",
      gap: 4,
      marginBottom: 16,
      padding: 4,
      background: "var(--surface3)",
      border: "1px solid var(--border3)",
      borderRadius: isMobileView ? 14 : 999,
      flexWrap: isMobileView ? "wrap" : "nowrap"
    }
  }, [["batch", text('modeBatch')], ["describe", text('modeDescribe')], ["image", isMobileView ? uiText("Foto", "Photo", "Foto") : uiText("Reconhecer por foto", "Recognize by photo", "Reconocer por foto")], ["saved", isMobileView ? uiText("Salvas", "Saved", "Guardadas") : uiText("Refeições salvas", "Saved meals", "Comidas guardadas")]].map(([m, l]) => {
    const active = m === "saved" ? addTemplatesOpen : m === "describe" ? describeMode : m === "image" ? imageMealOpen : !describeMode && !addTemplatesOpen && !imageMealOpen;
    const unavailable = m === "batch" && pantry.length === 0;
    return /*#__PURE__*/React.createElement("button", {
      key: m,
      onClick: () => selectAddMode(m),
      "data-add-mode": m,
      style: {
        flex: isMobileView ? "1 1 calc(50% - 4px)" : 1,
        padding: isMobileView ? "9px 8px" : "9px 12px",
        background: active ? (m === "describe" || m === "image" ? "var(--ai-bg)" : "var(--btn-ok)") : "transparent",
        border: "1px solid " + (active ? (m === "describe" || m === "image" ? "var(--ai-border)" : "var(--btn-ok-border)") : "transparent"),
        color: active ? (m === "describe" || m === "image" ? "var(--ai-text)" : "var(--btn-ok-text)") : "var(--muted)",
        borderRadius: 999,
        fontSize: isMobileView ? 12 : 14,
        fontWeight: active ? 700 : 500,
        cursor: "pointer",
        letterSpacing: 0,
        whiteSpace: "nowrap",
        opacity: unavailable ? 0.55 : 1
      }
    }, m === "describe" ? "\u2726 " + l : m === "image" ? "\ud83d\udcf7 " + l : m === "saved" ? "\u2630 " + l : l);
  })), imageMealOpen && imageMealNode, addTemplatesOpen && /*#__PURE__*/React.createElement("div", {
    "data-add-saved-meals": "true",
    style: {
      marginTop: -4,
      marginBottom: 16,
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      padding: "12px 14px"
    }
  }, mealTemplates.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--faint)",
      fontSize: 14,
      textAlign: "center",
      padding: "10px 0"
    }
  }, uiText("Nenhuma refeição salva ainda.", "No saved meals yet.", "Todavía no hay comidas guardadas.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("input", {
    value: addTemplateSearch,
    onChange: e => setAddTemplateSearch(e.target.value),
    placeholder: uiText("Pesquisar refeição salva...", "Search saved meal...", "Buscar comida guardada..."),
    style: {
      ...inp,
      marginTop: 0,
      marginBottom: 10
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 8
    }
  }, mealTemplates.filter(tmpl => tmpl.name.toLowerCase().includes(addTemplateSearch.trim().toLowerCase())).length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--faint)",
      fontSize: 14,
      fontStyle: "italic",
      textAlign: "center",
      padding: "10px 0"
    }
  }, uiText("Nenhuma refeição salva encontrada.", "No saved meals found.", "No se encontraron comidas guardadas.")) : mealTemplates.filter(tmpl => tmpl.name.toLowerCase().includes(addTemplateSearch.trim().toLowerCase())).map(tmpl => renderSaved(tmpl))))), describeMode && !imageMealOpen && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, renderMealChoice({
    id: "describe-meal-choice",
    value: describeMeal,
    onChange: setMealRegistrationDestination
  })), /*#__PURE__*/React.createElement("button", {
    type: "button", disabled: mealRegistrationSaving, onClick: () => setDescribeResult(null)
  }, uiText("Editar descrição", "Edit description", "Editar descripción")), describeResult && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14,
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      padding: "14px"
    }
  }, /*#__PURE__*/React.createElement(MealEstimateEditor, {
    estimate: describeResult,
    lang,
    isMobileView,
    disabled: describeLoading || mealRegistrationSaving,
    errors: [],
    onChange: setDescribeResult
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 8,
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: addDescribedToLog,
    disabled: mealRegistrationSaving,
    style: {
      ...btn,
      marginTop: 0,
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      opacity: mealRegistrationSaving ? 0.65 : 1,
      cursor: mealRegistrationSaving ? "wait" : "pointer"
    }
  }, uiText('Registrar', 'Log meal', 'Registrar')), /*#__PURE__*/React.createElement("button", {
    onClick: evaluateDescribedMeal,
    "data-action-insight": "true",
    style: {
      ...btn,
      marginTop: 0,
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: "var(--btn-info-text)"
    }
  }, uiText('Avaliar refeição', 'Evaluate meal', 'Evaluar comida'))))), !describeMode && !imageMealOpen && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, renderMealChoice({
    id: "manual-meal-choice",
    value: batchMode ? staged.meal : addEntry.meal,
    onChange: setMealRegistrationDestination
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Alimento", "Food", "Alimento")), /*#__PURE__*/React.createElement("input", {
    value: addEntry.foodSearch || "",
    onChange: e => setAddEntry(a => ({
      ...a,
      foodSearch: e.target.value,
      foodId: ""
    })),
    placeholder: text('searchFood'),
    style: inp
  }), addEntry.foodSearch && (() => {
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const results = sortedAllPantry.filter(f => norm(f.name).includes(norm(addEntry.foodSearch)));
    if (!results.length) return /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        color: "var(--dim)",
        padding: "8px 12px",
        background: "var(--input)",
        borderRadius: "0 0 6px 6px",
        marginTop: -3
      }
    }, uiText("Nenhum resultado.", "No results.", "Sin resultados."));
    return /*#__PURE__*/React.createElement("div", {
      style: {
        background: "transparent",
        border: 0,
        borderRadius: 0,
        marginTop: 8,
        maxHeight: 360,
        display: "grid",
        gap: 8,
        overflowY: "auto"
      }
    }, results.map(f => {
      const defaultQuantity = defaultManualQuantity(f);
      const defaultKcal = Number(f.kcal100) * defaultQuantity / divisor(f.unit);
      return /*#__PURE__*/React.createElement("button", {
      key: f.id,
      type: "button",
      onClick: () => openManualMealResult(f),
      "aria-label": uiText(
        `Abrir detalhes de ${f.name}`,
        `Open details for ${f.name}`,
        `Abrir detalles de ${f.name}`
      ),
      "data-manual-food-result": "true",
      "data-manual-food-id": f.id,
      style: {
        width: "100%",
        padding: "14px 16px",
        minHeight: 72,
        cursor: "pointer",
        border: "1px solid var(--border3)",
        borderRadius: 16,
        fontSize: 14,
        fontFamily: "inherit",
        textAlign: "left",
        color: addEntry.foodId === f.id ? "var(--btn-ok-text)" : "var(--text)",
        background: addEntry.foodId === f.id ? "var(--btn-ok)" : "var(--surface-block)",
        display: "grid",
        gridTemplateColumns: "10px minmax(0, 1fr) auto",
        alignItems: "center",
        gap: 10
      }
    },
    /*#__PURE__*/React.createElement("span", { style: { width: 9, height: 9, borderRadius: 999, background: "#5d9fd6" }, "aria-hidden": "true" }),
    /*#__PURE__*/React.createElement("span", null,
      /*#__PURE__*/React.createElement("strong", { style: { display: "block", fontSize: 14, fontWeight: 650, color: "var(--text)" } }, f.name),
      /*#__PURE__*/React.createElement("span", { style: { display: "block", fontSize: 12, color: "var(--muted)", marginTop: 2 } }, defaultQuantity, " ", f.unit, " ", uiText("padrão", "default", "predeterminado"))),
    /*#__PURE__*/React.createElement("span", { style: { textAlign: "right", color: caloriesColor, fontWeight: 650 } },
      Number.isFinite(defaultKcal) ? Math.round(defaultKcal) : "—",
      /*#__PURE__*/React.createElement("small", { style: { display: "block", color: "var(--muted)", fontWeight: 500 } }, "kcal")));
    }));
  })(), !addEntry.foodSearch && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--muted)",
      marginTop: 5,
      lineHeight: 1.35
    }
  }, uiText("Comece a digitar para buscar nos alimentos salvos.", "Start typing to search your saved foods.", "Empieza a escribir para buscar en tus alimentos guardados.")), selectedFood && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement(NumericField, {
    id: "meal-food-quantity",
    label: text('qty'),
    unit: selectedFood.unit,
    value: addEntry.qty,
    onChange: nextValue => setAddEntry(a => ({
      ...a,
      qty: nextValue
    })),
    placeholder: "250",
    minValue: 0.01,
    maxLength: 6,
    maxDecimals: 2,
    strings: {
      title: uiText("Informar quantidade", "Enter quantity", "Indicar cantidad"),
      cancel: uiText("Cancelar", "Cancel", "Cancelar"),
      confirm: uiText("Confirmar", "Confirm", "Confirmar"),
      backspace: uiText("Apagar dígito", "Delete digit", "Borrar dígito"),
      decimal: uiText("Separador decimal", "Decimal separator", "Separador decimal"),
      invalid: uiText("Informe uma quantidade maior que zero.", "Enter a quantity greater than zero.", "Indica una cantidad mayor que cero.")
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 5,
      marginTop: 6
    }
  }, quickQtys(selectedFood.unit).map(q => /*#__PURE__*/React.createElement("button", {
    key: q,
    onClick: () => setAddEntry(a => ({
      ...a,
      qty: String(q)
    })),
    style: {
      background: addEntry.qty === String(q) ? "var(--btn-ok)" : "var(--btn-inactive)",
      border: `1px solid ${addEntry.qty === String(q) ? "#3a6a3a" : "#252525"}`,
      color: addEntry.qty === String(q) ? "#7ec87e" : "#555",
      borderRadius: 4,
      padding: "3px 10px",
      fontSize: 14,
      cursor: "pointer"
    }
  }, q, selectedFood.unit)))), selectedFood && addEntry.qty && (() => {
    const q = parseFloat(addEntry.qty);
    if (isNaN(q)) return null;
    const preview = ALL_FIELDS.filter(f => selectedFood[f.key] != null).map(f => ({
      label: f.label,
      val: selectedFood[f.key] * q / divisor(selectedFood.unit),
      unit: f.unit,
      color: f.color || "#888"
    }));
    return /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--input)",
        borderRadius: 6,
        padding: "9px 12px",
        marginBottom: 10,
        display: "flex",
        flexWrap: "wrap",
        gap: "5px 16px"
      }
    }, preview.map(x => /*#__PURE__*/React.createElement("div", {
      key: x.label,
      style: {
        fontSize: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--muted)"
      }
    }, x.label, " "), /*#__PURE__*/React.createElement("span", {
      style: {
        color: x.color
      }
    }, x.val % 1 === 0 ? Math.round(x.val) : x.val.toFixed(1), x.unit))));
  })(), !batchMode ? /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "add-log-button",
    onClick: addToLog,
    disabled: mealRegistrationSaving,
    style: {
      ...btn,
      opacity: mealRegistrationSaving ? 0.65 : 1,
      cursor: mealRegistrationSaving ? "wait" : "pointer"
    }
  }, text('logToDiary')) : /*#__PURE__*/React.createElement("button", {
    onClick: addToStaged,
    style: {
      ...btn,
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: "var(--btn-info-text)"
    }
  }, uiText('+ Adicionar à refeição', '+ Add to meal', '+ Agregar a la comida')), manualMealResult && renderPortion(), batchMode && renderStaged(), legacyTransferPanel)));
      }

      // The camera picker owns the scroll area. Recent meals must not push the alert
      // and the gallery fallback below the first viewport.
      if (imageMealOpen && props.cameraPickerVisible) {
        return section === "content" ? imageMealNode : null;
      }
      if (describeMode && !imageMealOpen && !describeResult) {
        return section === "content" ? renderDescription() : null;
      }
      if (props.mobileSearch) {
        if (section !== "content") return null;
        if (addEntry.review) {
          return React.createElement("div", {"data-tray-review": true},
            React.createElement("button", {type:"button", "data-return-search":true,
              onClick:()=>setAddEntry(a=>({...a, review:false}))}, uiText("← Voltar à busca","← Back to search","← Volver a buscar")),
            renderStaged(renderHeader(true)), showSaveTemplateModal && renderSave(), legacyTransferPanel);
        }
        return React.createElement(SearchTray, {model:props, renderSaved, renderPortion, openPortion:openManualMealResult});
      }
      if (section === "header") return renderHeader();
      if (section === "recent") return renderRecentMeals();
      if (section === "content") return renderContent();
      return null;
    }

    return { AddScreen };
  }

  return { createAddScreen };
});
