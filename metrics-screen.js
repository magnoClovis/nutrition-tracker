/**
 * Presentational Metrics screen for profile targets, measurements, charts,
 * body composition, progress, and the disconnected advanced-reports card.
 *
 * The UMD factory receives React, i18n/date presentation helpers, and the
 * previously extracted chart components. All persistence, model calculations,
 * form state, notifications, and mutations remain owned by NutritionTracker
 * and are supplied as values or callbacks.
 *
 * KNOWN DEAD UI: the advanced-reports card only invokes an injected callback.
 * The controller still sets report state, but no report modal is rendered.
 * This disconnection is intentionally preserved and must not be interpreted as
 * a working report flow.
 *
 * Existing model semantics remain unchanged: record-count windows, zero as
 * absence, lexical dates, local-noon/DST calculations, viewDate goal coupling,
 * and the unconnected health-guardrail codes are outside this module.
 *
 * @module MetricsScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.MetricsScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the Metrics screen with explicit presentation dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {function(string,string,string,string): string} dependencies.pickLang Language picker from i18n.js.
   * @param {function(string): string} dependencies.formatDateDMY Date formatter from date-utils.js.
   * @param {function(Object): Object} dependencies.BodyMetricChart Optional metric chart component.
   * @param {function(Object): Object} dependencies.WeightTrendChart Weight chart component.
   * @param {function(Object): Object} dependencies.BmrTrendChart BMR chart component.
   * @param {function(Object): Object} dependencies.BodyFatTrendChart Body-fat chart component.
   * @param {function(Object): Object} dependencies.ChoiceField Reusable Trofia list selector.
   * @param {function(Object): Object} dependencies.NumericKeypad Reusable Trofia keypad.
   * @returns {{MetricsScreen: function(Object): Object}} Metrics screen API.
   */
  function createMetricsScreen({
    React,
    DateField,
    pickLang,
    formatDateDMY,
    BodyMetricChart,
    WeightTrendChart,
    BmrTrendChart,
    BodyFatTrendChart,
    ChoiceField,
    NumericKeypad
  }) {
    if (!React || typeof React.createElement !== "function"
      || typeof pickLang !== "function" || typeof formatDateDMY !== "function"
      || typeof BodyMetricChart !== "function" || typeof WeightTrendChart !== "function"
      || typeof BmrTrendChart !== "function" || typeof BodyFatTrendChart !== "function"
      || typeof DateField !== "function" || typeof ChoiceField !== "function" || typeof NumericKeypad !== "function") {
      throw new TypeError("MetricsScreen requires React, DateField, ChoiceField, NumericKeypad, i18n/date helpers, and body-metrics chart components");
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
    function JourneyCharts({ children, entries, uiText: t, shortDate, read, save, target, fatGoal, visible, locale }) {
      const h = React.createElement;
      const dialog = React.useRef(null);
      const periods = ["1M","3M","6M","1Y","All"];
      const [range, setRange] = React.useState(() => {
        const value = read?.("metricsRange");
        return periods.includes(value) ? value : "6M";
      });
      const [selection, setSelection] = React.useState(() => {
        const saved = read?.("metricsCharts");
        return Array.isArray(saved) ? saved : ["weight"];
      });
      if (!visible || !entries.length) return null;
      const charts = React.Children.toArray(children);
      const series = [
        ["weight","weight",t("Peso","Weight","Peso")," kg",target],
        ["bmr","bmr",t("TMB","BMR","TMB")," kcal"],
        ["fat","bodyFatPct",t("Gordura corporal","Body fat","Grasa corporal"),"%",fatGoal],
        ["waist","waistCm",t("Cintura","Waist","Cintura")," cm"],
        ["muscle","muscleMassKg",t("Massa muscular","Muscle mass","Masa muscular")," kg"]
      ].map(([id,field,label,unit,goal],index) => {
        const chart = index<2 ? charts[index] : charts.find(c=>c.props.config?.key===field);
        const rows = id==="bmr" ? charts[1].props.data : entries;
        const points = rows.filter(r=>Number(r[field])>0).map(r=>({date:r.isoDate||r.date,value:Number(r[field])}));
        return {id,label,unit,goal,chart,points};
      });
      const active = series.filter(m=>selection.includes(m.id));
      const shown = active.length + (active.length===1 ? t(" visível"," shown"," visible") : t(" visíveis"," shown"," visibles"));
      const choose = next => {setSelection(next); save?.("metricsCharts", next);};
      const change = next => {setRange(next); save?.("metricsRange", next);};
      const open = () => dialog.current.showModal();
      const names = {All:t("Tudo","All","Todo"),"1Y":t("1A","1Y","1A")};
      // Calendar months, clamped to the last valid day of shorter months.
      const last = new Date(entries[entries.length-1].date+"T12:00:00");
      const month = last.getMonth() - (range==="1Y"?12:parseInt(range,10));
      const cutoff = new Date(last.getFullYear(),month,Math.min(last.getDate(),new Date(last.getFullYear(),month+1,0).getDate()));
      return h("section",{className:"mj-charts"},
        h("div",{className:"mj-row"},h("strong",null,t("Gráficos","Charts","Gráficos")),
          h("button",{type:"button",className:"mj-shown","data-tutorial":"metrics-charts",onClick:open,"aria-haspopup":"dialog"},shown," ▾")),
        h("div",{className:"mj-periods"},periods.map(r=>h("button",{key:r,type:"button","aria-pressed":range===r,onClick:()=>change(r)},names[r]||r))),
        !active.length && h("button",{type:"button",className:"mj-empty",onClick:open},
          t("Nenhum gráfico selecionado. Toque para escolher.","No charts selected. Tap to choose.","Sin gráficos. Toca para elegir.")),
        active.map(m=>{
          const points = m.points.filter(pt=>range==="All" || new Date(pt.date+"T12:00:00")>=cutoff);
          const journey = {...m,points,shortDate,locale,t,period:names[range]||range,all:range==="All",showAll:()=>change("All"),single:entries.length===1};
          return h(m.chart?.type || BodyMetricChart,{key:m.id+range,journey});
        }),
        h("dialog",{ref:dialog,className:"mj-picker","aria-labelledby":"mj-title",onClick:e=>{
          if(e.target===dialog.current && e.clientY<dialog.current.getBoundingClientRect().top) dialog.current.close();
        }},
          h("div",{className:"mj-row"},h("strong",{id:"mj-title"},t("Gráficos a exibir","Charts to show","Gráficos a mostrar")),h("small",null,shown)),
          series.map(({id,label,points})=>{
            const checked = selection.includes(id);
            return h("button",{key:id,type:"button",className:"mj-choice "+id,role:"checkbox","aria-checked":checked,
              onClick:()=>choose(checked?selection.filter(k=>k!==id):selection.concat(id))},
              h("span",{"aria-hidden":true},checked?"✓":""),h("i"),label,
              h("small",null,id==="weight"?t("padrão","default","predeterminado"):id==="bmr"?"":points.length+(points.length===1?t(" registro"," entry"," registro"):t(" registros"," entries"," registros"))));
          }),
          h("footer",null,h("button",{type:"button",onClick:()=>choose(["weight"])},t("Redefinir","Reset","Restablecer")),
            h("button",{type:"button",className:"metrics-journey-log",onClick:()=>dialog.current.close()},t("Pronto","Done","Listo")))));
    }

    function profileLine(label, detail, value, auto) {
      const h = React.createElement;
      return h(React.Fragment, null,
        h("span", {className:"mg-label"}, label, detail && h("small", null, detail)),
        h("span", {className:"mg-value", "data-auto":auto}, value),
        h("svg", {"aria-hidden":true, "data-choice-field-chevron":"true", width:16, height:16, viewBox:"0 0 24 24"},
          h("path", {d:"M9 6l6 6-6 6", fill:"none", stroke:"currentColor", strokeWidth:1.9, strokeLinecap:"round", strokeLinejoin:"round"})));
    }

    function ProfileNumber({field, label, detail, display, value, auto, unit, limits, save, t, locale,
      fallback, calculation, goalType, open, onOpen, close, triggerText}) {
      const h = React.createElement;
      const adjustment = field === "manualAdjustment";
      const multiplier = field === "proteinMultiplier";
      const custom = value !== "" && value != null && Number.isFinite(Number(value));
      const sheetUnit = multiplier ? "g/kg" : adjustment ? t("kcal/dia","kcal/day","kcal/día") :
        field === "goalWeeks" ? t("semanas","weeks","semanas") : unit;
      const available = fallback != null && fallback !== "" && Number.isFinite(Number(fallback));
      const hint = available ? Number(fallback).toLocaleString(locale,{minimumFractionDigits:multiplier ? 1 : 0}) + " " + sheetUnit : "—";
      const item = {label, title:label, custom, amount:custom ? Math.abs(Number(value)) : null, unit:sheetUnit,
        automatic:adjustment || multiplier, hint, available, limits, calculation,
        initial:custom ? Number(value) : null, canChangeSign:adjustment && goalType!=="loss" && goalType!=="gain",
        negative:adjustment && (goalType === "loss" || (goalType !== "gain" && Number(value)<0))};
      return h("div", {"data-profile-field":field, className:triggerText ? "mc-field" : undefined},
        h("button",{type:"button", "aria-haspopup":"dialog", id:triggerText ? "metrics-fat-target-trigger" : undefined,
          onClick:onOpen}, triggerText || profileLine(label,detail,display,auto)),
        open && h(GoalNumberSheet,{item,t,locale,close,save:n=>{
          close();
          save(n == null ? "" : String(n));
        }}));
    }

    function GoalNumberSheet({item, t, locale, close, save}) {
      const h = React.createElement;
      const panel = React.useRef(null);
      const [draft, setDraft] = React.useState(item.custom ? String(item.amount) : "");
      const separator = (1.1).toLocaleString(locale)[1];
      const {min = 0, max = Infinity, step} = item.limits || {};
      const integer = step === 1;
      const number = Number(draft);
      const valid = draft !== "" && !draft.endsWith(".") && Number.isFinite(number) && number >= min && number <= max &&
        (item.limits != null || number > 0) && (!integer || Number.isInteger(number));
      const [negative, setNegative] = React.useState(!!item.negative);
      const signed = negative ? -number : number;
      const title = item.title || t("Meta de " + item.label.toLowerCase(), item.label + " goal", "Meta de " + item.label.toLowerCase());
      const automatic = item.automatic !== false;
      const range = Number.isFinite(max) ? min + "–" + max : "≥ " + min.toLocaleString(locale);
      const error = draft.endsWith(".") ? t("Complete o decimal.","Complete the decimal.","Completa el decimal.") : item.limits ? range + " " + item.unit :
        t("Informe um valor acima de zero.","Enter a value greater than zero.","Introduce un valor mayor que cero.");
      const hint = automatic ? "Auto: " + item.hint + (item.custom || !item.available ? "" : t(" (em uso)"," (in use)"," (en uso)")) : "";
      React.useEffect(() => {
        const dialog = panel.current;
        const opener = document.activeElement;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.showModal();
        dialog.querySelector("[data-numeric-keypad]").focus({preventScroll:true});
        return () => {
          dialog.close();
          document.body.style.overflow = overflow;
          opener?.focus({preventScroll:true});
        };
      }, []);
      const submit = () => {
        if (!draft && automatic && !item.custom) return close();
        if (!valid) return;
        if (item.custom && signed === (item.initial ?? item.amount)) close();
        else save(signed);
      };
      return h("dialog", {className:"mw-sheet mg-numeric", ref:panel, "aria-labelledby":"mg-number-title",
        onCancel:e=>{e.preventDefault(); close();},
        onClick:e=>{
          if (e.target !== panel.current) return;
          const r = e.target.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
        }},
        h("button",{type:"button",className:"mw-handle",onClick:close,"aria-label":t("Fechar","Close","Cerrar")}),
        h("h2",{id:"mg-number-title"},title),
        h("div",{className:"mw-value","data-state":draft ? "entered" : "neutral","aria-live":"polite"},
          h("b",null,(negative && number > 0 ? "−" : "") + (draft.replace(".",separator) || "—")),item.unit),
        h("p",{className:"mw-hint",role:"status","data-error":!!draft && !valid},
          draft && !valid ? error : hint),
        item.canChangeSign && h("button",{type:"button",className:"mg-sign","aria-pressed":negative,
          onClick:()=>setNegative(old=>!old)}, t("Inverter sinal","Switch sign","Cambiar signo")+" ±"),
        item.calculation && h("p",{className:"mg-calculation"},item.calculation),
        h(NumericKeypad,{quantityPad:true,draftMode:true,value:draft,decimalMark:separator,
          allowDecimal:!integer,minValue:min,maxValue:max,maxLength:9,maxDecimals:step===0.1 ? 1 : 2,
          decimalLabel:t("Separador decimal","Decimal separator","Separador decimal"),
          backspaceLabel:t("Apagar dígito","Delete digit","Borrar dígito"),
          onCancel:close,onConfirm:submit,onDraftChange:setDraft}),
        h("footer",null,
          automatic && h("button",{type:"button",onClick:()=>item.custom ? save(null) : close()},t("Usar automático","Use auto","Usar automático")),
          h("button",{type:"button",className:"mw-save",disabled:!valid && (!!draft || !automatic || item.custom),onClick:submit},t("Salvar","Save","Guardar"))));
    }

    function WeighInSheet({registerBackHandler, backHandlerPriority, fields, locale, initial, today, activeKey, t, dateLabel, last, entries, close, save, editing, remove}) {
      const h = React.createElement;
      const panel = React.useRef(null);
      const touch = React.useRef(null);
      const [draft, setDraft] = React.useState(initial);
      const [reviewed, setReviewed] = React.useState(null);
      const previous = Number(editing ? initial.weight : last?.weight);
      const weight = Number(draft.weight);
      // A possible misplaced decimal. Keep the existing range and allow explicit confirmation.
      const checkScale = previous > 0 && weight > 0 && (weight >= previous * 10 || weight * 10 <= previous);
      const reviewing = checkScale && reviewed === draft;
      const [deletion, setDeletion] = React.useState("idle");
      const deleting = deletion === "saving";
      const deleteEntry = async () => {
        if (deleting || entries.length <= 1) return;
        setDeletion("saving");
        if (await remove() === false) setDeletion("error");
      };
      const [selected, select] = React.useState(activeKey);
      const active = fields.find(f=>f.key===selected);
      const separator = t(",",".",",");
      const display = value => String(value || "").replace(".",separator);
      const invalid = field => {
        const value = draft[field.key];
        if (!value) return field.key === "weight";
        return !Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max;
      };
      const bad = invalid(active) && !!draft[selected];
      const invalidDate = !draft.date || draft.date>today;
      const existing = entries.some(e=>e.date===draft.date && e.date!==editing);
      // A decimal separator or trailing zero alone does not change a measurement.
      const measurement = value => value === "" ? null : Number(value);
      const changed = !editing || draft.date !== initial.date ||
        fields.some(({key}) => measurement(draft[key]) !== measurement(initial[key]));
      const ready = changed && !invalidDate && !(editing && existing) && !fields.some(invalid);
      React.useEffect(()=>{
        const el=panel.current;
        el.showModal();
        const previous = document.body.style.overflow;
        document.body.style.overflow="hidden";
        return ()=>{document.body.style.overflow=previous;el.close();};
      },[]);
      React.useEffect(()=>{
        panel.current.querySelector("[data-numeric-keypad]").focus({preventScroll:true});
      },[selected]);
      const label = editing ? t("Editar","Edit","Editar")+" · "+dateLabel(editing) : t("Registrar pesagem","Log weigh-in","Registrar pesaje");
      const hint = bad ? active.error : selected==="weight"
        ? last ? t("Último: ","Last: ","Último: ")+display(Number(last.weight).toFixed(1))+" kg"+t(" em "," on "," el ")+dateLabel(last.date) : t("Obrigatório","Required","Obligatorio")
        : t("Opcional","Optional","Opcional");
      return h("dialog",{className:"mw-sheet",ref:panel,"aria-labelledby":"mw-title",
        onCancel:e=>{e.preventDefault();if(!deleting)close();},
        onClick:e=>{
          if(deleting || e.target!==panel.current) return;
          const box=panel.current.getBoundingClientRect();
          if(e.clientY<box.top || e.clientX<box.left || e.clientX>box.right || e.clientY>box.bottom) close();
        },
        onTouchStart:e=>{touch.current=panel.current.scrollTop===0?e.touches[0].clientY:null;},
        onTouchEnd:e=>{if(!deleting && touch.current!==null && e.changedTouches[0].clientY-touch.current>80)close();touch.current=null;}},
        h("button",{type:"button",className:"mw-handle",disabled:deleting,onClick:close,"aria-label":t("Cancelar","Cancel","Cancelar")}),
        h("header",null,h("h2",{id:"mw-title"},label),
          h(DateField,{registerBackHandler,backHandlerPriority,className:"mw-date",nested:true,locale,max:today,value:draft.date,disabled:deleting,
            label:t("Data","Date","Fecha"), triggerText:draft.date===today?t("Hoje","Today","Hoy"):dateLabel(draft.date),
            strings:{
              previousMonth:t("Mês anterior","Previous month","Mes anterior"),nextMonth:t("Próximo mês","Next month","Mes siguiente"),
              editMonthYear:t("Escolher mês e ano","Choose month and year","Elegir mes y año"),
              previousYear:t("Ano anterior","Previous year","Año anterior"),nextYear:t("Próximo ano","Next year","Año siguiente"),
              editYear:t("Digitar ano","Type year","Escribir año"),showDays:t("Mostrar dias","Show days","Mostrar días"),
              cancel:t("Cancelar","Cancel","Cancelar"),confirm:t("Confirmar","Confirm","Confirmar"),close:t("Voltar","Back","Volver"),
              backspace:t("Apagar dígito","Delete digit","Borrar dígito"),invalidYear:t("Ano inválido","Invalid year","Año no válido")
            },onChange:date=>setDraft(old=>({...old,date}))})),
        (existing || invalidDate) && h("p",{className:"mw-note",role:"status"},invalidDate?t("Confira a data","Check date","Revisa la fecha"):
          editing ? t("Já existe uma pesagem nessa data.","This date already has a weigh-in.","Ya hay un pesaje en esta fecha.") : t("Substitui o registro de ","Replaces the entry from ","Sustituye el registro del ")+dateLabel(draft.date)),
        h("div",{className:"mw-fields"},fields.map(field=>h("button",{
          type:"button",key:field.key,id:"metrics-"+field.id+"-trigger",
          "aria-pressed":selected===field.key,"aria-invalid":!!draft[field.key] && invalid(field),
          onClick:()=>select(field.key)},h("span",null,field.label),h("strong",null,draft[field.key]?display(draft[field.key])+" "+field.unit:"—")))),
        h("div",{className:"mw-value","data-state":bad?"invalid":draft[selected]?"valid":"neutral",role:"status"},
          h("b",null,display(draft[selected])||"—"),active.unit),
        h("p",{className:"mw-hint",role:"status"},deletion==="error"
          ? t("Não foi possível excluir. Tente novamente.","Could not delete. Try again.","No se pudo eliminar. Inténtalo de nuevo.") : hint),
        h(NumericKeypad,{key:selected,quantityPad:true,draftMode:true,value:draft[selected],decimalMark:separator,
          allowDecimal:true,minValue:active.min,maxValue:active.max,maxLength:6,maxDecimals:2,
          decimalLabel:t("Separador decimal","Decimal separator","Separador decimal"),
          backspaceLabel:t("Apagar dígito","Delete digit","Borrar dígito"),
          onCancel:close,onConfirm:()=>panel.current.querySelector(".mw-save").focus(),
          onDraftChange:value=>setDraft(old=>({...old,[selected]:value}))}),
        editing && entries.length===1 && h("p",{className:"mw-note"},t("Mantenha ao menos uma pesagem","Keep at least one weigh-in","Conserva al menos un pesaje")),
        reviewing && h("p",{className:"mw-note",role:"alert"},
          t("Confira o peso","Check weight","Revisa el peso"),": ",display(previous)," kg → ",display(draft.weight)," kg"),
        h("footer",null,
          editing && h("button",{type:"button",className:"mw-delete",disabled:deleting||entries.length<=1,onClick:deleteEntry},deleting?t("Excluindo…","Deleting…","Eliminando…"):t("Excluir","Delete","Eliminar")),
          h("button",{type:"button",disabled:deleting||!ready,className:"mw-save",onClick:()=>{if(!ready)return;
            if(checkScale && !reviewing) setReviewed(draft);
            else save(draft);}},
          reviewing ? t("Confirmar ","Confirm ","Confirmar ")+display(draft.weight)+" kg" :
          editing ? t("Salvar alterações","Save changes","Guardar cambios") : t("Salvar pesagem","Save weigh-in","Guardar pesaje"))));
    }

    function HistoryNextPage({onNext}) {
      const sentinel = React.useRef(null);
      React.useEffect(() => {
        if (typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) onNext();
        }, {rootMargin:"160px"});
        observer.observe(sentinel.current);
        return () => observer.disconnect();
      }, [onNext]);
      return React.createElement("div",{ref:sentinel,"aria-hidden":true});
    }

    /**
     * Renders the Metrics tab from controller-owned data and callbacks.
     *
     * @param {Object} props Complete Metrics presentation snapshot.
     * @param {string} props.lang Active language.
     * @param {boolean} props.isMobileView Whether mobile layout is active.
     * @param {string} props.metricsSection Active tracking/goals subsection.
     * @param {function(string): string} props.text Existing translation getter.
     * @param {Object} props.nutritionPrefs Persisted nutrition-preference snapshot.
     * @param {Object} props.profileData Persisted profile snapshot.
     * @param {Object} props.bodyMetrics Calculated body-metrics model.
     * @param {Object} props.bodyComposition Calculated body-composition snapshot.
     * @param {Array<Object>} props.weightHistory Raw measurement history.
     * @param {Array<Object>} props.normalizedWeightEntries Normalized history.
     * @param {Object} props.weeklyProgress Calculated weekly progress.
     * @param {Object} props.weightTrend Calculated weight trend.
     * @param {boolean} props.reportsEnabled Existing external-report flag.
     * @param {function(): void} props.onOpenAdvancedReports Inert report-state callback.
     * @returns {Object} React element for the Metrics screen.
     */
    function MetricsScreen({
      registerBackHandler, backHandlerPriority,
      titleInHeader,
      lang,
      isMobileView,
      readChartPreference, saveChartPreference,
      metricsSection,
      setMetricsSection,
      text,
      activityLevels,
      nutritionPrefs,
      notify,
      saveNutritionPrefs,
      profileData,
      saveProfileHeight,
      currentHeight,
      bodyComposition,
      updateBodyFatGoalTarget,
      bodyFatGoalAutoKg,
      baseGoals,
      calorieBase,
      calorieAdjustment,
      goals,
      automaticGoalAdjustment,
      automaticProteinMultiplier,
      editingGoals,
      saveGoals,
      startEditGoals,
      nutrientDefaults = baseGoals,
      customGoals,
      calorieAdjustmentWarning,
      weighInField,
      setWeighInField,
      currentWeight,
      today: TODAY,
      saveWeight,
      bmi,
      bmiNum,
      currentBmr,
      currentTrainingGoals,
      currentRestGoals,
      weightChartData,
      bmrChartData,
      bodyMetricChartConfigs,
      chartTheme: CT,
      bodyMetrics,
      normalizedWeightEntries,
      editingWeightId,
      setEditingWeightId,
      deleteWeight,
      historyLimit = 5,
      setHistoryLimit,
      saveWeightEdit,
      startEditWeight,

      bodyCompositionOpen,
      setBodyCompositionOpen,
      bodyGoalForm,
      setBodyGoalForm,
      suggestedBodyGoalWeeks,
      saveBodyFatGoal,
      weeklyProgress,
      weightTrend,
      metricsProgressInfoOpen,
      setMetricsProgressInfoOpen,
      reportsEnabled,
      onOpenAdvancedReports
    }) {
      const uiText = (pt, en, es) => pickLang(lang, pt, en, es);
      const frequency = {
        light: uiText("Treino 1–3 vezes por semana", "Exercise 1–3 days a week", "Ejercicio 1–3 días por semana"),
        moderate: uiText("Treino 3–5 vezes por semana", "Exercise 3–5 days a week", "Ejercicio 3–5 días por semana")
      };
      const activityOptions = Object.entries(activityLevels).map(([key, data]) => ({
        value: key,
        label: uiText(data.pt, data.en, data.es),
        description: uiText(data.descPt, data.descEn, data.descEs)
      }));
      const goalOptions = [
        {
          value: "maintenance",
          label: uiText("Manutenção", "Maintenance", "Mantenimiento"),
          description: uiText(
            "Manter o peso e a composição atuais",
            "Keep current weight and composition",
            "Mantener el peso y la composición actuales"
          )
        },
        {
          value: "loss",
          label: uiText("Perda de peso", "Weight loss", "Pérdida de peso"),
          description: uiText(
            "Reduzir o peso de forma gradual",
            "Reduce weight gradually",
            "Reducir el peso de forma gradual"
          )
        },
        {
          value: "gain",
          label: uiText("Ganho de peso", "Weight gain", "Ganancia de peso"),
          description: uiText(
            "Aumentar o peso de forma gradual",
            "Increase weight gradually",
            "Aumentar el peso de forma gradual"
          )
        }
      ];
      const choicePlaceholder = uiText("Selecionar", "Select", "Seleccionar");
      const choiceCloseLabel = uiText("Fechar", "Close", "Cerrar");
      const entries = Array.isArray(normalizedWeightEntries) ? normalizedWeightEntries : [];
      const locale = uiText("pt-BR", "en-US", "es-ES");
      const shortDate = iso => new Date(iso + "T12:00:00").toLocaleDateString(locale, {month:"short",day:"numeric"})
        .replace(" de ", " ").replace(/\.$/, "");
      const firstEntry = entries.find(e => !nutritionPrefs.goalStartDate || e.date >= nutritionPrefs.goalStartDate);
      const latestEntry = entries[entries.length - 1];
      const effectiveWeight = Number(latestEntry?.weight || currentWeight) || null;
      const startWeight = Number(firstEntry?.weight || effectiveWeight) || null;
      const maintenance = nutritionPrefs.goalType === "maintenance";
      const requestedChange = Number(nutritionPrefs.goalKg);
      const targetWeight = maintenance ? startWeight : startWeight && requestedChange > 0
        ? startWeight + (nutritionPrefs.goalType === "gain" ? requestedChange : -requestedChange)
        : Number(bodyComposition?.weightTarget) || null;
      const goalDirection = nutritionPrefs.goalType === "gain" ? 1 : -1;
      const totalPlanChange = startWeight && targetWeight ? (targetWeight - startWeight) * goalDirection : 0;
      const completedPlanChange = startWeight && effectiveWeight ? (effectiveWeight - startWeight) * goalDirection : 0;
      const journeyProgress = totalPlanChange > 0
        ? Math.max(0, Math.min(100, completedPlanChange / totalPlanChange * 100))
        : 0;
      const weightChange = startWeight && effectiveWeight ? effectiveWeight - startWeight : 0;
      const journeyChangeIsPositive = nutritionPrefs.goalType === "loss"
        ? weightChange <= 0
        : nutritionPrefs.goalType === "gain"
          ? weightChange >= 0
          : Math.abs(weightChange) <= 0.3;
      const goalLabel = nutritionPrefs.goalType === "loss"
        ? uiText("Perda de peso", "Weight loss", "Pérdida de peso")
        : nutritionPrefs.goalType === "gain"
          ? uiText("Ganho de peso", "Weight gain", "Ganancia de peso")
          : uiText("Manutenção", "Maintenance", "Mantenimiento");
      const entryCountLabel = uiText(
        `${entries.length} ${entries.length === 1 ? "pesagem" : "pesagens"}`,
        `${entries.length} ${entries.length === 1 ? "weigh-in" : "weigh-ins"}`,
        `${entries.length} ${entries.length === 1 ? "pesaje" : "pesajes"}`
      );
      const lastEntryLabel = latestEntry?.date
        ? uiText(`última ${shortDate(latestEntry.date)}`, `last ${shortDate(latestEntry.date)}`, `último ${shortDate(latestEntry.date)}`)
        : uiText("nenhuma ainda", "none yet", "ninguno aún");
      const decimal = (n, digits=1) => n.toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits});
      const signedWeightChange = `${weightChange > 0 ? "+" : weightChange < 0 ? "−" : "±"}${decimal(Math.abs(weightChange))} kg`;
      const journeyAriaLabel = effectiveWeight
        ? targetWeight && nutritionPrefs.goalType !== "maintenance"
          ? uiText(
            `Peso ${Number(effectiveWeight).toFixed(1)} kg. ${Math.round(journeyProgress)}% do caminho de ${Number(startWeight).toFixed(1)} a ${Number(targetWeight).toFixed(1)} kg. ${Math.abs(effectiveWeight - targetWeight).toFixed(1)} kg restantes.`,
            `Weight ${Number(effectiveWeight).toFixed(1)} kg. ${Math.round(journeyProgress)}% of the way from ${Number(startWeight).toFixed(1)} to ${Number(targetWeight).toFixed(1)} kg. ${Math.abs(effectiveWeight - targetWeight).toFixed(1)} kg to go.`,
            `Peso ${Number(effectiveWeight).toFixed(1)} kg. ${Math.round(journeyProgress)}% del camino de ${Number(startWeight).toFixed(1)} a ${Number(targetWeight).toFixed(1)} kg. Quedan ${Math.abs(effectiveWeight - targetWeight).toFixed(1)} kg.`
          )
          : uiText(
            `Peso atual ${Number(effectiveWeight).toFixed(1)} kg.`,
            `Current weight ${Number(effectiveWeight).toFixed(1)} kg.`,
            `Peso actual ${Number(effectiveWeight).toFixed(1)} kg.`
          )
        : uiText(
          "Nenhuma pesagem registrada.",
          "No weigh-ins recorded.",
          "No hay pesajes registrados."
        );
      function openExistingWeighInFlow(field) {
        setWeighInField(field==="fat" ? "bodyFatPct" : "weight");
      }
      function weighIn() {
        const original = entries.find(e=>e.date===editingWeightId);
        if (!weighInField && !original) return null;
        const t=uiText;
        const fields=[
          {key:"weight",id:"weight",unit:"kg",min:.01,max:400,label:t("Peso","Weight","Peso"),error:t("Informe um peso maior que zero e até 400 kg.","Enter a weight above zero up to 400 kg.","Indica un peso mayor que cero y hasta 400 kg.")},
          {key:"bodyFatPct",id:"body-fat",unit:"%",min:1,max:70,label:t("Gordura","Body fat","Grasa"),error:t("Informe um valor entre 1 e 70%.","Enter a value between 1 and 70%.","Indica un valor entre 1 y 70%.")},
          {key:"waistCm",id:"waist",unit:"cm",min:30,max:Infinity,label:t("Cintura","Waist","Cintura"),error:t("Informe pelo menos 30 cm.","Enter at least 30 cm.","Indica al menos 30 cm.")},
          {key:"muscleMassKg",id:"muscle-mass",unit:"kg",min:.01,max:Infinity,label:t("Músculo","Muscle","Músculo"),error:t("Informe um valor maior que zero.","Enter a value greater than zero.","Indica un valor mayor que cero.")}
        ];
        const initial={date:original?.date || TODAY};
        for (const {key} of fields) initial[key]=String(original?.[key] ?? "");
        return h(WeighInSheet,{registerBackHandler,backHandlerPriority,fields,locale,t,entries,initial,activeKey:weighInField || "weight",
          today:TODAY,last:latestEntry,dateLabel:date=>date.slice(0,4)===TODAY.slice(0,4)?shortDate(date):formatDateDMY(date),
          editing:editingWeightId, remove:deleteWeight,
          close:()=>original?setEditingWeightId(null):setWeighInField(null),
          save:original?saveWeightEdit:saveWeight});
      }
      const h = React.createElement;
      const position = maintenance ? Math.min(100, Math.max(0, 50 + weightChange * 50)) : journeyProgress;
      const goalAction = label => h("button", {type:"button", className:"mj-link", onClick:() => setMetricsSection("goals")}, label);
      function forecast() {
        if (!targetWeight) return goalAction(uiText("Definir meta em Metas","Set a target in Goals","Definir objetivo en Metas"));
        if (entries.length < 2) return null;
        if (maintenance) {
          const cutoff = new Date(latestEntry.date + "T12:00:00");
          cutoff.setDate(cutoff.getDate()-28);
          const base = entries.filter(e => new Date(e.date+"T12:00:00") <= cutoff).pop();
          const delta = base ? decimal(Math.abs(effectiveWeight-base.weight)) : null;
          return h("div",{className:"metrics-journey-forecast"}, bandLabel,
            delta && " · ±" + delta + uiText(" kg em 4 semanas"," kg over 4 weeks"," kg en 4 semanas"));
        }
        const target = decimal(targetWeight) + " kg";
        if (journeyProgress >= 100) {
          const day = shortDate(entries.find(e => e.date >= firstEntry.date && (e.weight-targetWeight)*goalDirection >= 0).date);
          return h("div",{className:"metrics-journey-forecast"},
            uiText("Você atingiu ","You reached ","Alcanzaste "),target,uiText(" em "," on "," el "),day,". ",
            goalAction(uiText("Definir nova meta?","Set a new target?","¿Fijar otra meta?")));
        }
        const left = Math.abs(effectiveWeight - targetWeight);
        const rate = Number(weightTrend.weeklyRate);
        let eta = uiText("Tendência insuficiente para estimar a data","Not enough trend yet to estimate a date","Tendencia insuficiente para estimar la fecha");
        if (weightTrend.hasEnough && rate*goalDirection > 0.05) {
          const weeks = Math.round(left/Math.abs(rate));
          const end = TODAY ? new Date(TODAY+"T12:00:00") : new Date();
          end.setDate(end.getDate()+weeks*7);
          const part = end.getDate()<11 ? uiText("início de ","early ","principios de ") :
            end.getDate()<21 ? uiText("meados de ","mid-","mediados de ") : uiText("fim de ","late ","finales de ");
          eta = uiText("cerca de ","about ","unas ") + weeks + uiText(" semanas a "," weeks at "," semanas a ") +
            (rate<0?"−":"+") + decimal(Math.abs(rate),2) + uiText(" kg/semana"," kg/week"," kg/semana") +
            " (" + part + end.toLocaleDateString(locale,{month:"long"}) + ")";
        }
        return h("div",{className:"metrics-journey-forecast"},
          h("b",null,decimal(left),uiText(" kg restantes"," kg to go"," kg restantes")), " · ",eta);
      }
      const bandLabel = Math.abs(weightChange)<=1 ? uiText("Na faixa","Within range","En rango") :
        (weightChange>0?"+":"−") + decimal(Math.abs(weightChange)-1) +
        (weightChange>0?uiText(" kg acima"," kg above range"," kg por encima"):uiText(" kg abaixo"," kg below range"," kg por debajo"));
      function renderNutrients() {
        const t = uiText;
        const positive = value => Number.isFinite(Number(value)) && Number(value) > 0;
        const rows = [
          ["protein", text("protein"), "g", "--mj-waist-ink"],
          ["kcal", text("calories"), "kcal", "--mj-muscle"],
          ["carbs", t("Carboidratos","Carbs","Carbohidratos"), "g", "--mg-carbs"],
          ["fat", t("Gorduras","Fat","Grasas"), "g", "--mj-fat"],
          ["fiber", text("fiber"), "g", "--mg-fiber"],
          ["salt", text("salt"), "g", "--mg-chevron"],
          ["water", text("water"), "ml", "--mj-bmr"]
        ].map(([key,label,unit,color])=>{
          const custom = positive(customGoals[key]);
          const base = nutrientDefaults[key];
          const amount = Number(custom ? customGoals[key] : base);
          const format = n => positive(n) ? Number(n).toLocaleString(locale) + " " + unit : "—";
          return {key,label,unit,color,custom,amount,display:format(amount),hint:format(base),available:positive(base)};
        });
        const active = rows.find(row=>row.key === editingGoals);
        return h("section",{className:"mg-nutrients","aria-labelledby":"mg-nutrients-title"},
          h("div",{className:"mg-heading"},
            h("h2",{id:"mg-nutrients-title"},t("Metas de nutrientes","Nutrient goals","Metas de nutrientes")),
            h("span",null,t("Automáticas até você definir","Auto unless you set one","Automáticas hasta que las ajustes"))),
          h("div",{className:"mg-nutrient-list"},rows.map(item=>
            h("button",{key:item.key,type:"button","data-nutrient":item.key,"aria-haspopup":"dialog",
              onClick:()=>startEditGoals(item.key)},
              h("span",{className:"mg-dot",style:{background:"var("+item.color+")"},"aria-hidden":true}),
              h("span",{className:"mg-label"},item.label),
              h("span",{className:"mg-tag","data-custom":item.custom},item.custom ? t("Personalizada","Custom","Personalizada") : "Auto"),
              h("span",{className:"mg-amount"},item.display),
              h("svg",{"aria-hidden":true,width:16,height:16,viewBox:"0 0 24 24"},
                h("path",{d:"M9 6l6 6-6 6",fill:"none",stroke:"currentColor",strokeWidth:1.9,strokeLinecap:"round",strokeLinejoin:"round"}))))),
          h("p",null,t("A meta personalizada vale para treino e descanso. As metas automáticas acompanham as mudanças no peso ou no perfil.",
            "Training and rest days use the same custom value. Auto goals update when your weight or profile changes.",
            "La meta personalizada se aplica al entrenamiento y al descanso. Las metas automáticas se actualizan cuando cambia tu peso o perfil.")),
          active && h(GoalNumberSheet,{key:active.key,item:active,t,locale,close:()=>startEditGoals(false),save:saveGoals}));
      }

      function profileEditor(field) {
        return {
          locale, goalType:nutritionPrefs.goalType, open:editingGoals === field,
          onOpen:()=>startEditGoals(field), close:()=>startEditGoals(false),
          save:next=>{
            if (field==="height") saveProfileHeight(next);
            else if (field==="bodyFatGoal") updateBodyFatGoalTarget(next);
            else saveNutritionPrefs({...nutritionPrefs,[field]:next});
            notify?.(uiText("Perfil atualizado. Metas recalculadas.","Profile updated. Targets recalculated.","Perfil actualizado. Metas recalculadas."));
          }
        };
      }
      function renderGoalsProfile() {
        const t = uiText;
        const prefs = nutritionPrefs;
        const loss = prefs.goalType === "loss";
        const changeWeight = loss || prefs.goalType === "gain";
        const present = v => v != null && v !== "" && Number.isFinite(Number(v));
        const fmt = v => present(v) ? Number(v).toLocaleString(locale) : "—";
        function day(training, targets) {
          const amount = key => fmt(customGoals[key] || targets[key]);
          return h("div", {className:"mg-day", "data-training":training},
            h("strong", null, training ? t("Dia de treino","Training day","Día de entrenamiento") : t("Descanso","Rest day","Descanso")),
            h("div", null, amount("kcal"), h("span", null," kcal")),
            h("div", null, h("b",null,amount("protein")+" g"), " prot · "+amount("carbs")+" g "+t("carb","carbs","carb")+" · "+amount("fat")+t(" g gord."," g fat"," g grasa")));
        }
        function choice(id, label, field, options) {
          return h(ChoiceField, {id, label, value:prefs[field] || "", options,
            placeholder:choicePlaceholder, closeLabel:choiceCloseLabel,
            radioSheet:true,
            onChange:v=>{
              if (v === prefs[field]) return;
              const next = {...prefs,[field]:v};
              if (field === "goalType" && present(prefs.manualAdjustment) && (v==="gain" || v==="loss")) {
                next.manualAdjustment = String(Math.abs(Number(prefs.manualAdjustment)) * (v==="loss" ? -1 : 1));
              }
              saveNutritionPrefs(next);
              const selected = options.find(option=>option.value===v);
              const activity = field === "activityLevel";
              notify?.(label + t(activity ? " definida para " : " definido para ", " set to ", activity ? " establecida en " : " establecido en ") + selected.label +
                t(". Metas atualizadas.", ". Targets updated.", ". Metas actualizadas."));
            },
            renderTrigger:option=>profileLine(label, field==="activityLevel" && (frequency[option?.value] || option?.description), option?.label || choicePlaceholder)});
        }
        function row(field, label, unit, limits, detail, fallback) {
          const height = field === "height";
          const value = height ? profileData.height : prefs[field];
          const auto = !present(value) && present(fallback) && !height;
          const n = present(value) ? value : fallback;
          const adjustment = field === "manualAdjustment";
          const amount = field==="proteinMultiplier" && present(n) ? Number(n).toLocaleString(locale,{minimumFractionDigits:1}) : fmt(n);
          const display = !present(n) ? "—" : (auto ? "Auto · " : "") +
            (adjustment && n > 0 ? "+" : "") + amount.replace(/^-/, "−") +
            (unit && !(auto && adjustment) ? (unit==="%" ? "" : " ")+unit : "");
          return h(ProfileNumber, {key:field,field,label,unit,limits,detail,display,auto,value,t,fallback,...profileEditor(field),
            calculation:adjustment ? [
              t("TMB","BMR","TMB")+" "+fmt(baseGoals.bmr),
              t("Base do dia","Day base","Base del día")+" "+fmt(calorieBase),
              t("Ajuste","Adjustment","Ajuste")+" "+fmt(calorieAdjustment),
              t("Meta final","Final target","Meta final")+" "+fmt(goals.kcal)+" kcal"
            ].join(" · ") : null});
        }
        const fat = bodyComposition.currentFatPct;
        return h(React.Fragment, null,
          h("section", {className:"mg-targets","data-tutorial":"metrics-target-summary"},
            h("div", null,h("h2",null,t("Metas diárias","Daily targets","Metas diarias")),
              h("span", null, t("do seu perfil","from your profile","de tu perfil"))),
            h("div", {className:"mg-days"},day(true,currentTrainingGoals),day(false,currentRestGoals)),
            calorieAdjustmentWarning && h("div",{className:"mg-warning",role:"status"},calorieAdjustmentWarning)),
          h("section", {className:"mg-profile","data-tutorial":"nutrition-profile"},
            h("h2", null,t("Perfil","Profile","Perfil")),
            h("div", {className:"mg-list"},
              choice("metrics-activity",t("Atividade física","Physical activity","Actividad física"),"activityLevel",activityOptions),
              choice("metrics-goal",t("Objetivo","Goal","Objetivo"),"goalType",goalOptions),
              row("height",t("Altura","Height","Altura"),"cm",{min:80,max:250,step:0.1},null,currentHeight),
              loss && row("bodyFatGoal",t("Meta de gordura corporal","Target body fat","Meta de grasa corporal"),"%",{min:3,max:60,step:0.1},
                fat ? t("Abaixo dos atuais ","Below your current ","Por debajo del valor actual de ")+fmt(fat)+"%" : null),
              changeWeight && row("goalKg",loss ? t("Kg a perder","Kg to lose","Kg por perder") : t("Kg a ganhar","Kg to gain","Kg por ganar"),"kg",{min:0.1,step:0.1},
                loss && bodyFatGoalAutoKg ? t("Estimativa pela gordura","Auto estimate from body fat","Estimación según la grasa")+": "+fmt(bodyFatGoalAutoKg)+" kg" : null,
                loss ? bodyFatGoalAutoKg : null),
              changeWeight && row("goalWeeks",t("Semanas","Weeks","Semanas"),"",{min:1,step:1},
                loss && suggestedBodyGoalWeeks ? t("Ritmo saudável, cerca de ","Healthy pace: about ","Ritmo saludable, unas ")+suggestedBodyGoalWeeks+t(" semanas"," weeks"," semanas") : null),
              row("manualAdjustment",t("Ajuste calórico","Calorie adjustment","Ajuste calórico"),"kcal",{min:0,step:1},
                t("Por dia, sobre a manutenção","Per day, on top of maintenance","Por día, sobre el mantenimiento"),automaticGoalAdjustment),
              row("proteinMultiplier",t("Proteína por kg","Protein per kg","Proteína por kg"),"g",{min:0.8,step:0.1},null,automaticProteinMultiplier))));
      }

      function renderJourneyCard() {
        return /*#__PURE__*/React.createElement("section", {
          className: "metrics-journey-card",
          "data-i10-journey": true,
          "aria-label": journeyAriaLabel
        }, effectiveWeight ? /*#__PURE__*/React.createElement(React.Fragment, null,
          h("div",{className:"metrics-journey-current"},
            h("div",null,h("div",{className:"metrics-journey-plan"},goalLabel,
              nutritionPrefs.goalWeeks && !maintenance ? " · " + nutritionPrefs.goalWeeks + uiText(" semanas","-week plan"," semanas") : ""),
              h("strong",null,decimal(effectiveWeight)),h("span",null," kg")),
            firstEntry && h("span",{className:"metrics-journey-change " + (journeyChangeIsPositive ? "is-positive":"is-warning")},
              signedWeightChange,uiText(" desde "," since "," desde "),shortDate(firstEntry.date))),
          targetWeight && h("div",null,
            h("div",{className:"metrics-journey-progress",role:"progressbar","aria-valuemin":0,"aria-valuemax":100,
              "aria-label":goalLabel,"aria-valuenow":Math.round(position),"aria-valuetext":maintenance?bandLabel:undefined},
              h("span",{style:{width:maintenance?"100%":position+"%",opacity:maintenance ? .28 : 1}}),
              h("i",{style:{left:position+"%"}})),
            h("div",{className:"metrics-journey-labels"},
              h("span",null,maintenance ? decimal(startWeight-1)+" kg" :
                h(React.Fragment,null,uiText("Início ","Start ","Inicio "),h("b",null,decimal(startWeight)),firstEntry && " · "+shortDate(firstEntry.date))),
              h("strong",null,maintenance?bandLabel:journeyProgress>=100?uiText("Meta atingida","Target reached","Meta alcanzada"):
                Math.round(journeyProgress)+uiText("% do caminho","% of the way","% del camino")),
              h("span",null,maintenance ? decimal(startWeight+1)+" kg" :
                h(React.Fragment,null,uiText("Meta ","Target ","Meta "),h("b",null,decimal(targetWeight)," kg"))))),
          forecast()
        ) : /*#__PURE__*/React.createElement("div", { className: "metrics-journey-empty" }, uiText("Registre sua primeira pesagem para começar o acompanhamento.", "Log your first weigh-in to start tracking.", "Registra tu primer pesaje para empezar el seguimiento.")),
        /*#__PURE__*/React.createElement("button", {
          type: "button",
          className: "metrics-journey-log",
          "data-tutorial": "metrics-measures",
          onClick: openExistingWeighInFlow
        }, uiText("Registrar pesagem", "Log weigh-in", "Registrar pesaje")));
      }
      function renderCurrentTiles() {
        const bmiLabel = !currentHeight
          ? uiText("Adicionar altura", "Add height", "Añadir altura")
          : !effectiveWeight ? "" : bmiNum < 18.5 ? text('bmiUnderweight') : bmiNum < 25 ? text('bmiNormal') : bmiNum < 30 ? text('bmiOverweight') : text('bmiObese');
        return /*#__PURE__*/React.createElement("section", {
          className: "metrics-current-tiles",
          "data-tutorial": "metrics-current"
        }, [
          { key: "weight", label: text('weight'), value: effectiveWeight ? `${decimal(effectiveWeight)} kg` : "—", tone: "weight" },
          { key: "bmi", label: uiText("IMC", "BMI", "IMC"), value: currentHeight && bmi ? decimal(bmiNum) : "—", detail: bmiLabel, tone: "bmi", state: !currentHeight || !bmi ? "missing" : bmiNum >= 30 ? "error" : bmiNum < 18.5 || bmiNum >= 25 ? "warning" : "normal" },
          { key: "bmr", label: uiText("TMB", "BMR", "TMB"), value: currentBmr ? Number(currentBmr).toLocaleString(locale) : "—", detail: currentBmr ? uiText("kcal / dia", "kcal / day", "kcal / día") : "", tone: "bmr" }
        ].map(tile => /*#__PURE__*/React.createElement("div", { key: tile.key, className: `metrics-current-tile is-${tile.tone}` },
          /*#__PURE__*/React.createElement("span", null, tile.label),
          /*#__PURE__*/React.createElement("strong", null, tile.value),
          tile.detail && h("small", {"data-state":tile.state},tile.detail)
        )));
      }
      function renderComposition() {
        const {currentFatPct, fatKg, leanMassKg, weightTarget, targetPct, fatToLose,
          weeksRemaining, fatChartData = []} = bodyComposition;
        const t = uiText;
        const count = fatChartData.length;
        const first = Number(fatChartData[0]?.bodyFatPct);
        const hasFat = currentFatPct > 0;
        const target = targetPct > 0 ? Number(targetPct) : null;
        const progress = first > target
          ? Math.max(0, Math.min(100, 100*(first-currentFatPct)/(first-target)))
          : currentFatPct <= target ? 100 : 0;
        const title = t("Meta de gordura corporal","Target body fat","Meta de grasa corporal");
        const tiles = [
          [t("Gordura corporal","Body fat","Grasa corporal"),currentFatPct,"%","fat"],
          [t("Massa gorda","Fat mass","Masa grasa"),fatKg," kg","text"],
          [t("Massa magra","Lean mass","Masa magra"),leanMassKg," kg","lean"],
          [t("Peso alvo","Target weight","Peso objetivo"),weightTarget," kg","target"]
        ];
        function estimate() {
          if (!target) return t("Defina uma meta para ver a estimativa.","Set a target to see an estimate.","Define una meta para ver la estimación.");
          if (currentFatPct <= target) return t("Meta de gordura atingida.","Body-fat target reached.","Objetivo de grasa alcanzado.");
          if (!fatToLose) return t("Estimativa indisponível.","Estimate unavailable.","Estimación no disponible.");
          const kg = decimal(fatToLose);
          const weeks = Math.ceil(weeksRemaining);
          return t("Cerca de "+kg+" kg de gordura a perder. ","About "+kg+" kg of fat to lose. ","Unos "+kg+" kg de grasa por perder. ") +
            (weeks > 0 ? t("No ritmo recente, isso leva cerca de "+weeks+" semanas. ",
              "At your recent body-fat trend that takes about "+weeks+" weeks. ",
              "Al ritmo reciente, se necesitan unas "+weeks+" semanas. ") :
              t("Ainda faltam medições para estimar a data. ","Not enough body-fat entries yet for a date estimate. ","Faltan mediciones para estimar la fecha. ")) +
            t("Esta meta também define “Kg a perder” em Metas.",'This target also sets "Kg to lose" in Goals.',"Esta meta también define «Kg por perder» en Metas.");
        }
        return h("section", {className:"mj-composition","data-tutorial":"body-composition",
          hidden:metricsSection !== "tracking" || !entries.length},
          h("button",{type:"button",className:"mc-heading","aria-expanded":bodyCompositionOpen,
            onClick:()=>setBodyCompositionOpen(open=>!open)},
            h("strong",null,t("Composição corporal","Body composition","Composición corporal")),
            h("span",null,count,count===1?t(" medição"," measurement"," medición"):t(" medições"," measurements"," mediciones"))),
          h("div",{className:"mc-grid"},tiles.map(([label,value,unit,tone])=>
            h("div",{key:tone},label,h("strong",{"data-tone":tone},hasFat && value>0 ? decimal(value)+unit : "—")))),
          h("div",{className:"mc-goal"},hasFat ? h(React.Fragment,null,
            h("div",{className:"mj-row"},h("strong",null,t("Meta de gordura","Body-fat goal","Objetivo de grasa")),
              metricsSection === "tracking" && h(ProfileNumber,{id:"metrics-fat-target",field:"bodyFatGoal",label:title,t,unit:"%",limits:{min:3,max:60,step:0.1},
                value:target || "",...profileEditor("bodyFatGoal"),
                triggerText:t("Meta ","Target ","Meta ")+(target?target.toLocaleString(locale)+"%":"—")+" ▾"})),
            target && h("div",{className:"mc-bar",role:"progressbar","aria-label":title,"aria-valuenow":Math.round(progress)},
              h("div",{style:{width:progress+"%"}})),
            h("p",null,estimate()),
            nutritionPrefs.goalType !== "loss" && h("p",null,t(
              "Salvar uma meta abaixo da medição atual muda o objetivo para perda de peso.",
              "Saving a target below the current measurement switches your goal to weight loss.",
              "Guardar una meta inferior a la medición actual cambia el objetivo a pérdida de peso."))) : h(React.Fragment,null,
              h("p",null,t("Inclua a gordura corporal em uma pesagem para ver as estimativas.","Add body fat in a weigh-in to unlock these estimates.","Añade grasa corporal en un pesaje para ver las estimaciones.")),
              h("button",{type:"button",className:"mj-link",onClick:()=>openExistingWeighInFlow("fat")},t("Registrar gordura corporal","Log body fat","Registrar grasa corporal")))),
          bodyCompositionOpen && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      borderTop: "1px solid var(--border3)",
      paddingTop: 12,
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: 14,
      alignItems: "start"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "none",
      gap: 8,
      background: "var(--bg)",
      border: "1px solid var(--border3)",
      borderRadius: 8,
      padding: "12px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: { fontSize: 13, fontWeight: 700, color: "var(--text2)" }
  }, uiText("Meta por gordura corporal", "Body-fat goal", "Meta por grasa corporal")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Gordura corporal atual %", "Current body fat %", "Grasa corporal actual %")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "3",
    max: "60",
    step: "0.1",
    value: bodyGoalForm.currentFatPct,
    onChange: e => setBodyGoalForm(f => ({...f, currentFatPct: e.target.value})),
    placeholder: bodyComposition.currentFatPct ? String(Math.round(bodyComposition.currentFatPct * 10) / 10) : uiText("ex: 15,2", "e.g. 15.2", "ej: 15,2"),
    style: inp
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Meta de gordura corporal %", "Target body fat %", "Meta de grasa corporal %")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "3",
    max: "60",
    step: "0.1",
    value: bodyGoalForm.targetFatPct,
    onChange: e => setBodyGoalForm(f => ({...f, targetFatPct: e.target.value})),
    placeholder: nutritionPrefs.bodyFatGoal || uiText("ex: 13", "e.g. 13", "ej: 13"),
    style: inp
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, uiText("Semanas até a meta", "Weeks to target", "Semanas hasta la meta")), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    step: "1",
    value: bodyGoalForm.weeks,
    onChange: e => setBodyGoalForm(f => ({...f, weeks: e.target.value})),
    placeholder: suggestedBodyGoalWeeks ? String(suggestedBodyGoalWeeks) : uiText("sugerido", "suggested", "sugerido"),
    style: inp
  }), suggestedBodyGoalWeeks && /*#__PURE__*/React.createElement("div", {
    style: { color: "var(--muted)", fontSize: 12, lineHeight: 1.35, marginTop: 5 }
  }, uiText("Prazo saudável sugerido: cerca de ", "Suggested healthy pace: about ", "Plazo saludable sugerido: cerca de ") + suggestedBodyGoalWeeks + uiText(" semanas.", " weeks.", " semanas."))), /*#__PURE__*/React.createElement("button", {
    onClick: saveBodyFatGoal,
    style: { ...btn, marginTop: 4 }
  }, uiText("Salvar meta de gordura", "Save body-fat goal", "Guardar meta de grasa")), /*#__PURE__*/React.createElement("div", {
    style: { color: "var(--muted)", fontSize: 12, lineHeight: 1.45, marginTop: 6 }
  }, uiText("Isso sincroniza a gordura estimada a perder e o prazo com sua meta nutricional.", "This syncs the estimated fat to lose and time frame with your nutrition goal.", "Esto sincroniza la grasa estimada por perder y el plazo con tu meta nutricional."))), /*#__PURE__*/React.createElement("div", {
    style: { fontSize: 13, color: "var(--text3)", lineHeight: 1.6 }
  }, bodyComposition.fatToLose ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", {
    style: { color: "var(--text2)" }
  }, uiText("Previsão", "Forecast", "Previsión")), /*#__PURE__*/React.createElement("br", null), uiText("Gordura estimada a perder: ", "Estimated fat to lose: ", "Grasa estimada por perder: ") + (Math.round(bodyComposition.fatToLose * 10) / 10) + " kg.", /*#__PURE__*/React.createElement("div", {
    style: { marginTop: 6, color: "var(--muted)" }
  }, bodyComposition.weeksRemaining
    ? uiText("Pela tendência recente de gordura, isso levaria cerca de ", "At the recent fat-mass trend, this would take about ", "Con la tendencia reciente de grasa, esto tomaría cerca de ") + (Math.round(bodyComposition.weeksRemaining * 10) / 10) + uiText(" semanas.", " weeks.", " semanas.")
    : uiText("Ainda não há tendência de gordura alinhada suficiente para estimar uma data.", "There is not enough aligned body-fat trend yet for a date estimate.", "Todavía no hay una tendencia de grasa corporal suficiente para estimar una fecha."))) : uiText("Registre gordura corporal e uma meta para liberar estimativas de gordura.", "Add body-fat percentage and a target to unlock fat-mass estimates.", "Registra grasa corporal y una meta para activar estimaciones de grasa."), /*#__PURE__*/React.createElement(BodyFatTrendChart, {
    data: bodyComposition.fatChartData,
    targetPct: bodyComposition.targetPct,
    lang,
    isMobileView
  })), bodyCompositionOpen && bodyComposition.measured.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: { marginTop: 10, display: "grid", gap: 6 }
  }, bodyComposition.measured.slice(-6).reverse().map(e => /*#__PURE__*/React.createElement("div", {
    key: "body-" + e.id,
    style: {
      display: "flex",
      gap: 10,
      justifyContent: "space-between",
      borderTop: "1px solid var(--border3)",
      paddingTop: 6,
      fontSize: 12,
      color: "var(--muted)"
    }
  }, /*#__PURE__*/React.createElement("span", null, formatDateDMY(e.date)), /*#__PURE__*/React.createElement("span", null, e.bodyFatPct ? e.bodyFatPct + "%" : "—"), /*#__PURE__*/React.createElement("span", null, e.waistCm ? e.waistCm + "cm" : "—"), /*#__PURE__*/React.createElement("span", null, e.muscleMassKg ? e.muscleMassKg + "kg" : "—"))))));
      }
      function renderForecast() {
        if (metricsSection !== "tracking" || !entries.length) return null;
        const {days, plannedWeek, deficit, surplus, adherence} = weeklyProgress;
        const {weeklyRate, hasEnough, avg14} = weightTrend;
        const gain = goalDirection > 0;
        const showPlan = !maintenance && plannedWeek > 0;
        const onPlan = adherence >= 80 && adherence <= 120;
        const trend = hasEnough && Number.isFinite(weeklyRate);
        const title = uiText("Progresso e previsão", "Progress & forecast", "Progreso y previsión");
        const target = uiText("Meta semanal", "Weekly target", "Meta semanal");
        const below = uiText("Déficit", "Deficit", "Déficit");
        const above = uiText("Superávit", "Surplus", "Superávit");
        const pace = uiText("Tendência", "Trend", "Tendencia");
        const adherenceLabel = uiText("Aderência", "Adherence", "Adherencia");
        const signed = (n, digits) => (n < 0 ? "−" : "+") + decimal(Math.abs(n), digits);
        const tile = (label, value, tone) => h("div", null, label, h("strong", {className:tone}, value));
        const definition = (label, text) => h("div", null, h("b", null, label), " — ", text);
        const estimate = () => {
          if (maintenance) return uiText("A previsão é mais útil para metas de perda ou ganho de peso.",
            "Forecast is most useful for loss or gain goals.", "La previsión es más útil para metas de pérdida o aumento de peso.");
          if (!targetWeight || !effectiveWeight) return uiText("Defina um peso alvo para ver a previsão.",
            "Set a target weight to see the forecast.", "Fija un peso objetivo para ver la previsión.");
          if ((targetWeight-effectiveWeight)*goalDirection <= 0) return uiText("Meta atingida.", "Goal reached.", "Meta alcanzada.");
          if (!trend || weeklyRate*goalDirection <= 0.05) return uiText("Ainda não há tendência suficiente na direção da meta para estimar um prazo.",
            "Not enough trend toward the goal to estimate a date yet.", "Todavía no hay suficiente tendencia hacia la meta para estimar un plazo.");
          const weeks = Math.round(Math.abs((targetWeight-effectiveWeight)/weeklyRate));
          if (weeks < 1) return uiText("No ritmo atual, falta menos de uma semana.", "At this pace, less than a week remains.", "A este ritmo, queda menos de una semana.");
          if (weeks === 1) return uiText("No ritmo atual, falta cerca de uma semana.", "At this pace, about one week remains.", "A este ritmo, queda alrededor de una semana.");
          return uiText(`No ritmo atual, faltam cerca de ${weeks} semanas para a meta.`,
            `At the current trend, the planned change takes about ${weeks} weeks.`,
            `Al ritmo actual, faltan unas ${weeks} semanas para la meta.`);
        };
        const count = Math.min(14, entries.filter(e => Number(e.weight) > 0).length);
        const average = count > 1 && avg14 > 0 ? " " + uiText(`Média dos últimos ${count} registros`,
          `${count}-entry average`, `Media de los últimos ${count} registros`) + ": " + decimal(avg14) + " kg." : "";
        return h("section", {className:"mj-forecast", "data-tutorial":"metrics-progress", "aria-label":title},
          h("div", {className:"mf-head"},
            h("div", null, h("b", null, title), uiText("Últimos 7 dias completos", "Last 7 completed days", "Últimos 7 días completos")),
            h("button", {type:"button", "aria-expanded":!!metricsProgressInfoOpen,
              "aria-controls":metricsProgressInfoOpen ? "mf-help" : undefined,
              "aria-label":uiText("Como ler estes valores", "How to read these values", "Cómo leer estos valores"),
              onClick:()=>setMetricsProgressInfoOpen(v=>!v)}, "i")),
          days > 0 ? h("div", {className:"mf-tiles"},
            !maintenance && tile(target, showPlan ? signed(goalDirection*plannedWeek,0)+" kcal" : "—"),
            tile(below, decimal(deficit,0)+" kcal", !maintenance && !gain ? "mf-good" : "mf-muted"),
            tile(above, decimal(surplus,0)+" kcal", !maintenance && gain ? "mf-good" : "mf-muted"),
            tile(pace, trend ? signed(weeklyRate,2)+uiText(" kg/sem"," kg/wk"," kg/sem") : "—",
              !trend || maintenance || !weeklyRate ? "mf-muted" : weeklyRate*goalDirection > 0 ? "mf-good" : "mf-warn")) : null,
          days > 0 && showPlan && h("div", {className:"mf-adherence"},
            h("div", null, adherenceLabel, h("b", {className:onPlan?"mf-good":"mf-warn"}, adherence+"%")),
            h("div", {className:"mf-track","aria-hidden":true},
              h("i", {style:{width:Math.min(100,adherence/150*100)+"%"}})),
            h("div", {className:"mf-scale"}, h("span", null, "0%"), uiText("na meta 80–120%", "on plan 80–120%", "en plan 80–120%"), h("span", null, "150%"))),
          h("div", null, days > 0 ? estimate()+average : uiText("Registre dias anteriores para ver o progresso.",
            "Log past days to see this section fill in.", "Registra días anteriores para ver tu progreso.")),
          metricsProgressInfoOpen && h("div", {id:"mf-help"},
            !maintenance && definition(target, uiText("ajuste de calorias previsto pela sua meta para os últimos 7 dias completos.",
              "the calorie adjustment planned for the last 7 completed days, from your goal.",
              "ajuste calórico previsto por tu meta para los últimos 7 días completos.")),
            definition(below+" / "+above.toLocaleLowerCase(locale), uiText("calorias abaixo ou acima da manutenção estimada nesses dias.",
              "calories below or above your estimated maintenance on those days.", "calorías por debajo o por encima del mantenimiento estimado en esos días.")),
            !maintenance && definition(adherenceLabel, uiText(`quanto do ${gain?"superávit":"déficit"} previsto foi atingido. De 80 a 120% está dentro do plano.`,
              `how close the ${gain?"surplus":"deficit"} is to the plan. 80–120% is on pace.`,
              `qué parte del ${gain?"superávit":"déficit"} previsto se alcanzó. Del 80 al 120% está dentro del plan.`)),
            definition(pace, uiText("variação semanal com base nas pesagens recentes. Água e sal afetam o peso diário. Observe a direção.",
              "weekly weight change from recent weigh-ins. Water and salt move it day to day. Read it as a direction.",
              "cambio semanal según los pesos recientes. El agua y la sal afectan al peso diario. Observa la dirección."))));
      }

      function renderReportsCard() {
        if (metricsSection !== "tracking") return null;
        return h("section", {className:"mj-reports", "data-tutorial":"advanced-reports"},
          h("div", null, h("strong", null, uiText("Relatórios avançados","Advanced reports","Informes avanzados")),
            h("p", null, reportsEnabled
              ? uiText("Gere relatórios em HTML ou PDF com gráficos e análise do período.","Generate HTML or PDF reports with charts and period analysis.","Genera informes en HTML o PDF con gráficos y análisis del período.")
              : uiText("Em manutenção. Os relatórios voltarão quando houver um servidor seguro.","Under maintenance. Reports return once a secure server is set up.","En mantenimiento. Los informes volverán cuando haya un servidor seguro."))),
          h("button", {type:"button", disabled:!reportsEnabled, onClick:reportsEnabled ? onOpenAdvancedReports : undefined},
            reportsEnabled ? uiText("Gerar relatório","Generate report","Generar informe") : uiText("Indisponível","Unavailable","No disponible")));
      }

      function renderHistory() {
        if (metricsSection !== "tracking" || !entries.length) return null;
        const count = entries.length;
        const visible = historyLimit > 5 ? (count > 60 ? historyLimit : count) : 5;
        const all = visible >= count;
        const height = e => Number(e.height) || Number(currentHeight);
        function row(e, index) {
          const previous = entries[count - index - 2];
          const change = previous ? Math.round((e.weight - previous.weight) * 100) / 100 : 0;
          const toward = maintenance ? Math.abs(change) <= .3 : change * goalDirection > 0;
          const details = [
            e.bodyFatPct > 0 && uiText("Gordura ","Fat ","Grasa ") + decimal(e.bodyFatPct) + "%",
            e.waistCm > 0 && uiText("Cintura ","Waist ","Cintura ") + decimal(e.waistCm,Number.isInteger(e.waistCm)?0:1) + " cm",
            e.muscleMassKg > 0 && uiText("Músculo ","Muscle ","Músculo ") + decimal(e.muscleMassKg) + " kg"
          ].filter(Boolean).join(" · ");
          const extra = details || (height(e)>0 ? uiText("IMC ","BMI ","IMC ") + decimal(e.weight/(height(e)/100)**2) : uiText("Só peso","Weight only","Solo peso"));
          const date = e.date.slice(0,4) === TODAY.slice(0,4) ? shortDate(e.date) : formatDateDMY(e.date);
          return h("button", {key:e.date,type:"button",className:"mh-row","data-history-row":"true",onClick:()=>startEditWeight(e)},
            h("span", null, h("time",{dateTime:e.date},date),h("small",null,extra)),
            h("span", null, h("strong",null,decimal(Number(e.weight))+" kg"),
              h("small", {className: Math.abs(change)<.05 ? "" : toward ? "mh-good" : "mh-away"},
                previous ? (Math.abs(change)<.05 ? "±" : change>0 ? "+" : "−")+decimal(Math.abs(change)) : uiText("inicial","first","inicial"))),
            h("svg",{width:16,height:16,viewBox:"0 0 24 24","aria-hidden":true},h("path",{d:"M9 6l6 6-6 6"})));
        }
        const title = uiText("Histórico","History","Historial");
        return h("section",{className:"mj-history","aria-label":title},
          h("div",{className:"mh-title"},h("strong",null,title),
            h("span",null,count+" "+uiText(count===1?"registro":"registros",count===1?"entry":"entries",count===1?"registro":"registros"))),
          h("div",{id:"mh-list"}, entries.slice(-visible).reverse().map(row)),
          count>5 && h("button",{type:"button",className:"mh-more","aria-controls":"mh-list","aria-expanded":visible>5,
            disabled:!!editingWeightId,
            onClick:event=>{
              if (all) event.currentTarget.closest(".mj-history").scrollIntoView({block:"start"});
              setHistoryLimit(all ? 5 : visible===5 ? 30 : visible+30);
            }}, visible===5 ? uiText("Ver todos os ","Show all ","Ver los ")+count :
              all ? uiText("Mostrar menos","Show less","Mostrar menos") : uiText("Ver mais","Show more","Ver más")),
          visible>5 && !all && h(HistoryNextPage,{key:visible,onNext:()=>setHistoryLimit(limit=>limit===visible?limit+30:limit)}));
      }

      return /*#__PURE__*/React.createElement("div", {
    "data-screen": "metricas",
    className: "metrics-journey-screen"
  }, /*#__PURE__*/React.createElement("header", { className: "metrics-journey-header" },
    !titleInHeader && /*#__PURE__*/React.createElement("h1", null, uiText("Métricas", "Metrics", "Métricas")),
    /*#__PURE__*/React.createElement("p", null, metricsSection === "tracking" ? `${entryCountLabel} · ${lastEntryLabel}` : uiText("Metas e perfil", "Targets and profile", "Metas y perfil"))
  ), /*#__PURE__*/React.createElement("div", {
    className: "metrics-journey-tabs",
    role: "tablist",
    "aria-label": uiText("Seções de métricas", "Metrics sections", "Secciones de métricas")
  }, [["tracking", pickLang(lang, "Progresso", "Progress", "Progreso")], ["goals", pickLang(lang, "Metas", "Goals", "Metas")]].map(([key, label]) => /*#__PURE__*/React.createElement("button", {
    key,
    type: "button",
    role: "tab",
    "data-metrics-section": key,
    "aria-selected": metricsSection === key,
    className: metricsSection === key ? "is-active" : "",
    onClick: () => setMetricsSection(key),
  }, label))), metricsSection === "tracking" && /*#__PURE__*/React.createElement(React.Fragment, null, renderJourneyCard(), renderCurrentTiles()), metricsSection === "goals" && h("div", {className:"mg-layout"}, renderGoalsProfile(), renderNutrients()), weighIn(), currentWeight && /*#__PURE__*/React.createElement("div", {
    "data-i10-legacy-current": true,
    style: {
      display: "none",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: isMobileView ? 12 : 8,
      padding: isMobileView ? "12px" : "14px 16px",
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      letterSpacing: 1,
      color: "var(--muted)",
      textTransform: "uppercase",
      marginBottom: 12
    }
  }, uiText("Métricas atuais", "Current metrics", "Métricas actuales")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))",
      gap: 10
    }
  }, [{
    l: text('weight'),
    v: `${currentWeight} kg`,
    c: "#c8a96e"
  }, {
    l: text('heightLabel'),
    hide: true,
    v: currentHeight ? `${currentHeight} cm` : "—",
    c: "#8ec8c8"
  }, {
    l: "IMC",
    v: bmi || "—",
    sub: bmiNum < 18.5 ? text('bmiUnderweight') : bmiNum < 25 ? text('bmiNormal') : bmiNum < 30 ? text('bmiOverweight') : text('bmiObese'),
    c: bmiNum < 18.5 ? "#c86e8e" : bmiNum < 25 ? "#6ec8a9" : bmiNum < 30 ? "#c8a96e" : "#c86e8e"
  }, {
    l: "TMB",
    v: currentBmr ? `${currentBmr} kcal` : "—",
    c: "#8ec8c8"
  }, {
    l: text('goalProtTrain'),
    hide: true,
    v: `${currentTrainingGoals.protein}g`,
    c: "#c8a96e"
  }, {
    l: text('goalProtRest'),
    hide: true,
    v: `${currentRestGoals.protein}g`,
    c: "#a9c8a9"
  }, {
    l: text('goalKcalTrain'),
    hide: true,
    v: String(currentTrainingGoals.kcal),
    c: "#8ec8c8"
  }, {
    l: text('goalKcalRest'),
    hide: true,
    v: String(currentRestGoals.kcal),
    c: "#8ec8a9"
  }].filter(x => !x.hide && x.v !== "—").map(x => /*#__PURE__*/React.createElement("div", {
    key: x.l,
    style: {background: "var(--bg)", border: "1px solid var(--border3)", borderRadius: 8, padding: "10px 12px"}
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--muted)",
      letterSpacing: 1
    }
  }, x.l), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      color: x.c,
      marginTop: 2
    }
  }, x.v), x.sub && /*#__PURE__*/React.createElement("div", {
    style: {fontSize: 12, color: "var(--text-secondary)", marginTop: 4}
  }, x.sub))))), h(JourneyCharts, {
    entries, uiText, shortDate, locale, target: targetWeight, fatGoal: Number(nutritionPrefs.bodyFatGoal) || null,
    read: readChartPreference, save: saveChartPreference, visible: metricsSection === "tracking"
  }, h(WeightTrendChart, {data:weightChartData}), h(BmrTrendChart, {data:bmrChartData}),
    bodyMetricChartConfigs.map(config => h(BodyMetricChart, {key:config.key,config}))), renderComposition(), renderForecast(), renderHistory(), metricsSection === "tracking" && !entries.length && /*#__PURE__*/React.createElement("div", {
    style: {
      color: "var(--faint)",
      fontSize: 14,
      fontStyle: "italic",
      textAlign: "center",
      marginTop: 20
    }
  }, text('noWeightData')), renderReportsCard());
    }

    return { MetricsScreen };
  }

  return { createMetricsScreen };
});
