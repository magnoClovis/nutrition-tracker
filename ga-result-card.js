/**
 * Presentational card for one genetic-algorithm meal suggestion.
 *
 * The existing render-time calculations are intentionally kept inside this
 * component: meal nutrient projection, current-day impact, and score display.
 * The host supplies the real MealScore-backed evaluator and the add callback.
 * GA execution, progress, cancellation limitations, and diary persistence stay
 * in `NutritionTracker`.
 *
 * @module GaResultCard
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.GaResultCardModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the GA result card with explicit React/i18n dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {function(string,string,string,string): string} dependencies.pickLang Language picker from `i18n.js`.
   * @returns {{GaResultCard: function(Object): Object}} Component API.
   */
  function createGaResultCard({ React, pickLang }) {
    if (!React || typeof React.createElement !== "function" || typeof pickLang !== "function") {
      throw new TypeError("GaResultCard requires React and pickLang");
    }

    function buttonStyle(bg, border, color) {
      return {
        background: bg,
        border: "1px solid " + border,
        color,
        borderRadius: 4,
        padding: "6px 10px",
        fontSize: 14,
        letterSpacing: 1,
        textTransform: "uppercase",
        cursor: "pointer"
      };
    }

    /**
     * Renders one GA option and its projected effect on the current day.
     *
     * @param {Object} props Card props.
     * @param {Object} props.result GA result with totals and `{food,gene}` items.
     * @param {number} props.index Result rank.
     * @param {Object} props.activeLog Current diary log snapshot.
     * @param {Object} props.goals Current nutrition goals.
     * @param {string} props.lang Active language.
     * @param {boolean} props.isMobileView Whether mobile layout is active.
     * @param {function(Array<Object>): (Object|null)} props.evaluateMealItems Real MealScore-backed evaluator.
     * @param {function(Object): string} props.getMealScoreBrief Localized score summary.
     * @param {function(Object): string} props.getMealScoreEvaluationText Localized evaluation count.
     * @param {function(Object): void} props.onAdd Callback that adds this result to the diary.
     * @returns {Object} React element for the GA result card.
     */
    function GaResultCard({
      result,
      index,
      activeLog,
      goals,
      lang,
      isMobileView,
      evaluateMealItems,
      getMealScoreBrief,
      getMealScoreEvaluationText,
      onAdd
    }) {
      const uiText = (pt, en, es) => pickLang(lang, pt, en, es);
      const currentEntries = Object.values(activeLog).flat();
      const scoreEntries = result.items.map(({ food, gene }) => ({
        protein: food.protein100 == null ? null : Number(food.protein100) * gene,
        kcal: food.kcal100 == null ? null : Number(food.kcal100) * gene,
        carbs: food.carbs100 == null ? null : Number(food.carbs100) * gene,
        fat: food.fat100 == null ? null : Number(food.fat100) * gene,
        fiber: food.fiber100 == null ? null : Number(food.fiber100) * gene,
        satfat: food.satfat100 == null ? null : Number(food.satfat100) * gene,
        salt: food.salt100 == null ? null : Number(food.salt100) * gene
      }));
      const mealQuality = evaluateMealItems(scoreEntries);
      const mealQualityBand = mealQuality && mealQuality.score >= 4
        ? uiText("Bem alinhada", "Well aligned", "Bien alineada")
        : mealQuality && mealQuality.score >= 3
          ? uiText("Parcialmente alinhada", "Partially aligned", "Parcialmente alineada")
          : uiText("Pouco alinhada", "Low alignment", "Poco alineada");
      const mealQualityConfidence = mealQuality ? ({
        high: uiText("Alta", "High", "Alta"),
        medium: uiText("Média", "Medium", "Media"),
        low: uiText("Baixa", "Low", "Baja")
      }[mealQuality.confidence] || uiText("Indisponível", "Unavailable", "No disponible")) : "";
      const scoreNutrientLabel = key => ({
        kcal: uiText("Calorias", "Calories", "Calorías"),
        protein: uiText("Proteína", "Protein", "Proteína"),
        carbs: uiText("Carboidratos", "Carbohydrates", "Carbohidratos"),
        fat: uiText("Gorduras", "Fat", "Grasas"),
        fiber: uiText("Fibra", "Fiber", "Fibra"),
        salt: uiText("Sal", "Salt", "Sal")
      })[key] || key;
      const gaps = new Map();
      for (const reason of mealQuality?.provisionalReasons || []) {
        const { scope, missingItemCount, totalItemCount, nutrient } = reason;
        const key = JSON.stringify([scope, missingItemCount, totalItemCount]);
        if (!gaps.has(key)) gaps.set(key, { ...reason, nutrients: new Set() });
        gaps.get(key).nutrients.add(scoreNutrientLabel(nutrient));
      }
      const provisionalReasonText = reason => {
        const scope = reason.scope === "consumed"
          ? uiText("registros anteriores do dia", "earlier entries today", "registros anteriores del día")
          : uiText("alimentos desta refeição", "foods in this meal", "alimentos de esta comida");
        return `${[...reason.nutrients].join(", ")}: ${uiText("faltam dados em", "data is missing for", "faltan datos en")} ${Number(reason.missingItemCount) || 0} ${uiText("de", "of", "de")} ${Number(reason.totalItemCount) || 0} ${scope}.`;
      };
      const eatenProtein = currentEntries.reduce((sum, entry) => sum + (Number(entry.protein) || 0), 0);
      const eatenKcal = currentEntries.reduce((sum, entry) => sum + (Number(entry.kcal) || 0), 0);
      const proteinGoal = Number(goals.protein) || 0;
      const kcalGoal = Number(goals.kcal) || 0;
      const afterProtein = eatenProtein + (Number(result.protein) || 0);
      const afterKcal = eatenKcal + (Number(result.kcal) || 0);
      const proteinRemaining = Math.max(0, proteinGoal - eatenProtein);
      const kcalRemaining = Math.max(0, kcalGoal - eatenKcal);
      const proteinOver = Math.max(0, afterProtein - proteinGoal);
      const kcalOver = Math.max(0, afterKcal - kcalGoal);
      const proteinPercent = proteinGoal ? Math.round(afterProtein / proteinGoal * 100) : 0;
      const kcalPercent = kcalGoal ? Math.round(afterKcal / kcalGoal * 100) : 0;
      const optionLabel = index === 0
        ? uiText("Melhor op\u00e7\u00e3o", "Best option", "Mejor opci\u00f3n")
        : uiText("Uma das melhores", "Strong option", "Una de las mejores");
      const fitLabel = Number.isFinite(result.fit)
        ? uiText("ajuste ", "fit ", "ajuste ") + Math.round(result.fit * 100) / 100
        : "";
      const h = React.createElement;
      const locale = lang==="pt" ? "pt-BR" : lang==="es" ? "es-ES" : "en-US";
      const number = n=>n.toLocaleString(locale,{maximumFractionDigits:2});
      const impact = (name,amount,goal,percent,over,unit,tone)=>h("div",{className:"ga-line "+tone},
        h("div",null,name,Math.round(amount)," / ",Math.round(goal),unit," (",percent,"%)",over ? " +"+Math.round(over)+unit : ""),
        h("div",{className:"ga-track"},h("i",{style:{width:Math.max(0,Math.min(100,percent))+"%"}})));
      return h("div",{className:"ga-meal","data-ga-option":index},
        h("div",{className:"ga-items"},result.items.map(({food,gene},i)=>{
          const unit = food.unit==="un";
          const nutrition = (n,suffix)=>n==null ? "—" : Math.round(n*gene)+suffix;
          return h("div",{key:i,className:"ga-food"},
            h("strong",null,food.name,h("span",{className:"ga-colon"},": ")),
            h("b",null,number(unit?gene:gene*100),unit?uiText(" un"," pcs"," ud"):"g"),
            h("small",null,nutrition(food.protein100," g "+uiText("de proteína","protein","de proteína"))," · ",nutrition(food.kcal100," kcal")));
        })),
        h("div",{className:"ga-totals"},h("strong",null,uiText("Nesta refeição","This meal","En esta comida")),
          h("b",{className:"ga-protein"},Math.round(result.protein||0)," g prot."),
          h("b",{className:"ga-kcal"},Math.round(result.kcal||0)," kcal")),
        h("div",{className:"ga-impact"},
          h("strong",null,uiText("Impacto no dia","Impact today","Impacto en el día")),
          impact(uiText("Proteína depois: ","Protein after: ","Proteína después: "),afterProtein,proteinGoal,proteinPercent,proteinOver,"g","ga-protein"),
          impact(uiText("Calorias depois: ","Calories after: ","Calorías después: "),afterKcal,kcalGoal,kcalPercent,kcalOver,"kcal","ga-kcal"),
          h("div",{className:"ga-totals"},h("strong",null,uiText("Ainda faltam hoje","Still needed today","Aún faltan hoy")),
            h("span",null,Math.max(0,Math.round(proteinGoal-afterProtein))," g prot. · ",Math.max(0,Math.round(kcalGoal-afterKcal))," kcal")),
          h("details",null,h("summary",null,uiText("Detalhes da refeição","Meal details","Detalles de la comida")),
            h("strong",null,optionLabel,fitLabel?" · "+fitLabel:""),
            h("p",null,uiText("Parcela do que faltava no dia","Share of what was left today","Parte de lo que faltaba hoy")," · ",
              proteinRemaining?Math.round((result.protein||0)/proteinRemaining*100)+"%":"—"," prot. · ",
              kcalRemaining?Math.round((result.kcal||0)/kcalRemaining*100)+"%":"—"," kcal"),
      mealQuality && mealQuality.valid && React.createElement("div", {
        style: {
          background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 8,
          padding: 9, marginBottom: 10, fontSize: 12, color: "var(--text3)", lineHeight: 1.45
        }
      },
      React.createElement("div", { style: { display: "flex", justifyContent: "flex-start", flexWrap: "wrap", gap: 8, alignItems: "baseline", marginBottom: 4 } },
        React.createElement("b", { style: { color: "var(--text2)" } }, uiText("Adequação ao restante do dia", "Fit with the rest of the day", "Adecuación al resto del día")),
        React.createElement("span", { style: { fontSize: 17, fontWeight: 800, color: mealQuality.score >= 4 ? "var(--btn-ok-text)" : mealQuality.score >= 3 ? "#c8a96e" : "#c86e8e" } }, mealQuality.score.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2}), "/5")
      ),
      React.createElement("div", { style: { fontWeight: 700, marginBottom: 3 } }, mealQualityBand),
      React.createElement("div", null, getMealScoreBrief(mealQuality)),
      React.createElement("div", { style: { color: "var(--dim)", marginTop: 3 } }, getMealScoreEvaluationText(mealQuality)),
      React.createElement("div", { style: { color: "var(--dim)", marginTop: 3 } }, uiText("Confiança dos dados: ", "Data confidence: ", "Confianza de los datos: "), mealQualityConfidence, " · ", Math.round((Number(mealQuality.coverage) || 0) * 100), "%"),
      mealQuality.provisional && React.createElement("div", { "data-ga-score-provisional": "true", style: { color: "var(--btn-warn-text)", marginTop: 5 } },
        React.createElement("b", null, uiText("Nota provisória. ", "Provisional score. ", "Nota provisional. ")),
        Array.from(gaps.values(), provisionalReasonText).join(" ")
      ),
      React.createElement("div", { style: { color: "var(--dim)", marginTop: 4 } }, uiText(
        "Faixas: 0–2,99 pouco alinhada · 3–3,99 parcialmente alinhada · 4–5 bem alinhada.",
        "Ranges: 0–2.99 low alignment · 3–3.99 partially aligned · 4–5 well aligned.",
        "Rangos: 0–2,99 poco alineada · 3–3,99 parcialmente alineada · 4–5 bien alineada."
      ))
      )
          )),
        h("button",{type:"button",className:"ga-add",onClick:()=>onAdd(result)},
          uiText("Adicionar ao diário","Add to diary","Añadir al diario")));
    }

    return { GaResultCard };
  }

  return { createGaResultCard };
});
