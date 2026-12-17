/**
 * Controlled Diary presentation split across its original header/ticker and
 * main-content positions.
 *
 * React, i18n/date/calendar helpers, UI primitives, and the GA result card are
 * injected explicitly. NutritionTracker retains ownership of all state,
 * persistence, timers, loaders, Firebase, AI, MealScore, and meal-ga execution.
 * The backup/import tail and the structurally unreachable Add recent node are
 * supplied as one opaque React node so their original parentage remains intact.
 *
 * Known preserved behavior includes historical-navigation races, stale AI/GA
 * responses, uncancelled GA work, snapshot-versus-functional activeLog writes,
 * and the ticker's local-time greeting alongside the script-level UTC TODAY.
 *
 * @module DiaryScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DiaryScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the controlled Diary view with explicit presentation dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {Function} dependencies.pickLang Language picker from i18n.js.
   * @param {Function} dependencies.sortLocaleForLang Sort locale helper from i18n.js.
   * @param {Function} dependencies.localeForLang Display locale helper from i18n.js.
   * @param {Function} dependencies.addDays Date navigation helper from date-utils.js.
   * @param {Function} dependencies.monthDays Calendar grid helper from calendar-model.js.
   * @param {Function} dependencies.shiftMonth Calendar month helper from calendar-model.js.
   * @param {Function} dependencies.calendarMonthStats Calendar summary helper from calendar-model.js.
   * @param {Function} dependencies.Ring Circular metric primitive from ui-primitives.js.
   * @param {Function} dependencies.Bar Linear metric primitive from ui-primitives.js.
   * @param {Function} dependencies.GaResultCard Active GA result card component.
   * @param {Function} dependencies.ChoiceField App-local controlled list selector.
   * @param {Function} dependencies.SearchableChoiceField Searchable selector for dynamic supplement options.
   * @param {Function} dependencies.CheckboxField Native-semantic multiple-choice control.
   * @param {Function} dependencies.SliderField Native-semantic continuous value control.
   * @returns {Object} Controlled Diary component API and meal-ordering helper.
   */
  function createDiaryScreen({ React, pickLang, sortLocaleForLang, localeForLang, addDays, monthDays, shiftMonth, calendarMonthStats, Ring, Bar, GaResultCard, ChoiceField, SearchableChoiceField, CheckboxField, SliderField, collectValidMealEvaluationGroups }) {
    if (!React || typeof React.createElement !== "function"
      || typeof pickLang !== "function" || typeof sortLocaleForLang !== "function"
      || typeof localeForLang !== "function" || typeof addDays !== "function"
      || typeof monthDays !== "function" || typeof shiftMonth !== "function"
      || typeof calendarMonthStats !== "function" || typeof Ring !== "function"
      || typeof Bar !== "function" || typeof GaResultCard !== "function"
      || typeof ChoiceField !== "function" || typeof SearchableChoiceField !== "function"
      || typeof CheckboxField !== "function" || typeof SliderField !== "function"
      || typeof collectValidMealEvaluationGroups !== "function") {
      throw new TypeError("DiaryScreen requires React, i18n/date/calendar helpers, Ring, Bar, GaResultCard, ChoiceField, SearchableChoiceField, CheckboxField, SliderField, and meal evaluation groups");
    }

    const inp = { width: "100%", background: "var(--input)", border: "1px solid var(--border2)", color: "var(--text2)", padding: "9px 12px", borderRadius: 6, fontSize: 14, fontFamily: "inherit", boxSizing: "border-box", outline: "none", marginTop: 3 };
    const lbl = { fontSize: 14, letterSpacing: 1, color: "var(--muted)", textTransform: "uppercase", display: "block" };
    const btn = { width: "100%", background: "var(--btn-ok)", border: "1px solid var(--btn-ok-border)", color: "var(--btn-ok-text)", padding: "11px", borderRadius: 6, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", marginTop: 4 };
    const aiButtonStyle = { background: "var(--ai-bg)", border: "1px solid var(--ai-border)", color: "var(--ai-text)", borderRadius: 8, letterSpacing: 1, textTransform: "uppercase", fontWeight: 650 };
    const proteinColor = "var(--protein)";
    const caloriesColor = "var(--calories)";
    function sBtn(bg, border, color, extra = {}) { return { background: bg, border: "1px solid " + border, color, borderRadius: 4, padding: "6px 10px", fontSize: 14, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", ...extra }; }
    function mealEntryTimeMinutes(value) {
      const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(value || "").trim());
      if (!match) return null;
      const hours = Number(match[1]);
      const minutes = Number(match[2]);
      if (hours > 23 || minutes > 59) return null;
      return hours * 60 + minutes;
    }
    function getVisibleMealCategories(meals, activeLog) {
      return (meals || [])
        .map((meal, historicalIndex) => {
          const entries = Array.isArray(activeLog?.[meal]) ? activeLog[meal] : [];
          const timedEntries = entries
            .map(entry => mealEntryTimeMinutes(entry?.time))
            .filter(time => time != null);
          return {
            meal,
            historicalIndex,
            entries,
            firstTime: timedEntries.length ? Math.min(...timedEntries) : null
          };
        })
        .filter(category => category.entries.length > 0)
        .sort((left, right) => {
          if (left.firstTime != null && right.firstTime != null) {
            return left.firstTime - right.firstTime
              || left.historicalIndex - right.historicalIndex;
          }
          if (left.firstTime != null) return -1;
          if (right.firstTime != null) return 1;
          return left.historicalIndex - right.historicalIndex;
        })
        .map(category => category.meal);
    }

    function renderMobileCreateMenu(props) {
      const h = React.createElement;
      const { uiText: t, MEALS = [], mealLabel = m => m, createMeal = MEALS[0], createTime = "",
        onCreateMeal, onCreateTime, onCloseCreateMenu, onSelectCreateMode, recentMeals = [],
        onRepeatFromMenu, mealRegistrationSaving: busy, TODAY } = props;
      const icon = (path, circle, size = 22) => h("svg", {
        width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
      }, h("path", { d: path }), circle && h("circle", circle));
      const close = () => { if (!busy) onCloseCreateMenu(); };
      const route = mode => ({ type: "button", "data-create-menu-option": mode,
        disabled: busy, onClick: () => onSelectCreateMode(mode) });
      function keyDown(event) {
        if (event.defaultPrevented || event.target?.closest?.("[data-choice-field-overlay]")) return;
        if (event.key === "Escape") { event.preventDefault(); close(); }
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll("button:enabled,input:enabled");
        const first = controls[0], last = controls[controls.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
      function recentCard(item) {
        const when = item.date === TODAY ? t("Hoje", "Today", "Hoy")
          : item.date === addDays(TODAY, -1) ? t("Ontem", "Yesterday", "Ayer")
          : new Date(item.date + "T12:00:00").toLocaleDateString(localeForLang(props.lang), {day:"numeric", month:"short"});
        const name = item.entries.map(e => e.name).join(", ");
        return h("button", { key: item.date + item.meal, type: "button", disabled: busy,
          onClick: () => onRepeatFromMenu(item), "aria-label": [when, mealLabel(item.meal), name, item.kcal + " kcal"].join(" · ") },
          h("small", null, when, " · ", mealLabel(item.meal)),
          h("strong", null, name), h("span", null, item.kcal, " kcal"));
      }
      const timeLabel = t("Horário", "Time", "Hora");
      return h(React.Fragment, null,
        h("div", { "data-create-menu-backdrop": "true", "aria-hidden": true, onClick: close }),
        h("section", { id: "diary-create-menu", role: "dialog", "aria-modal": true, "data-diary-create-menu": "sheet",
          "aria-labelledby": "diary-create-menu-title", "aria-busy": !!busy, onKeyDown: keyDown },
          h("div", { className: "log-grip" }),
          h("div", { className: "log-heading" },
            h("h2", { id: "diary-create-menu-title" }, t("Registrar alimento", "Log food", "Registrar alimento")),
            h("button", { type: "button", autoFocus: true, "data-create-menu-close": "true", disabled: busy,
              "aria-label": t("Fechar", "Close", "Cerrar"), onClick: close }, icon("M6 6l12 12M18 6L6 18", null, 18))),
          h("div", { className: "log-context" },
            h(ChoiceField, {
              id: "log-destination", value: createMeal, label: t("Para", "To", "Para"),
              options: MEALS.map(value => ({ value, label: mealLabel(value) })),
              onChange: onCreateMeal, disabled: busy || !MEALS.length,
              closeLabel: t("Fechar seletor", "Close selector", "Cerrar selector")
            }),
            h("label", null, (createTime || props.lang === "en") && h("span", null, t("Às", "At", "A las")), createTime || t("Agora", "Now", "Ahora"), " ▾",
              h("input", { type: "time", "aria-label": timeLabel, value: createTime, disabled: busy,
                onClick: e => { if (e.isTrusted && e.currentTarget.showPicker) e.currentTarget.showPicker(); }, onChange: e => onCreateTime(e.target.value) })),
            createTime && h("button", { type: "button", disabled: busy, onClick: () => onCreateTime("") }, t("Agora", "Now", "Ahora"))),
          h("button", { ...route("image"), className: "log-photo" },
            h("span", null, icon("M4 8h3l2-3h6l2 3h3v11H4z", { cx:12, cy:13, r:3.5 })),
            h("span", null, t("Tirar uma foto", "Take a photo", "Tomar una foto"),
              h("small", null, t("Estima alimentos e porções", "Estimates foods and portions", "Estima alimentos y porciones")))),
          h("div", { className: "log-methods" },
            h("button", route("manual"), icon("M20 20l-4.2-4.2", { cx:11, cy:11, r:6.5 }), t("Buscar", "Search", "Buscar")),
            h("button", { ...route("barcode"), "aria-label": t("Código de barras", "Barcode", "Código de barras") }, icon("M4 6v12M7.5 6v12M11 6v12M14 6v12M17.5 6v12M20 6v12"), t("Código", "Barcode", "Código")),
            h("button", route("describe"), icon("M4 20h4L19 9l-4-4L4 16z"), t("Descrever", "Describe", "Describir"))),
          h("div", { className: "log-recent-heading" }, t("Repetir recentes", "Repeat recent", "Repetir recientes"),
            recentMeals.length > 0 && h("small", null, t("Um toque registra de novo", "One tap logs it again", "Un toque vuelve a registrar"))),
          h("div", { className: "log-recent" }, recentMeals.length ? recentMeals.slice(0, 8).map(recentCard)
            : t("Sem refeições recentes.", "No recent meals.", "Sin comidas recientes.")),
          h("button", { ...route("entry"), className: "log-manual" },
            h("span", null, t("Entrada manual", "Manual entry", "Entrada manual")),
            h("small", null, t("Digitar nutrientes", "Type the nutrients", "Escribir nutrientes")), icon("M9 6l6 6-6 6", null, 18))));
    }


    function renderCreateMenu(props) {
      if (props.isMobileView) return renderMobileCreateMenu(props);
      const { isMobileView, uiText, onCloseCreateMenu, onSelectCreateMode } = props;
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
        "data-create-menu-backdrop": "true",
        "aria-hidden": "true",
        onClick: onCloseCreateMenu
      }), /*#__PURE__*/React.createElement("section", {
        id: "diary-create-menu",
        "data-diary-create-menu": isMobileView ? "sheet" : "popover",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "diary-create-menu-title",
        onKeyDown: event => {
          if (event.key === "Escape") {
            event.preventDefault();
            onCloseCreateMenu();
            return;
          }
          if (event.key !== "Tab") return;
          const controls = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (!first || !last) return;
          if (event.shiftKey && event.target === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }, /*#__PURE__*/React.createElement("div", {
        "data-create-menu-handle": "true",
        "aria-hidden": "true"
      }), /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
        "data-create-menu-eyebrow": "true"
      }, uiText("Adicionar ao Diário", "Add to Diary", "Añadir al Diario")), /*#__PURE__*/React.createElement("h2", {
        id: "diary-create-menu-title"
      }, uiText("O que você quer criar?", "What do you want to create?", "¿Qué quieres crear?"))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-create-menu-close": "true",
        "aria-label": uiText("Fechar", "Close", "Cerrar"),
        onClick: onCloseCreateMenu
      }, "×")), /*#__PURE__*/React.createElement("div", {
        "data-create-menu-options": "true"
      }, [["image", /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        focusable: "false"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M8.5 5.5 10 3.8h4l1.5 1.7H19a2 2 0 0 1 2 2v10.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h3.5ZM12 8a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"
      })), uiText("Tirar uma foto", "Take a photo", "Tomar una foto"), uiText("Fotografe o prato e revise a estimativa.", "Photograph the dish and review the estimate.", "Fotografía el plato y revisa la estimación.")], ["describe", "✦", uiText("Descrever", "Describe", "Describir"), uiText("Conte o que comeu e deixe a IA organizar.", "Tell us what you ate and let AI organize it.", "Cuenta lo que comiste y deja que la IA lo organice.")], ["manual", /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        focusable: "false"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M5 4h14v3H5V4Zm0 6h14v3H5v-3Zm0 6h9v3H5v-3Zm12.5-.5V18H15v2h2.5v2H20v-2h2v-2h-2v-2.5h-2.5Z"
      })), uiText("Buscar", "Search", "Buscar"), uiText("Busque alimentos e ajuste as porções.", "Search foods and adjust portions.", "Busca alimentos y ajusta las porciones.")], ["saved", /*#__PURE__*/React.createElement("svg", {
        viewBox: "0 0 24 24",
        focusable: "false"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M6 3h12a2 2 0 0 1 2 2v16l-8-3.5L4 21V5a2 2 0 0 1 2-2Zm2 5h8V6H8v2Zm0 4h8v-2H8v2Z"
      })), uiText("Salvas", "Saved", "Guardadas"), uiText("Reutilize uma combinação já cadastrada.", "Reuse a combination you already saved.", "Reutiliza una combinación que ya guardaste.")]].map(([mode, icon, title, description], index) => /*#__PURE__*/React.createElement("button", {
        key: mode,
        type: "button",
        autoFocus: index === 0,
        "data-create-menu-option": mode,
        onClick: () => onSelectCreateMode(mode)
      }, /*#__PURE__*/React.createElement("span", {
        "data-create-menu-icon": mode,
        "aria-hidden": "true"
      }, icon), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, title), /*#__PURE__*/React.createElement("small", null, description)), /*#__PURE__*/React.createElement("i", {
        "aria-hidden": "true"
      }, "›")))), /*#__PURE__*/React.createElement("p", {
        "data-create-menu-footnote": "true"
      }, uiText("A categoria e o horário serão definidos na próxima etapa.", "Category and time are set in the next step.", "La categoría y la hora se definen en el siguiente paso."))));
    }

    function diaryIcon(kind) {
      const paths = {
        note: "M6 3h9l3 3v15H6zM9 11h6M9 15h4",
        supplement: "M9.6 8.6l4.8 6.8",
        water: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
        breakfast: "M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6",
        lunch: "M3 11h18a9 9 0 0 1-18 0ZM8 7c1-1.5 3-1.5 4 0s3 1.5 4 0",
        snack: "M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7",
        dinner: "M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z"
      };
      const size = kind === "water" ? 16 : ["note", "supplement"].includes(kind) ? 17 : 19;
      return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none",
        stroke: "currentColor", strokeWidth: kind === "water" ? 2 : 1.9, strokeLinejoin: "round",
        strokeLinecap: "round", "aria-hidden": true },
        kind === "supplement" && React.createElement("rect", { x: 3, y: 9, width: 18, height: 6, rx: 3, transform: "rotate(-35 12 12)" }),
        kind === "breakfast" && React.createElement("circle", { cx: 12, cy: 12, r: 3.6 }),
        React.createElement("path", { d: paths[kind] || paths.snack }));
    }

    function MealActions({ diary, meal, entries }) {
      const h = React.createElement;
      const { uiText, mealLabel, MEALS, applyMealAction, editEntryId } = diary;
      const [draft, setDraft] = React.useState(null);
      const opener = React.useRef(null);
      const editor = React.useRef(null);
      const names = {
        time: uiText("Horário", "Time", "Hora"),
        move: uiText("Mover para", "Move to", "Mover a"),
        save: uiText("Salvar como refeição", "Save as meal", "Guardar como comida"),
        delete: uiText("Excluir", "Delete", "Eliminar")
      };
      const minute = entries.map(e => mealEntryTimeMinutes(e.time)).filter(n => n != null);
      const first = Math.min(...minute);
      const time = minute.length ? [Math.floor(first / 60), first % 60].map(n => String(n).padStart(2, "0")).join(":") : "";
      const action = draft?.entries === entries && !editEntryId ? draft?.action : null;
      React.useEffect(() => {
        if (!action) {
          setDraft(null);
          return;
        }
        const form = editor.current.form;
        const card = form.closest("details");
        const reset = () => { if (!card.open) setDraft(null); };
        card.addEventListener("toggle", reset);
        editor.current.focus({ preventScroll: true });
        form.scrollIntoView({ block: "nearest" });
        return () => card.removeEventListener("toggle", reset);
      }, [action]);
      function close() {
        setDraft(null);
        opener.current?.focus();
      }
      function submit(event) {
        event.preventDefault();
        if (action && applyMealAction(meal, entries, action, draft.value)) close();
      }
      const field = {
        ref: editor, required: true, "aria-label": names[action], value: draft?.value || "",
        onChange: e => setDraft({ ...draft, value: e.target.value })
      };
      const confirm = uiText("Confirmar", "Confirm", "Confirmar");
      const remove = action === "delete";
      return h("div", { className: "meal-actions", role: "group", "aria-label": mealLabel(meal) },
        Object.keys(names).map(key => h("button", {
          type: "button", key, "data-meal-action": key, "aria-expanded": key === action,
          disabled: !!editEntryId, "aria-label": names[key] + " · " + mealLabel(meal) + (key === "time" && time ? " " + time : ""),
          onClick: event => {
            if (key === action) return close();
            opener.current = event.currentTarget;
            diary.setEntryMenuId(null);
            setDraft({ action: key, entries, value: key === "time" ? time : key === "save" ? mealLabel(meal) : "" });
          }
        }, key === "time" && time ? time : names[key], (key === "move" || key === "time") && " ▾")),
        action && h("form", { key: action, "data-meal-form": action, onSubmit: submit,
          onKeyDown: e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }
        },
          h("strong", null, remove ? uiText("Excluir a refeição inteira?", "Delete entire meal?", "¿Eliminar toda la comida?") : names[action]),
          h("span", null, mealLabel(meal), " · ", entries.length, " ",
            entries.length === 1 ? uiText("item", "item", "elemento") : uiText("itens", "items", "elementos")),
          action === "time" && h("input", { ...field, type: "time" }),
          action === "move" && h("select", field,
            h("option", { value: "", disabled: true }, names.move),
            MEALS.filter(m => m !== meal).map(m => h("option", { key: m, value: m }, mealLabel(m)))),
          action === "save" && h("input", { ...field, type: "text" }),
          h("button", { type: "button", ref: remove ? editor : undefined, onClick: close }, uiText("Cancelar", "Cancel", "Cancelar")),
          h("button", { type: "submit", disabled: !remove && !draft.value.trim() }, remove ? names.delete : confirm)));
    }

    function mobileMeal(props, meal, kind, entries, groups, kcal, detail, scoreBand) {
      const h = React.createElement;
      const { uiText, mealScoreLabel } = props;
      const rating = (score, digits = 1) => score.toFixed(digits).replace(".", props.lang === "en" ? "." : ",");
      const macro = (key, label) => {
        if (!entries.every(item => Number.isFinite(item[key]))) return "— " + label;
        return Math.round(entries.reduce((sum, item) => sum + item[key], 0)) + " g " + label;
      };
      return h("details", { "data-diary-meal-card": "true", "data-diary-meal": meal },
        h("summary", null,
          h("span", { "data-event-icon": kind }, diaryIcon(kind)),
          h("span", { className: "event-description" },
            h("span", { className: "event-title" }, props.mealLabel(meal),
              groups.map(group => h("button", {
                key: group.evaluationId, type: "button", "data-meal-evaluation-badge": group.evaluationId,
                "aria-label": props.mealLabel(meal) + " · " + rating(group.snapshot.score, 2) + "/5",
                onClick: event => {
                  event.preventDefault();
                  props.setDiaryMealEvaluationDetail({ ...group, meal });
                }
              }, "★ ", rating(group.snapshot.score)))),
            h("span", { className: "event-count" }, entries.length, " ",
              entries.length === 1 ? uiText("item", "item", "elemento") : uiText("itens", "items", "elementos"),
              uiText(" · toque para fechar", " · tap to close", " · toca para cerrar")),
            h("span", { className: "event-items" }, entries.map((entry, i) =>
              h("span", { key: entry.id ?? i }, i > 0 && ", ", h("span", null, entry.name))))),
          h("span", { className: "event-energy" }, Math.round(kcal), h("small", null, "kcal"))),
        detail,
        h("div", { className: "event-macros" }, [
          macro("protein", uiText("proteína", "protein", "proteína")),
          macro("carbs", uiText("carboidratos", "carbs", "carbohidratos")),
          macro("fat", uiText("gordura", "fat", "grasa"))
        ].join(" · ")),
        groups.map(group => h("div", { key: group.evaluationId, className: "event-score" },
          h("button", { type: "button", onClick: () => props.setDiaryMealEvaluationDetail({ ...group, meal }) },
            uiText("Nota", "Meal score", "Puntuación"),
            h("span", null, "★ ", rating(group.snapshot.score), "/5 · ", scoreBand(group.snapshot.score))),
          Object.values(group.snapshot.components || {}).filter(c => c.available && Number.isFinite(c.score)).map(c =>
            h("div", { key: c.key }, h("span", null, mealScoreLabel(c.key)),
              h("i", { "aria-hidden": true }, h("b", { style: { width: Math.min(100, Math.max(0, c.score * 100)) + "%" } })),
              h("span", null, rating(5 * c.score)))))),
        h(MealActions, { key: props.viewDate, diary: props, meal, entries }));
    }

    function MobileTimeline({ diary, meals, renderMeal }) {
      const { isToday } = diary;
      const [now, setNow] = React.useState(() => new Date());
      React.useEffect(() => {
        if (!isToday) return;
        let timer;
        const update = () => {
          const date = new Date();
          setNow(date);
          timer = setTimeout(update, 60000 - date.getTime() % 60000);
        };
        update();
        return () => clearTimeout(timer);
      }, [isToday]);
      if (diary.summaryLoading || diary.summaryUnavailable) return null;
      return renderTimeline(diary, meals, renderMeal, now);
    }

    function renderTimeline(diary, meals, renderMeal, now) {
      const { uiText, activeLog, isToday, waterIntake, suppLog, tot, lang, viewDate } = diary;
      const h = React.createElement;
      const events = meals.map(meal => {
        const times = activeLog[meal].map(e => mealEntryTimeMinutes(e.time)).filter(t => t != null);
        return { kind: "meal", key: meal, minutes: times.length ? Math.min(...times) : null, body: renderMeal(meal) };
      });
      waterIntake.forEach((entry, i) => {
        if (!(Number(entry?.ml) > 0)) return;
        events.push({ kind: "water", key: entry.id ?? i, minutes: mealEntryTimeMinutes(entry.time),
          body: uiText("Água", "Water", "Agua") + " · " + entry.ml + " ml" });
      });
      suppLog.forEach((entry, i) => events.push({
        kind: "supplement", key: entry.id ?? i, minutes: mealEntryTimeMinutes(entry.time),
        body: h(React.Fragment, null, entry.name, " · ", entry.dose, " ", supplementUnit(entry.unit, uiText),
          isToday && h("button", { type: "button", onClick: () => diary.removeSuppLog(entry.id),
            "aria-label": uiText("Remover ", "Remove ", "Eliminar ") + entry.name }, "×"))
      }));
      if (isToday && events.length) events.push({ kind: "now", key: "now",
        minutes: now.getHours() * 60 + now.getMinutes(), body: uiText("Agora", "Now", "Ahora") });
      events.sort((a, b) => (a.minutes ?? 1440) - (b.minutes ?? 1440));
      const count = meals.length;
      const unit = count === 1 ? uiText("refeição", "meal", "comida") : uiText("refeições", "meals", "comidas");
      return h("section", { "data-timeline": "true" },
        h("div", { className: "timeline-heading" },
          h("strong", null, uiText("Linha do tempo", "Timeline", "Cronología")),
          h("span", null, Math.round(tot.kcal).toLocaleString(localeForLang(lang)), " kcal · ", count, " ", unit)),
        events.length ? h("div", { className: "timeline-events" }, events.map(({ kind, key, minutes, body }) =>
          h("div", { key: viewDate + kind + key, "data-event": kind },
            h("span", null, minutes == null ? "—" : [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, "0")).join(":")),
            h("i", { "aria-hidden": true }), h("div", null, body))))
          : h("div", { className: "timeline-empty" },
            h("strong", null, uiText("Sem registros neste dia", "Nothing logged this day", "Sin registros este día")),
            uiText("Use + para adicionar uma refeição em ", "Use + to add a meal to ", "Usa + para añadir una comida el "),
            new Date(viewDate + "T12:00:00").toLocaleDateString(localeForLang(lang), { day: "numeric", month: "short" }).replace(/\.$/, ""), "."));
    }

    function renderMobileSummary(props) {
      const { uiText, lang, isToday, isTraining, onToggleDayType, goals, tot, totalWater,
        allEntries, setExpandMicros, summaryLoading, summaryUnavailable } = props;
      const h = React.createElement;
      const locale = localeForLang(lang);
      const ratio = (value, goal) => goal > 0 ? Math.max(0, value / goal) : 0;
      const protein = ratio(tot.protein, goals.protein);
      const calories = ratio(tot.kcal, goals.kcal);
      const water = ratio(totalWater, goals.water);
      const training = uiText("Dia de treino", "Training day", "Entrenamiento");
      const rest = uiText("Descanso", "Rest day", "Descanso");
      function phrase() {
        if (summaryLoading) return uiText("Carregando…", "Loading…", "Cargando…");
        if (summaryUnavailable) return uiText("Resumo indisponível", "Summary unavailable", "Resumen no disponible");
        if (!isToday) {
          if (!allEntries.length && totalWater == null) return uiText("Água indisponível", "Water unavailable", "Agua no disponible");
          if (!allEntries.length && !totalWater) return uiText("Sem registros neste dia", "Nothing logged this day", "Sin registros este día");
          if (protein >= 1 && calories >= .85 && calories <= 1.15) return uiText("Metas atingidas", "Goals met this day", "Objetivos logrados este día");
          return uiText("Dia registrado em parte", "Only part of this day was logged", "Día registrado en parte");
        }
        if (!allEntries.length && !totalWater) return uiText("Sem registros hoje", "Nothing logged yet", "Sin registros hoy");
        if (calories > 1.05) return uiText("Calorias acima da meta", "A bit over today — keep supper light", "Hoy superaste la meta de calorías");
        if (protein < calories - .15) return uiText("Priorize a proteína", "Protein is behind — aim high at dinner", "La proteína va por detrás de las calorías");
        if (water < .4) return uiText("Hora de beber água", "On track — remember to drink some water", "Recuerda beber agua");
        return uiText("Você está no ritmo", "You're on the right track", "Vas por buen camino");
      }
      const number = value => Math.round(value).toLocaleString(locale);
      const liters = ml => (ml / 1000).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " L";
      function tile(key, label, value, target, progress) {
        const unavailable = summaryLoading || summaryUnavailable || (key === "water" && totalWater == null);
        const amount = unavailable ? "—" : value;
        const goal = uiText("de ", "of ", "de ") + target;
        return h("button", {
          type: "button", "data-metric-category": key, "data-tutorial": key === "protein" ? "microLabel" : undefined,
          "aria-label": [label, amount, goal, uiText("Todos os nutrientes", "All nutrients", "Todos los nutrientes")].join(" "),
          "aria-haspopup": "dialog", disabled: unavailable, onClick: () => setExpandMicros(true)
        }, h("span", { className: "diary-balance-label" }, label),
        h("span", { className: "diary-balance-values" },
          h("strong", null, amount), h("span", null, goal)),
        h("span", { "data-metric-progress": "true", "aria-hidden": true },
          h("span", { style: { width: (unavailable ? 0 : Math.min(1, progress) * 100) + "%" } })));
      }
      return h("section", { "data-mobile-summary": "true", "aria-busy": !!summaryLoading },
        h("div", { className: "diary-balance-head" },
          h("div", null,
            h("div", null, isToday ? uiText("Resumo de hoje", "Today's summary", "Resumen de hoy")
              : uiText("Resumo do dia", "Day summary", "Resumen del día")),
            h("strong", { "aria-live": "polite" }, phrase())),
          h("button", {
            type: "button", role: "switch", "data-tutorial": "day-type",
            "aria-label": training, "aria-checked": !!isTraining, onClick: onToggleDayType
          }, h("span", null, isTraining ? training : rest), h("i", { "aria-hidden": true }))),
        h("div", { "data-diary-metrics": "true" },
          tile("protein", uiText("Proteína", "Protein", "Proteína"), number(tot.protein) + " g", number(goals.protein) + " g", protein),
          tile("kcal", uiText("Calorias", "Calories", "Calorías"), number(tot.kcal), number(goals.kcal) + " kcal", calories),
          tile("water", uiText("Água", "Water", "Agua"), totalWater == null ? "—" : liters(totalWater), liters(goals.water), water)));
    }

    function calendarOverview(diary) {
      const { calendarMonth, calendarData, TODAY } = diary;
      const data = calendarData[calendarMonth];
      const status = date => {
        if (date > TODAY) return "future";
        const marker = data?.[date] ?? diary.weekMarkers?.[date];
        if (!marker) return data ? "none" : "unknown";
        if (!marker.hasData) return "none";
        return marker.proteinMet && marker.kcalGood ? "met" : "partial";
      };
      const dates = monthDays(calendarMonth);
      const count = key => dates.filter(date => date && status(date) === key).length;
      const met = count("met"), partial = count("partial");
      return { data, met, partial, status };
    }

    function useDiaryDialog(close, trigger) {
      const dialog = React.useRef(null);
      React.useLayoutEffect(() => {
        const node = dialog.current;
        const opener = document.activeElement?.matches(trigger) ? document.activeElement : document.querySelector(trigger);
        node.showModal();
        return () => {
          node.close();
          opener?.focus({ preventScroll: true });
        };
      }, [trigger]);
      const events = {
        onCancel: event => { event.preventDefault(); close(); },
        onKeyDown: event => {
          if (event.key !== "Tab") return;
          const controls = event.currentTarget.querySelectorAll("button:enabled, input:enabled, textarea:enabled");
          const first = controls[0], last = controls[controls.length - 1];
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        },
        onClick: event => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right) close();
        }
      };
      return { dialog, events };
    }

    function DiarySheet({ close, trigger, title, uiText, kind, children }) {
      const h = React.createElement;
      const { dialog, events } = useDiaryDialog(close, trigger);
      return h("dialog", { ...events, ref: dialog, className: "diary-sheet", role: "dialog",
        ["data-diary-" + kind]: "true", "aria-modal": true, "aria-label": title },
        h("div", { className: "cal-handle", "aria-hidden": true }),
        h("div", { className: "sheet-heading" }, h("span", null, title),
          h("button", { type: "button", "data-sheet-close": true, onClick: close,
            "aria-label": uiText("Fechar", "Close", "Cerrar") },
            h("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
              strokeWidth: 2, strokeLinecap: "round", "aria-hidden": true }, h("path", { d: "M6 6l12 12M18 6L6 18" })))),
        children);
    }

    // Adult label reference values, EU 1169/2011 Annex XIII, in the units of food-entry.js.
    const referenceIntakes = { b12_: 2.5, vitd: 5, calcium: 800, iron: 14, potassium: 2000,
      magnesium: 375, zinc: 10, vitc: 80, niacin: 16, phosphorus: 700 };

    function NutrientSheet({ diary }) {
      const { uiText, text, lang, viewDate, TODAY, dailyMicros, allEntries, goals, tot, setExpandMicros } = diary;
      const h = React.createElement;
      const [amounts, setAmounts] = React.useState(false);
      const locale = localeForLang(lang);
      const date = new Date(viewDate + "T12:00:00").toLocaleDateString(locale, {
        day: "numeric", month: "short", year: viewDate.slice(0, 4) === TODAY.slice(0, 4) ? undefined : "numeric"
      });
      const format = value => value.toLocaleString(locale, { maximumFractionDigits: 2 });
      const known = key => allEntries.some(entry => entry[key] != null && entry[key] !== "" && Number.isFinite(Number(entry[key])));
      const bar = (pct, tone) => h("div", { className: "nut-track", "aria-hidden": true },
        h("div", { style: { background: tone, width: Math.min(100, Math.max(0, pct)) + "%" } }));
      function macro(key) {
        const sub = key === "sugars" || key === "satfat";
        const goal = goals[key] ?? (key === "satfat" ? 20 : null);
        const value = known(key) && Number.isFinite(tot[key]) ? tot[key] : null;
        const tone = { protein: "var(--cal-partial)", carbs: "var(--nut-carb)", fat: "#e07a6b" }[key] || "var(--cal-muted)";
        return h("div", { key, "data-macro": key, className: sub ? "nut-sub" : undefined },
          h("div", { className: "nut-line" }, h("span", null, key === "fat" && lang === "en" ? "Fat" : text(key)),
            h("span", null, (value == null ? "—" : format(value)) + (goal > 0 ? " / " + format(goal) : "") + " g")),
          bar(goal > 0 && value != null ? value / goal * 100 : 0, tone));
      }
      function micro(key) {
        const field = dailyMicros.find(f => f.key === key + "100");
        const present = known(key);
        if (!field || (!present && (key === "niacin" || key === "phosphorus"))) return null;
        const pct = Math.round(field.value / referenceIntakes[key] * 100);
        const low = present && pct < 50;
        const value = amounts ? format(field.value) + " " + field.unit
          : pct + "%" + (low ? uiText(" · baixo", " · low", " · bajo") : "");
        return h("div", { key, "data-micro": key, className: low ? "nut-low" : undefined },
          h("span", null, field.label), bar(present ? pct : 0, low ? "var(--cal-partial)" : "var(--cal-met)"),
          h("span", null, present ? value : "—"));
      }
      return h(DiarySheet, { close: () => setExpandMicros(false), trigger: "[data-metric-category]",
        title: uiText("Nutrientes", "Nutrients", "Nutrientes") + " · " + date, kind: "nutrients", uiText },
        h("div", { className: "nut-scroll" },
          h("div", { className: "nut-card" },
            h("strong", null, uiText("Macronutrientes", "Macronutrients", "Macronutrientes")),
            ["protein", "carbs", "sugars", "fat", "satfat", "fiber", "salt"].map(macro)),
          h("div", { className: "nut-card" },
            h("div", { className: "nut-line" }, h("strong", null, uiText("Micronutrientes", "Micronutrients", "Micronutrientes")),
              h("button", { type: "button", "aria-pressed": amounts, onClick: () => setAmounts(v => !v),
                "aria-label": uiText("Mostrar quantidades", "Show amounts", "Mostrar cantidades") },
                amounts ? uiText("Quantidade", "Amount", "Cantidad") : uiText("% da ref. diária", "% of daily need", "% de ref. diaria"))),
            Object.keys(referenceIntakes).map(micro)),
          h("div", { className: "nut-note" }, uiText(
            "Só contam os alimentos com dados. Estimativas podem subestimar o total. — indica dado ausente. Referência de rotulagem da UE para adultos. Toque em % para ver quantidades.",
            "Micronutrients only count foods that have them on file. Estimated meals may under-report. — means unknown. EU adult label references. Tap % for amounts.",
            "Solo se cuentan alimentos con datos. Las estimaciones pueden subestimar el total. — indica datos ausentes. Referencias de etiquetado de la UE para adultos. Toca % para ver cantidades."))));
    }

    function supplementUnit(unit, uiText) {
      if (unit === "IU" || unit === "UI") return uiText("UI", "IU", "UI");
      if (unit === "un") return uiText("un", "unit", "ud");
      if (unit === "cáps") return uiText("cáps", "caps", "cáps");
      return unit;
    }

    function NoteSheet({ diary }) {
      const h = React.createElement;
      const { uiText, text, isToday, todayNote, historyNote, setNotesOpen } = diary;
      const [draft, setDraft] = React.useState((isToday ? todayNote : historyNote) || "");
      const close = () => setNotesOpen(false);
      return h(DiarySheet, { close, trigger: "[data-log-notes] > button", kind: "note",
          title: text("notesTitle"), uiText },
        h("textarea", { value: draft, "aria-label": text("notesTitle"),
          placeholder: text("notesPlaceholder"), onChange: e => setDraft(e.target.value) }),
        h("small", null, uiText("A nota fica salva no dia selecionado.", "Saved for the selected day.", "La nota se guarda en el día seleccionado.")),
        h("button", { type: "button", className: "diary-confirm", onClick: () => {
          (isToday ? diary.setTodayNote : diary.setHistoryNote)(draft);
          close();
        } }, uiText("Salvar nota", "Save note", "Guardar nota")));
    }

    function WaterAmountSheet({ diary }) {
      const h = React.createElement;
      const { uiText, addWater, setWaterCustomPreset, setWaterAmountOpen } = diary;
      const bottle = diary.waterCustomPreset || 750;
      const [draft, setDraft] = React.useState(String(Math.min(bottle, 2000)));
      const [save, setSave] = React.useState(false);
      const amount = Number(draft);
      const valid = Number.isInteger(amount) && amount >= 1 && amount <= 2000;
      const close = () => setWaterAmountOpen(false);
      const step = delta => setDraft(String(Math.min(2000, Math.max(50, (valid ? amount : 0) + delta))));
      const title = uiText("Quantidade personalizada", "Custom amount", "Cantidad personalizada");
      return h(DiarySheet, { close, trigger: "[data-water-custom-open]", title, uiText, kind: "water-amount" },
        h("div", { className: "water-step" },
          h("button", { type: "button", disabled: !valid || amount <= 50, onClick: () => step(-50), "aria-label": "−50 ml" }, "−"),
          h("label", null, h("input", { type: "number", min: 1, max: 2000, inputMode: "numeric",
            "aria-label": title + " (ml)", value: draft, onChange: e => setDraft(e.target.value) }), " ml"),
          h("button", { type: "button", disabled: valid && amount >= 2000, onClick: () => step(50), "aria-label": "+50 ml" }, "+")),
        h("small", null, valid ? uiText("Passos de 50 ml", "Steps of 50 ml", "Pasos de 50 ml") : "1 – 2000 ml"),
        h("label", { className: "water-save" },
          h("input", { type: "checkbox", checked: save, onChange: e => setSave(e.target.checked) }),
          h("span", null, uiText("Salvar como medida rápida", "Save as my quick amount", "Guardar como medida rápida"),
            h("small", null, uiText("Substitui", "Replaces", "Sustituye a"), " ★ ", bottle, " ml"))),
        h("button", { type: "button", className: "diary-confirm", disabled: !valid, onClick: () => {
          if (!valid) return;
          if (save) setWaterCustomPreset(amount);
          addWater(amount);
          close();
        } }, uiText("Adicionar", "Add", "Añadir"), valid && " " + amount + " ml"));
    }

    function SupplementSheet({ diary }) {
      const { uiText, lang, suppPantry, suppLog, setShowSuppAdd, logSupp, openNewSupplement } = diary;
      const h = React.createElement;
      const [time, setTime] = React.useState(null);
      const [query, setQuery] = React.useState("");
      const [editing, setEditing] = React.useState(null);
      const [dose, setDose] = React.useState("");
      const submitted = React.useRef(false);
      const close = () => setShowSuppAdd(false);
      const locale = localeForLang(lang);
      const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
      const items = suppPantry.filter(s => normalize(s.name).includes(normalize(query)));
      const now = uiText("Agora", "Now", "Ahora");
      function row(item) {
        const { id, name, unit } = item;
        const last = suppLog.reduce((latest, entry) => {
          // Granular daily entries carry name and unit. Older local entries can also carry a pantry id.
          const matches = entry.suppId != null ? entry.suppId === id
            : entry.name === name && supplementUnit(entry.unit, uiText) === supplementUnit(unit, uiText);
          if (!matches) return latest;
          const minutes = mealEntryTimeMinutes(entry.time);
          return minutes != null && minutes > latest ? minutes : latest;
        }, -1);
        const stamp = [Math.floor(last / 60), last % 60].map(n => String(n).padStart(2, "0")).join(":");
        const subtitle = last < 0 ? uiText("Não tomado hoje", "Not taken today", "Sin tomar hoy")
          : uiText("Tomado às ", "Taken at ", "Tomado a las ") + stamp;
        const active = editing === id;
        const value = Number(active ? dose : item.dose);
        const valid = Number.isFinite(value) && value > 0;
        const label = supplementUnit(unit, uiText);
        const amount = (valid ? value.toLocaleString(locale, { maximumSignificantDigits: 15 }) : "—") + " " + label;
        const edit = uiText("Editar dose", "Edit dose", "Editar dosis") + " · " + name;
        return h("div", { className: "dose-row", key: id },
          h("span", { className: "dose-icon" }, diaryIcon("supplement")),
          h("button", { type: "button", className: "dose-name", "aria-label": edit + " · " + subtitle,
            "aria-expanded": active, onClick: () => { setEditing(active ? null : id); setDose(String(item.dose)); } },
            h("strong", null, name), h("span", null, subtitle)),
          h("button", { type: "button", className: "dose-log", disabled: !valid || time === "",
            "aria-label": uiText("Registrar", "Log", "Registrar") + " " + name + " · " + amount + " · " + (time || now),
            onClick: () => {
              if (submitted.current) return;
              submitted.current = true;
              logSupp(id, value, time);
            } }, "+ " + amount),
          active && h("input", { autoFocus: true, "aria-label": edit + " (" + label + ")", type: "number",
            inputMode: "decimal", min: 0, step: "any", value: dose, onChange: e => setDose(e.target.value) }));
      }
      return h(DiarySheet, { close, trigger: "[data-log-supplement]", kind: "supplements", uiText,
        title: uiText("Registrar suplemento", "Log a supplement", "Registrar suplemento") },
        h("div", { className: "dose-time" },
          time === null ? h("button", { type: "button", onClick: () => setTime(new Date().toTimeString().slice(0, 5)) },
            now, h("span", { "aria-hidden": true }, "▾"))
          : h(React.Fragment, null, h("span", null, uiText("Às", "At", "A las")),
            h("input", { type: "time", autoFocus: true, value: time,
            "aria-label": uiText("Horário", "Time", "Hora"), onChange: e => setTime(e.target.value) }),
            h("button", { type: "button", onClick: () => setTime(null) }, now))),
        suppPantry.length > 6 && h("input", { type: "search", value: query,
          placeholder: uiText("Buscar suplemento", "Search supplement", "Buscar suplemento"),
          "aria-label": uiText("Buscar suplemento", "Search supplement", "Buscar suplemento"),
          onChange: e => setQuery(e.target.value) }),
        h("div", { className: "dose-list" }, items.length ? items.map(row)
          : uiText("Nenhum suplemento encontrado", "No supplement found", "No se encontró ningún suplemento")),
        h("button", { type: "button", className: "dose-new", onClick: () => { close(); openNewSupplement(); } },
          uiText("+ Novo suplemento", "+ New supplement", "+ Nuevo suplemento")));
    }

    function MobileCalendar({ diary }) {
      const { calendarMonth, setCalendarMonth, calendarData, calendarLoading, setCalendarOpen,
        changeViewDate, viewDate, TODAY, lang, uiText } = diary;
      const h = React.createElement;
      const [year, setYear] = React.useState(null);
      const jumping = year !== null;
      const locale = localeForLang(lang);
      const current = TODAY.slice(0, 7);
      // The date model uses four-digit years. The prototype's sample start date is not a user limit.
      const minYear = 1000;
      const close = () => setCalendarOpen(false);
      const { dialog, events } = useDiaryDialog(close, "[data-diary-calendar-trigger]");
      const choose = date => {
        if (date > TODAY) return;
        changeViewDate(date);
        close();
      };
      React.useLayoutEffect(() => {
        dialog.current.querySelector("[data-cal-title], [data-cal-back]")?.focus({ preventScroll: true });
        dialog.current.scrollTop = 0;
      }, [jumping]);

      const format = (key, options) => new Date(key + "-01T12:00:00").toLocaleDateString(locale, options);
      const monthName = format(calendarMonth, { month: "long", year: "numeric" });
      const statuses = {
        met: uiText("Meta atingida", "Goal met", "Meta alcanzada"),
        partial: uiText("Registro parcial", "Partly logged", "Registro parcial"),
        none: uiText("Sem registros", "No logs", "Sin registros")
      };
      const { status, met, partial, data } = calendarOverview(diary);
      const stats = !data
        ? calendarLoading ? uiText("Carregando…", "Loading…", "Cargando…")
          : uiText("Dados indisponíveis", "Data unavailable", "Datos no disponibles")
        : !met && !partial ? uiText("Sem registros neste mês", "No logs this month", "Sin registros este mes")
          : uiText(
            met + (met === 1 ? " dia na meta" : " dias na meta") + " · " + partial + (partial === 1 ? " parcial" : " parciais"),
            met + (met === 1 ? " day on goal" : " days on goal") + " · " + partial + " partly logged",
            met + (met === 1 ? " día en la meta" : " días en la meta") + " · " + partial + (partial === 1 ? " parcial" : " parciales"));
      const arrow = (path, size = 18) => h("svg", { width: size, height: size, viewBox: "0 0 24 24",
        stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
        fill: "none", "aria-hidden": true }, h("path", { d: path }));
      const shift = delta => {
        const prev = delta < 0;
        const disabled = jumping ? year + delta > Number(current.slice(0, 4)) || year + delta < minYear
          : shiftMonth(calendarMonth, delta) > current || calendarMonth === minYear + "-01" && prev;
        const label = jumping
          ? prev ? uiText("Ano anterior", "Previous year", "Año anterior") : uiText("Próximo ano", "Next year", "Año siguiente")
          : prev ? uiText("Mês anterior", "Previous month", "Mes anterior") : uiText("Próximo mês", "Next month", "Mes siguiente");
        return h("button", { type: "button", className: "cal-arrow", disabled, "aria-label": label,
          [jumping ? "data-cal-year" : "data-diary-calendar-month-shift"]: prev ? "previous" : "next",
          onClick: () => jumping ? setYear(year + delta) : setCalendarMonth(shiftMonth(calendarMonth, delta))
        }, arrow(prev ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"));
      };
      function renderMonth() {
        return h(React.Fragment, null,
          h("div", { className: "cal-heading" },
            h("button", { type: "button", "data-cal-title": true, "aria-live": "polite",
              onClick: () => setYear(Number(calendarMonth.slice(0, 4))) },
              monthName[0].toLocaleUpperCase(locale) + monthName.slice(1), arrow("M6 9l6 6 6-6", 14)),
            shift(-1), shift(1)),
          h("div", { className: "cal-weekdays", "aria-hidden": true },
            pickLang(lang, [..."DSTQQSS"], [..."SMTWTFS"], [..."DLMXJVS"]).map((label, i) => h("span", { key: i }, label))),
          h("div", { className: "cal-days", "aria-busy": calendarLoading }, monthDays(calendarMonth).map((date, i) => {
            if (!date) return h("span", { key: i });
            const selected = date === viewDate, state = status(date);
            const label = new Date(date + "T12:00:00").toLocaleDateString(locale, { dateStyle: "full" });
            return h("button", { key: date, type: "button", disabled: date > TODAY, "data-cal-date": date,
              "data-diary-calendar-day": selected ? "selected" : date === TODAY ? "today" : "default",
              "aria-current": date === TODAY ? "date" : undefined, "aria-pressed": selected,
              "aria-label": statuses[state] ? label + ", " + statuses[state] : label,
              onClick: () => choose(date) }, Number(date.slice(-2)), h("i", { "data-cal-status": state }));
          })),
          h("div", { className: "cal-legend", lang }, Object.entries(statuses).map(([key, label]) =>
            h("span", { key }, h("i", { "data-cal-status": key }), label))),
          h("div", { className: "cal-stats", role: "status" }, stats),
          h("button", { type: "button", "data-cal-today": true, onClick: () => choose(TODAY) },
            uiText("Ir para hoje", "Go to today", "Ir a hoy")));
      }
      function renderPicker() {
        return h(React.Fragment, null,
          h("div", { className: "cal-heading" },
            h("button", { type: "button", className: "cal-arrow", "data-cal-back": true,
              "aria-label": uiText("Voltar", "Back", "Volver"), onClick: () => setYear(null) }, arrow("M15 6l-6 6 6 6")),
            uiText("Ir para o mês", "Jump to month", "Ir al mes")),
          h("div", { className: "cal-year" }, shift(-1), h("span", { "aria-live": "polite" }, year), shift(1)),
          h("div", { className: "cal-months" }, Array.from({ length: 12 }, (_, i) => {
            const key = year + "-" + String(i + 1).padStart(2, "0");
            const label = format(key, { month: "short" }).replace(/\.$/, "");
            const days = calendarData[key] && calendarMonthStats(calendarData[key]).registered;
            return h("button", { key, type: "button", disabled: key > current, "data-cal-month": key,
              "aria-pressed": key === calendarMonth, onClick: () => { setCalendarMonth(key); setYear(null); } },
              label[0].toLocaleUpperCase(locale) + label.slice(1),
              h("small", null, key > current || days == null ? "—" : days + " " +
                (days === 1 ? uiText("dia", "day", "día") : uiText("dias", "days", "días"))));
          })),
          h("div", { className: "cal-info" }, uiText("Dias com registros", "Days with logs", "Días con registros")));
      }
      return h("dialog", { ref: dialog, "data-diary-calendar-sheet": "true", className: "diary-month",
        "aria-label": uiText("Calendário do Diário", "Diary calendar", "Calendario del Diario"),
        ...events
      }, h("div", { className: "cal-handle", "aria-hidden": true }), jumping ? renderPicker() : renderMonth());
    }

    function renderDiaryWeek(props) {
      const { viewDate, TODAY, lang, dateLabel, uiText, changeViewDate, calendarData, allEntries,
        dayProteinPct, dayKcalPct, onBrowseWeek, weekGestureRef, isMobileView } = props;
      const selectedDate = new Date(viewDate + "T12:00:00");
      const selectedWeekStart = (isMobileView && props.weekStart) || addDays(viewDate, -selectedDate.getDay());
      const selectedWeekDays = Array.from({ length: 7 }, (_, index) => addDays(selectedWeekStart, index));
      const weekDayLabel = date => new Date(date + "T12:00:00").toLocaleDateString(
        localeForLang(lang),
        { weekday: "short" }
      ).replace(/\.$/, "").slice(0, 1).toUpperCase();
      const weekRangeLabel = (() => {
        const start = new Date(selectedWeekDays[0] + "T12:00:00");
        const end = new Date(selectedWeekDays[6] + "T12:00:00");
        const locale = localeForLang(lang);
        const startLabel = start.toLocaleDateString(locale, {
          month: "short", day: "numeric", year: start.getFullYear() !== end.getFullYear() ? "numeric" : undefined
        });
        const endLabel = end.toLocaleDateString(locale, {
          month: "short",
          day: "numeric",
          year: end.getFullYear() === Number(TODAY.slice(0, 4)) && start.getFullYear() === end.getFullYear() ? undefined : "numeric"
        });
        return `${startLabel} – ${endLabel}`;
      })();
      const weekDayStatus = date => {
        if (date > TODAY) return "none";
        const marker = (isMobileView && props.weekMarkers?.[date]) || calendarData?.[date.slice(0, 7)]?.[date];
        if (date === viewDate && allEntries.length && !marker) {
          return dayProteinPct >= 100 && dayKcalPct <= 105 ? "met" : "partial";
        }
        if (!marker?.hasData) return "none";
        return marker.proteinMet && marker.kcalGood ? "met" : "partial";
      };
      const canAdvance = selectedWeekDays[6] < TODAY;
      function browse(offset) {
        if (offset > 0 && !canAdvance) return;
        if (isMobileView && onBrowseWeek) return onBrowseWeek(addDays(selectedWeekStart, offset));
        const next = addDays(viewDate, offset);
        changeViewDate(next > TODAY ? TODAY : next);
      }
      function arrow(path) {
        return React.createElement("svg", {
          width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
          strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
        }, React.createElement("path", { d: path }));
      }
      const gestures = isMobileView && weekGestureRef ? {
        onPointerDown(e) {
          if (!e.isPrimary || e.button !== 0) return;
          weekGestureRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          e.target.closest("button")?.setPointerCapture(e.pointerId);
        },
        onPointerCancel() { weekGestureRef.current = null; },
        onPointerUp(e) {
          const start = weekGestureRef.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          start.swiped = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - start.y);
          if (start.swiped) browse(dx > 0 ? -7 : 7);
        },
        onClickCapture(e) {
          const swiped = weekGestureRef.current?.swiped;
          weekGestureRef.current = null;
          if (swiped && e.detail) e.stopPropagation();
        }
      } : {};
      return /*#__PURE__*/React.createElement("div", {
        ...gestures,
        role: "group",
        "data-diary-week-strip": "true",
        "aria-label": uiText("Semana selecionada", "Selected week", "Semana seleccionada")
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-diary-week-shift": "previous",
        "aria-label": uiText("Semana anterior", "Previous week", "Semana anterior"),
        onClick: () => browse(-7)
      }, arrow("M15 6l-6 6 6 6")), /*#__PURE__*/React.createElement("div", {
        "data-diary-week-days": "true"
      }, selectedWeekDays.map(date => {
        const isSelectedDay = date === viewDate;
        const isTodayDay = date === TODAY;
        const isFutureDay = date > TODAY;
        const status = weekDayStatus(date);
        return /*#__PURE__*/React.createElement("button", {
          key: date,
          type: "button",
          disabled: isFutureDay,
          "data-diary-date": date,
          "data-diary-week-day": isSelectedDay ? "selected" : isTodayDay ? "today" : "default",
          "data-diary-week-status": status,
          "aria-current": isSelectedDay ? "date" : undefined,
          "aria-label": dateLabel(date, lang),
          onClick: () => changeViewDate(date)
        }, /*#__PURE__*/React.createElement("span", {
          "data-diary-weekday-label": "true"
        }, weekDayLabel(date)), /*#__PURE__*/React.createElement("strong", null, Number(date.slice(-2))), /*#__PURE__*/React.createElement("i", {
          "aria-hidden": "true"
        }));
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-diary-week-shift": "next",
        "aria-label": uiText("Próxima semana", "Next week", "Semana siguiente"),
        disabled: !canAdvance,
        onClick: () => browse(7)
      }, arrow("M9 6l6 6-6 6")), /*#__PURE__*/React.createElement("div", {
        "data-diary-week-range": "true"
      }, weekRangeLabel));
    }

    /**
     * Renders one original, non-contiguous Diary region without owning state.
     *
     * @param {Object} props Controlled Diary data, UI state, callbacks, and section.
     * @returns {Object|null} React element tree for ticker, summary, or content.
     */
    function DiaryScreen(props) {
      if (props.section === "create-menu") return renderCreateMenu(props);
      const { section, tab, lang, isMobileView, darkMode, text, uiText, tickerPhase, tickerDirection, safeTickerIndex, activeTickerSlide, tickerTimerReset, handleTickerPointerDown, handleTickerPointerMove, finishTickerPointer, tickerToneColor, tickerDragOffset, tickerSlides, setTickerTimerReset, moveTicker, greetingText, greetingLine, tot, goals, remainProtein, remainKcal, allEntries, dayProteinPct, dayKcalPct, openMealSuggestions, gaRunning, suggestLoading, showGA, setShowGA, gaTolerance, setGATolerance, gaTargetMeal, setGATargetMeal, MEALS, mealLabel, gaUseAll, setGAUseAll, runGASafely, gaProgress, gaResults, gaHasSearched, expandMicros, setExpandMicros, dailyMicros, hasMicros, getAutomaticMealSuggestionLimits, gaKcalMin, setGAKcalMin, gaProtMin, setGAProtMin, gaKcalMax, setGAKcalMax, gaProtMax, setGAProtMax, gaFoodSearch, setGAFoodSearch, pantry, gaSelIds, setGASelIds, gaAdvancedOpen, setGAAdvancedOpen, gaGlobalMax, setGAGlobalMax, gaUseProtTol, setGAUseProtTol, gaProtTolerance, setGAProtTolerance, activeLog, evaluateMealItems, mealScoreBrief, mealScoreEvaluationText, mealScoreLabel, addGAResultToDiary, TODAY, diaryStatus, dateLabel, viewDate, calendarOpen, setCalendarOpen, changeViewDate, setCalendarMonth, calendarMonth, calendarData, calendarLoading, isToday, viewWeight, isTraining, totalWater, waterExpanded, setWaterExpanded, editWaterGoal, setEditWaterGoal, waterGoalInput, setWaterGoalInput, setWaterGoal, addWater, waterCustomPreset, configureWaterCustomPreset, waterInput, setWaterInput, waterIntake, removeWater, suppLog, removeSuppLog, entryMenuId, editEntryId, editEntryQty, editEntryMeal, setEditEntryQty, setEditEntryMeal, saveEntryEdit, cancelEntryEdit, openAddForMeal, createMenuOpen, onOpenCreateMenu, onCloseCreateMenu, onSelectCreateMode, setEntryMenuId, detailFood, setDetailFood, diaryMealEvaluationDetail, setDiaryMealEvaluationDetail, startEditEntry, duplicateEntry, removeEntry, notesOpen, setNotesOpen, todayNote, historyNote, setTodayNote, setHistoryNote, suppPantry, showSuppAdd, setShowSuppAdd, suppAddId, setSuppAddId, suppAddDose, setSuppAddDose, logSupp, feedbackLoading, feedbackPeriod, generateFeedback, feedbackText, feedbackSaved, saveFeedbackAsNote, setTab, opaqueTrailingNode, hasNavigationAdd = false } = props;
      const visibleMealCategories = getVisibleMealCategories(MEALS, activeLog);
      if (section === "week") return renderDiaryWeek(props);
      const mealVisualKind = meal => {
        const normalized = String(meal || "").toLocaleLowerCase();
        if (/(café da manhã|breakfast)/.test(normalized)) return "breakfast";
        if (/(almoço|lunch)/.test(normalized)) return "lunch";
        if (/(jantar|dinner|ceia|supper)/.test(normalized)) return "dinner";
        if (/(café da tarde|snack)/.test(normalized)) return "snack";
        return "other";
      };
      const scoreBand = score => score >= 4
        ? uiText("Bem alinhada", "Well aligned", "Bien alineada")
        : score >= 3
          ? uiText("Parcialmente alinhada", "Partially aligned", "Parcialmente alineada")
          : uiText("Pouco alinhada", "Low alignment", "Poco alineada");
      const confidenceLabel = confidence => ({
        high: uiText("Alta", "High", "Alta"),
        medium: uiText("Média", "Medium", "Media"),
        low: uiText("Baixa", "Low", "Baja")
      })[confidence] || uiText("Indisponível", "Unavailable", "No disponible");
      const evaluationColor = score => score >= 4
        ? "var(--btn-ok-text)"
        : score >= 3 ? "#c8a96e" : "#c86e8e";
      const diaryEntryNutrients = [
        { key: "protein", labelKey: "protein", unit: "g" },
        { key: "kcal", labelKey: "calories", unit: "kcal" },
        { key: "carbs", labelKey: "carbs", unit: "g" },
        { key: "sugars", labelKey: "sugars", unit: "g" },
        { key: "fat", labelKey: "fat", unit: "g" },
        { key: "satfat", labelKey: "satfat", unit: "g" },
        { key: "fiber", labelKey: "fiber", unit: "g" },
        { key: "salt", labelKey: "salt", unit: "g" },
        { key: "b12_", labelKey: "vitB12", unit: "µg" },
        { key: "niacin", labelKey: "niacin", unit: "mg" },
        { key: "phosphorus", labelKey: "phosphorus", unit: "mg" },
        { key: "vitd", labelKey: "vitD", unit: "µg" },
        { key: "calcium", labelKey: "calcium", unit: "mg" },
        { key: "iron", labelKey: "iron", unit: "mg" },
        { key: "potassium", labelKey: "potassium", unit: "mg" },
        { key: "magnesium", labelKey: "magnesium", unit: "mg" },
        { key: "zinc", labelKey: "zinc", unit: "mg" },
        { key: "vitc", labelKey: "vitC", unit: "mg" }
      ];
      const desktopMetricIcon = key => {
        const paths = {
          kcal: ["M12 22c4.4 0 7-3.1 7-7.2 0-3-2-5.5-5.2-7.8.2 2.1-.8 3.6-1.8 4.5.2-3.6-1.5-6.3-5-9.5.3 3-1.8 5-1.8 8.6C5.2 18.9 8 22 12 22Z"],
          protein: ["M7.5 7.5a3.5 3.5 0 0 1 5.8-2.6l5.8 5.8a3.5 3.5 0 0 1-5 5L8.4 10a3.5 3.5 0 0 1-.9-2.5Z", "m8.5 8.5-7 7", "m4 14 2 2", "m7 17 2 2"],
          carbs: ["M12 22V8", "M8 6c2.2 0 4 1.8 4 4-2.2 0-4-1.8-4-4Z", "M16 5c-2.2 0-4 1.8-4 4 2.2 0 4-1.8 4-4Z", "M7 11c2.8 0 5 2.2 5 5-2.8 0-5-2.2-5-5Z", "M17 10c-2.8 0-5 2.2-5 5 2.8 0 5-2.2 5-5Z"],
          water: ["M12 2.8S6.5 9 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9 12 2.8 12 2.8Z", "M9.5 15.5c.6 1.2 1.5 1.8 2.8 2"]
        };
        return React.createElement("svg", {
          "data-metric-icon": key,
          viewBox: "0 0 24 24",
          width: 20,
          height: 20,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.8,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true"
        }, (paths[key] || []).map((path, index) => React.createElement("path", {
          key: `${key}-${index}`,
          d: path
        })));
      };
      const detailNumber = value => new Intl.NumberFormat(localeForLang(lang), {
        maximumFractionDigits: 2
      }).format(value);
      function selectedDiaryEntryDetail() {
        if (!detailFood) return null;
        for (const meal of MEALS || []) {
          const entry = (activeLog?.[meal] || []).find(item => item?.id === detailFood);
          if (entry) return { meal, entry };
        }
        return null;
      }
      function renderDiaryEntryDetail() {
        const detail = selectedDiaryEntryDetail();
        if (!detail) return null;
        const { meal, entry } = detail;
        const nutrients = diaryEntryNutrients.filter(field =>
          typeof entry[field.key] === "number" && Number.isFinite(entry[field.key])
        );
        const estimatedSource = entry._estimateSource === "image"
          ? uiText("foto", "photo", "foto")
          : entry._estimateSource === "description"
            ? uiText("descrição", "description", "descripción")
            : null;
        const quantity = typeof entry.qty === "number" && Number.isFinite(entry.qty)
          ? `${detailNumber(entry.qty)}${entry.unit ? ` ${entry.unit}` : ""}`
          : null;
        const close = () => setDetailFood(null);
        return React.createElement("div", {
          "data-diary-entry-detail-modal": "true",
          "data-safe-area-dialog": "16",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": uiText("Detalhes do alimento", "Food details", "Detalles del alimento"),
          tabIndex: -1,
          autoFocus: true,
          ref: node => {
            if (node && typeof node.focus === "function") node.focus();
          },
          onKeyDown: event => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            close();
          },
          onClick: close,
          style: {
            position: "fixed", inset: 0, zIndex: 10020, background: "rgba(0,0,0,0.72)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16
          }
        }, React.createElement("div", {
          "data-diary-entry-detail-panel": "true",
          onClick: event => event.stopPropagation(),
          style: {
            width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14,
            padding: isMobileView ? 14 : 20, boxShadow: "0 18px 60px rgba(0,0,0,0.4)"
          }
        },
        React.createElement("div", {
          "data-diary-entry-detail-header": "true",
          style: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", marginBottom: 14 }
        }, React.createElement("div", null,
          React.createElement("div", {
            style: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1.2, color: "var(--muted)" }
          }, uiText("Detalhes do alimento", "Food details", "Detalles del alimento")),
          React.createElement("div", {
            style: { fontSize: 21, fontWeight: 750, color: "var(--text2)", marginTop: 4 }
          }, entry.name)
        ), React.createElement("button", {
          type: "button", onClick: close,
          "aria-label": uiText("Fechar", "Close", "Cerrar"),
          style: { background: "none", border: "none", color: "var(--muted)", fontSize: 22, cursor: "pointer" }
        }, "×")),
        entry._estimated === true && React.createElement("div", {
          "data-diary-entry-ai-estimate": "true",
          style: {
            background: "var(--ai-bg)", border: "1px solid var(--ai-border)", color: "var(--ai-text)",
            borderRadius: 8, padding: "8px 10px", marginBottom: 12, fontSize: 12
          }
        }, estimatedSource
          ? uiText(`Estimativa por IA a partir de ${estimatedSource}.`, `AI estimate from ${estimatedSource}.`, `Estimación por IA a partir de ${estimatedSource}.`)
          : uiText("Estimativa por IA.", "AI estimate.", "Estimación por IA.")),
        React.createElement("div", {
          "data-diary-entry-detail-meta": "true",
          style: {
            display: "grid", gridTemplateColumns: isMobileView ? "1fr" : "repeat(3, minmax(0, 1fr))",
            gap: 8, marginBottom: nutrients.length ? 14 : 0
          }
        }, [
          [uiText("Categoria", "Category", "Categoría"), mealLabel(meal)],
          [uiText("Quantidade", "Amount", "Cantidad"), quantity],
          [uiText("Horário", "Time", "Hora"), entry.time]
        ].filter(([, value]) => value !== null && value !== undefined && value !== "")
          .map(([label, value]) => React.createElement("div", {
            key: label,
            style: { background: "var(--bg)", border: "1px solid var(--border3)", borderRadius: 8, padding: "9px 10px" }
          }, React.createElement("div", {
            style: { fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.8 }
          }, label), React.createElement("div", {
            style: { fontSize: 14, color: "var(--text2)", fontWeight: 650, marginTop: 3 }
          }, value)))),
        nutrients.length > 0 && React.createElement("div", null,
          React.createElement("div", {
            style: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "var(--muted)", marginBottom: 8 }
          }, uiText("Nutrientes registrados", "Logged nutrients", "Nutrientes registrados")),
          React.createElement("div", {
            "data-diary-entry-detail-nutrients": "true",
            style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8 }
          }, nutrients.map(field => React.createElement("div", {
            key: field.key,
            "data-diary-entry-nutrient": field.key,
            style: { background: "var(--surface3)", border: "1px solid var(--border3)", borderRadius: 8, padding: "9px 10px" }
          }, React.createElement("div", {
            style: { fontSize: 11, color: "var(--muted)" }
          }, text(field.labelKey)), React.createElement("div", {
            style: { fontSize: 15, color: "var(--text2)", fontWeight: 700, marginTop: 3 }
          }, detailNumber(entry[field.key]), " ", field.unit))))),
        React.createElement("button", {
          type: "button", onClick: close, style: { ...btn, marginTop: 14 }
        }, uiText("Fechar", "Close", "Cerrar"))));
      }
      function provisionalReasonText(reason) {
        const nutrient = mealScoreLabel(reason?.nutrient);
        const missing = Number(reason?.missingItemCount) || 0;
        const total = Number(reason?.totalItemCount) || 0;
        const scope = reason?.scope === "consumed"
          ? uiText("registros anteriores do dia", "earlier entries today", "registros anteriores del día")
          : uiText("alimentos desta refeição", "foods in this meal", "alimentos de esta comida");
        return `${nutrient}: ${uiText("faltam dados em", "data is missing for", "faltan datos en")} ${missing} ${uiText("de", "of", "de")} ${total} ${scope}.`;
      }
      function renderMealEvaluationDetail() {
        if (!diaryMealEvaluationDetail?.snapshot) return null;
        const detail = diaryMealEvaluationDetail;
        const snapshot = detail.snapshot;
        const coverage = Number.isFinite(snapshot.coverage) ? Math.round(snapshot.coverage * 100) : 0;
        const components = Object.values(snapshot.components || {}).filter(component => component?.available);
        const reasons = Array.isArray(snapshot.provisionalReasons) ? snapshot.provisionalReasons : [];
        const scoreColor = evaluationColor(snapshot.score);
        return React.createElement("div", {
          "data-diary-meal-evaluation-modal": "true",
          "data-safe-area-dialog": "16",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": uiText("Avaliação salva da refeição", "Saved meal assessment", "Evaluación guardada de la comida"),
          onClick: () => setDiaryMealEvaluationDetail(null),
          style: {
            position: "fixed", inset: 0, zIndex: 10020, background: "rgba(0,0,0,0.72)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16
          }
        }, React.createElement("div", {
          onClick: event => event.stopPropagation(),
          style: {
            width: "100%", maxWidth: 620, maxHeight: "90vh", overflowY: "auto",
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14,
            padding: isMobileView ? 14 : 20, boxShadow: "0 18px 60px rgba(0,0,0,0.4)"
          }
        },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", marginBottom: 14 } },
          React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 14, textTransform: "uppercase", letterSpacing: 1.2, color: "var(--muted)" } }, uiText("Avaliação salva", "Saved assessment", "Evaluación guardada")),
            React.createElement("div", { style: { fontSize: 12, color: "var(--dim)", marginTop: 4 } }, mealLabel(detail.meal), " · ", detail.entryIds.length, " ", uiText(detail.entryIds.length === 1 ? "alimento" : "alimentos", detail.entryIds.length === 1 ? "food" : "foods", detail.entryIds.length === 1 ? "alimento" : "alimentos"))
          ),
          React.createElement("button", { type: "button", onClick: () => setDiaryMealEvaluationDetail(null), "aria-label": uiText("Fechar", "Close", "Cerrar"), style: { background: "none", border: "none", color: "var(--muted)", fontSize: 22, cursor: "pointer" } }, "×")
        ),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: isMobileView ? "1fr" : "150px 1fr", gap: 12, marginBottom: 12 } },
          React.createElement("div", { style: { background: "var(--bg)", border: "1px solid var(--border3)", borderRadius: 10, padding: 14, textAlign: "center" } },
            React.createElement("div", { style: { fontSize: 34, fontWeight: 800, color: scoreColor } }, snapshot.score.toFixed(2)),
            React.createElement("div", { style: { fontSize: 12, color: "var(--muted)" } }, uiText("de 5,00", "out of 5.00", "de 5,00")),
            React.createElement("div", { style: { fontSize: 12, color: scoreColor, fontWeight: 700, marginTop: 5 } }, scoreBand(snapshot.score))
          ),
          React.createElement("div", { style: { background: "var(--bg)", border: "1px solid var(--border3)", borderRadius: 10, padding: 12, fontSize: 13, lineHeight: 1.55, color: "var(--text3)" } },
            React.createElement("div", null, React.createElement("b", null, uiText("Confiança dos dados: ", "Data confidence: ", "Confianza de los datos: ")), confidenceLabel(snapshot.confidence)),
            React.createElement("div", { style: { marginTop: 5 } }, React.createElement("b", null, uiText("Cobertura: ", "Coverage: ", "Cobertura: ")), coverage, "%"),
            React.createElement("div", { style: { marginTop: 5, color: "var(--dim)" } }, uiText("Esta é a avaliação aceita no momento do registro; ela não é recalculada automaticamente.", "This is the assessment accepted when the meal was logged; it is not recalculated automatically.", "Esta es la evaluación aceptada al registrar la comida; no se recalcula automáticamente."))
          )
        ),
        snapshot.provisional && React.createElement("div", { style: { background: "var(--btn-warn)", border: "1px solid var(--btn-warn-border)", borderRadius: 8, padding: "9px 10px", marginBottom: 12, color: "var(--btn-warn-text)", fontSize: 12, lineHeight: 1.5 } },
          React.createElement("b", null, uiText("Nota provisória", "Provisional score", "Nota provisional")),
          reasons.map((reason, index) => React.createElement("div", { key: `${reason.nutrient || "unknown"}-${reason.scope || "unknown"}-${index}`, style: { marginTop: 3 } }, provisionalReasonText(reason)))
        ),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: isMobileView ? "1fr" : "repeat(auto-fit, minmax(120px, 1fr))", gap: 8 } }, components.map(component => React.createElement("div", { key: component.key, style: { background: "var(--surface3)", border: "1px solid var(--border3)", borderRadius: 8, padding: "9px 10px" } },
          React.createElement("div", { style: { fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.8 } }, mealScoreLabel(component.key)),
          React.createElement("div", { style: { fontSize: 18, fontWeight: 750, color: evaluationColor(component.score), marginTop: 3 } }, (component.score * 5).toFixed(2), " / 5")
        ))),
        React.createElement("button", { type: "button", onClick: () => setDiaryMealEvaluationDetail(null), style: { ...btn, marginTop: 14 } }, uiText("Fechar", "Close", "Cerrar"))
        ));
      }
      const supplementResultCountLabel = count => uiText(
        `${count} ${count === 1 ? "resultado" : "resultados"}`,
        `${count} ${count === 1 ? "result" : "results"}`,
        `${count} ${count === 1 ? "resultado" : "resultados"}`
      );
    function renderDailyMicros() {
        if (!hasMicros) return null;
        return /*#__PURE__*/React.createElement("div", {
          "data-diary-micros": "true",
          style: {
            marginTop: 16,
            paddingTop: 14,
            borderTop: "1px solid var(--border3)"
          }
        }, /*#__PURE__*/React.createElement("div", {
          "data-tutorial": "microLabel",
          style: {
            color: "var(--muted)",
            fontSize: 13,
            fontWeight: 500,
            marginBottom: 8
          }
        }, text('microLabel')), dailyMicros.map(field => {
          if (field.value === 0) return null;
          return /*#__PURE__*/React.createElement("div", {
            key: field.key,
            style: {
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: "5px 0",
              borderBottom: "1px solid var(--border3)",
              fontSize: 12
            }
          }, /*#__PURE__*/React.createElement("span", {
            style: { color: "var(--muted)" }
          }, field.label), /*#__PURE__*/React.createElement("span", {
            style: { color: "var(--muted2)" }
          }, field.value % 1 === 0 ? field.value : field.value.toFixed(2), " ", field.unit));
        }));
      }

    function renderMealSuggestionAdvancedControls() {
        const automaticLimits = getAutomaticMealSuggestionLimits();
        const autoMaxKcal = automaticLimits.kcalMax;
        const autoMaxProtein = automaticLimits.proteinMax;
        const autoMinProtein = Math.round(autoMaxProtein * 0.5);
        const compactLabel = {
          display: "block",
          color: "var(--text2)",
          fontSize: 12,
          marginBottom: 4
        };

        const limitFields = [
          {
            key: "kcalMin",
            label: uiText("Calorias min.", "Min calories", "Calorías mín."),
            unit: "kcal",
            value: gaKcalMin,
            set: setGAKcalMin,
            placeholder: uiText("auto: sem mínimo", "auto: no minimum", "auto: sin mínimo")
          },
          {
            key: "protMin",
            label: uiText("Proteína min.", "Min protein", "Proteína mín."),
            unit: "g",
            value: gaProtMin,
            set: setGAProtMin,
            placeholder: uiText("auto: aprox. ", "auto: about ", "auto: aprox. ") + autoMinProtein + "g"
          }
        ];

        const automaticMaxControls = React.createElement("div", {
          style: {
            background: "var(--surface3)",
            border: "1px solid var(--border3)",
            borderRadius: 8,
            padding: 10,
            marginBottom: 10
          }
        },
          React.createElement("div", {
            style: {fontSize: 12, color: "var(--muted)", marginBottom: 8, lineHeight: 1.45}
          }, uiText(
            "Limites automáticos para uma refeição agora, calculados pelo que falta no dia e pelas horas até meia-noite. Você pode substituí-los.",
            "Automatic limits for one meal now, based on what remains today and the hours until midnight. You can override them.",
            "Límites automáticos para una comida ahora, calculados según lo que falta hoy y las horas hasta medianoche. Puedes modificarlos."
          )),
          React.createElement("div", {
            style: {display: "grid", gridTemplateColumns: isMobileView ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 8}
          }, [
            {
              key: "kcalMax",
              label: uiText("Calorias máximas da refeição", "Maximum meal calories", "Calorías máximas de la comida"),
              unit: "kcal",
              value: gaKcalMax,
              set: setGAKcalMax,
              placeholder: autoMaxKcal
            },
            {
              key: "protMax",
              label: uiText("Proteína máxima da refeição", "Maximum meal protein", "Proteína máxima de la comida"),
              unit: "g",
              value: gaProtMax,
              set: setGAProtMax,
              placeholder: autoMaxProtein
            }
          ].map(item => React.createElement("label", {key: item.key, style: {display: "block", minWidth: 0}},
            React.createElement("span", {style: compactLabel}, item.label),
            React.createElement("div", {style: {display: "flex", alignItems: "center", gap: 6}},
              React.createElement("input", {
                type: "number",
                min: 0,
                value: item.value,
                placeholder: uiText("automático: ", "automatic: ", "automático: ") + item.placeholder,
                onChange: event => item.set(event.target.value),
                style: {...inp, marginTop: 0, minWidth: 0, flex: 1}
              }),
              React.createElement("span", {style: {color: "var(--muted)", fontSize: 11, width: 28}}, item.unit)
            )
          ))),
          React.createElement("div", {style: {fontSize: 11, color: "var(--dim)", marginTop: 7}},
            uiText("Referência temporal: ", "Time reference: ", "Referencia temporal: "),
            Math.round(automaticLimits.hoursLeft * 10) / 10,
            uiText("h restantes · ", "h left · ", "h restantes · "),
            Math.round(automaticLimits.timeShare * 100),
            uiText("% do restante do dia nesta refeição.", "% of today's remainder in this meal.", "% de lo que queda del día en esta comida.")
          )
        );

        const q = gaFoodSearch.trim().toLowerCase();
        const filteredFoods = pantry
          .slice()
          .sort((a, b) => (a.name || "").localeCompare(b.name || "", sortLocaleForLang(lang), { sensitivity: "base" }))
          .filter(food => !q || (food.name || "").toLowerCase().includes(q));

        const foodPicker = !gaUseAll && React.createElement("div", {
          style: {
            background: "var(--surface3)",
            border: "1px solid var(--border3)",
            borderRadius: 8,
            padding: 10,
            marginBottom: 10,
            maxHeight: 190,
            overflowY: "auto"
          }
        },
          React.createElement("input", {
            type: "search",
            value: gaFoodSearch,
            onChange: e => setGAFoodSearch(e.target.value),
            placeholder: uiText("Pesquisar alimento pelo nome", "Search food by name", "Buscar alimento por nombre"),
            style: { ...inp, marginTop: 0, marginBottom: 8 }
          }),
          React.createElement("div", {
            style: { color: "var(--muted)", fontSize: 12, marginBottom: 8 }
          }, uiText("Selecione os alimentos a incluir:", "Select foods to include:", "Selecciona los alimentos que se incluirán:")),
          filteredFoods.length
            ? filteredFoods.map(food => React.createElement(CheckboxField, {
              key: food.id,
              id: `ga-food-${food.id}`,
              compact: true,
              checked: !!gaSelIds[food.id],
              onChange: checked => setGASelIds(prev => ({ ...prev, [food.id]: checked })),
              label: food.name,
              description: `${food.kcal100 || 0} kcal · ${food.protein100 || 0} g ${uiText("proteína", "protein", "proteína")}`
            }))
            : React.createElement("div", {
              style: { color: "var(--muted)", fontSize: 12 }
            }, uiText("Nenhum alimento encontrado.", "No foods found.", "No se encontraron alimentos."))
        );

        const advancedPanel = gaAdvancedOpen && React.createElement("div", {
          style: {
            background: "var(--surface3)",
            border: "1px solid var(--border3)",
            borderRadius: 8,
            padding: 10,
            marginBottom: 12
          }
        },
          React.createElement("div", {
            style: {
              display: "grid",
              gridTemplateColumns: isMobileView ? "1fr" : "140px 1fr",
              gap: 10,
              alignItems: "center",
              marginBottom: 12
            }
          },
            React.createElement("label", { style: compactLabel }, uiText("Máx. unidades por alimento", "Global max units per food", "Máx. unidades por alimento")),
            React.createElement("input", {
              type: "number",
              min: 1,
              max: 20,
              value: gaGlobalMax,
              onChange: e => setGAGlobalMax(parseInt(e.target.value) || 5),
              style: { ...inp, marginTop: 0 }
            })
          ),
          React.createElement(SliderField, {
            id: "ga-meal-size-slider",
            label: uiText("Ajuste fino do tamanho", "Fine-tune meal size", "Ajuste fino del tamaño"),
            value: gaTolerance,
            onChange: setGATolerance,
            min: -40,
            max: 40,
            valueText: (gaTolerance > 0 ? "+" : "") + gaTolerance + "% · " + autoMaxKcal + " kcal",
            minLabel: uiText("− déficit", "− deficit", "− déficit"),
            centerLabel: "0%",
            maxLabel: uiText("+ superávit", "+ surplus", "+ superávit"),
            style: { marginBottom: 10 }
          }),
          React.createElement(CheckboxField, {
            id: "ga-protein-flexibility-toggle",
            checked: gaUseProtTol,
            onChange: setGAUseProtTol,
            label: uiText("Definir flexibilidade de proteína", "Set protein flexibility", "Definir flexibilidad de proteína"),
            description: uiText("Exibe o ajuste dependente somente quando ativo.", "Shows the dependent adjustment only while active.", "Muestra el ajuste dependiente solo cuando está activo."),
            style: { marginBottom: gaUseProtTol ? 4 : 10 }
          }),
          gaUseProtTol && React.createElement(SliderField, {
            id: "ga-protein-flexibility-slider",
            label: uiText("Flexibilidade de proteína", "Protein flexibility", "Flexibilidad de proteína"),
            value: gaProtTolerance,
            onChange: setGAProtTolerance,
            min: 5,
            max: 50,
            valueText: gaProtTolerance + "%",
            minLabel: "5%",
            centerLabel: uiText("ajuste fino", "fine adjustment", "ajuste fino"),
            maxLabel: "50%",
            tone: "protein",
            style: { marginBottom: 12, marginLeft: 10, borderLeft: "2px solid var(--accent-protein-fill)" }
          }),
          React.createElement("div", {
            style: {
              borderTop: "1px solid var(--border2)",
              paddingTop: 10
            }
          },
            React.createElement("div", {
              style: {
                fontSize: 12,
                color: "var(--muted)",
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 8
              }
            }, uiText("Limites mínimos (opcional)", "Minimum limits (optional)", "Límites mínimos (opcional)")),
            React.createElement("div", {
              style: {
                display: "grid",
                gridTemplateColumns: isMobileView ? "1fr" : "repeat(2, minmax(0, 1fr))",
                gap: 8
              }
            }, limitFields.map(item => React.createElement("label", {
              key: item.key,
              style: { display: "block", minWidth: 0 }
            },
              React.createElement("span", { style: compactLabel }, item.label),
              React.createElement("div", {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: 6
                }
              },
                React.createElement("input", {
                  type: "number",
                  min: 0,
                  value: item.value,
                  placeholder: item.placeholder,
                  onChange: e => item.set(e.target.value),
                  style: { ...inp, marginTop: 0, minWidth: 0, flex: 1 }
                }),
                React.createElement("span", {
                  style: { color: "var(--muted)", fontSize: 11, width: 28 }
                }, item.unit)
              )
            )))
          )
        );

        return React.createElement(React.Fragment, null,
          automaticMaxControls,
          foodPicker,
          React.createElement("button", {
            onClick: () => setGAAdvancedOpen(v => !v),
            style: {
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid var(--border2)",
              background: "transparent",
              color: "var(--text2)",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 13,
              marginBottom: gaAdvancedOpen ? 10 : 12,
              textAlign: "left"
            }
        }, (gaAdvancedOpen ? "▼ " : "▶ ") + uiText("Ajustes avançados opcionais", "Advanced optional adjustments", "Ajustes avanzados opcionales")),
          advancedPanel
        );
      }

    function renderGAResultCard(result, index) {
        return React.createElement(GaResultCard, {
          key: index,
          result,
          index,
          activeLog,
          goals,
          lang,
          isMobileView,
          evaluateMealItems,
          getMealScoreBrief: mealScoreBrief,
          getMealScoreEvaluationText: mealScoreEvaluationText,
          onAdd: addGAResultToDiary
        });
      }

      if (section === "ticker") return /*#__PURE__*/React.createElement("div", {
    "data-header-ticker": "true",
    "data-ticker-phase": tickerPhase,
    "data-ticker-direction": tickerDirection > 0 ? "forward" : "backward",
    "data-ticker-index": safeTickerIndex,
    "data-ticker-tone": activeTickerSlide?.tone || "neutral",
    "data-ticker-timer-reset": tickerTimerReset,
    onPointerDown: handleTickerPointerDown,
    onPointerMove: handleTickerPointerMove,
    onPointerUp: finishTickerPointer,
    onPointerCancel: finishTickerPointer,
    style: {
      flex: "0 0 100%",
      minWidth: 0,
      overflow: "hidden",
      touchAction: "pan-y",
      cursor: "grab",
      userSelect: "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-ticker-content": "true",
    style: {
      display: "flex",
      alignItems: "flex-start",
      gap: 8,
      width: "100%",
      minHeight: 34,
      color: tickerToneColor,
      fontWeight: activeTickerSlide?.tone === "alert" ? 600 : 500,
      opacity: tickerPhase === "exit" || tickerPhase === "prepare" ? 0 : tickerDragOffset ? 1 - Math.min(Math.abs(tickerDragOffset) / 160, 0.25) : 1,
      transform: tickerDragOffset ? `translateX(${tickerDragOffset}px)` : tickerPhase === "exit" ? `translateX(${-tickerDirection * 22}px)` : tickerPhase === "prepare" ? `translateX(${tickerDirection * 22}px)` : "translateX(0px)",
      transition: tickerDragOffset || tickerPhase === "prepare" ? "none" : tickerPhase === "exit" ? "transform 150ms ease, opacity 150ms ease" : "transform 300ms var(--ease-spring), opacity 220ms ease"
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    "data-ticker-icon": "true",
    style: {fontSize: 15, flexShrink: 0, lineHeight: 1.4}
  }, activeTickerSlide?.icon || "\u2726"), /*#__PURE__*/React.createElement("span", {
    "data-ticker-text": "true",
    style: {
      flex: 1,
      minWidth: 0,
      overflow: "visible",
      textOverflow: "clip",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      fontSize: 12.5,
      lineHeight: 1.4
    }
  }, activeTickerSlide?.text || "")), tickerSlides.length > 1 && /*#__PURE__*/React.createElement("div", {
    "data-ticker-dots": "true",
    style: {display: "flex", justifyContent: "center", gap: 5, marginTop: 7}
  }, tickerSlides.map((slide, index) => /*#__PURE__*/React.createElement("button", {
    key: slide.key,
    type: "button",
    "data-ticker-dot-active": index === safeTickerIndex ? "true" : "false",
    "aria-label": uiText(`Ir para indicador ${index + 1}`, `Go to indicator ${index + 1}`, `Ir al indicador ${index + 1}`),
    onClick: () => {
      if (index === safeTickerIndex) {
        setTickerTimerReset(value => value + 1);
        return;
      }
      moveTicker(index > safeTickerIndex ? 1 : -1, true);
    },
    style: {
      width: index === safeTickerIndex ? 14 : 6,
      height: 6,
      minHeight: 0,
      padding: 0,
      border: 0,
      borderRadius: 999,
      background: index === safeTickerIndex ? "var(--accent-kcal-fill)" : "var(--text-muted)",
      opacity: index === safeTickerIndex ? 0.9 : 0.35,
      transition: "width 300ms var(--ease-spring), background 200ms ease",
      cursor: "pointer"
    }
  }))));
      const renderAnalysis = () => /*#__PURE__*/React.createElement("button", {
    onClick: () => generateFeedback("day"),
    "data-action-insight": "true",
    disabled: feedbackLoading && feedbackPeriod === "day",
    style: {
      width: "100%",
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: feedbackLoading && feedbackPeriod === "day" ? "#555" : "#c8a0e8",
      padding: "10px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, feedbackLoading && feedbackPeriod === "day" ? text('analyzing') : isMobileView && isToday ? uiText('Analisar hoje', 'Analyze today', 'Analizar hoy') : text('analyzeDayBtn'));
      const renderSuggestions = () => /*#__PURE__*/React.createElement("div", {
    "data-diary-suggestion-block": "true",
    style: {
      background: "var(--surface3)",
      borderBottom: "1px solid var(--border3)",
      padding: "7px 20px",
      display: tab === "diario" ? "block" : "none",
      order: 7
    }
  }, /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "suggest-meal-button",
    onClick: openMealSuggestions,
    disabled: gaRunning || suggestLoading,
    style: {
      width: "100%",
      ...aiButtonStyle,
      background: gaRunning || suggestLoading ? "var(--btn-inactive)" : aiButtonStyle.background,
      color: gaRunning || suggestLoading ? "var(--muted)" : aiButtonStyle.color,
      padding: "7px",
      borderRadius: 6,
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: gaRunning || suggestLoading ? "default" : "pointer",
      fontFamily: "inherit"
    }
  }, gaRunning || suggestLoading ? text('suggesting') : text('suggestBtn')), isMobileView && isToday && renderAnalysis(), showGA && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      background: "var(--surface)",
      border: "1px solid var(--border2)",
      borderRadius: 10,
      padding: isMobileView ? 12 : 14,
      boxShadow: "0 10px 28px rgba(0,0,0,0.08)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      fontWeight: 700
    }
  }, uiText("Sugestões de refeição", "Meal suggestions", "Sugerencias de comida")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--dim)",
      marginTop: 4
    }
  }, uiText(
    "Escolha os parâmetros e gere combinações com a despensa.",
    "Choose parameters and generate combinations from your pantry.",
    "Elige los parámetros y genera combinaciones desde tu despensa."
  ))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowGA(false),
    style: {
      background: "var(--btn-inactive)",
      border: "1px solid var(--btn-inactive-border)",
      color: "var(--muted)",
      borderRadius: 999,
      width: 32,
      height: 32,
      fontSize: 18,
      cursor: "pointer",
      flexShrink: 0
    }
  }, "\xD7")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: isMobileView ? "1fr" : "1fr 1fr",
      gap: 10,
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Tamanho", "Meal size", "Tamaño")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: 6,
      marginTop: 4
    }
  }, [[-20, uiText("Leve", "Light", "Ligera")], [0, uiText("Equilibrada", "Balanced", "Equilibrada")], [20, uiText("Reforçada", "Reinforced", "Reforzada")]].map(([value, label]) => /*#__PURE__*/React.createElement("button", {
    key: value,
    onClick: () => setGATolerance(value),
    style: {
      ...sBtn(Math.abs(gaTolerance - value) <= 10 ? "var(--btn-ok)" : "transparent", Math.abs(gaTolerance - value) <= 10 ? "var(--btn-ok-border)" : "var(--border2)", Math.abs(gaTolerance - value) <= 10 ? "var(--btn-ok-text)" : "var(--muted)"),
      marginTop: 0,
      padding: "7px 6px",
      fontSize: 12
    }
  }, label)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(ChoiceField, {
    id: "ga-target-meal-choice",
    label: uiText("Refeição alvo", "Target meal", "Comida objetivo"),
    value: gaTargetMeal || MEALS[1],
    onChange: setGATargetMeal,
    options: MEALS.map(meal => ({ value: meal, label: mealLabel(meal) })),
    helperText: uiText("Escolha onde aplicar a sugestão", "Choose where to apply the suggestion", "Elige dónde aplicar la sugerencia"),
    closeLabel: uiText("Fechar seletor", "Close selector", "Cerrar selector")
  }))), /*#__PURE__*/React.createElement(CheckboxField, {
    id: "ga-use-all-pantry-foods",
    checked: gaUseAll,
    onChange: setGAUseAll,
    label: uiText("Usar todos os alimentos da despensa automaticamente.", "Use all pantry foods automatically.", "Usar todos los alimentos de la despensa automáticamente."),
    description: uiText("A seleção manual fica preservada ao desativar.", "The manual selection is preserved when disabled.", "La selección manual se conserva al desactivar."),
    style: { marginBottom: 10 }
  }), renderMealSuggestionAdvancedControls(), /*#__PURE__*/React.createElement("button", {
    onClick: runGASafely,
    disabled: gaRunning,
    style: {
      ...btn,
      marginTop: 0,
      opacity: gaRunning ? 0.65 : 1
    }
  }, gaRunning ? uiText("Buscando... ", "Searching... ", "Buscando... ") + gaProgress + "%" : uiText("Buscar sugestões", "Find suggestions", "Buscar sugerencias")), gaRunning && /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      background: "var(--track)",
      borderRadius: 999,
      overflow: "hidden",
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: gaProgress + "%",
      height: "100%",
      background: "var(--btn-ok-text)",
      transition: "width 240ms ease"
    }
  })), gaResults.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      display: "grid",
      gap: 10
    }
  }, gaResults.map(renderGAResultCard)), gaHasSearched && !gaRunning && gaResults.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      padding: 10,
      border: "1px solid var(--border2)",
      borderRadius: 8,
      background: "var(--surface2)",
      color: "var(--muted)",
      fontSize: 13,
      lineHeight: 1.4
    }
  }, uiText(
    "Nenhuma combinação encontrou esses critérios. Tente flexibilizar os limites ou usar mais alimentos da despensa.",
    "No combination matched these criteria. Try relaxing the limits or using more pantry foods.",
    "Ninguna combinación coincidió con estos criterios. Prueba flexibilizar los límites o usar más alimentos de la despensa."
  ))));
      if (section === "summary" && isMobileView && tab !== "diario") return null;
      if (section === "summary") return React.createElement(React.Fragment, null,
        isMobileView ? renderMobileSummary(props) : React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    "data-diary-greeting": "true",
    style: {
      padding: "10px 28px 14px",
      background: "var(--surface)",
      display: tab === "diario" ? "block" : "none",
      order: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: isMobileView ? 18 : 20,
      lineHeight: 1.2,
      color: "var(--text)",
      fontWeight: 700,
      letterSpacing: 0,
      overflowWrap: "anywhere"
    }
  }, greetingText), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4,
      fontSize: 13,
      color: "var(--muted)",
      lineHeight: 1.35
    }
  }, greetingLine)), /*#__PURE__*/React.createElement("div", {
    "data-diary-metrics": "true",
    style: {
      display: tab === "diario" ? "flex" : "none",
      background: "var(--surface)",
      borderBottom: "1px solid var(--border)",
      order: 5
    }
  }, [{
    key: "kcal",
    label: text('calories'),
    val: tot.kcal,
    goal: goals.kcal,
    color: caloriesColor,
    unit: text('kcalUnit')
  }, {
    key: "protein",
    label: text('protein'),
    val: tot.protein,
    goal: goals.protein,
    color: proteinColor,
    unit: "g"
  }, {
    key: "carbs",
    label: text('carbs'),
    val: tot.carbs,
    goal: goals.carbs,
    color: "#a96ec8",
    unit: "g"
  }, {
    key: "water",
    label: text('water'),
    val: totalWater ?? 0,
    goal: goals.water,
    color: "var(--accent-water-fill)",
    unit: "ml"
  }].map(({
    key,
    label,
    val,
    goal,
    color,
    unit
  }) => /*#__PURE__*/React.createElement("div", {
    key: label,
    "data-metric-category": key,
    className: "focus-block--no-transparency",
    role: "button",
    tabIndex: 0,
    "aria-label": uiText("Todos os nutrientes", "All nutrients", "Todos los nutrientes"),
    onClick: () => setExpandMicros(true),
    onKeyDown: event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      setExpandMicros(true);
    },
    style: {
      flex: 1,
      padding: "14px 8px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 5,
      borderRight: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-metric-ring": "true",
    style: {
      position: "relative",
      width: 76,
      height: 76
    }
  }, /*#__PURE__*/React.createElement(Ring, {
    value: val,
    max: goal,
    color: color
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 600,
      color: val > goal ? "#ff4d4d" : color
    }
  }, Math.round(val)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: "var(--dim)"
    }
  }, unit))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--muted)",
      letterSpacing: 1,
      textTransform: "uppercase"
    }
  }, isMobileView ? label : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", null, label), desktopMetricIcon(key))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--faint)"
    }
  }, uiText('meta ', 'goal ', 'meta '), goal, unit), label === text('protein') && remainProtein > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      fontSize: 13,
      color: proteinColor
    }
  }, uiText("Faltam ", "Missing ", "Faltan "), /*#__PURE__*/React.createElement("b", null, remainProtein, "g"), uiText(" proteína", " protein", " de proteína")), label === text('calories') && remainKcal > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      fontSize: 13,
      color: caloriesColor
    }
  }, uiText("Faltam ", "Missing ", "Faltan "), /*#__PURE__*/React.createElement("b", null, remainKcal), " kcal")), /*#__PURE__*/React.createElement("div", {
    "data-metric-progress": "true",
    style: { width: "100%", height: 7, borderRadius: 8, overflow: "hidden", background: "color-mix(in srgb, " + color + " 18%, transparent)" }
  }, /*#__PURE__*/React.createElement("div", {
    style: { width: Math.min(100, goal > 0 ? val / goal * 100 : 0) + "%", height: "100%", borderRadius: 8, background: color, transition: "width var(--dur-base) var(--ease-spring)" }
  })))), allEntries.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-day-progress-top": "true",
    style: {
      flex: "1 0 100%",
      display: "flex",
      justifyContent: "center",
      gap: 8,
      padding: "8px 12px",
      color: "var(--muted)",
      fontSize: 12
    }
  }, /*#__PURE__*/React.createElement("span", null, dayProteinPct, "% ", uiText("proteína", "protein", "proteína")), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "·"), /*#__PURE__*/React.createElement("span", null, dayKcalPct, "% kcal"))), renderSuggestions()), isMobileView ? expandMicros && React.createElement(NutrientSheet, { diary: props }) : /*#__PURE__*/React.createElement("div", {
    "data-diary-nutrients": "true",
    "data-expanded": expandMicros ? "true" : "false",
  role: expandMicros ? "dialog" : undefined,
  "aria-modal": expandMicros ? "true" : undefined,
  "aria-label": expandMicros ? uiText("Todos os nutrientes", "All nutrients", "Todos los nutrientes") : undefined,
  tabIndex: expandMicros ? -1 : undefined,
  onKeyDown: event => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    setExpandMicros(false);
  },
    style: {
      background: "var(--surface)",
      borderBottom: "1px solid var(--border)",
      padding: "12px 20px",
      display: tab === "diario" ? "block" : "none",
      order: 6
    }
  }, /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "microLabel",
    "data-diary-nutrients-title": "true",
    onClick: () => setExpandMicros(false),
    "aria-label": uiText("Fechar todos os nutrientes", "Close all nutrients", "Cerrar todos los nutrientes"),
    style: {
      width: "100%",
      background: "none",
      border: "none",
      color: "var(--muted)",
      padding: "2px 0 8px",
      fontSize: 14,
      letterSpacing: 1,
      textTransform: "uppercase",
      cursor: "pointer",
      textAlign: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      fontFamily: "inherit"
    }
  }, /*#__PURE__*/React.createElement("span", null, uiText("Nutrientes", "Nutrients", "Nutrientes"), " · ", dateLabel(viewDate, lang)), /*#__PURE__*/React.createElement("span", null, "×")), expandMicros && /*#__PURE__*/React.createElement("div", {
    "data-diary-nutrients-content": "true",
    style: {
      overflow: "hidden",
      animation: "softIn 220ms ease-out both"
    }
  }, /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.protein * 10) / 10,
    max: goals.protein,
    color: proteinColor,
    label: text('protein'),
    unit: "g"
  }), /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.kcal),
    max: goals.kcal,
    color: caloriesColor,
    label: text('calories'),
    unit: text('kcalUnit')
  }), /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.carbs * 10) / 10,
    max: goals.carbs,
    color: "#a96ec8",
    label: text('carbs'),
    unit: "g"
  }), tot.sugars > 0 && /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.sugars * 10) / 10,
    max: 0,
    color: "#a96ec8",
    label: text('sugars'),
    unit: "g",
    sub: true
  }), /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.fat * 10) / 10,
    max: goals.fat,
    color: "#c86e8e",
    label: text('fat'),
    unit: "g"
  }), tot.satfat > 0 && /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.satfat * 10) / 10,
    max: 20,
    color: "#c86e8e",
    label: text('satfat'),
    unit: "g",
    sub: true
  }), /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.fiber * 10) / 10,
    max: goals.fiber,
    color: "#6ec8a9",
    label: text('fiber'),
    unit: "g"
  }), /*#__PURE__*/React.createElement(Bar, {
    value: Math.round(tot.salt * 100) / 100,
    max: goals.salt,
    color: "#888",
    label: text('salt'),
    unit: "g"
  }), renderDailyMicros())));
      if (section === "content") return tab === "diario" && /*#__PURE__*/React.createElement("div", {
    "data-screen": "diario",
    "data-mobile-log": isMobileView || undefined,
    style: {
      display: "flex",
      flexDirection: "column"
    }
  }, !isMobileView && allEntries.length === 0 && /*#__PURE__*/React.createElement("div", {
    "data-day-progress-summary": allEntries.length ? "progress" : "empty",
    style: {
      marginBottom: 14,
      order: -1,
      background: diaryStatus.tone === "ok" ? "var(--notif-ok-bg)" : diaryStatus.tone === "warn" ? "var(--notif-err-bg)" : "var(--surface)",
      border: "1px solid " + (diaryStatus.tone === "ok" ? "var(--notif-ok-border)" : diaryStatus.tone === "warn" ? "var(--notif-err-border)" : "var(--border)"),
      borderRadius: 8,
      padding: "12px 14px",
      display: "grid",
      gridTemplateColumns: isMobileView ? "1fr" : "1fr auto",
      gap: 10,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      color: diaryStatus.tone === "warn" ? "var(--notif-err-text)" : "var(--text2)",
      fontSize: 15,
      fontWeight: 700,
      marginBottom: 4
    }
  }, diaryStatus.title), /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--muted)",
      fontSize: 13,
      lineHeight: 1.4
    }
  }, diaryStatus.text)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      justifyContent: isMobileView ? "flex-start" : "flex-end",
      fontSize: 12,
      color: "var(--muted)"
    }
  }, /*#__PURE__*/React.createElement("span", null, dayProteinPct, "% ", uiText("proteína", "protein", "proteína")), /*#__PURE__*/React.createElement("span", null, dayKcalPct, "% kcal"))), /*#__PURE__*/React.createElement("div", {
    "data-diary-content-stack": "true",
    style: {
      marginBottom: 14,
      order: -2,
      background: "var(--surface)",
      borderRadius: 8,
      padding: "8px 12px"
    }
  }, !isMobileView && renderDiaryWeek(props), !isMobileView && /*#__PURE__*/React.createElement("div", {
    "data-diary-date-primary": "true",
    style: {
      display: "grid",
      gridTemplateColumns: "36px minmax(0, 1fr) 36px",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => changeViewDate(addDays(viewDate, -1)),
    style: {
      background: "none",
      border: "none",
      color: "var(--muted)",
      cursor: "pointer",
      fontSize: 18,
      padding: "0 8px"
    }
  }, "\u2039"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setCalendarOpen(v => !v),
    style: {
      background: "none",
      border: "none",
      textAlign: "center",
      cursor: "pointer",
      fontFamily: "inherit",
      width: "100%",
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: isToday ? "#c8a96e" : "#c9bfb0"
    }
  }, dateLabel(viewDate, lang))), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      if (viewDate < TODAY) changeViewDate(addDays(viewDate, 1));
    },
    style: {
      background: "none",
      border: "none",
      color: viewDate >= TODAY ? "var(--faint)" : "var(--muted)",
      cursor: viewDate >= TODAY ? "default" : "pointer",
      fontSize: 18,
      padding: "0 8px"
    }
  }, "\u203A")), !isMobileView && !isToday && /*#__PURE__*/React.createElement("div", {
    "data-diary-today-row": "true",
    style: {
      display: "flex",
      justifyContent: "center",
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => changeViewDate(TODAY),
    style: {
      ...sBtn("var(--btn-info)", "var(--btn-info-border)", "var(--btn-info-text)"),
      display: "inline-flex",
      justifyContent: "center",
      cursor: "pointer"
    }
  }, uiText("Hoje", "Today", "Hoy"))), calendarOpen && isMobileView && React.createElement(MobileCalendar, { diary: props }), calendarOpen && !isMobileView && /*#__PURE__*/React.createElement("div", {
    "data-diary-calendar-sheet": "true",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": uiText("Calendário do Diário", "Diary calendar", "Calendario del Diario"),
    style: {
      marginTop: 12,
      borderTop: "1px solid var(--border3)",
      paddingTop: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-diary-calendar-sheet-header": "true",
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    "data-diary-calendar-month-shift": "previous",
    onClick: () => setCalendarMonth(m => shiftMonth(m, -1)),
    style: sBtn("transparent", "var(--border3)", "var(--muted)")
  }, "\u2039"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--text2)",
      textTransform: "uppercase",
      letterSpacing: 1
    }
  }, new Date(calendarMonth + "-01T12:00:00").toLocaleDateString(localeForLang(lang), {month: "long", year: "numeric"})), /*#__PURE__*/React.createElement("button", {
    "data-diary-calendar-month-shift": "next",
    onClick: () => {
      const next = shiftMonth(calendarMonth, 1);
      if (next <= TODAY.slice(0, 7)) setCalendarMonth(next);
    },
    disabled: calendarMonth >= TODAY.slice(0, 7),
    style: {
      ...sBtn("transparent", "var(--border3)", "var(--muted)"),
      opacity: calendarMonth >= TODAY.slice(0, 7) ? 0.4 : 1
    }
  }, "\u203A")), /*#__PURE__*/React.createElement("div", {
    "data-diary-calendar-grid": "true",
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
      gap: 4
    }
  }, pickLang(lang, ["D","S","T","Q","Q","S","S"], ["S","M","T","W","T","F","S"], ["D","L","M","X","J","V","S"]).map((d, idx) => /*#__PURE__*/React.createElement("div", {
    key: d + idx,
    style: {
      textAlign: "center",
      color: "var(--muted)",
      fontSize: 11,
      padding: "4px 0"
    }
  }, d)), monthDays(calendarMonth).map((date, idx) => {
    const marker = date ? (calendarData[calendarMonth] || {})[date] : null;
    const selected = date === viewDate;
    const disabled = !date || date > TODAY;
    return /*#__PURE__*/React.createElement("button", {
      key: date || "blank-" + idx,
      disabled,
      "data-diary-calendar-day": selected ? "selected" : date === TODAY ? "today" : "default",
      "aria-current": selected ? "date" : undefined,
      onClick: () => {
        if (!date) return;
        changeViewDate(date);
        setCalendarOpen(false);
      },
      title: marker && marker.hasData ? `${marker.kcal} kcal ? ${marker.protein}g` : "",
      style: {
        minHeight: 40,
        borderRadius: 6,
        border: selected ? "1px solid #c8a96e" : "1px solid var(--border3)",
        background: selected ? "var(--btn-info)" : "transparent",
        color: disabled ? "var(--faint)" : "var(--text2)",
        cursor: disabled ? "default" : "pointer",
        fontFamily: "inherit",
        padding: 4
      }
    }, date ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13
      }
    }, Number(date.slice(-2))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "center",
        gap: 3,
        marginTop: 4,
        minHeight: 5
      }
    }, marker && /*#__PURE__*/React.createElement("span", {
      "data-calendar-indicator": "protein",
      style: {
        display: "inline-block",
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: marker.proteinMet ? "var(--accent-protein-fill)" : "var(--text-muted)"
      }
    }), marker && /*#__PURE__*/React.createElement("span", {
      "data-calendar-indicator": "kcal",
      style: {
        display: "inline-block",
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: marker.kcalOver ? "var(--accent-danger-fill)" : marker.kcalGood ? "var(--accent-kcal-fill)" : "var(--text-muted)"
      }
    }))) : "");
  })), (() => {
    const ms = calendarMonthStats(calendarData[calendarMonth] || {});
    const legendItem = (color, label) => /*#__PURE__*/React.createElement("span", {
      style: { display: "inline-flex", alignItems: "center", gap: 5 }
    }, /*#__PURE__*/React.createElement("span", {
      style: { width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block" }
    }), label);
    return /*#__PURE__*/React.createElement("div", {
      "data-diary-calendar-stats": "true",
      style: {
        marginTop: 12,
        borderTop: "1px solid var(--border3)",
        paddingTop: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px 14px",
        fontSize: 12,
        color: "var(--muted)",
        marginBottom: 10
      }
    }, legendItem("var(--accent-protein-fill)", uiText("Proteína batida", "Protein hit", "Proteína alcanzada")), legendItem("var(--accent-kcal-fill)", uiText("Calorias na faixa", "Calories in range", "Calorías en rango")), legendItem("var(--accent-danger-fill)", uiText("Excesso calórico", "High calorie excess", "Exceso calórico")), legendItem("var(--text-muted)", uiText("Não batido / sem registro", "Not hit / no record", "No alcanzado / sin registro"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
        gap: 8,
        fontSize: 12,
        color: "var(--text2)"
      }
    }, [
      [uiText("Dias registrados", "Logged days", "Días registrados"), ms.registered],
      [uiText("Dias com proteína", "Protein days", "Días con proteína"), ms.proteinDays],
      [uiText("Média kcal", "Avg kcal", "Media kcal"), ms.avgKcalMonth],
      [uiText("Média proteína", "Avg protein", "Media proteína"), ms.avgProteinMonth + "g"],
      [uiText("Dias com excesso", "Excess days", "Días con exceso"), ms.kcalOverDays]
    ].map(([label, value]) => /*#__PURE__*/React.createElement("div", {
      key: label,
      style: {
        background: "var(--bg)",
        border: "1px solid var(--border3)",
        borderRadius: 6,
        padding: "7px 8px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: { color: "var(--muted)", marginBottom: 2 }
    }, label), /*#__PURE__*/React.createElement("b", null, value)))));
  })(), calendarLoading && /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--faint)",
      fontSize: 12,
      textAlign: "center",
      marginTop: 8
    }
  }, uiText("Carregando...", "Loading...", "Cargando..."))), !isMobileView && !isToday && (() => {
    const entries = Object.values(activeLog).flat();
    const p = entries.reduce((s, e) => s + (e.protein ?? 0), 0);
    const k = entries.reduce((s, e) => s + (e.kcal ?? 0), 0);
    if (!entries.length) return /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        color: "var(--faint)",
        fontSize: 14,
        fontStyle: "italic",
        marginBottom: 12
      }
    }, text('noRecords'));
    return /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--surface)",
        borderRadius: 6,
        padding: "10px 14px",
        marginBottom: 14,
        display: "flex",
        gap: 20,
        fontSize: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "#c8a96e"
      }
    }, Math.round(p), text('proteinUnit')), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "#8ec8c8"
      }
    }, Math.round(k), " kcal"));
  })(), isToday && isMobileView && props.waterAmountOpen && React.createElement(WaterAmountSheet, { diary: props }),
  isToday && /*#__PURE__*/React.createElement("div", {
    "data-water-block": "true",
    style: {
      display: "block",
      background: "var(--surface)",
      border: "1px solid var(--border3)",
      borderRadius: 10,
      padding: "13px 15px",
      marginBottom: 14,
      animation: "softIn 240ms ease-out both"
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-water-summary": "true",
    "aria-expanded": waterExpanded,
    onClick: event => {
      const block = event?.currentTarget?.closest("[data-water-block]");
      setWaterExpanded(expanded => !expanded);
      if (isMobileView && !waterExpanded && block) {
        requestAnimationFrame(() => {
          const actions = block.closest("[data-mobile-log]")?.querySelector(".log-actions");
          if (actions && block.querySelector("[data-water-details]")) {
            actions.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        });
      }
    },
    style: {
      width: "100%",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      padding: 0,
      background: "none",
      border: "none",
      fontFamily: "inherit",
      cursor: "pointer",
      textAlign: "left"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      textTransform: "uppercase"
    }
  }, isMobileView && React.createElement("i", null, diaryIcon("water")), uiText("Adicionar água", "Add water", "Añadir agua")), /*#__PURE__*/React.createElement("span", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      color: totalWater >= goals.water ? "#6ec8a9" : caloriesColor,
      fontSize: 14,
      fontWeight: 650
    }
  }, totalWater >= goals.water ? uiText("Meta atingida", "Goal reached", "Meta alcanzada") : `${Math.max(0, (goals.water - totalWater) / 1000).toLocaleString(localeForLang(lang), { maximumFractionDigits: 3, minimumFractionDigits: isMobileView ? 1 : 0 })} L ${uiText("restante", "to go", "restantes")}`, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      color: "var(--muted)",
      fontSize: 12,
      display: "inline-block",
      transform: waterExpanded ? "rotate(180deg)" : "rotate(0deg)",
      transition: "transform 180ms ease"
    }
  }, "\u25BC"))), /*#__PURE__*/React.createElement("div", {
    "data-water-progress": "true",
    style: {
      height: 4,
      background: "var(--track)",
      borderRadius: 999,
      marginTop: 8,
      marginBottom: waterExpanded ? 10 : 0,
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: Math.min(totalWater / goals.water * 100, 100) + "%",
      borderRadius: 999,
      background: totalWater >= goals.water ? "#6ec8a9" : caloriesColor,
      transition: "width 420ms cubic-bezier(0.2,0.8,0.2,1), background-color 220ms ease"
    }
  })), !waterExpanded && /*#__PURE__*/React.createElement("div", {
    "data-water-quick-row": "true"
  }, (waterCustomPreset || isMobileView ? [waterCustomPreset || 750] : []).concat([150, 200, 250, 330, 500]).map((ml, index) => /*#__PURE__*/React.createElement("button", {
    key: `${ml}-${index}`,
    type: "button",
    "data-water-quick-visible": ml,
    onClick: () => addWater(ml)
  }, index === 0 && (waterCustomPreset || isMobileView) ? "★ " : "", ml, " ml")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-water-custom-open": "true",
    "aria-haspopup": isMobileView ? "dialog" : undefined,
    onClick: isMobileView ? () => props.setWaterAmountOpen(true) : configureWaterCustomPreset
  }, uiText("Personalizar…", "Custom…", "Personalizar…"))),
  waterExpanded && /*#__PURE__*/React.createElement("div", {
    "data-water-details": "true",
    style: {
      animation: "softIn 180ms ease-out both"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--faint)"
    }
  }, viewWeight ? `${isTraining ? 40 : 35}ml/kg` : uiText('padrão', 'default', 'predeterminado')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": uiText("Ajustar meta de água", "Adjust water goal", "Ajustar meta de agua"),
    onClick: () => setEditWaterGoal(e => !e),
    style: {
      background: "none",
      border: "none",
      color: "var(--dim)",
      cursor: "pointer",
      fontSize: 13,
      padding: 2
    }
  }, "\u2699")), editWaterGoal && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      marginBottom: 8,
      animation: "softIn 180ms ease-out both"
    }
  }, /*#__PURE__*/React.createElement("input", {
    "data-water-goal-input": "true",
    type: "number",
    value: waterGoalInput,
    onChange: e => setWaterGoalInput(e.target.value),
    placeholder: text('currentGoal') + ' ' + goals.water + 'ml',
    style: {
      ...inp,
      flex: 1,
      marginTop: 0,
      padding: "6px 10px",
      fontSize: 12
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      const v = parseFloat(waterGoalInput);
      if (!isNaN(v) && v > 0) {
        setWaterGoal(v);
        setWaterGoalInput("");
        setEditWaterGoal(false);
      }
    },
    style: {
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      borderRadius: 999,
      padding: "6px 12px",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "ok")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 5,
      flexWrap: "wrap",
      marginBottom: 8
    }
  }, [150, 200, 250, 330, 500].map(ml => /*#__PURE__*/React.createElement("button", {
    key: ml,
    "data-water-quick": ml,
    onClick: () => addWater(ml),
    style: {
      background: "var(--btn-teal)",
      border: "1px solid var(--btn-teal-border)",
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      borderRadius: 999,
      padding: "4px 10px",
      fontSize: 14,
      cursor: "pointer"
    }
  }, ml, "ml")).concat(waterCustomPreset ? /*#__PURE__*/React.createElement("button", {
    key: "custom-water-preset",
    "data-water-quick": waterCustomPreset,
    onClick: () => addWater(waterCustomPreset),
    onDoubleClick: isMobileView ? undefined : configureWaterCustomPreset,
    title: isMobileView ? undefined : uiText("Medida personalizada. Clique duas vezes para editar.", "Custom bottle size. Double-click to edit.", "Medida personalizada. Haz doble clic para editar."),
    style: {
      background: "var(--btn-teal)",
      border: "1px solid var(--btn-teal-border)",
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      borderRadius: 999,
      padding: "4px 10px",
      fontSize: 14,
      cursor: "pointer",
      fontWeight: 700
    }
  }, isMobileView && "★ ", waterCustomPreset, "ml") : []).concat(/*#__PURE__*/React.createElement("button", {
    key: "configure-water-preset",
    "data-water-configure": "true",
    onClick: configureWaterCustomPreset,
    title: uiText("Salvar uma medida rápida personalizada", "Save a custom quick amount", "Guardar una medida rápida personalizada"),
    style: {
      background: "transparent",
      border: "1px dashed var(--btn-teal-border)",
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      borderRadius: 999,
      padding: "4px 11px",
      fontSize: 14,
      cursor: "pointer",
      fontWeight: 700
    }
  }, isMobileView ? uiText("Garrafa", "Bottle", "Botella") : "+"))), isMobileView ?
    React.createElement("button", { type: "button", "data-water-custom-open": "true", "aria-haspopup": "dialog",
      onClick: () => props.setWaterAmountOpen(true) }, uiText("Personalizar…", "Custom…", "Personalizar…")) :
    /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("input", {
    "data-water-custom-value": "true",
    type: "number",
    value: waterInput,
    onChange: e => setWaterInput(e.target.value),
    placeholder: uiText('outro valor em ml', 'other value in ml', 'otro valor en ml'),
    style: {
      ...inp,
      flex: 1,
      marginTop: 0,
      padding: "6px 10px",
      fontSize: 12
    }
  }), /*#__PURE__*/React.createElement("button", {
    "data-water-add-custom": "true",
    onClick: () => addWater(),
    style: {
      background: "var(--btn-teal)",
      border: "1px solid var(--btn-teal-border)",
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      borderRadius: 6,
      padding: "6px 12px",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "+")), waterIntake.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-water-records": "true",
    style: {
      marginTop: 8,
      display: "flex",
      flexWrap: "wrap",
      gap: 5
    }
  }, waterIntake.map(e => /*#__PURE__*/React.createElement("div", {
    key: e.id,
    style: {
      background: "var(--btn-teal)",
      border: "1px solid var(--btn-teal-border)",
      borderRadius: 999,
      padding: "3px 8px",
      fontSize: 14,
      color: darkMode ? "#3ab88a" : "#1a8a6a",
      display: "flex",
      gap: 5,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("span", null, e.ml, "ml ", e.time), /*#__PURE__*/React.createElement("button", {
    "data-water-remove": e.id,
    onClick: () => removeWater(e.id),
    style: {
      background: "none",
      border: "none",
      color: "#3a6a6a",
      cursor: "pointer",
      fontSize: 14,
      padding: 0
    }
  }, "\xD7")))))), !isMobileView && suppLog.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      borderBottom: "1px solid var(--border3)",
      paddingBottom: 5,
      marginBottom: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted2)",
      textTransform: "uppercase"
    }
  }, ` ${text('suppTitle')}`)), suppLog.map(e => /*#__PURE__*/React.createElement("div", {
    key: e.id,
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "6px 0",
      borderBottom: "1px solid #181818"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: "var(--text2)"
    }
  }, e.name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: "var(--dim)",
      marginLeft: 8
    }
  }, e.dose, e.unit), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: "var(--faint)",
      marginLeft: 8
    }
  }, e.time)), /*#__PURE__*/React.createElement("button", {
    onClick: () => removeSuppLog(e.id),
    style: {
      background: "none",
      border: "none",
      color: "var(--dim)",
      cursor: "pointer",
      fontSize: 16
    }
  }, "\xD7")))), !hasNavigationAdd && /*#__PURE__*/React.createElement("div", {
    "data-diary-global-add": visibleMealCategories.length ? "with-meals" : "empty-day",
    style: {
      display: "flex",
      justifyContent: visibleMealCategories.length ? "flex-start" : "center",
      marginBottom: 12,
      padding: visibleMealCategories.length ? 0 : "18px 0"
    }
  }, /*#__PURE__*/React.createElement("button", {
    "data-tutorial": "open-log-sheet",
    "aria-expanded": Boolean(createMenuOpen),
    "aria-controls": "diary-create-menu",
    onClick: onOpenCreateMenu,
    style: {
      background: "var(--btn-ok)",
      border: "1px solid var(--btn-ok-border)",
      color: "var(--btn-ok-text)",
      borderRadius: 999,
      padding: isMobileView ? "8px 14px" : "8px 16px",
      fontSize: 13,
      fontWeight: 700,
      cursor: "pointer",
      whiteSpace: "nowrap",
      fontFamily: "inherit"
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "+"), /*#__PURE__*/React.createElement("strong", null, uiText("Adicionar", "Add", "Agregar")))), createMenuOpen && renderCreateMenu(props),
  isMobileView && isToday && renderLogActions(),
  isMobileView ? React.createElement(MobileTimeline, { diary: props, meals: visibleMealCategories, renderMeal, key: viewDate })
    : visibleMealCategories.map(renderMeal), isMobileView && isToday && renderSuggestions(),
  (!isMobileView || !isToday) && renderLogActions(), (!isMobileView || !isToday) && React.createElement("div", { style: { marginTop: 14 } }, renderAnalysis()), feedbackText && feedbackPeriod === "day" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      background: "var(--surface)",
      border: "1px solid var(--border2)",
      borderRadius: 8,
      padding: "14px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      marginBottom: 10
    }
  }, "Feedback \u2014 ", viewDate), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--text3)",
      lineHeight: 1.7,
      whiteSpace: "pre-wrap"
    }
  }, feedbackText), feedbackSaved ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      fontSize: 14,
      color: "#3a6a3a",
      textAlign: "center",
      padding: "8px",
      background: "var(--btn-ok)",
      borderRadius: 6,
      border: "1px solid var(--btn-ok-border)"
    }
  }, uiText("\u2713 Já salvo nas notas", "\u2713 Already saved to notes", "\u2713 Ya guardado en las notas")) : /*#__PURE__*/React.createElement("button", {
    onClick: saveFeedbackAsNote,
    style: {
      ...btn,
      marginTop: 12,
      background: "var(--btn-info)",
      border: "1px solid var(--btn-info-border)",
      color: "#7e9ec8",
      fontSize: 14,
      letterSpacing: 1
    }
  }, text('savedNote'))),

  opaqueTrailingNode, renderDiaryEntryDetail(), renderMealEvaluationDetail()));
      return null;

      function renderLogActions() {
        return React.createElement(isMobileView ? "div" : React.Fragment, isMobileView ? { className: "log-actions" } : null,
          React.createElement("div", {
            "data-log-notes": isMobileView || undefined,
            style: { marginTop: 20 }
          },
            /*#__PURE__*/React.createElement("button", {
              "aria-expanded": notesOpen,
              "aria-haspopup": isMobileView ? "dialog" : undefined,
              disabled: isMobileView && !isToday && (props.summaryLoading || props.summaryUnavailable),
              onClick: () => setNotesOpen(o => !o),
              style: {
                width: "100%", background: "none", border: "none",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "6px 0", cursor: "pointer", fontFamily: "inherit"
              }
            },
              isMobileView && diaryIcon("note"), React.createElement("span", { style: lbl }, text("notesTitle")),
              !isMobileView && /*#__PURE__*/React.createElement("span", {
                style: { color: "var(--muted)", fontSize: 14, transition: "transform 0.2s",
                  display: "inline-block", transform: notesOpen ? "rotate(180deg)" : "rotate(0deg)" }
              }, "\u25BC")
            ),
            isMobileView && !notesOpen && (isToday ? todayNote : historyNote) &&
              React.createElement("div", { className: "event-note" }, isToday ? todayNote : historyNote),
            notesOpen && isMobileView && React.createElement(NoteSheet, { diary: props, key: viewDate }),
            notesOpen && !isMobileView && /*#__PURE__*/React.createElement("textarea", {
              "aria-label": text("notesTitle"),
              value: isToday ? todayNote : historyNote,
              onChange: e => isToday ? setTodayNote(e.target.value) : setHistoryNote(e.target.value),
              placeholder: text('notesPlaceholder'),
              style: { ...inp, height: 72, resize: "vertical", marginTop: 4 }
            })
          ), (isMobileView || suppPantry.length > 0) && isToday && /*#__PURE__*/React.createElement("div", {
            style: {
              marginTop: 12
            }
          }, /*#__PURE__*/React.createElement("button", {
            "data-log-supplement": true,
            "aria-haspopup": isMobileView ? "dialog" : undefined,
            "aria-label": text("suppRegister").trim(),
            "aria-expanded": showSuppAdd,
            onClick: () => setShowSuppAdd(s => !s),
            style: {
              ...btn,
              background: "var(--btn-info)",
              border: "1px solid var(--border-info)",
              color: "var(--btn-info-text)",
              fontSize: 14,
              letterSpacing: 1,
              marginTop: 0
            }
          }, isMobileView && diaryIcon("supplement"), isMobileView ? uiText("Suplemento", "Supplement dose", "Suplemento") : text('suppRegister')), showSuppAdd && (isMobileView ? React.createElement(SupplementSheet, { diary: props }) : /*#__PURE__*/React.createElement("div", {
            style: {
              marginTop: 8,
              display: "flex",
              gap: 6,
              alignItems: "flex-end"
            }
          }, /*#__PURE__*/React.createElement(SearchableChoiceField, {
            id: "diary-supplement",
            label: uiText("Suplemento", "Supplement", "Suplemento"),
            value: suppAddId,
            onChange: setSuppAddId,
            options: suppPantry.map(s => ({
              value: s.id,
              label: s.name,
              description: `${uiText("Dose padrão", "Default dose", "Dosis predeterminada")} · ${s.dose} ${s.unit}`
            })),
            placeholder: uiText("— selecione —", "— select —", "— seleccionar —"),
            helperText: uiText("Busque nos suplementos cadastrados", "Search registered supplements", "Busca en los suplementos registrados"),
            searchPlaceholder: uiText("Buscar suplemento", "Search supplement", "Buscar suplemento"),
            resultsHint: uiText("Toque para selecionar", "Tap to select", "Toca para seleccionar"),
            resultCountLabel: supplementResultCountLabel,
            noResultsTitle: uiText("Nenhum suplemento encontrado", "No supplement found", "No se encontró ningún suplemento"),
            noResultsMessage: uiText("Tente outro nome ou limpe a busca.", "Try another name or clear the search.", "Prueba otro nombre o borra la búsqueda."),
            clearSearchLabel: uiText("Limpar busca", "Clear search", "Borrar búsqueda"),
            closeLabel: uiText("Fechar seletor", "Close selector", "Cerrar selector"),
            style: {
              flex: 2,
              minWidth: 0
            }
          }), /*#__PURE__*/React.createElement("input", {
            type: "number",
            value: suppAddDose,
            onChange: e => setSuppAddDose(e.target.value),
            placeholder: "dose",
            style: {
              ...inp,
              flex: 1,
              marginTop: 0,
              padding: "8px 10px"
            }
          }), /*#__PURE__*/React.createElement("button", {
            onClick: () => logSupp(),
            style: {
              background: "var(--btn-ok)",
              border: "1px solid var(--btn-ok-border)",
              color: "var(--btn-ok-text)",
              borderRadius: 6,
              padding: "0 12px",
              fontSize: 14,
              cursor: "pointer"
            }
          }, "\u2713")))));
      }

      function renderMeal(meal) {
        const entries = activeLog[meal] || [];
        const evaluationGroups = collectValidMealEvaluationGroups(entries);
        const mp = entries.reduce((s, e) => s + (e.protein ?? 0), 0);
        const mk = entries.reduce((s, e) => s + (e.kcal ?? 0), 0);
        const mealHasOpenMenu = entries.some(e => e.id === entryMenuId);
        function quantityStep(entry, direction) {
          if (!isMobileView || entry.unit !== "g") return null;
          const step = entry.qty <= 20 ? 2 : 10;
          const value = Number(editEntryQty);
          return React.createElement("button", {
            type: "button", className: "event-step",
            "aria-label": (direction < 0 ? uiText("Diminuir", "Decrease", "Disminuir") : uiText("Aumentar", "Increase", "Aumentar")) + " " + step + " g",
            disabled: !Number.isFinite(value) || (direction < 0 && value <= step),
            onClick: () => setEditEntryQty(String(Math.max(step, value + direction * step)))
          }, direction < 0 ? "−" : "+");
        }
        const detail = /*#__PURE__*/React.createElement("div", {
          "data-diary-meal-items": "true",
          style: {
            display: "block",
            width: "100%",
            clear: "both"
          }
        }, entries.map(e => /*#__PURE__*/React.createElement("div", {
          key: e.id,
          style: {
            position: "relative",
            zIndex: entryMenuId === e.id ? 300 : "auto"
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            padding: "9px 0",
            borderBottom: "1px solid var(--border3)"
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            flex: 1,
            minWidth: 0
          }
        }, isMobileView && editEntryId !== e.id ? React.createElement("div", { className: "event-food" },
          React.createElement("span", null, e.name, e.time && entries.some(other => other.time !== e.time) && React.createElement("small", null, e.time)),
          React.createElement("button", {
            type: "button", onClick: () => startEditEntry(meal, e),
            "aria-label": uiText("Editar quantidade", "Edit quantity", "Editar cantidad") + " · " + e.name
          }, e.qty, " ", e.unit),
          React.createElement("strong", null, Math.round(e.kcal ?? 0),
            React.createElement("small", null, "kcal"))
        ) : editEntryId === e.id ? /*#__PURE__*/React.createElement("div", {
          "data-diary-entry-editor": e.id,
          style: {
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "stretch",
            padding: "4px 0"
          }
        }, /*#__PURE__*/React.createElement("div", {
          className: isMobileView ? "event-quantity" : undefined,
          style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }
        }, quantityStep(e, -1), /*#__PURE__*/React.createElement("input", {
          "aria-label": uiText("Quantidade", "Amount", "Cantidad"),
          type: "number",
          value: editEntryQty,
          onChange: ev => setEditEntryQty(ev.target.value),
          style: {
            ...inp,
            width: 80,
            marginTop: 0,
            padding: "4px 8px",
            fontSize: 13
          },
          autoFocus: true
        }), /*#__PURE__*/React.createElement("span", {
          style: {
            fontSize: 14,
            color: "var(--muted)"
          }
        }, e.unit), quantityStep(e, 1)), /*#__PURE__*/React.createElement(ChoiceField, {
          id: `diary-entry-meal-${e.id}`,
          label: uiText("Tipo de refeição", "Meal type", "Tipo de comida"),
          value: editEntryMeal || meal,
          onChange: setEditEntryMeal,
          options: MEALS.map(option => ({ value: option, label: mealLabel(option) })),
          helperText: uiText(
            "Mova este item sem alterar o horário ou a origem.",
            "Move this item without changing its time or source.",
            "Mueve este elemento sin cambiar su hora ni su origen."
          ),
          closeLabel: uiText("Fechar seletor", "Close selector", "Cerrar selector")
        }), e.mealEvaluationId && /*#__PURE__*/React.createElement("div", {
          "data-diary-entry-evaluation-warning": "true",
          style: {
            color: "var(--btn-warn-text)",
            background: "var(--btn-warn)",
            border: "1px solid var(--btn-warn-border)",
            borderRadius: 6,
            padding: "8px 10px",
            fontSize: 12,
            lineHeight: 1.4
          }
        }, uiText(
          "Ao confirmar, a avaliação salva desta refeição será removida porque os dados mudaram.",
          "Confirming will remove this meal's saved assessment because its data changed.",
          "Al confirmar, se eliminará la evaluación guardada de esta comida porque sus datos cambiaron."
        )), /*#__PURE__*/React.createElement("div", {
          style: { display: "flex", gap: 8, justifyContent: "flex-end" }
        }, /*#__PURE__*/React.createElement("button", {
          onClick: () => saveEntryEdit(meal),
          style: {
            background: "var(--btn-ok)",
            border: "1px solid var(--btn-ok-border)",
            color: "var(--btn-ok-text)",
            borderRadius: 4,
            padding: "3px 8px",
            fontSize: 14,
            cursor: "pointer"
          }
        }, uiText("Confirmar", "Confirm", "Confirmar")), /*#__PURE__*/React.createElement("button", {
          onClick: cancelEntryEdit,
          style: {
            background: "none",
            border: "none",
            color: "var(--muted)",
            cursor: "pointer",
            fontSize: 13
          }
        }, uiText("Cancelar", "Cancel", "Cancelar")))) : /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 14,
            color: "var(--text2)",
            fontWeight: 600,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }
        }, e.name), /*#__PURE__*/React.createElement("span", {
          style: {
            fontSize: 12,
            color: "var(--muted)"
          }
        }, e.qty, e.unit, e.time ? " · " + e.time : ""))), editEntryId !== e.id && /*#__PURE__*/React.createElement("div", {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            position: "relative",
            zIndex: entryMenuId === e.id ? 200 : 1,
            flexShrink: 0
          }
        }, !isMobileView && /*#__PURE__*/React.createElement("span", {
          style: {
            fontSize: 13,
            color: proteinColor,
            fontWeight: 700
          }
        }, Math.round(e.protein ?? 0), "g"), !isMobileView && /*#__PURE__*/React.createElement("span", {
          style: {
            fontSize: 13,
            color: caloriesColor,
            fontWeight: 700
          }
        }, Math.round(e.kcal ?? 0), "kcal"), /*#__PURE__*/React.createElement("button", {
          "data-entry-options": isMobileView || undefined,
          "aria-label": uiText("Opções", "Options", "Opciones") + " · " + e.name,
          onClick: () => setEntryMenuId(entryMenuId === e.id ? null : e.id),
          style: {
            background: "var(--btn-inactive)",
            border: "1px solid var(--btn-inactive-border)",
            color: "var(--muted)",
            borderRadius: 999,
            cursor: "pointer",
            fontSize: 16,
            width: 30,
            height: 28,
            lineHeight: "22px"
          }
        }, "\u22EF"), entryMenuId === e.id && /*#__PURE__*/React.createElement("div", {
          style: {
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            zIndex: 1000,
            minWidth: 150,
            background: "var(--surface)",
            border: "1px solid var(--border2)",
            borderRadius: 8,
            padding: 5,
            boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
            animation: "softScaleIn 160ms ease-out both"
          }
        }, [[uiText("Detalhes", "Details", "Detalles"), () => {
          setDetailFood(detailFood === e.id ? null : e.id);
          setEntryMenuId(null);
        }], [uiText("Editar", "Edit", "Editar"), () => {
          startEditEntry(meal, e);
          setEntryMenuId(null);
        }], [uiText("Duplicar", "Duplicate", "Duplicar"), () => duplicateEntry(meal, e)], [uiText("Excluir", "Delete", "Eliminar"), () => removeEntry(meal, e.id)]].map(([label, action], idx) => /*#__PURE__*/React.createElement("button", {
          key: label,
          onClick: action,
          style: {
            width: "100%",
            background: "none",
            border: "none",
            borderTop: idx === 3 ? "1px solid var(--border3)" : "none",
            color: idx === 3 ? "var(--btn-warn-text)" : "var(--text2)",
            padding: "8px 9px",
            textAlign: "left",
            borderRadius: 6,
            cursor: "pointer",
            fontFamily: "inherit",
            fontSize: 13
          }
        }, label))))))));
        if (isMobileView) return mobileMeal(props, meal, mealVisualKind(meal), entries, evaluationGroups, mk, detail, scoreBand);
        return /*#__PURE__*/React.createElement("div", {
          key: meal,
          "data-diary-meal-card": "true",
          "data-diary-meal": meal,
          className: "meal-section-card",
          style: {
            display: "block",
            width: "100%",
            boxSizing: "border-box",
            position: "relative",
            zIndex: mealHasOpenMenu ? 500 : "auto",
            overflow: "visible",
            marginBottom: 12,
            background: "var(--surface)",
            border: "1px solid var(--border3)",
            borderRadius: 10,
            padding: isMobileView ? "12px" : "13px 15px",
            animation: "softIn 260ms ease-out both"
          }
        }, /*#__PURE__*/React.createElement("div", {
          "data-diary-meal-header": "true",
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            paddingBottom: 9,
            borderBottom: "1px solid var(--border3)"
          }
        }, /*#__PURE__*/React.createElement("div", {
          "data-diary-meal-title": "true"
        }, /*#__PURE__*/React.createElement("span", {
          "data-diary-meal-icon": mealVisualKind(meal),
          "aria-hidden": "true"
        }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 13,
            letterSpacing: 1,
            color: "var(--muted2)",
            textTransform: "uppercase",
            marginBottom: 3
          }
        }, mealLabel(meal)), /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 12,
            color: "var(--muted)"
          }
        }, entries.length + " item" + (entries.length !== 1 ? "s" : "")))), /*#__PURE__*/React.createElement("div", {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginLeft: "auto"
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            textAlign: "right",
            fontSize: 12,
            lineHeight: 1.35,
            whiteSpace: "nowrap"
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            color: proteinColor,
            fontWeight: 700
          }
        }, Math.round(mp), "g ", uiText("prot.", "protein", "prot.")), /*#__PURE__*/React.createElement("div", {
          style: {
            color: caloriesColor,
            fontWeight: 700
          }
        }, Math.round(mk), " kcal"))), evaluationGroups.length > 0 && /*#__PURE__*/React.createElement("div", {
          "data-diary-meal-evaluations": "true",
          style: {
            display: "flex",
            gap: 7,
            flexWrap: "wrap",
            padding: "9px 0 2px"
          }
        }, evaluationGroups.map(group => /*#__PURE__*/React.createElement("button", {
          key: group.evaluationId,
          type: "button",
          "data-meal-evaluation-badge": group.evaluationId,
          onClick: () => setDiaryMealEvaluationDetail({ ...group, meal }),
          style: {
            background: "var(--ai-bg)",
            border: "1px solid var(--ai-border)",
            color: "var(--ai-text)",
            borderRadius: 999,
            padding: "6px 10px",
            fontSize: 12,
            fontWeight: 700,
            fontFamily: "inherit",
            cursor: "pointer"
          }
        }, "★ ", group.snapshot.score.toFixed(2), "/5 · ", scoreBand(group.snapshot.score)))), detail));
      }
    }

    return { DiaryScreen, getVisibleMealCategories, renderTimeline, calendarOverview };
  }

  return { createDiaryScreen };
});
