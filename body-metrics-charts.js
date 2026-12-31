/**
 * Recharts-based presentation components for weight, BMR, and body composition.
 *
 * All calculated series come from `body-metrics-model.js`. The host injects
 * React, Recharts, and `pickLang`, and retains the current visibility gates:
 * weight/BMR/body-fat charts require more than one point, optional series are
 * omitted when empty, and a numeric target of zero remains hidden because the
 * existing rendering uses a truthy check.
 *
 * @module BodyMetricsCharts
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.BodyMetricsCharts = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the chart components with explicit runtime dependencies.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @param {Object} dependencies.Recharts Recharts runtime supplied by the host.
   * @param {function(string,string,string,string): string} dependencies.pickLang Language picker from `i18n.js`.
   * @returns {Object} Body-metrics chart component API.
   */
  function createBodyMetricsCharts({ React, Recharts, pickLang }) {
    if (!React || typeof React.createElement !== "function" || !Recharts || typeof pickLang !== "function") {
      throw new TypeError("BodyMetricsCharts requires React, Recharts, and pickLang");
    }
    const {
      LineChart,
      Line,
      XAxis,
      YAxis,
      Tooltip,
      ResponsiveContainer,
      ReferenceLine
    } = Recharts;

    // Geometry from MetricsScreen.dc.html. Keep strokes and the final dot circular at desktop widths.
    function JourneyPlot({journey}) {
      const {id,label,points,unit,goal,shortDate,locale,t,period,showAll,single} = journey;
      const [selection, select] = React.useState(null);
      const [hover, setHover] = React.useState(null);
      const [focused, setFocused] = React.useState(false);
      const drag = React.useRef(null);
      const h = React.createElement;
      const last = points.length-1;
      const card = {className:"mj-chart "+id,"data-tutorial":id+"-chart"};
      const name = h("strong",null,h("i"),label);
      if (last<1) return h("article",card,name,h("span",null,single
        ? t("Registre outra pesagem para ver a tendência.","Log one more weigh-in to see a trend.","Registra otro pesaje para ver la tendencia.")
        : t("Registros insuficientes neste período","Not enough entries in this range","No hay suficientes registros en este período")),
        !single && !journey.all && h("button",{type:"button",className:"mj-link",onClick:showAll},t("Mostrar tudo","Show All","Mostrar todo")));
      const values = points.map(p=>p.value);
      let low = Math.min(...values,goal??Infinity), high = Math.max(...values,goal??-Infinity);
      const pad = (high-low)*.15 || 1;
      low -= pad;
      high += pad;
      const x = n => 4+n*312/last;
      const y = v => 6+(high-v)*98/(high-low);
      const line = values.map((v,n)=>(n?"L":"M")+x(n).toFixed(1)+" "+y(v).toFixed(1)).join("");
      const digits = id==="bmr"?0:1;
      const format = v=>v.toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits})+unit;
      const delta = values[last]-values[0];
      const pointAt = e=>{
        const rect = e.currentTarget.getBoundingClientRect();
        return Math.max(0,Math.min(last,Math.round(((e.clientX-rect.left)*320/rect.width-4)*last/312)));
      };
      const pinned = selection==null ? -1 : points.findIndex(p=>p.date===selection);
      const index = Math.min(hover ?? (pinned<0 ? last : pinned),last);
      const pin = n=>{setHover(null);select(points[n].date);};
      const tip = shortDate(points[index].date)+" · "+format(values[index]);
      return h("article",card,
        h("div",{className:"mj-row"},name,h("span",null,
          index !== last && t("Último: ", "Latest: ", "Último: "),
          h("b",null,format(values[last]))," · ",
          delta<0?"−":delta>0?"+":"±",format(Math.abs(delta)),t(" em "," in "," en "),period)),
        h("div",{className:"mj-plot",role:"slider",tabIndex:0,"aria-label":label,"aria-valuemin":0,"aria-valuemax":last,
          "aria-valuenow":index,"aria-valuetext":tip,
          onPointerDown:e=>{
            if (!e.isPrimary || e.button!==0) return;
            drag.current=e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            setHover(pointAt(e));
          },
          onPointerMove:e=>{
            if (drag.current===e.pointerId || (drag.current==null && e.pointerType==="mouse" && pinned<0)) setHover(pointAt(e));
          },
          onPointerUp:e=>{
            if (drag.current!==e.pointerId) return;
            drag.current=null;
            pin(pointAt(e));
          },
          onLostPointerCapture:()=>{drag.current=null;setHover(null);},
          onPointerCancel:()=>{drag.current=null;setHover(null);},
          onPointerLeave:()=>setHover(null),onBlur:()=>{setFocused(false);setHover(null);},onFocus:()=>setFocused(true),
          onKeyDown:e=>{
            const n = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}[e.key];
            if (e.key==="Escape") {select(null);setHover(null);}
            if (n!=null) { e.preventDefault(); pin(Math.max(0,Math.min(last,n))); }
          }},
          h("svg",{viewBox:"0 0 320 110",preserveAspectRatio:"none","aria-hidden":true},
            h("path",{d:line+"L316 110L4 110Z",fill:"currentColor",opacity:.13}),
            goal!=null && h("path",{d:"M0 "+y(goal)+"H320",stroke:"var(--muted)",strokeWidth:1.5,strokeDasharray:"4 4",vectorEffect:"non-scaling-stroke"}),
            h("path",{d:line,fill:"none",stroke:"currentColor",strokeWidth:2.5,strokeLinejoin:"round",strokeLinecap:"round",vectorEffect:"non-scaling-stroke"})),
          h("i",{style:{left:x(index)/3.2+"%",top:y(values[index])+"px"}}),
          (hover!=null || focused || pinned>=0) && h("output",{style:{left:"clamp(72px,"+x(index)/3.2+"%,100% - 72px)",pointerEvents:"none",top:y(values[index])<45?"74px":"3px"}},tip)),
        h("footer",{className:"mj-row"},h("span",null,shortDate(points[0].date)),goal!=null && h("span",null,t("Meta ","Target ","Meta "),goal,unit),h("span",null,shortDate(points[last].date))));
    }

    /**
     * Renders one optional body metric series.
     *
     * @param {Object} props Chart props.
     * @param {Object} props.config `{key,title,label,unit,color,target?,data}`.
     * @param {boolean} props.isMobileView Whether mobile sizing is active.
     * @param {Object} props.chartTheme Existing chart color snapshot.
     * @param {string} props.targetLabel Localized target prefix.
     * @returns {Object} React chart card.
     */
    function BodyMetricChart({ journey, config, isMobileView, chartTheme, targetLabel }) {
      if (journey) return React.createElement(JourneyPlot, {journey});
      if (!config || !Array.isArray(config.data) || config.data.length === 0) return null;
      return React.createElement("div", {
        style: {
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: 8, padding: "14px", minWidth: 0
        }
      }, React.createElement("div", {
        style: {
          fontSize: 14, letterSpacing: 1, color: "var(--muted)",
          textTransform: "uppercase", marginBottom: 12
        }
      }, config.title), React.createElement(ResponsiveContainer, {
        width: "100%",
        height: isMobileView ? 190 : 150
      }, React.createElement(LineChart, {
        data: config.data
      }, React.createElement(XAxis, {
        dataKey: "date",
        tick: { fontSize: 12, fill: chartTheme.tick },
        axisLine: false,
        tickLine: false
      }), React.createElement(YAxis, {
        tick: { fontSize: 12, fill: chartTheme.tick },
        axisLine: false,
        tickLine: false,
        domain: ["auto", "auto"],
        width: 38
      }), React.createElement(Tooltip, {
        contentStyle: {
          background: chartTheme.bg,
          border: "1px solid " + chartTheme.border,
          borderRadius: 4,
          fontSize: 14,
          color: chartTheme.label
        },
        labelStyle: { color: chartTheme.label },
        formatter: value => [
          Math.round(Number(value) * 10) / 10 + config.unit,
          config.label
        ]
      }), config.target ? React.createElement(ReferenceLine, {
        y: config.target,
        stroke: "#8ec8c8",
        strokeDasharray: "4 4",
        label: {
          value: targetLabel + config.target + config.unit,
          fill: chartTheme.tick,
          fontSize: 11
        }
      }) : null, React.createElement(Line, {
        type: "monotone",
        dataKey: "value",
        stroke: config.color,
        strokeWidth: 2,
        dot: { fill: config.color, r: 3 },
        activeDot: { r: 5 }
      }))));
    }

    /**
     * Renders the existing weight-trend chart.
     *
     * @param {Object} props Chart props.
     * @param {Array<Object>} props.data Weight chart series.
     * @param {string} props.title Localized title.
     * @param {boolean} props.visible Current metrics-section visibility.
     * @param {boolean} props.isMobileView Whether mobile sizing is active.
     * @param {Object} props.chartTheme Existing chart color snapshot.
     * @returns {Object} React chart card.
     */
    function WeightTrendChart({ journey, data, title, visible, isMobileView, chartTheme }) {
      if (journey) return React.createElement(JourneyPlot, {journey});
      if (!Array.isArray(data) || data.length <= 1) return null;
      return React.createElement("div", {
        "data-tutorial": "weight-chart",
        style: {
          display: visible ? "block" : "none",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: isMobileView ? 12 : 8,
          padding: isMobileView ? "12px" : "14px",
          marginBottom: 14
        }
      }, React.createElement("div", {
        style: {
          fontSize: 14, letterSpacing: 1, color: "var(--muted)",
          textTransform: "uppercase", marginBottom: 12
        }
      }, title), React.createElement(ResponsiveContainer, {
        width: "100%",
        height: isMobileView ? 210 : 150
      }, React.createElement(LineChart, {
        data
      }, React.createElement(XAxis, {
        dataKey: "date",
        tick: { fontSize: 14, fill: chartTheme.tick },
        axisLine: false,
        tickLine: false
      }), React.createElement(YAxis, {
        tick: { fontSize: 14, fill: chartTheme.tick },
        axisLine: false,
        tickLine: false,
        domain: ["auto", "auto"],
        width: 32
      }), React.createElement(Tooltip, {
        contentStyle: {
          background: chartTheme.bg,
          border: "1px solid " + chartTheme.border,
          borderRadius: 4,
          fontSize: 14,
          color: chartTheme.label
        },
        labelStyle: { color: chartTheme.label },
        itemStyle: { color: "#c8a96e" }
      }), React.createElement(Line, {
        type: "monotone",
        dataKey: "weight",
        stroke: "#c8a96e",
        strokeWidth: 2,
        dot: { fill: "#c8a96e", r: 3 },
        activeDot: { r: 5 }
      }))));
    }

    /**
     * Renders the existing basal-metabolic-rate trend chart.
     *
     * @param {Object} props Chart props.
     * @param {Array<Object>} props.data BMR chart series.
     * @param {string} props.title Localized title.
     * @param {boolean} props.visible Current metrics-section visibility.
     * @param {boolean} props.isMobileView Whether mobile sizing is active.
     * @param {Object} props.chartTheme Existing chart color snapshot.
     * @returns {Object} React chart card.
     */
    function BmrTrendChart({ journey, data, title, visible, isMobileView, chartTheme }) {
      if (journey) return React.createElement(JourneyPlot, {journey});
      if (!Array.isArray(data) || data.length <= 1) return null;
      return React.createElement("div", {
        "data-tutorial": "bmr-chart",
        style: {
          display: visible ? "block" : "none",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: isMobileView ? 12 : 8,
          padding: isMobileView ? "12px" : "14px",
          marginBottom: 14
        }
      }, React.createElement("div", {
        style: {
          fontSize: 14, letterSpacing: 1, color: "var(--muted)",
          textTransform: "uppercase", marginBottom: 12
        }
      }, title), React.createElement(ResponsiveContainer, {
        width: "100%",
        height: isMobileView ? 210 : 150
      }, React.createElement(LineChart, { data }, React.createElement(XAxis, {
        dataKey: "date", tick: { fontSize: 14, fill: chartTheme.tick }, axisLine: false, tickLine: false
      }), React.createElement(YAxis, {
        tick: { fontSize: 14, fill: chartTheme.tick }, axisLine: false, tickLine: false,
        domain: ["auto", "auto"], width: 42
      }), React.createElement(Tooltip, {
        contentStyle: {
          background: chartTheme.bg, border: "1px solid " + chartTheme.border,
          borderRadius: 4, fontSize: 14, color: chartTheme.label
        },
        labelStyle: { color: chartTheme.label },
        itemStyle: { color: "#8ec8c8" },
        formatter: value => [value + " kcal", "TMB"]
      }), React.createElement(Line, {
        type: "monotone", dataKey: "bmr", stroke: "#8ec8c8", strokeWidth: 2,
        dot: { fill: "#8ec8c8", r: 3 }, activeDot: { r: 5 }
      }))));
    }

    /**
     * Renders the body-fat series and optional target line.
     *
     * @param {Object} props Chart props.
     * @param {Array<Object>} props.data Body-fat series.
     * @param {number|null} props.targetPct Body-fat target; zero remains hidden.
     * @param {string} props.lang Active language.
     * @param {boolean} props.isMobileView Whether mobile sizing is active.
     * @returns {Object} React chart card.
     */
    function BodyFatTrendChart({ data, targetPct, lang, isMobileView }) {
      if (!Array.isArray(data) || data.length <= 1) return null;
      return React.createElement("div", {
        style: {
          height: isMobileView ? 230 : 180,
          border: "1px solid var(--border3)",
          borderRadius: 8,
          padding: "8px 8px 2px",
          background: "var(--bg)",
          marginTop: 10
        }
      }, React.createElement("div", {
        style: {
          color: "var(--muted)", fontSize: 12, textTransform: "uppercase",
          letterSpacing: 1, marginBottom: 4
        }
      }, pickLang(lang, "Evolu\u00e7\u00e3o da gordura corporal", "Body-fat evolution", "Evoluci\u00f3n de la grasa corporal")), React.createElement(ResponsiveContainer, {
        width: "100%",
        height: isMobileView ? 190 : 140
      }, React.createElement(LineChart, {
        data
      }, React.createElement(XAxis, {
        dataKey: "label",
        stroke: "var(--muted)",
        tick: { fill: "var(--muted)", fontSize: 11 }
      }), React.createElement(YAxis, {
        stroke: "var(--muted)",
        tick: { fill: "var(--muted)", fontSize: 11 },
        domain: ["auto", "auto"],
        unit: "%"
      }), React.createElement(Tooltip, {
        contentStyle: {
          background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)"
        },
        formatter: value => [
          Math.round(value * 10) / 10 + "%",
          pickLang(lang, "Gordura corporal", "Body fat", "Grasa corporal")
        ]
      }), targetPct ? React.createElement(ReferenceLine, {
        y: targetPct,
        stroke: "#8ec8c8",
        strokeDasharray: "4 4",
        label: {
          value: pickLang(lang, "Meta", "Target", "Meta"),
          fill: "var(--muted)",
          fontSize: 11
        }
      }) : null, React.createElement(Line, {
        type: "monotone",
        dataKey: "bodyFatPct",
        stroke: "#c86e8e",
        strokeWidth: 2,
        dot: { r: 3 },
        activeDot: { r: 5 }
      }))));
    }

    return { BodyMetricChart, WeightTrendChart, BmrTrendChart, BodyFatTrendChart };
  }

  return { createBodyMetricsCharts };
});
