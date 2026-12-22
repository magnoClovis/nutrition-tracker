/**
 * Controlled Pantry screen for food registration, saved foods, meal templates,
 * supplements, Open Food Facts/autofill actions, and barcode presentation.
 *
 * React, `pickLang` from i18n.js, and `portionLabel` from date-utils.js are
 * injected explicitly. All durable state, CRUD logic, persistence, external
 * services, and scanner orchestration remain owned by NutritionTracker.
 *
 * IMPORTANT: the host supplies a pre-built `scannerVideoElement` carrying the
 * real video ref. This module only places that element in the existing markup.
 * Existing scanner races and limitations therefore remain in the controller.
 *
 * Known preserved peculiarities: Open Food Facts results are stored but not
 * rendered; the required supplement dose is visible; the hidden,
 * orphaned body-composition controls remain in the supplement form.
 *
 * @module PantryScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PantryScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the Pantry screen with explicit presentation dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {function(string,string,string,string): string} dependencies.pickLang Language picker from i18n.js.
   * @param {function(string,string): string} dependencies.portionLabel Unit-label formatter from date-utils.js.
   * @param {function(Object): Object} dependencies.ChoiceField App-local list selector.
   * @param {Object} [dependencies.nativeBarcodePortal] Optional injected native overlay portal.
   * @returns {{PantryScreen: function(Object): Object}} Pantry screen API.
   */
  function createPantryScreen({ React, pickLang, portionLabel, ChoiceField, nativeBarcodePortal = null }) {
    if (!React || typeof React.createElement !== "function"
      || typeof pickLang !== "function" || typeof portionLabel !== "function"
      || typeof ChoiceField !== "function") {
      throw new TypeError("PantryScreen requires React, pickLang, portionLabel, and ChoiceField");
    }
    if (nativeBarcodePortal
      && (typeof nativeBarcodePortal.isActive !== "function"
        || typeof nativeBarcodePortal.render !== "function")) {
      throw new TypeError("nativeBarcodePortal requires isActive and render");
    }

    const nativeScannerFlowClass = "phrona-native-barcode-scanner-flow";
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
    // Restore only the horizontal position, without jumping the page on search clear.
    function revealSelection(row) {
      const current = row?.querySelector('[aria-selected="true"],[aria-pressed="true"]');
      if (!current) return;
      const bounds = row.getBoundingClientRect();
      const item = current.getBoundingClientRect();
      if (item.right > bounds.right) row.scrollLeft += item.right - bounds.right + 4;
      if (item.left < bounds.left) row.scrollLeft -= bounds.left - item.left + 4;
    }

    function sBtn(bg, border, color, extra = {}) {
      return {
        background: bg,
        border: "1px solid " + border,
        color,
        borderRadius: 4,
        padding: "6px 10px",
        fontSize: 14,
        letterSpacing: 1,
        textTransform: "uppercase",
        cursor: "pointer",
        ...extra
      };
    }

    /**
     * Renders the Pantry view using controller-owned data and callbacks.
     *
     * @param {Object} props Controlled Pantry state, derived lists, and event callbacks.
     * @returns {Object} React element tree for the Pantry tab.
     */
    // The editor and the library have independent lookups and lifecycles.
    function DatabaseResults({term, search, render, lang}) {
      const [result, setResult] = React.useState(null);
      const [favorites, setFavorites] = React.useState({});
      // The parent keys this component by term, discarding stale responses.
      async function submit() {
        if (term.length < 2 || result?.pending) return;
        setResult({pending:true});
        try {
          setResult({rows:await search(term)});
        } catch (error) {
          setResult({error:true, status:error?.status});
        }
      }
      const t = (pt,en,es) => pickLang(lang,pt,en,es);
      const rows = result?.rows || [];
      const pending = !!result?.pending;
      const h = React.createElement;
      const message = term.length < 2 ? t("Digite ao menos 2 caracteres.","Type at least 2 characters.","Escribe al menos 2 caracteres.") :
        !result ? "" :
        result.status === 429 ? t("Limite de buscas atingido. Aguarde um minuto.","Search limit reached. Wait a minute.","Límite de búsquedas alcanzado. Espera un minuto.") :
        result.status >= 500 ? t("Base indisponível. Tente mais tarde.","Database unavailable. Try later.","Base no disponible. Inténtalo más tarde.") :
        pending ? t("Buscando na base…","Searching the database…","Buscando en la base…") :
        result?.error ? t("Base indisponível. Confira a conexão.","Database unavailable. Check your connection.","Base no disponible. Comprueba la conexión.") :
        t("Nenhum resultado. Tente o código de barras ou use + → Descrever.","No matches. Try the barcode or describe it with + → Describe.","Sin resultados. Prueba el código de barras o usa + → Describir.");
      return h("section",{className:"pantry-library-panel fr-panel fr-database","aria-busy":pending},
        h("div",{className:"fr-heading"},h("h2",null,t("Base aberta","Open database","Base abierta")),
          result?.rows && h("span",null,rows.length,rows.length===1 ? t(" resultado"," result"," resultado") : t(" resultados"," results"," resultados"))),
        rows.length ? h("div",{className:"fr-list"},rows.map(food =>
          h("div",{key:food.id},render(food,!!favorites[food.id],()=>setFavorites(prev=>({...prev,[food.id]:!prev[food.id]})))))) :
          h("div",{className:"pantry-library-empty",role:"status"},message,
            term.length >= 2 && (!result || result.error) && h("button",{type:"button","data-db-submit":true,onClick:submit},
              result ? t("Tentar novamente","Try again","Reintentar") : t("Buscar na base","Search database","Buscar en la base"))));
    }

    const categoryPositions = new WeakMap();
    // Values saved by the editor stay stable across language changes.
    const families = [
      ["Proteínas","Protein","Proteínas","amber"],
      ["Carboidratos e grãos","Carbs & grains","Carbohidratos y cereales","blue"],
      ["Laticínios","Dairy","Lácteos","plain"],
      ["Frutas e vegetais","Fruit & veg","Frutas y verduras","green"],
      ["Gorduras e óleos","Fats & oils","Grasas y aceites","plain"],
      ["Bebidas","Drinks","Bebidas","blue"],
      ["Lanches","Snacks","Aperitivos","plain"]
    ];
    const familyByName = new Map();
    families.forEach(family => family.slice(0,3).forEach(name => familyByName.set(name.toLowerCase(),family)));
    function categoryKey(value) {
      const raw = typeof value === "string" ? value.trim() : "";
      return familyByName.get(raw.toLowerCase())?.[1] ?? raw;
    }

    function PantryScreen(props) {
      const {
        lang,
        isMobileView,
        text,
        form,
        setForm,
        showMicroForm,
        setShowMicroForm,
        editingId,
        setEditingId,
        editForm,
        setEditForm,
        autoFillLoading,
        foodDbLoading,
        foodDbResults,
        barcodeModalOpen,
        setBarcodeModalOpen,
        barcodeInput,
        setBarcodeInput,
        barcodeLoading,
        barcodeScanning,
        barcodeTorchAvailable,
        barcodeTorchEnabled,
        barcodeMessage,
        setBarcodeMessage,
        scannerVideoElement,
        closeBarcodeModal,
        startBarcodeScanner,
        stopBarcodeScanner,
        toggleBarcodeTorch,
        fetchBarcodeProduct,
        searchFoodDatabase,
        autoFillNutrition,
        pantrySearch,
        setPantrySearch,
        pantryView = "foods",
        setPantryView,
        pantryFilter = "all",
        setPantryFilter,
        pantryCategory = "",
        setPantryCategory,
        pantryItemsOpen,
        setPantryItemsOpen,
        mealTemplatesOpen,
        setMealTemplatesOpen,
        newFoodOpen,
        setNewFoodOpen,
        expandedTemplateIds,
        expandedPantryIds,
        setExpandedPantryIds,
        suppPantryOpen,
        setSuppPantryOpen,
        pantry,
        sortedPantry,
        sortedAllPantry,
        mealTemplates,
        suppPantry,
        suppForm,
        setSuppForm,
        showSuppForm,
        setShowSuppForm,
        weightForm,
        setWeightForm,
        bodyComposition,
        macroFieldsOrdered: MACRO_FIELDS_ORDERED,
        macroFields: MACRO_FIELDS,
        microFields: MICRO_FIELDS,
        allFields: ALL_FIELDS,
        addFood,
        importCSV,
        startEdit,
        saveEdit,
        removeFood,
        addSuppToPantry,
        removeSuppPantry,
        SavedMealCard,
        goals,
        editingTemplateId,
        templateEditDraft,
        mealOptions: MEALS,
        getMealLabel: mealLabel,
        toggleTemplateExpanded,
        appendTemplateToStaged,
        beginTemplateEdit,
        loadTemplate,
        deleteTemplate,
        setTemplateEditDraft,
        updateTemplateDraftItem,
        removeTemplateDraftItem,
        addTemplateDraftItem,
        cancelTemplateEdit,
        saveTemplateEdit
      } = props;
      const uiText = (pt, en, es) => pickLang(lang, pt, en, es);
      const activeView = ["foods", "meals", "supplements", "categories"].includes(pantryView)
        ? pantryView
        : "foods";
      const query = pantrySearch.trim();
      const displayView = query ? "foods" : activeView;
      const matches = query ? props.matchingMeals || [] : [];
      const foodMatchesFilter = food => {
        if (pantryFilter === "favorites") return !!(food.favorite || food.isFavorite);
        if (pantryFilter === "custom") return food.source === "custom" || food.isCustom === true;
        if (pantryFilter === "scanned") return food.source === "scanned" || !!food.barcode;
        return true;
      };
      // Hidden chips must not silently narrow search results. Restore the filter on clear.
      // Empty string opens the grid. Null selects foods without a category.
      const categoryList = displayView === "categories" && pantryCategory !== "";
      const visiblePantry = categoryList ? sortedAllPantry.filter(food => categoryKey(food.category) === (pantryCategory ?? "")) :
        query ? sortedPantry : sortedPantry.filter(foodMatchesFilter);
      if (!pantrySearch.trim() && props.pantryUses?.size) {
        visiblePantry.sort((a,b) => (props.pantryUses.get(b.id) || 0) - (props.pantryUses.get(a.id) || 0));
      }
      const uncategorizedLabel = uiText("Sem categoria", "Uncategorized", "Sin categoría");
      const familyLabel = key => {
        const family = familyByName.get(key.toLowerCase());
        return family ? uiText(...family.slice(0,3)) : key || uncategorizedLabel;
      };
      const categoryCounts = new Map();
      for (const food of sortedAllPantry) {
        const key = categoryKey(food.category);
        categoryCounts.set(key,(categoryCounts.get(key) || 0) + 1);
      }
      const knownCategories = families.map(family => family[1]);
      const otherCategories = [...categoryCounts.keys()].filter(key => key && !knownCategories.includes(key))
        .sort((a,b) => a.localeCompare(b,lang,{sensitivity:"base"}));
      const categoryOptions = [...knownCategories,...otherCategories,""];
      const categoryEntries = categoryOptions.filter(key => categoryCounts.has(key));
      function categoryField(draft,update,id) {
        return React.createElement("div",{className:"pantry-category-field"},
          React.createElement(ChoiceField,{
            id,label:uiText("Categoria","Category","Categoría"),
            value:categoryKey(draft.category),closeLabel:closeChoiceLabel,
            options:categoryOptions.map(value => ({value,label:familyLabel(value)})),
            onChange:category => update(previous => ({...previous,category}))
          }));
      }
      const foodCount = n => n+" "+(n === 1 ? uiText("alimento","food","alimento") : uiText("alimentos","foods","alimentos"));
      function navigateCategory(event, key) {
        const collection = event?.currentTarget.closest(".foods-collection");
        const back = key == null;
        if (collection && !back) {
          const scrollers = [];
          for (let node=collection; node; node=node.parentElement) {
            if (node.scrollHeight > node.clientHeight) scrollers.push([node,node.scrollTop]);
          }
          categoryPositions.set(collection,{scrollers,key});
        }
        setExpandedPantryIds({});
        setPantryCategory(back ? "" : key || null);
        if (!collection) return;
        requestAnimationFrame(() => {
          if (!collection.isConnected) return;
          if (!back) {
            const button = collection.querySelector(".pantry-category-heading button");
            button?.focus({preventScroll:true});
            button?.scrollIntoView({block:"nearest",behavior:"instant"});
            return;
          }
          const saved = categoryPositions.get(collection);
          categoryPositions.delete(collection);
          const tiles = [...collection.querySelectorAll("[data-pantry-category-tile]")];
          const target = tiles.find(tile => tile.dataset.pantryCategoryTile === (saved?.key || uncategorizedLabel)) || tiles[0] ||
            collection.querySelector('[aria-selected="true"]');
          target?.focus({preventScroll:true});
          for (const [node,top] of saved?.scrollers || []) node.scrollTo({top,behavior:"instant"});
        });
      }
      const switchView = nextView => {
        if (typeof props.setExpandedTemplateIds === "function") props.setExpandedTemplateIds({});
        if (typeof setPantryView === "function") setPantryView(nextView);
        if (typeof setPantryCategory === "function") setPantryCategory("");
        setExpandedPantryIds({});
        if (nextView === "foods") setPantryItemsOpen(true);
        if (nextView === "meals") setMealTemplatesOpen(true);
        if (nextView === "supplements") setSuppPantryOpen(true);
      };
      const foodUnitOptions = [
        { value: "g", label: "g" },
        { value: "ml", label: "ml" },
        { value: "un", label: uiText("un", "unit", "ud") }
      ];
      const supplementUnitOptions = [
        { value: "g", label: "g" },
        { value: "mg", label: "mg" },
        { value: "UI", label: uiText("UI", "IU", "UI") },
        { value: "µg", label: "µg" },
        { value: "ml", label: "ml" },
        { value: "un", label: uiText("un", "unit", "ud") },
        { value: "cáps", label: uiText("cáps", "caps", "cáps") }
      ];
      const closeChoiceLabel = uiText("Fechar", "Close", "Cerrar");
      // Intentionally retained as controlled state without visual rendering.
      void foodDbResults;
      function renderSavedMealCard(tmpl, context) {
        return React.createElement(SavedMealCard, {
          key: tmpl.id,
          template: tmpl,
          context,
          goals,
          lang,
          expanded: !!expandedTemplateIds[tmpl.id],
          isMobileView,
          isEditing: editingTemplateId === tmpl.id,
          editDraft: templateEditDraft,
          mealOptions: MEALS,
          pantryFoods: sortedAllPantry,
          getMealLabel: mealLabel,
          onToggleExpanded: toggleTemplateExpanded,
          onAppend: appendTemplateToStaged,
          onEdit: beginTemplateEdit,
          onLoad: loadTemplate,
          onDelete: deleteTemplate,
          onEditDraftChange: setTemplateEditDraft,
          onUpdateItem: updateTemplateDraftItem,
          onRemoveItem: removeTemplateDraftItem,
          onAddItem: addTemplateDraftItem,
          onCancelEdit: cancelTemplateEdit,
          onSaveEdit: saveTemplateEdit
        });
      }

      function renderBarcodeModal(modal) {
        if (!barcodeScanning || !nativeBarcodePortal?.isActive()) return modal;
        return nativeBarcodePortal.render(React.cloneElement(modal, {
          className: `${modal.props.className} ${nativeScannerFlowClass}`
        }));
      }

      function renderLookup() {
        return barcodeModalOpen && renderBarcodeModal(/*#__PURE__*/React.createElement("div", {
    className: "phrona-barcode-modal",
    style: {
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      padding: 12,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "phrona-barcode-modal-header",
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--text2)",
      fontWeight: 600
    }
  }, uiText("Buscar por código de barras", "Barcode lookup", "Buscar por código de barras")), /*#__PURE__*/React.createElement("button", {
    "aria-label": uiText("Fechar leitor", "Close scanner", "Cerrar lector"),
    onClick: closeBarcodeModal,
    style: {
      background: "none",
      border: "none",
      color: "var(--muted)",
      cursor: "pointer",
      fontSize: 18
    }
  }, "\xD7")), scannerVideoElement, /*#__PURE__*/React.createElement("button", {
    className: "phrona-barcode-camera-button",
    onClick: barcodeScanning ? stopBarcodeScanner : startBarcodeScanner,
    disabled: barcodeLoading,
    style: {
      ...sBtn(barcodeScanning ? "var(--btn-warn)" : "var(--btn-ok)", barcodeScanning ? "var(--btn-warn-border)" : "var(--btn-ok-border)", barcodeScanning ? "var(--btn-warn-text)" : "var(--btn-ok-text)"),
      width: "100%",
      marginBottom: 8
    }
  }, barcodeScanning ? uiText("Parar câmera", "Stop camera", "Detener cámara") : uiText("Usar câmera", "Use camera", "Usar cámara")), barcodeScanning && barcodeTorchAvailable && /*#__PURE__*/React.createElement("button", {
    className: "phrona-barcode-torch-button",
    onClick: toggleBarcodeTorch,
    style: {
      ...sBtn("var(--btn-info)", "var(--btn-info-border)", "var(--btn-info-text)"),
      width: "100%",
      marginBottom: 8
    }
  }, barcodeTorchEnabled ? uiText("Desligar lanterna", "Turn flashlight off", "Apagar linterna") : uiText("Ligar lanterna", "Turn flashlight on", "Encender linterna")), /*#__PURE__*/React.createElement("div", {
    className: "phrona-barcode-manual-controls",
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: barcodeInput,
    onChange: e => setBarcodeInput(e.target.value.replace(/\D/g, "")),
    inputMode: "numeric",
    "aria-label": uiText("Número do código", "Barcode number", "Número del código"),
    placeholder: uiText("Número do código", "Barcode number", "Número del código"),
    style: {
      ...inp,
      flex: 1,
      marginTop: 0
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => fetchBarcodeProduct(),
    disabled: barcodeLoading,
    style: {
      ...sBtn("var(--btn-teal)", "var(--btn-teal-border)", "var(--btn-teal-text)"),
      minWidth: 86
    }
  }, barcodeLoading ? uiText("Buscando", "Searching", "Buscando") : uiText("Buscar", "Search", "Buscar"))), barcodeMessage && /*#__PURE__*/React.createElement("div", {
    className: "phrona-barcode-message", role: "status",
    style: {
      marginTop: 8,
      fontSize: 12,
      color: "var(--muted)",
      lineHeight: 1.45
    }
  }, barcodeMessage)));
      }

      function renderFoodEditor() {
        const lookupFirst = props.editorOnly && barcodeModalOpen;
        return newFoodOpen && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      width: "100%",
      maxWidth: "100%",
      maxHeight: "none",
      overflowY: "visible",
      margin: "0 0 18px",
      transform: "none",
      background: "var(--surface)",
      border: "1px solid var(--border2)",
      borderRadius: 10,
      boxShadow: "0 12px 32px rgba(0,0,0,0.10)",
      padding: isMobileView ? "14px 14px 18px" : "18px 20px 22px",
      boxSizing: "border-box",
      animation: "softIn 220ms ease-out both"
    }
  }, lookupFirst && React.createElement("div", {"data-diary-barcode": true}, renderLookup()),
  /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      marginBottom: 16,
      paddingBottom: 12,
      borderBottom: "1px solid var(--border3)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: "var(--muted)",
      marginBottom: 3
    }
  }, uiText("Novo alimento", "New food", "Nuevo alimento")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--text3)"
    }
  }, uiText("Cadastre macros para reutilizar nas refeições.", "Save food macros to reuse in meals.", "Guarda macros para reutilizarlos en comidas."))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setNewFoodOpen(false),
    style: {
      background: "var(--btn-inactive)",
      border: "1px solid var(--btn-inactive-border)",
      color: "var(--muted)",
      borderRadius: 999,
      width: 34,
      height: 34,
      cursor: "pointer",
      fontSize: 18,
      lineHeight: "30px"
    }
  }, "\xD7")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, text('foodName')), /*#__PURE__*/React.createElement("input", {
    "data-food-name": true,
    value: form.name,
    onChange: e => setForm(f => ({
      ...f,
      name: e.target.value
    })),
    placeholder: text('foodNamePh'),
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      width: isMobileView ? 112 : 130
    }
  }, /*#__PURE__*/React.createElement(ChoiceField, {
    id: "pantry-food-unit",
    label: text('unit'),
    value: form.unit,
    options: foodUnitOptions,
    closeLabel: closeChoiceLabel,
    onChange: value => setForm(f => ({
      ...f,
      unit: value,
      unitWeightG: value === "un" ? f.unitWeightG : ""
    }))
  }))), categoryField(form,setForm,"pantry-food-category"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: form.unit === "un" ? "var(--btn-ok)" : "var(--surface)",
      border: "1px solid " + (form.unit === "un" ? "var(--btn-ok-border)" : "var(--border2)"),
      borderRadius: 8,
      padding: "10px 12px",
      marginBottom: 8,
      display: "grid",
      gridTemplateColumns: isMobileView ? "1fr" : "1fr auto",
      gap: 10,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: form.unit === "un" ? "var(--btn-ok-text)" : "var(--text2)",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 3
    }
  }, uiText("Cadastrar por unidade", "Register by unit", "Registrar por unidad")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--muted)",
      lineHeight: 1.4
    }
  }, uiText(
    "Use para pães, barras, bolachas e itens parecidos quando a tabela informa valores por 100g e você sabe o peso médio da unidade.",
    "Use this for breads, bars, cookies and similar items when the label gives values per 100g and you know the average unit weight.",
    "Úsalo para panes, barras, galletas y alimentos similares cuando la etiqueta informa valores por 100g y sabes el peso medio de cada unidad."
  ))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setForm(f => ({...f, unit: "un"})),
    style: sBtn(form.unit === "un" ? "transparent" : "var(--btn-info)", form.unit === "un" ? "var(--btn-ok-border)" : "var(--btn-info-border)", form.unit === "un" ? "var(--btn-ok-text)" : "var(--btn-info-text)")
  }, form.unit === "un" ? uiText("Ativo", "Active", "Activo") : uiText("Usar unidades", "Use units", "Usar unidades"))), !lookupFirst && /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "barcode-scan-button",
    onClick: () => {
      setBarcodeModalOpen(true);
      setBarcodeMessage("");
    },
    style: {
      width: "100%",
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      padding: "9px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      marginBottom: 8
    }
  }, uiText("Ler código de barras", "Scan barcode", "Leer código de barras")), !lookupFirst && renderLookup(), /*#__PURE__*/React.createElement("button", {
    id: "food-action-db", "data-food-action": "db",
    onClick: searchFoodDatabase,
    disabled: foodDbLoading,
    style: {
      width: "100%",
      background: "var(--btn-teal)",
      border: "1px solid var(--btn-teal-border)",
      color: foodDbLoading ? "var(--muted)" : "var(--btn-teal-text)",
      padding: "9px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: foodDbLoading ? "default" : "pointer",
      fontFamily: "inherit",
      marginBottom: 8
    }
  }, foodDbLoading
    ? uiText("Buscando na base...", "Searching database...", "Buscando en la base...")
    : uiText("Buscar na base nutricional", "Search nutrition database", "Buscar en la base nutricional")), /*#__PURE__*/React.createElement("button", {
    id: "food-action-ai", "data-food-action": "ai",
    onClick: autoFillNutrition,
    disabled: autoFillLoading,
    style: {
      width: "100%",
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: autoFillLoading ? "var(--muted)" : "var(--btn-info-text)",
      padding: "9px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: autoFillLoading ? "default" : "pointer",
      fontFamily: "inherit",
      marginBottom: 10
    }
  }, autoFillLoading ? uiText("Buscando...", "Searching...", "Buscando...") : text('autofillBtn')), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      marginBottom: 8,
      marginTop: 12
    }
  }, text('macros') + ' (' + (form.unit === 'un' && parseFloat(form.unitWeightG||'0') > 0 ? uiText('por 100g \u2192 por unidade', 'per 100g \u2192 per unit', 'por 100g \u2192 por unidad') : portionLabel(form.unit, lang)) + ')' + ((form.unit === 'g' || form.unit === 'ml') && parseFloat(form.portionSize||'100') !== 100 ? ' \u2192 base 100' + form.unit : ''), " "),
  /* Porção base é só para g e ml */
  (form.unit === 'g' || form.unit === 'ml') && /*#__PURE__*/React.createElement("div", {
    style: { marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10,
      background: 'var(--bg)', borderRadius: 8, padding: '8px 12px', border: '1px solid var(--border2)' }
  },
    /*#__PURE__*/React.createElement("span", { style: { fontSize: 14, color: 'var(--text2)', flex: 1 } },
      uiText('Valores para uma porção de:', 'Values for a portion of:', 'Valores para una porción de:')
    ),
    /*#__PURE__*/React.createElement("input", {
      type: 'number', min: 1, max: 2000,
      value: form.portionSize,
      onChange: e => setForm(ff => ({ ...ff, portionSize: e.target.value })),
      style: { ...inp, width: 70, marginBottom: 0, textAlign: 'center' }
    }),
    /*#__PURE__*/React.createElement("span", { style: { fontSize: 14, color: 'var(--text2)' } }, form.unit)
  ),
  form.unit === 'un' && /*#__PURE__*/React.createElement("div", {
    style: { marginBottom: 10, display: 'grid', gridTemplateColumns: isMobileView ? '1fr' : '1fr 120px',
      gap: 10, alignItems: 'end', background: 'var(--bg)', borderRadius: 8,
      padding: '8px 12px', border: '1px solid var(--border2)' }
  },
    /*#__PURE__*/React.createElement("div", null,
      /*#__PURE__*/React.createElement("div", { style: { fontSize: 14, color: 'var(--text2)', lineHeight: 1.35 } },
        uiText('Opcional: peso médio da unidade', 'Optional: average unit weight', 'Opcional: peso medio de la unidad')
      ),
      /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: 'var(--muted)', lineHeight: 1.35, marginTop: 2 } },
        uiText(
          'Preencha apenas quando os valores acima estiverem por 100g. O app salvará o alimento como 1 unidade.',
          'Fill this only when the label values above are per 100g. The app will save the food as one unit.',
          'Rellena esto solo cuando los valores anteriores estén por 100g. La app guardará el alimento como 1 unidad.'
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", null,
      /*#__PURE__*/React.createElement("input", {
        type: 'number', min: 1, step: '0.1',
        value: form.unitWeightG || '',
        onChange: e => setForm(ff => ({ ...ff, unitWeightG: e.target.value })),
        placeholder: '25',
        style: { ...inp, marginTop: 0, textAlign: 'center' }
      }),
      /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginTop: 3 } }, 'g/un')
    )
  ),
  /*#__PURE__*/React.createElement("div", {
    style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }
  }, MACRO_FIELDS_ORDERED.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.key,
    style: { flex: "1 1 calc(50% - 4px)", minWidth: 120 }
  }, /*#__PURE__*/React.createElement("label", {
    style: Object.assign({}, lbl, { color: f.required ? "var(--text-primary)" : "var(--text-secondary)" },
      f.sub ? { paddingLeft: 8, borderLeft: "2px solid var(--border2)", display: "block" } : {})
  }, f.sub ? "\u21B3 " + f.label : f.label, f.required ? " *" : ""), /*#__PURE__*/React.createElement("input", {
    type: "number", value: form[f.key],
    onChange: e => setForm(ff => ({ ...ff, [f.key]: e.target.value })),
    placeholder: f.unit, style: inp
  })))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowMicroForm(m => !m),
    style: {
      background: "none",
      border: "1px solid var(--border2)",
      color: "var(--muted)",
      width: "100%",
      padding: "7px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: "pointer",
      marginBottom: 8
    }
  }, showMicroForm ? text('hideMicro') : text('showMicro')), showMicroForm && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      marginBottom: 10
    }
  }, MICRO_FIELDS.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.key,
    style: {
      flex: "1 1 calc(50% - 4px)",
      minWidth: 120
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      ...lbl,
      color: "var(--dim)"
    }
  }, f.label, " (", f.unit, ")"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: form[f.key],
    onChange: e => setForm(ff => ({
      ...ff,
      [f.key]: e.target.value
    })),
    placeholder: f.unit,
    style: inp
  })))), /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "pantry-save-button",
    onClick: addFood,
    style: btn
  }, text('savePantry')), !props.editorOnly && importCSV && !form.name && React.createElement("details", {style: {marginTop: 16}},
    React.createElement("summary", null, uiText("Importar alimentos por CSV", "Import foods from CSV", "Importar alimentos por CSV")),
    React.createElement("label", null, uiText("Colunas mínimas: ", "Required columns: ", "Columnas mínimas: "),
      "name,unit,kcal100,protein100 (g, ml, un)",
      React.createElement("input", {type: "file", accept: ".csv", onChange: importCSV, style: {maxWidth: "100%"}})
    )));
      }
      if (props.editorOnly) return renderFoodEditor();

      const h = React.createElement;
      const icon = (path, size = 20) => h("svg", {
        "aria-hidden": true, width: size, height: size, viewBox: "0 0 24 24",
        fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round"
      }, h("path", {d:path}));
      function changeQuery(value) {
        setExpandedPantryIds({});
        props.setExpandedTemplateIds?.({});
        setPantrySearch(value);
      }
      function renderLibraryMeal(meal) {
        const id = "meal:"+meal.id;
        if (editingTemplateId === meal.id) {
          return h("div",{key:id,className:"fr-meal-editor"},renderSavedMealCard(meal,"pantry"));
        }
        // Keep full precision until the displayed portion has been applied.
        const items = props.templateEntries(meal);
        const total = key => items.reduce((sum,item) => sum + Number(item[key] ?? 0), 0);
        return h("div",{key:id,className:"fr-slot"},renderFoodRow({
          id, name:meal.name, unit:"un", favorite:meal.favorite,
          kcal100:total("kcal"), protein100:total("protein"), fat100:total("fat"), carbs100:total("carbs")
        },{meal,count:items.length,ingredients:items.map(item=>item.name).join(", ")}));
      }
      function renderDatabaseFood(food, starred, toggle) {
        const saved = pantry.find(item=>item.databaseId===food.id || item.id===food.id);
        return renderFoodRow(food,{external:true,saved,starred,toggle});
      }
      function lastTaken(supp) {
        const normalizeUnit = unit => unit === "IU" ? "UI" : unit;
        const matches = item => item.name === supp.name && normalizeUnit(item.unit) === normalizeUnit(supp.unit);
        if (suppPantry.filter(matches).length > 1) return uiText("histórico ambíguo","ambiguous history","historial ambiguo");
        const latest = (props.suppLog || []).filter(matches).map(item => item.time || "").sort().pop();
        if (latest != null) return uiText("tomado hoje","taken today","tomado hoy")+" "+latest;
        if (!props.suppHistory) return uiText("consultando…","checking…","consultando…");
        const date = props.suppHistory.dates.get(supp.id);
        if (!date) return props.suppHistory.complete ? uiText("nunca tomado","never taken","nunca tomado") :
          uiText("histórico parcial","partial history","historial parcial");
        const elapsed = (Date.parse(props.today) - Date.parse(date))/86400000;
        const day = elapsed === 1 ? uiText("ontem","yesterday","ayer") :
          new Date(date).toLocaleDateString(lang,{timeZone:"UTC",...(elapsed < 7 ? {weekday:"short"} : {dateStyle:"short"})});
        return uiText("última dose ","last taken ","última dosis ")+day;
      }
      function renderLibrarySupplement(supp) {
        const unit = supplementUnitOptions.find(option => option.value === (supp.unit === "IU" ? "UI" : supp.unit))?.label || supp.unit;
        const dose = n => (Number(supp.dose)*n).toLocaleString(lang,{maximumSignificantDigits:15})+" "+unit;
        const id = "supp:"+supp.id;
        // Supplement entries contribute zero to the Diary's meal totals.
        return h(React.Fragment,{key:id},renderFoodRow({
          id,name:supp.name,unit:"un",favorite:supp.favorite,kcal100:0,protein100:0,carbs100:0,fat100:0
        },{supp,dose}));
      }
      function renderFoodRow(food, {external=false,saved,starred,toggle,meal,count,ingredients,supp,dose}={}) {
        const {id, name, unit} = food;
        const open = Object.prototype.hasOwnProperty.call(expandedPantryIds, id);
        const base = unit === "un" ? 1 : 100;
        const portion = Number(food.portionSize);
        const initial = portion > 0 && Number.isFinite(portion) ? portion : base;
        const qty = open ? expandedPantryIds[id] : initial;
        const step = unit === "g" ? (initial <= 20 ? 5 : 10) : 1;
        const change = delta => setExpandedPantryIds(prev => ({
          [id]: Math.max(Math.min(initial, step), +((prev[id] ?? initial) + delta).toFixed(4))
        }));
        const local = saved || food;
        const favorite = external && !saved ? starred : !!(local.favorite || local.isFavorite);
        const scanned = food.source === "scanned" || !!food.barcode;
        const badge = meal ? count + (count===1 ? uiText(" item"," item"," elemento") : uiText(" itens"," items"," elementos")) :
          external || food.source==="database" ? uiText("Base","Database","Base") : scanned ? uiText("Escaneado","Scanned","Escaneado") :
          food.source === "custom" || food.isCustom ? uiText("Personalizado","Custom","Personalizado") : "";
        const keys = ["kcal100","protein100","carbs100","fat100"];
        const labels = ["kcal",uiText("proteína","protein","proteína"),uiText("carboidratos","carbs","carbohidratos"),uiText("gordura","fat","grasa")];
        const value = (key, amount, digits = 0) => {
          const n = food[key];
          if (n == null || n === "" || !Number.isFinite(Number(n))) return "—";
          return (Number(n) * amount / base).toLocaleString(lang, {maximumFractionDigits:digits, useGrouping:false});
        };
        const amount = n => n.toLocaleString(lang,{maximumFractionDigits:4}) + " " +
          (supp ? (n === 1 ? uiText("dose","dose","dosis") : uiText("doses","doses","dosis")) : meal ? (n === 1 ? uiText("refeição","meal","comida") : uiText("refeições","meals","comidas")) : unit);
        const edit = () => {
          setExpandedPantryIds({});
          if (supp) {
            setSuppForm({...supp,unit:supp.unit === "IU" ? "UI" : supp.unit,notes:supp.notes || "",dose:String(supp.dose)});
            setSuppPantryOpen(true);
            setShowSuppForm(true);
          } else if (meal) beginTemplateEdit(meal);
          else startEdit(food);
        };
        const editText = uiText("Editar","Edit","Editar");
        const group = String(food.category || "").toLowerCase();
        const vegetable = /veget|hortal|verdura|fruit|fruta|legume/.test(group);
        const grain = /grain|grão|grano|cereal/.test(group) || food.carbs100 > (food.protein100 ?? 0);
        const foodIcon = supp ? "M4 13 13 4a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7-7ZM8.5 8.5l7 7" : meal ? "M3 10h18a9 9 0 0 1-18 0ZM8 21h8M9 7l2-4M14 7l4-5" : /dairy|leite|lácteo|milk/.test(group) ? "M9 3h6M10 3v5l-3 5v8h10v-8l-3-5V3M7 14h10" :
          vegetable ? "M4 20 15 9M6 17C1 7 11 5 20 3c0 11-2 19-14 14Z" :
          grain ? "M4 20 16 8M16 8q-1-5 5-6 0 6-5 6ZM12 12Q7 11 9 5q5 3 3 7Zm0 0q1 5 7 3-3-5-7-3ZM8 16q-5-1-4-7 5 3 4 7Zm0 0q1 5 7 3-3-5-7-3Z" :
          food.protein100 > 0 ? "M9 15C4 8 14 0 19 5s-3 15-10 10ZM9 15l-4 3c-3-1-3 4 0 3 1 3 5 0 2-2l3-3" :
          "M4 8h16a8 8 0 0 1-16 0ZM8 18h8";
        const nutrient = i => h("span",{className:"fr-stat fr-n"+i},
          h("strong",null,value(keys[i],initial),i ? " g" : ""),h("small",null,labels[i]));
        const extra = open && ALL_FIELDS.filter(field => !keys.includes(field.key) && food[field.key] != null && food[field.key] !== "");
        return h("div",{"data-pantry-food":"true",className:"fr" + (open ? " fr-open" : "")},
          h("div",{className:"fr-top"},
            h("button",{type:"button",className:"fr-toggle"+(!isMobileView && (external || meal || supp) ? " fr-with-arrow" : ""),"aria-expanded":open,
              onClick:() => {
                if(query) props.setExpandedTemplateIds?.({});
                setExpandedPantryIds(open ? {} : {[id]:initial});
              }},
              !isMobileView && h("span",{className:"fr-icon"},icon(foodIcon)),
              h("span",{className:"fr-copy"},
                h("span",{className:"fr-name"},h("span",{title:name},name),
                  favorite && h("span",{className:"fr-star","aria-label":uiText("Favorito","Favorite","Favorito")},"★"),
                  badge && h("span",{className:external || food.source==="database" ? "fr-badge fr-db" : scanned || meal ? "fr-badge scanned" : "fr-badge"},badge)),
                supp ? h("span",{className:"fr-line"},dose(1)," · ",lastTaken(supp)) :
                isMobileView ? h("span",{className:"fr-line"},keys.map((key,i) =>
                  h("span",{key,className:"fr-n"+i,"aria-label":labels[i]+" "+value(key,initial)},
                    i ? ["","P ","C ",lang === "en" ? "F " : "G "][i]+value(key,initial) : value(key,initial)+" kcal"))) :
                  meal ? h("small",{className:"fr-ingredients",title:ingredients},ingredients) :
                  h("small",null,uiText("Porção padrão","Default portion","Porción estándar")," · ",amount(initial))),
              isMobileView || supp ? icon("M6 9l6 6 6-6",18) : h(React.Fragment,null,nutrient(0),
                nutrient(grain && !vegetable ? 2 : 1),nutrient(3),
                (external || meal || supp) && h("span",{className:"fr-arrow"},icon("M6 9l6 6 6-6",18)))),
            !isMobileView && !external && !meal && !supp && (
              h("button",{type:"button",className:"fr-edit","aria-label":editText+" "+name,onClick:edit},
              icon("M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1Z M14 6l4 4",18)))),
          open && h("div",{className:"fr-reveal"},h("div",null,h("div",{className:"fr-body"},
            meal && ingredients && h("div",{className:"fr-note fr-composition"},
              h("strong",null,uiText("Ingredientes","Ingredients","Ingredientes")), " · ", ingredients),
            h("div",{className:"fr-step"},uiText("Porção","Portion","Porción"),
              h("span",null,
                h("button",{type:"button","aria-label":uiText("Menos","Less","Menos"),disabled:qty<=Math.min(initial,step),onClick:()=>change(-step)},"−"),
                h("output",null,amount(qty)),
                h("button",{type:"button","aria-label":uiText("Mais","More","Más"),onClick:()=>change(step)},"+"))),
            h("div",{className:"fr-tiles","aria-live":"polite"},keys.map((key,i) =>
              h("div",{key,className:"fr-n"+i},value(key,qty),h("small",null,(i===2 && lang!=="en" ? "carb." : labels[i])+(i ? " g" : ""))))),
            supp?.notes && h("div",{className:"fr-note"},supp.notes),
            extra.length > 0 && h("details",null,h("summary",null,uiText("Outros nutrientes","Other nutrients","Otros nutrientes")),
              extra.map(field => h("div",{key:field.key},field.label," ",value(field.key,qty,2),field.unit))),
            h("div",{className:"fr-actions"},
              h("button",{type:"button","aria-pressed":favorite,onClick:()=>{
                if (favorite && pantryFilter === "favorites" && !pantrySearch.trim()) setExpandedPantryIds({});
                if (supp) props.toggleSuppFavorite(supp.id);
                else if (meal) props.toggleMealFavorite(meal.id);
                else if (external && !saved) toggle();
                else props.toggleFoodFavorite(local.id);
              }},favorite ? "★ " : "☆ ",uiText("Favorito","Favorite","Favorito")),
              external && !saved && h("button",{type:"button",className:"fr-save",onClick:()=>props.saveDatabaseFood(food,favorite)},
                uiText("Salvar nos meus alimentos","Save to my foods","Guardar en mis alimentos")),
              !external && h("button",{type:"button",onClick:edit},editText),
              !external && h("button",{type:"button",className:"fr-delete",onClick:()=>supp ? removeSuppPantry(supp.id) : meal ? deleteTemplate(meal.id) : removeFood(id)},uiText(meal ? "Apagar" : "Excluir","Delete","Eliminar"))),
            supp ? h("button",{type:"button",className:"fr-add",
              disabled:!(Number(supp.dose)>0 && Number.isFinite(Number(supp.dose)*qty)),
              onClick:()=>{
                props.logSupp(supp.id,Number((Number(supp.dose)*qty).toPrecision(15)));
                setExpandedPantryIds({});
              }},uiText("Registrar dose de "+dose(qty),"Log "+dose(qty)+" dose","Registrar dosis de "+dose(qty)),
              props.isToday === false && uiText(" · hoje"," · today"," · hoy")) :
            h("button",{type:"button",className:"fr-add",disabled:props.pantrySaving || !!(meal && !count),
              onClick:()=>meal ? props.registerSavedMeal(meal,qty) : props.registerPantryFood(saved ? {...food,id:saved.id} : food,qty)},uiText("Adicionar a ","Add to ","Añadir a "),props.pantryMealLabel)
          ))));
      }
      const barcode = h("button", {
        type:"button", className:"pantry-library-barcode-button",
        "aria-label":uiText("Ler código de barras","Scan barcode","Escanear código de barras"),
        onClick: () => { setNewFoodOpen(true); setBarcodeModalOpen(true); setBarcodeMessage(""); }
      }, isMobileView ? icon("M4 6v12M7.5 6v12M11 6v12M14 6v12M17.5 6v12M20 6v12") :
        h(React.Fragment,null,icon("M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M4 12h16"),
          uiText("Código de barras","Barcode","Código de barras")));
      const searchLabel = uiText("Buscar seus alimentos e a base","Search your foods and the database","Buscar tus alimentos y la base");
      const toolbar = h("div", {className:"foods-toolbar"},
        h("div", {className:"pantry-library-search" + (pantrySearch.trim() ? " is-active" : "")},
          icon("M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M20 20l-4.2-4.2",isMobileView ? 18 : 24),
          h("input", {value:pantrySearch, onChange:e => changeQuery(e.target.value), enterKeyHint:"search",
            onKeyDown:e=>{
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              e.currentTarget.closest("[data-pantry-search-mode]")?.querySelector("[data-db-submit]")?.click();
            },
            placeholder:isMobileView ? uiText("Buscar alimentos e na base","Search foods and database","Buscar alimentos y en la base") : uiText("Buscar alimentos salvos","Search saved foods","Buscar alimentos guardados"),
            "aria-label":searchLabel}),
          pantrySearch && h("button", {type:"button", className:"pantry-library-search-clear",
            onClick:e => { e.currentTarget.previousElementSibling.focus(); changeQuery(""); },
            "aria-label":uiText("Limpar busca","Clear search","Borrar búsqueda")}, icon("M6 6l12 12M18 6L6 18",16)),
          isMobileView && barcode),
        !isMobileView && barcode,
        !isMobileView && props.libraryHeader && h("button", {type:"button", className:"pantry-library-new-button",
          "aria-expanded":!!newFoodOpen, onClick:() => setNewFoodOpen(open => !open)},
          newFoodOpen ? uiText("Fechar","Close","Cerrar") : h(React.Fragment,null, icon("M12 5v14M5 12h14"),
            uiText("Novo alimento","New food","Nuevo alimento"))));

      function shortcuts() {
        const quick = (kind, path, title, hint) => h("button", {type:"button", className:"foods-quick",
          onClick: e => {
            const screen = e.currentTarget.closest("[data-screen]");
            setNewFoodOpen(true);
            requestAnimationFrame(() => {
              const input = screen.querySelector("[data-food-name]");
              if (!input) return;
              input.focus();
              const action = screen.querySelector("[data-food-action=" + kind + "]");
              if (action) {
                if (input.value.trim()) action.focus();
                else input.setAttribute("aria-describedby", action.id);
                action.scrollIntoView({block:"nearest"});
              }
            });
          }
        }, icon(path), h("span",null,h("strong",null,title),h("small",null,hint)),icon("M9 6l6 6-6 6"));
        const savedMeals = mealTemplates.slice(0,2).map(meal => {
          const entries = props.templateEntries(meal).filter(Boolean);
          const kcal = props.templateTotals(meal).kcal;
          return h("div",{key:meal.id,className:"foods-preview"},h("div",null,h("strong",null,meal.name),
            h("small",null,entries.map(item => item.name).join(", "))),
            Number.isFinite(kcal) && h("span",null,Math.round(kcal)," kcal"));
        });
        return h(React.Fragment,null,
          h("aside",{className:"foods-rail"},
            h("section",null,h("h2",null,uiText("Ações rápidas","Quick actions","Acciones rápidas")),
              h("p",null,uiText("Escolha como adicionar à sua biblioteca.","Choose how to add to your library.","Elige cómo añadir a tu biblioteca.")),
              quick("ai","M10 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM19 2v6m-3-3h6",uiText("Preencher com IA","Fill with AI","Completar con IA"),uiText("Informe o nome e revise os valores","Enter a name and review values","Escribe el nombre y revisa los valores")),
              quick("db","M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",uiText("Base nutricional","Nutrition database","Base nutricional"),uiText("Buscar dados de referência","Search reference data","Buscar datos de referencia"))),
            h("section",null,h("h2",null,uiText("Refeições salvas","Saved meals","Comidas guardadas")),
              savedMeals.length ? savedMeals : h("p",null,uiText("Nenhuma refeição salva.","No saved meals.","No hay comidas guardadas.")))),
          h("aside",{className:"foods-wide"},h("h2",null,uiText("Suplementos","Supplements","Suplementos")),
            suppPantry.length ? suppPantry.slice(0,3).map(s => h("div",{key:s.id,className:"foods-preview"},
              h("strong",null,s.name),h("span",null,s.dose," ",s.unit))) :
              h("p",null,uiText("Nenhum suplemento salvo.","No saved supplements.","No hay suplementos guardados."))));
      }

      return /*#__PURE__*/React.createElement("div", {
    "data-screen": "despensa",
    className: "pantry-library-screen",
    "data-pantry-view": displayView,
    "data-pantry-search-mode": pantrySearch.trim() ? "true" : "false"
  }, !props.libraryHeader && /*#__PURE__*/React.createElement("header", {
    className: "pantry-library-header"
  }, /*#__PURE__*/React.createElement("div", null, !props.titleInHeader && /*#__PURE__*/React.createElement("h1", {
    className: "pantry-library-title"
  }, uiText("Alimentos", "Foods", "Alimentos")), /*#__PURE__*/React.createElement("p", {
    className: "pantry-library-summary"
  }, uiText(
    `${pantry.length} ${pantry.length === 1 ? "alimento" : "alimentos"} · ${mealTemplates.length} ${mealTemplates.length === 1 ? "refeição" : "refeições"} · ${suppPantry.length} ${suppPantry.length === 1 ? "suplemento" : "suplementos"}`,
    `${pantry.length} ${pantry.length === 1 ? "food" : "foods"} · ${mealTemplates.length} ${mealTemplates.length === 1 ? "meal" : "meals"} · ${suppPantry.length} ${suppPantry.length === 1 ? "supplement" : "supplements"}`,
    `${pantry.length} ${pantry.length === 1 ? "alimento" : "alimentos"} · ${mealTemplates.length} ${mealTemplates.length === 1 ? "comida" : "comidas"} · ${suppPantry.length} ${suppPantry.length === 1 ? "suplemento" : "suplementos"}`
  ))), /*#__PURE__*/React.createElement("button", {
    className: "pantry-library-new-button",
    onClick: () => setNewFoodOpen(v => !v),
    "aria-expanded": !!newFoodOpen
  }, newFoodOpen ? uiText("Fechar", "Close", "Cerrar") : uiText("+ Novo", "+ New", "+ Nuevo"))), toolbar, renderFoodEditor(),
  h("div", {className:"foods-workspace"}, h("div", {className:"foods-collection"},
  !pantrySearch.trim() && /*#__PURE__*/React.createElement("div", {
    className: "pantry-library-tabs",
    role: "tablist",
    ref: revealSelection,
    onKeyDown: e => {
      const tabs = Array.from(e.currentTarget.children);
      const index = tabs.indexOf(e.target);
      const next = {ArrowRight:(index+1)%tabs.length, ArrowLeft:(index+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[e.key];
      if (!Number.isInteger(next)) return;
      e.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    },
    "aria-label": uiText("Seções de alimentos", "Food sections", "Secciones de alimentos")
  }, [
    ["foods", uiText("Alimentos", "Foods", "Alimentos")],
    ["meals", uiText("Refeições", "Meals", "Comidas")],
    ["supplements", uiText("Suplementos", "Supps", "Supl.")],
    ["categories", uiText("Categorias", "Categories", "Categorías")]
  ].map(([viewId, label]) => /*#__PURE__*/React.createElement("button", {
    key: viewId,
    type: "button",
    role: "tab",
    "data-library-view": viewId,
    tabIndex: activeView === viewId ? 0 : -1,
    "aria-selected": activeView === viewId,
    className: activeView === viewId ? "is-active" : "",
    onClick: e => {
      if (e) e.currentTarget.scrollIntoView({block:"nearest", inline:"nearest"});
      switchView(viewId);
    }
  }, label))), !pantrySearch.trim() && activeView === "foods" && /*#__PURE__*/React.createElement("div", {
    className: "pantry-library-filters",
    ref: revealSelection,
    "aria-label": uiText("Filtros de alimentos", "Food filters", "Filtros de alimentos")
  }, [
    ["all", uiText("Todos", "All", "Todos")],
    ["favorites", uiText("★ Favoritos", "★ Favorites", "★ Favoritos")],
    ["custom", uiText("Personalizados", "Custom", "Personalizados")],
    ["scanned", uiText("Escaneados", "Scanned", "Escaneados")]
  ].map(([filterId, label]) => /*#__PURE__*/React.createElement("button", {
    key: filterId,
    type: "button",
    "data-pantry-filter": filterId,
    "aria-pressed": pantryFilter === filterId,
    className: pantryFilter === filterId ? "is-active" : "",
    onClick: e => {
      if (e) e.currentTarget.scrollIntoView({block:"nearest", inline:"nearest"});
      setExpandedPantryIds({});
      if (typeof setPantryFilter === "function") setPantryFilter(filterId);
    }
  }, label))), newFoodOpen && /*#__PURE__*/React.createElement("div", {
    onClick: () => setNewFoodOpen(false),
    style: {
      display: "none"
    }
  }), displayView === "categories" && !categoryList && h("section",{
    className:"pantry-library-panel fr-panel fr-categories","data-pantry-categories":true
  },h("div",{className:"fr-heading"},
      h("h2",null,categoryEntries.length+" ",categoryEntries.length === 1 ?
        uiText("categoria","category","categoría") : uiText("categorias","categories","categorías")),
      categoryEntries.length > 0 && h("span",null,isMobileView ? uiText("Toque para ver os alimentos","Tap to see its foods","Toca para ver sus alimentos") :
        uiText("Selecione para ver os alimentos","Select to see its foods","Selecciona para ver sus alimentos"))),
    categoryEntries.length ? h("div",{className:"pantry-category-grid",lang},categoryEntries.map(key =>
      h("button",{key,type:"button","data-pantry-category-tile":key || uncategorizedLabel,
        "data-tint":familyByName.get(key.toLowerCase())?.[3] || "plain",
        onClick:event=>navigateCategory(event,key)},
        h("strong",null,familyLabel(key)),h("span",null,foodCount(categoryCounts.get(key)))))) :
      h("div",{className:"pantry-library-empty"},uiText("Nenhuma categoria ainda.","No categories yet.","Aún no hay categorías."))),
  (displayView === "foods" || categoryList) && h("div",{
    "data-tutorial":categoryList ? undefined : "pantry-saved-foods",
    "data-pantry-categories":categoryList || undefined,
    className:"pantry-library-panel fr-panel"+(categoryList ? " fr-categories" : "")
  }, categoryList ? h("div",{className:"fr-heading pantry-category-heading"},
      h("h2",null,h("button",{type:"button","aria-label":uiText("Voltar","Back","Volver"),
        onClick:event=>navigateCategory(event,null)},icon("M15 6l-6 6 6 6")),familyLabel(pantryCategory ?? "")),
      h("span",null,foodCount(visiblePantry.length))) :
    query ? h("div",{className:"fr-heading"},
      h("h2",null,uiText("Na sua biblioteca","In your library","En tu biblioteca")),
      h("span",null,visiblePantry.length + matches.length)) :
    !isMobileView ? h("div",{className:"fr-heading"},
      h("div",null,h("h2",null,uiText("Meus alimentos","My foods","Mis alimentos")),
        h("span",null,uiText("Valores por porção cadastrada","Values per saved portion","Valores por porción guardada"))),
      h("span",null,visiblePantry.length,uiText(" resultados"," results"," resultados"))) :
    h("div",{className:"fr-heading"},h("h2", null, uiText(
    `${visiblePantry.length} ${visiblePantry.length === 1 ? "alimento" : "alimentos"}`,
    `${visiblePantry.length} ${visiblePantry.length === 1 ? "food" : "foods"}`,
    `${visiblePantry.length} ${visiblePantry.length === 1 ? "alimento" : "alimentos"}`
  )), /*#__PURE__*/React.createElement("span", null, uiText("Mais usados primeiro · por porção", "Most used first · per portion", "Más usados primero · por porción"))), /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("input", {
    value: pantrySearch,
    onChange: e => setPantrySearch(e.target.value),
    placeholder: text('pantrySearch'),
    style: {
      ...inp,
      marginBottom: 10,
      display: "none"
    }
  }), visiblePantry.length + matches.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "pantry-library-empty"
  }, categoryList ? uiText("Ainda não há alimentos nesta categoria.","No foods in this category yet.","Aún no hay alimentos en esta categoría.") :
    query ? uiText("Nada salvo corresponde à busca.","Nothing saved matches yet.","No hay coincidencias guardadas.")
    : pantryFilter === "all"
      ? text('pantryEmpty')
      : uiText("Nada aqui ainda.", "Nothing here yet.", "Aún no hay nada aquí.")), h("div",{className:"fr-list"},visiblePantry.map(f => h("div",{
    key:f.id, className:"fr-slot"
  }, editingId === f.id ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "12px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, text('suppNameLabel')), /*#__PURE__*/React.createElement("input", {
    value: editForm.name,
    onChange: e => setEditForm(ef => ({
      ...ef,
      name: e.target.value
    })),
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      width: isMobileView ? 112 : 130
    }
  }, /*#__PURE__*/React.createElement(ChoiceField, {
    id: `pantry-edit-unit-${f.id}`,
    label: text('unit'),
    value: editForm.unit,
    options: foodUnitOptions,
    closeLabel: closeChoiceLabel,
    onChange: value => setEditForm(ef => ({
      ...ef,
      unit: value
    }))
  }))), categoryField(editForm,setEditForm,`pantry-edit-category-${f.id}`), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      marginBottom: 6
    }
  }, text('macros') + ' (' + portionLabel(editForm.unit, lang) + ')', " "), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      marginBottom: 6
    }
  }, MACRO_FIELDS.filter(ff => !ff.sub).map(ff => /*#__PURE__*/React.createElement("div", {
    key: ff.key,
    style: {
      flex: "1 1 calc(50% - 4px)",
      minWidth: 110
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      ...lbl,
      color: ff.required ? "#888" : "#555"
    }
  }, ff.label), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: editForm[ff.key],
    onChange: e => setEditForm(ef => ({
      ...ef,
      [ff.key]: e.target.value
    })),
    style: inp
  }))), MACRO_FIELDS.filter(ff => ff.sub).map(ff => /*#__PURE__*/React.createElement("div", {
    key: ff.key,
    style: {
      flex: "1 1 calc(50% - 4px)",
      minWidth: 110
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      ...lbl,
      color: "var(--dim)"
    }
  }, ff.label), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: editForm[ff.key],
    onChange: e => setEditForm(ef => ({
      ...ef,
      [ff.key]: e.target.value
    })),
    style: inp
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: saveEdit,
    style: {
      ...btn,
      flex: 1,
      marginTop: 0
    }
  }, text('pantrySave')), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setEditingId(null);
      setEditForm(null);
    },
    style: {
      flex: 1,
      background: "none",
      border: "1px solid var(--border2)",
      color: "var(--muted)",
      padding: "10px",
      borderRadius: 6,
      fontSize: 14,
      textTransform: "uppercase",
      cursor: "pointer"
    }
  }, "Cancelar"))) : renderFoodRow(f))), matches.map(renderLibraryMeal)))),
  query && h(DatabaseResults,{key:query,term:query,lang,search:props.searchLibraryDatabase,render:renderDatabaseFood}),
  displayView === "meals" && /*#__PURE__*/React.createElement("div", {
    "data-tutorial": "pantry-meal-templates",
    className: "pantry-library-panel fr-panel fr-meals"
  }, h("div",{className:"fr-heading"},h("h2",null,uiText(
    `${mealTemplates.length} ${mealTemplates.length === 1 ? "refeição salva" : "refeições salvas"}`,
    `${mealTemplates.length} ${mealTemplates.length === 1 ? "saved meal" : "saved meals"}`,
    `${mealTemplates.length} ${mealTemplates.length === 1 ? "comida guardada" : "comidas guardadas"}`
  )), /*#__PURE__*/React.createElement("span", null, uiText("por refeição", "per meal", "por comida"))),
    mealTemplates.length ? h("div",{className:"fr-list"},mealTemplates.map(renderLibraryMeal)) :
      h("div",{className:"pantry-library-empty"},uiText("Nenhuma refeição salva.", "No saved meals.", "No hay comidas guardadas."))),
  displayView === "supplements" && h("section",{
    "data-tutorial":"pantry-supplements",className:"pantry-library-panel fr-panel fr-supps"
  }, h("div",{className:"fr-heading"},h("h2",null,suppPantry.length+" ",
    suppPantry.length === 1 ? uiText("suplemento","supplement","suplemento") : uiText("suplementos","supplements","suplementos")),
    h("span",null,uiText("dose padrão","default dose","dosis estándar"))),
    showSuppForm && /*#__PURE__*/React.createElement("div", {
    className:"fr-supp-form"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex", flexWrap: "wrap",
      gap: 8,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "2 1 144px", minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, text('suppNameLabel')), /*#__PURE__*/React.createElement("input", {
    "aria-label": text("suppNameLabel"), autoFocus:true, value: suppForm.name,
    onChange: e => setSuppForm(f => ({
      ...f,
      name: e.target.value
    })),
    placeholder: uiText("ex: Creatina", "e.g. Creatine", "ej.: Creatina"),
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "1 1 110px", minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, text('suppDoseLabel')), /*#__PURE__*/React.createElement("input", {
    type: "number", min: 0, step: "any", inputMode: "decimal", "aria-label": text("suppDoseLabel"),
    value: suppForm.dose,
    onChange: e => setSuppForm(f => ({
      ...f,
      dose: e.target.value
    })),
    placeholder: "5",
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      width: isMobileView ? 112 : 126
    }
  }, /*#__PURE__*/React.createElement(ChoiceField, {
    id: "pantry-supplement-unit",
    label: text('unit'),
    value: suppForm.unit,
    options: supplementUnitOptions,
    closeLabel: closeChoiceLabel,
    onChange: value => setSuppForm(f => ({
      ...f,
      unit: value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Notas (opcional)", "Notes (optional)", "Notas (opcional)")), /*#__PURE__*/React.createElement("input", {
    value: suppForm.notes,
    onChange: e => setSuppForm(f => ({
      ...f,
      notes: e.target.value
    })),
    placeholder: uiText("ex: tomar com água, em jejum...", "e.g. take with water, fasting...", "ej.: tomar con agua, en ayunas..."),
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      padding: "10px 12px",
      border: "1px solid var(--border3)",
      borderRadius: 8,
      background: "var(--surface)",
      display: "none",
      gridTemplateColumns: isMobileView ? "1fr" : "repeat(3, 1fr)",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: { gridColumn: isMobileView ? "auto" : "1 / -1", color: "var(--muted)", fontSize: 12, lineHeight: 1.4 }
  }, uiText(
    "Dados opcionais de composição corporal. Use como tendência, não como diagnóstico exato.",
    "Optional body-composition data. Use it as a trend, not as an exact diagnosis.",
    "Datos opcionales de composición corporal. Úsalos como tendencia, no como diagnóstico exacto."
  )), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Gordura corporal %", "Body fat %", "Grasa corporal %")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    max: "70",
    step: "0.1",
    value: weightForm.bodyFatPct,
    onChange: e => setWeightForm(f => ({...f, bodyFatPct: e.target.value})),
    placeholder: bodyComposition.currentFatPct ? String(Math.round(bodyComposition.currentFatPct * 10) / 10) : "",
    style: inp
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Cintura (cm)", "Waist (cm)", "Cintura (cm)")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "30",
    step: "0.1",
    value: weightForm.waistCm,
    onChange: e => setWeightForm(f => ({...f, waistCm: e.target.value})),
    placeholder: bodyComposition.latest?.waistCm ? String(bodyComposition.latest.waistCm) : "",
    style: inp
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Massa muscular (kg)", "Muscle mass (kg)", "Masa muscular (kg)")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    step: "0.1",
    value: weightForm.muscleMassKg,
    onChange: e => setWeightForm(f => ({...f, muscleMassKg: e.target.value})),
    placeholder: bodyComposition.latest?.muscleMassKg ? String(bodyComposition.latest.muscleMassKg) : "",
    style: inp
  }))), /*#__PURE__*/React.createElement("button", {
    disabled: !suppForm.name.trim() || !Number.isFinite(Number(suppForm.dose)) || Number(suppForm.dose) <= 0,
    onClick: addSuppToPantry,
    style: btn
  }, text('suppSave'))),
    !showSuppForm && (suppPantry.length ? h("div",{className:"fr-list"},suppPantry.map(renderLibrarySupplement)) :
      h("div",{className:"pantry-library-empty"},uiText("Nenhum suplemento salvo.","No saved supplements.","No hay suplementos guardados."))),
    h("button",{type:"button",className:"fr-supp-new",
      title:showSuppForm ? uiText("Fechar formulário","Close supplement form","Cerrar formulario") :
        uiText("Adicionar suplemento","Add supplement","Añadir suplemento"),
      onClick:()=>{
        setExpandedPantryIds({});
        setSuppForm({name:"",dose:"",unit:"un",notes:""});
        setSuppPantryOpen(!showSuppForm);
        setShowSuppForm(!showSuppForm);
      }},showSuppForm ? uiText("Cancelar","Cancel","Cancelar") : uiText("+ Adicionar suplemento","+ Add supplement","+ Añadir suplemento")))),
    !isMobileView && props.libraryHeader && displayView === "foods" && !pantrySearch.trim() && shortcuts()));
    }

    return { PantryScreen };
  }

  return { createPantryScreen };
});
