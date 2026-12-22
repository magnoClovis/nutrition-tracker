/** Rolling week. The controller owns reads, account preferences and notes. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.WeekScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const sum = (rows, key) => rows.reduce((total, d) => total + d[key], 0);
  const mean = (rows, key) => rows.length ? sum(rows, key) / rows.length : null;
  const civil = day => new Date(day.date + "T12:00:00");

  function weekText(raw) {
    return String(raw || "").split(/\r?\n/).map(line => line.trim()
      .replace(/^(?:[-*_]\s*){3,}$/, "")
      .replace(/^#{1,6}\s+/, "")
      .replace(/^[-*+]\s+/, "• ")
      .replace(/\*\*|__|\x60/g, "")
      .replace(/\*([^*]+)\*/g, "$1"))
      .join("\n").replace(/\n{3,}/g,"\n\n").trim();
  }

  function createWeekScreen({ React, pickLang }) {
    const h = React.createElement;
    const box = (className, ...children) => h("div", { className }, ...children);
    const button = (className, onClick, label, props) => h("button", {type:"button", className, onClick, ...props}, label);
    const defaults = ["protein","kcal"];
    function Charts({context}) {
      const {props,days,past,t,locale,fmt} = context;
      const metrics = [
        ["protein","p",t("Proteína","Protein","Proteína")," g"],
        ["kcal","k",t("Calorias","Calories","Calorías")," kcal"],
        ["carbs","c",t("Carboidratos","Carbs","Carbohidratos")," g"],
        ["fat","f",t("Gordura","Fat","Grasas")," g"],
        ["fiber","fib",t("Fibra","Fiber","Fibra")," g"],
        ["water","w",t("Água","Water","Agua")," L"]
      ];
      const [selection,setSelection] = React.useState(() => {
        const saved = props.readWeekCharts?.();
        return Array.isArray(saved) ? metrics.map(m=>m[0]).filter(id=>saved.includes(id)) : defaults;
      });
      const choose = next => {setSelection(next);props.saveWeekCharts?.(next);};
      const [panel,setPanel] = React.useState(null);
      const shown = selection.length+t(" visíveis"," shown"," visibles");
      const dateLabel = d => civil(d).toLocaleDateString(locale,{weekday:"long",month:"short",day:"numeric"});
      const empty = t("Sem registros","No entries","Sin registros");
      const goal = t("meta","goal","meta");
      const color = key => ({ "--bar":"var(--"+key+")","--bar-ink":"var(--"+key+"i)" });
      const metricNumber = (id,v) => id==="water" ? v.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:3}) : fmt(v);
      const value = (m,v) => v == null ? "—" : metricNumber(m[0],v)+m[3];
      const coverage = (d,id) => d.nutrientCoverage?.[id];
      const partial = (d,id) => coverage(d,id)?.missingItemCount > 0 && coverage(d,id).knownItemCount > 0;
      const partialLabel = t("parcial","partial","parcial");
      const available = (d,id) => (d.hasData || id==="water") && Number.isFinite(d[id]) && coverage(d,id)?.knownItemCount !== 0;
      const open = d => setPanel(d);
      function chart(m) {
        const [id,key,label] = m;
        const target = id+"Goal";
        const logged = past.filter(d=>available(d,id) && !partial(d,id));
        const avg = id==="kcal" ? fmt(mean(logged,id)) : value(m,mean(logged,id));
        const goals = [...new Set(days.slice().sort((a,b)=>Number(b.isTraining)-Number(a.isTraining)).map(d=>d[target]).filter(v=>v>0))];
        const max = Math.max(1,...days.flatMap(d=>[d[id]||0,d[target]||0]))*1.12;
        const avgLabel = t("méd.","avg","prom.");
        const goalText = goals.map(v=>metricNumber(id,v)).join(" / ") + (goals.length && id!=="kcal" ? m[3] : "") || "—";
        return h("article",{className:"wk-card wk-chart",key:id,style:color(key),
          "data-tutorial":key==="p"?"week-protein-chart":key==="k"?"week-calories-chart":undefined,
          "aria-label":[label,avgLabel,avg,goal,goalText].join(" ")},
          box("wk-row",box("wk-metric",h("i"),label),h("span",null,avgLabel+" ",h("b",null,avg)," · "+goal+" "+goalText)),
          h("div",{className:"wk-plot",ref:node=>{if(node && !node.dataset.positioned){node.scrollLeft=node.scrollWidth;node.dataset.positioned="true";}},style:{gridTemplateColumns:"repeat("+days.length+",minmax(44px,1fr))"}},
            days.map(d=>{
              const has = available(d,id);
              const caption = dateLabel(d)+", "+label+" "+(has?value(m,d[id])+(partial(d,id)?" "+partialLabel:""):empty)+", "+goal+" "+value(m,d[target]);
              return button("wk-day",()=>open(d),h(React.Fragment,null,
                box("wk-scale",partial(d,id)&&h("small",{"aria-hidden":true},"*"),h("i",{style:{height:has?100*d[id]/max+"%":"3px",background:has?"var(--bar)":"var(--line2)",opacity:d.isToday && has ? .45 : 1}}),
                  d[target]>0 && h("em",{style:{bottom:100*d[target]/max+"%"}})),
                civil(d).toLocaleDateString(locale,{weekday:"narrow"}).toLocaleUpperCase(locale)),
                {key:d.date,"data-week-date":d.date,"aria-current":d.isToday?"date":undefined,title:caption,"aria-label":caption});
            })),
          days.some(d=>partial(d,id)) && h("small",null,"* "+t("Registro parcial fora da média","Partial entry excluded from average","Registro parcial fuera del promedio")),
          !days.some(d=>d.hasData) && t("Registre refeições para ver a semana.","Log meals to see your week.","Registra comidas para ver tu semana."));
      }
      function picker() {
        return h(React.Fragment,null,box("wk-row",h("h2",{id:"wk-dialog-title"},t("Gráficos visíveis","Charts to show","Gráficos visibles")),shown),
          metrics.map(([id,key,label])=>{
            const checked = selection.includes(id);
            return button("wk-choice",()=>choose(checked?selection.filter(k=>k!==id):selection.concat(id)),
              h(React.Fragment,null,h("span",{"aria-hidden":true},checked?"✓":""),box("wk-metric",h("i"),label),defaults.includes(id)&&h("small",null,t("padrão","default","predeterminado"))),
              {key:id,style:color(key),role:"checkbox","aria-checked":checked});
          }),
          box("wk-row",button("wk-alt",()=>choose(defaults),t("Redefinir","Reset","Restablecer")),button("wk-primary",()=>open(null),t("Pronto","Done","Listo"))));
      }
      function detail(d) {
        const names = (d.mealNames||[]).map(name=>props.getMealLabel(name));
        const logged = d.hasData || d.water != null;
        const status = !logged?empty:d.isToday?t("Hoje · em andamento","Today · still logging","Hoy · en curso"):
          names.length+(names.length===1?t(" refeição"," meal logged"," comida"):t(" refeições"," meals logged"," comidas"));
        return h(React.Fragment,null,
          box("wk-row",box("",h("h2",{id:"wk-dialog-title"},dateLabel(d)),status),box("wk-chip"+(d.isTraining?" wk-training":""),d.isTraining?t("Treino","Training day","Entrenamiento"):t("Descanso","Rest day","Descanso"))),
          logged ? box("wk-breakdown", [1,0,2,3,5].map(i=>{
            const m=metrics[i], [id,key,label]=m, amount=available(d,id)?d[id]:null, target=d[id+"Goal"];
            return h("div",{key:id,style:color(key)},box("wk-row",label,h("span",null,h("b",null,value(m,amount)+(partial(d,id)?" ("+partialLabel+")":""))," / "+value(m,target))),
              progress(target>0?amount/target:0));
          })) : box("wk-empty",t("Nada registrado neste dia.","Nothing logged this day.","No hay registros este día.")),
          names.join(" · "),
          button("wk-primary",()=>{open(null);props.onOpenDay(d.date);},d.hasData?t("Abrir no Diário","Open in Diary","Abrir en Diario"):t("Registrar no Diário","Log this day in Diary","Registrar en Diario"),{"data-open-week-day":d.date}));
      }
      return h(React.Fragment,null,
        box("wk-row",h("h2",null,t("Gráficos","Charts","Gráficos")),button("wk-chip",()=>open("pick"),shown+" ▾",{"aria-haspopup":"dialog"})),
        h("section",{className:"wk-charts","data-tutorial":"week-days"},
          selection.length?metrics.filter(m=>selection.includes(m[0])).map(chart):button("wk-empty",()=>open("pick"),t("Nenhum gráfico. Toque para escolher.","No charts selected. Tap to choose.","Sin gráficos. Toca para elegir."))),
        panel && h(Sheet,{props,close:()=>open(null)},panel==="pick"?picker():detail(panel)));
    }
    function progress(ratio) {
      return box("wk-track",h("i",{style:{width:Math.max(0,Math.min(1,ratio||0))*100+"%"}}));
    }
    function Sheet({props,close,children}) {
      const ref=React.useRef(null), start=React.useRef(null);
      React.useEffect(()=>{
        const el=ref.current, before=document.body.style.overflow;
        document.body.style.overflow="hidden";
        el.showModal();
        const off=props.registerBackHandler?.({id:"week-sheet",priority:(Number(props.backHandlerPriority)||0)+1,handler:()=>{close();return true;}});
        return ()=>{off?.();el.close();document.body.style.overflow=before;};
      },[]);
      return h("dialog",{ref,className:"wk-sheet","aria-labelledby":"wk-dialog-title",onCancel:close,
        onClick:e=>{if(e.target===ref.current && (e.clientY < ref.current.getBoundingClientRect().top || e.clientX < ref.current.getBoundingClientRect().left || e.clientX > ref.current.getBoundingClientRect().right)) close();},
        onTouchStart:e=>{start.current=ref.current.scrollTop===0?e.touches[0].clientY:null;},
        onTouchEnd:e=>{if(start.current!==null && e.changedTouches[0].clientY-start.current>80)close();}},
        box("wk-handle"),children);
    }
    function details({props,past,t,fmt,days}) {
      if (!days.some(d=>d.hasData)) return null;
      const count = n => fmt(n)+(n===1?t(" dia"," day"," día"):t(" dias"," days"," días"));
      const heading = (title,subtitle)=>box("wk-row",h("h2",null,title),subtitle);
      const group = training=>{
        const rows=past.filter(d=>Boolean(d.isTraining)===training);
        return box("wk-group"+(training?" wk-training":""),
          h("b",null,training?t("Treino","Training","Entrenamiento"):t("Descanso","Rest","Descanso")," · ",count(rows.length)),
          rows.length?h(React.Fragment,null,
            box("",h("b",{className:"wk-cal"},fmt(mean(rows,"kcal")))," / "+fmt(mean(rows,"kcalGoal"))+" kcal"),
            box("",h("b",{className:"wk-prot"},fmt(mean(rows,"protein"))+" g"),t(" de proteína"," protein"," de proteína"))):
            t("Ainda sem dias","No days yet","Aún sin días"));
      };
      const meals=Object.entries(props.mealAverages||{}).filter(([,v])=>v.count>0).sort((a,b)=>b[1].avgProtein-a[1].avgProtein);
      const target=days[days.length-1].proteinGoal;
      return h(React.Fragment,null,box("wk-details",
        box("wk-card",heading(t("Treino e descanso","Training vs rest","Entrenamiento y descanso"),t("médias diárias","daily averages","medias diarias")),
          box("wk-groups",group(true),group(false))),
        meals.length>0 && h("article",{className:"wk-card","data-tutorial":"week-meal-averages"},
          heading(t("Médias por refeição","Meal averages","Medias por comida"),t("últimos 30 dias","last 30 days","últimos 30 días")),
          meals.map(([key,m])=>h("div",{key,className:"wk-meal"},
            box("wk-row",h("span",null,props.getMealLabel(key)),h("b",{className:"wk-prot"},fmt(m.avgProtein)+" g"),h("b",{className:"wk-cal"},fmt(m.avgKcal)+" kcal")),
            progress(m.avgProtein/Math.max(1,meals[0][1].avgProtein)),
            h("small",null,target>0?fmt(m.avgProtein*100/target)+t("% da meta de proteína · ","% of protein goal · ","% de la meta de proteína · "):"",count(m.count)))))),
        past.length>0 && h(Analysis,{props,t,key:days[days.length-1].date}));
    }
    // Keep responses as text. Never interpret model output as HTML.
    function Analysis({props,t}) {
      const [expanded,setExpanded]=React.useState(false);
      const [busy,setBusy]=React.useState(false);
      const [error,setError]=React.useState(false);
      const [saved,setSaved]=React.useState(props.patternsSaved && props.feedbackSaved);
      const [result,setResult]=React.useState([props.feedbackPeriod==="week"?props.feedbackText:"",props.patternsText]);
      const loading=busy || props.patternsLoading || props.feedbackLoading;
      const has=result.some(Boolean);
      async function analyze() {
        if (loading) return;
        setBusy(true);
        const responses=await Promise.allSettled([props.onGenerateWeekFeedback(),props.onGeneratePatterns()]);
        const next=responses.map(r=>r.status==="fulfilled"?r.value:"");
        setError(!next.every(Boolean));
        if (next.some(Boolean)) {setExpanded(false);setResult(next);setSaved(false);}
        setBusy(false);
      }
      const explain=t("Feedback da semana e padrões alimentares dos últimos 30 dias em uma só leitura.","Weekly feedback plus the eating patterns from your last 30 days, in one read.","Resumen semanal y patrones alimentarios de los últimos 30 días en una sola lectura.");
      const clean=result.map(weekText);
      const save=()=>{props.onSaveWeekNote(clean.filter(Boolean).join("\n\n"));setSaved(true);};
      const titles=[t("Esta semana","This week","Esta semana"),t("Padrões · últimos 30 dias","Patterns · last 30 days","Patrones · últimos 30 días")];
      const isLong=clean.some(str=>str.length>235 || str.split("\n").length>5);
      const panel=(str,i)=>{
        const lines=str.split("\n").filter(Boolean);
        const facts=lines.filter(line=>/^(?:•|\d+[.)])\s/.test(line));
        const preview=(facts.length ? facts : lines).slice(0,i?4:2);
        const limit=i?80:120;
        const body=expanded || (str.length<=235 && lines.length<=5) ? str : preview.map(line=>line.length<=limit?line:line.slice(0,limit).replace(/\s+\S*$/,"")+"…").join("\n");
        return h("div",{key:i,className:"wk-result"},h("b",null,titles[i]),body||t("Indisponível","Unavailable","No disponible"));
      };
      return h("article",{className:"wk-analysis","aria-busy":loading},
        h("h2",null,"✦ ",t("Analisar semana","Analyze week","Analizar semana")),
        !has && !error && explain,
        has && clean.map(panel),
        has && isLong && button("wk-expand",()=>setExpanded(!expanded),expanded?t("Ver resumo","Show summary","Ver resumen"):t("Ver análise completa","Show full analysis","Ver análisis completo"),{"aria-expanded":expanded}),
        error && !loading && h("span",{role:"alert"},t("Não foi possível concluir a análise.","Couldn't complete the analysis.","No se pudo completar el análisis.")),
        loading ? h("div",{className:"wk-busy",role:"status"},t("Lendo 7 dias e padrões de 30 dias…","Reading 7 days and 30-day patterns…","Leyendo 7 días y patrones de 30 días…")) :
          box("wk-actions",
            has && button("wk-save",save,saved?t("✓ Salvo nas notas de hoje","✓ Saved to today's notes","✓ Guardado en las notas de hoy"):t("Salvar nas notas de hoje","Save to today's notes","Guardar en las notas de hoy"),{disabled:saved}),
            button(has?"wk-refresh":"wk-save",analyze,error?t("Tentar novamente","Try again","Reintentar"):has?t("Atualizar","Refresh","Actualizar"):t("Analisar","Analyze","Analizar"))));
    }
    function WeekScreen(props) {
      const {lang, weekData} = props;
      const t = (...labels) => pickLang(lang, ...labels);
      const locale = t("pt-BR","en-US","es-ES");
      const fmt = (n, decimals = 0) => n == null ? "—" : n.toLocaleString(locale, {minimumFractionDigits:decimals, maximumFractionDigits:decimals});
      const days = weekData.slice(-8);
      const attrs = {"data-screen":"semana", className:"wk", lang};
      if (!days.length) return h("section", {...attrs, role:"status"}, h("span",{className:"wk-loading"},props.text("loading")),box("wk-skeleton"),box("wk-tiles",...[1,2,3].map(key=>h("article",{key}))),box("wk-skeleton"),box("wk-skeleton"));
      const past = days.filter(d => !d.isToday && d.hasData);
      const n = past.length;
      const met = past.map(d => d.protein >= d.proteinGoal);
      const bank = sum(past,"kcalGoal") - sum(past,"kcal");
      const start = civil(days[0]), end = civil(days[days.length-1]);
      const range = start.toLocaleDateString(locale,{month:"short",day:"numeric"}) + " – " +
        end.toLocaleDateString(locale,{month:start.getMonth() === end.getMonth() ? undefined : "short",day:"numeric"});
      const base = n + t(" de 7 dias registrados"," of 7 days logged"," de 7 días registrados");
      const sign = bank < 0 ? t("Acima","Over","Por encima") : t("Abaixo","Under","Por debajo");
      const note = !n ? t("Registre alguns dias para ver o saldo","Log a few days to see your bank","Registra algunos días para ver el saldo") :
        (bank === 0 ? t("Na meta","On target","En la meta") : sign+t(" das metas"," your goals"," de tus metas")) +
        t(" em "," across "," en ") + n + (n===1 ? t(" dia registrado"," logged day"," día registrado") : t(" dias registrados"," logged days"," días registrados"));
      const tile = (label,value,ink,extra) => h("article",null,h("span",null,label),h("strong",{style:{color:ink}},value),extra);
      const context = {props,days,past,t,locale,fmt};
      return h("section", attrs,
        box("wk-top",box("",h("h1",null,t("Semana","Week","Semana")),range+t(" · 7 dias + hoje"," · 7 days + today"," · 7 días + hoy")),box("wk-chip",base)),
        box("wk-summary",
          box("wk-bank",box("wk-row",t("Saldo calórico","Calorie bank","Saldo calórico"),
            h("details",null,h("summary",{"aria-label":t("O que é o saldo calórico?","What is the calorie bank?","¿Qué es el saldo calórico?")},"i"))),
            h("strong",{style:{color:bank<0?"var(--negative)":"var(--ki)"}},n ? (bank>0?"+":"")+fmt(bank)+" kcal" : "—"),note,
            box("wk-info",t("Somamos a meta menos o consumo de cada dia registrado antes de hoje. Saldo positivo indica consumo abaixo das metas. Hoje só entra quando terminar.","The calorie bank adds up (goal − eaten) for every logged day before today. Positive means you ate less than your goals overall; today is not counted until it ends.","Sumamos la meta menos lo consumido en cada día registrado antes de hoy. Un saldo positivo indica un consumo inferior a tus metas. Hoy se incluye al terminar el día."))),
          h("section",{className:"wk-tiles","data-tutorial":"week-summary"},
            tile(t("Prot. média","Avg protein","Prot. media"),n?fmt(mean(past,"protein"))+" g":"—","var(--pi)"),
            tile(t("Kcal médias","Avg calories","Kcal medias"),fmt(mean(past,"kcal")),"var(--ki)"),
            tile(t("Meta de prot.","Protein goal","Meta de prot."),n?h(React.Fragment,null,met.filter(Boolean).length+"/"+n,h("small",null,t(" dias"," days"," días"))):"—","var(--ink)",
              n?box("wk-dots",met.map((ok,i)=>h("i",{key:i,style:{background:ok?"var(--green)":"var(--line2)"}}))):null))),
        h(Charts,{context}),
        details(context)
      );
    }
    return {WeekScreen};
  }
  return {createWeekScreen, weekText};
});
