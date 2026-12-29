/** iPhone browser shortcut guide. The host owns eligibility, entry and dismissal storage. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TrofiaShortcutGuide = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const site = "https://magnoclovis.github.io/nutrition-tracker/";
  const browsers = { safari: "Safari", chrome: "Chrome", edge: "Edge", firefox: "Firefox", opera: "Opera" };
  const messages = {
    open: ["Como criar um atalho", "How to create a shortcut", "Cómo crear un acceso directo"],
    skip: ["Pular", "Skip", "Omitir"],
    next: ["Próximo", "Next", "Siguiente"],
    back: ["Voltar", "Back", "Volver"],
    done: ["Concluir", "Done", "Finalizar"],
    change: ["Trocar navegador", "Change browser", "Cambiar navegador"],
    swap: ["Trocar", "Change", "Cambiar"],
    choose: ["Qual navegador você usa?", "Which browser are you using?", "¿Qué navegador usas?"],
    other: ["Outro ou não sei", "Other or unsure", "Otro o no lo sé"],
    external: ["Abra o Trofia no Safari", "Open Trofia in Safari", "Abre Trofia en Safari"],
    internal: ["Dentro de outro app", "In another app", "Dentro de otra app"],
    all: ["Ver todos os passos", "See all steps", "Ver todos los pasos"],
    recap: ["Consulta rápida", "Quick guide", "Consulta rápida"],
    preview: ["Confira a sequência antes de sair do guia.", "Review the steps before leaving the guide.", "Consulta los pasos antes de salir de la guía."],
    missing: ["Não vejo essa opção", "I don’t see this option", "No veo esta opción"],
    help: ["Se só aparecer a opção de instalar ou se faltar “Abrir como App da Web”, cancele. Você pode guardar o site nos favoritos.", "If you only see Install or can’t find “Open as Web App”, cancel. You can bookmark the site instead.", "Si solo aparece Instalar o falta «Abrir como app web», cancela. Puedes guardar el sitio en favoritos."],
    continue: ["Continuar no site", "Continue to site", "Seguir en el sitio"],
    create: ["Crie um atalho para o Trofia", "Create a Trofia shortcut", "Crea un acceso directo a Trofia"],
    safari: ["Toque nos três pontos na parte inferior direita do Safari.", "Tap the three dots at the bottom right of Safari.", "Toca los tres puntos abajo a la derecha en Safari."],
    direct: ["Já vejo Compartilhar", "I see Share", "Ya veo Compartir"],
    toolbar: ["Na barra do Safari, toque em Compartilhar.", "Tap Share on the Safari toolbar.", "Toca Compartir en la barra de Safari."],
    chrome: ["No Chrome, toque em Compartilhar à direita do endereço.", "In Chrome, tap Share to the right of the address.", "En Chrome, toca Compartir a la derecha de la dirección."],
    firefox: ["Na barra do Firefox, toque no quadrado com a seta para cima.", "In the Firefox address bar, tap the square with the upward arrow.", "En la barra de Firefox, toca el cuadrado con la flecha hacia arriba."],
    position: ["A posição na barra pode variar.", "Position on the bar may vary.", "La posición en la barra puede variar."],
    more: ["Mais", "More", "Más"],
    share: ["Compartilhar", "Share", "Compartir"],
    menu: ["Toque em Compartilhar no menu do Safari.", "Tap Share in the Safari menu.", "Toca Compartir en el menú de Safari."],
    home: ["Adicionar à Tela de Início", "Add to Home Screen", "Añadir a pantalla de inicio"],
    list: ["Deslize a lista para cima e toque em “Adicionar à Tela de Início”.", "Swipe up and tap “Add to Home Screen”.", "Desliza la lista hacia arriba y toca «Añadir a pantalla de inicio»."],
    actions: ["Na lista de ações do iPhone", "In the iPhone actions list", "En la lista de acciones del iPhone"],
    web: ["Abrir como App da Web", "Open as Web App", "Abrir como app web"],
    off: ["Desligado", "Off", "Desactivado"],
    warn: ["No iOS 26, deixe “Abrir como App da Web” desligado. Se não vir essa opção, cancele.", "On iOS 26, leave “Open as Web App” off. Cancel if you don’t see it.", "En iOS 26, deja «Abrir como app web» desactivado. Si no ves la opción, cancela."],
    webTitle: ["Abra o site no navegador", "Open the site in your browser", "Abre el sitio en el navegador"],
    cancel: ["Cancelar", "Cancel", "Cancelar"],
    add: ["Adicionar", "Add", "Añadir"],
    confirm: ["Confirme o atalho", "Confirm the shortcut", "Confirma el acceso directo"],
    check: ["Confira se “Abrir como App da Web” está desligado e toque em Adicionar.", "Check that “Open as Web App” is off, then tap Add.", "Comprueba que «Abrir como app web» esté desactivado y toca Añadir."],
    destination: ["O atalho pode abrir no navegador padrão do iPhone.", "Your shortcut may open in your iPhone’s default browser.", "Puede abrirse en el navegador predeterminado del iPhone."],
    copy: ["Copiar endereço do Trofia", "Copy Trofia address", "Copiar dirección de Trofia"],
    copyText: ["Primeiro, copie o endereço do Trofia usando o botão abaixo.", "First, use the button below to copy the Trofia address.", "Primero, copia la dirección de Trofia con el botón de abajo."],
    safe: ["Assim você copia só o endereço do site, sem links pessoais.", "This copies only the site address, without personal links.", "Así solo copias la dirección del sitio, sin enlaces personales."],
    copied: ["Endereço copiado.", "Address copied.", "Dirección copiada."],
    manual: ["Selecione e copie este endereço.", "Select and copy this address.", "Selecciona y copia esta dirección."],
    launch: ["Abra o Safari", "Open Safari", "Abre Safari"],
    launchText: ["Volte à Tela de Início do iPhone e toque em Safari.", "Go to your iPhone Home Screen and tap Safari.", "Ve a la pantalla de inicio del iPhone y toca Safari."],
    paste: ["Colar", "Paste", "Pegar"],
    pasteTitle: ["Cole o endereço", "Paste the address", "Pega la dirección"],
    pasteText: ["Toque e segure a barra de endereço do Safari. Toque em Colar e abra o site.", "Touch and hold the Safari address bar. Tap Paste and open the site.", "Mantén pulsada la barra de Safari. Toca Pegar y abre el sitio."],
    follow: ["Siga o guia no Safari", "Follow the Safari guide", "Sigue la guía en Safari"],
    followText: ["Se o guia não aparecer, procure “Como criar um atalho” no login ou em Configurações.", "If the guide doesn’t appear, find “How to create a shortcut” at sign-in or in Settings.", "Si no ves la guía, busca «Cómo crear un acceso directo» al iniciar sesión o en Ajustes."],
    login: ["Entrar", "Sign in", "Iniciar sesión"],
    step: ["Passo", "Step", "Paso"],
    of: ["de", "of", "de"]
  };
  function translator(lang) {
    const code = String(lang).toLowerCase().split(/[-_]/)[0];
    const column = code === "en" ? 1 : code === "es" ? 2 : 0;
    return key => messages[key][column];
  }

  function Link({ lang, onOpen, reactRuntime = root.React }) {
    return reactRuntime.createElement("button", {
      type: "button", className: "tsg-link", "data-shortcut-action": "open", onClick: () => onOpen()
    }, translator(lang)("open"));
  }

  // Each step describes one action. Its label also appears in the advance summary.
  function sequence(browser, direct) {
    if (["edge", "opera", "internal"].includes(browser)) return [
      ["copy", "external", "copyText", "safe"], ["launch", "launch", "launchText"],
      ["paste", "pasteTitle", "pasteText"], ["open", "follow", "followText"]
    ];
    const first = browser === "safari" && !direct
      ? [["more", "create", "safari", "warn"], ["share", "share", "menu"]]
      : [["share", "create", direct ? "toolbar" : browser, "warn"]];
    return first.concat([
      ["home", "home", "list"], ["web", "webTitle", "warn"], ["add", "confirm", "check", "destination"]
    ]);
  }
  const paths = {
    share: "M12 15V2m-4 4 4-4 4 4M7 10H4v12h16V10h-3",
    home: "M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M12 7v10M7 12h10",
    back: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7",
    reload: "M19 8a8 8 0 1 0 1 6M19 3v5h-5",
    copy: "M8 8h13v13H8zM15 5V3H3v12h2",
    compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M17 7l-3 7-7 3 3-7Z",
    more: "M5 12h.1M12 12h.1M19 12h.1"
  };

  function artwork(h, box, t, action, number, browser) {
    const icon = key => h("svg", {
      viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: key === "more" ? 3.8 : 1.8,
      strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
    }, h("path", { d: paths[key] }));
    const badge = box("badge", number);
    const pin = content => box("pin", content);
    const row = (label, glyph) => box("row", badge, h("span", null, label), glyph);
    const page = box("sample", box("logo"), box("lines", h("i"), h("i")));
    const bar = (...content) => box("bar", ...content);
    const zoom = arrow => box("zoom", badge, t(action), h("span", null, arrow), pin(icon(action)));
    const panel = (...content) => box("panel", ...content);
    const toggle = box("toggle");
    switch (action) {
      case "more":
        return box("illustration", zoom("↘"), panel(page, bar(icon("back"), "Trofia", icon("reload"), pin(icon("more")))));
      case "share":
        if (number === 2) return panel(page, row(t("share"), icon("share")), bar(icon("back"), "Trofia", icon("more")));
        return box("illustration", panel(bar(icon("back"), "Trofia", pin(icon("share"))), page),
          zoom("↗"), browser !== "chrome" && box("caption", t("position")));
      case "home":
        return panel(box("grab"), box("identity", box("mark"), "Trofia"),
          box("bubbles", h("i"), h("i"), h("i"), h("i")), row(t("home"), icon("home")));
      case "web":
      case "add":
        return box("illustration", panel(box("grab"), box("strip", t("cancel"),
          action === "add" ? pin(t("add")) : t("add")), box("identity", box("mark"), "Trofia"),
          action === "web" ? row(t("web"), toggle) : box("strip", t("web"), toggle)),
          action === "web" ? box("zoom", t("off")) : box("zoom", badge, "↗", t("add")));
      case "launch":
        return panel(box("compass", icon("compass")), box("zoom", badge, "Safari"));
      case "paste":
        return panel("Safari", bar(icon("back"), "Trofia", icon("reload")), row(t("paste"), icon("copy")));
      case "open":
        return panel(page, box("strip", t("login"), icon("right")), row(t("open"), icon("right")));
      default:
        return null;
    }
  }

  function Guide({ lang, browser, onClose, reactRuntime = root.React }) {
    const { createElement: h, useState, useRef, useLayoutEffect } = reactRuntime;
    const t = translator(lang);
    const box = (name, ...children) => h("div", { className: "tsg-" + name }, ...children);
    const dialog = useRef(null);
    const heading = useRef(null);
    const [choice, setChoice] = useState(browser);
    const [direct, setDirect] = useState(false);
    const [index, setIndex] = useState(0);
    const [view, setView] = useState("steps");
    const [copyState, setCopyState] = useState("");
    const name = Object.hasOwn(browsers, choice) ? browsers[choice] : choice === "internal" ? t("internal") : null;
    const steps = name ? sequence(choice, direct) : [];
    const step = steps[index];
    const choosing = !name || view === "choose";
    const title = choosing ? "choose" : view === "all" ? "recap" : view === "help" ? "missing" : step[1];
    const skip = () => onClose("skip");
    const finish = () => onClose("done");
    const button = (action, label, fn, style = "text", ariaLabel) => h("button", {
      key: action, type: "button", className: "tsg-" + style, "data-shortcut-action": action,
      "aria-label": ariaLabel, onClick: () => fn()
    }, label);

    useLayoutEffect(() => {
      const node = dialog.current;
      node.showModal();
      return () => node.close();
    }, []);
    useLayoutEffect(() => {
      dialog.current.scrollTop = 0;
      heading.current.focus({ preventScroll: true });
    }, [choice, direct, index, view]);

    function select(next, useDirect = false) {
      setChoice(next);
      setIndex(0);
      setDirect(useDirect);
      setView("steps");
      setCopyState("");
    }

    async function copySite() {
      try {
        await root.navigator.clipboard.writeText(site);
        setCopyState("copied");
      } catch {
        setCopyState("manual");
      }
    }

    const back = fn => button("back", t("back"), fn, "secondary");
    const change = () => setView("choose");
    let content;
    let navigation;
    if (choosing) {
      content = box("list", Object.entries(browsers).map(([id, label]) =>
        button(id, label, () => select(id), "item")), button("internal", t("other"), () => select("internal"), "item"));
      navigation = name && back(() => setView("steps"));
    } else if (view === "all") {
      content = h("div", null, h("p", null, t("preview")), h("ol", { className: "tsg-list" },
        steps.map(([key]) => h("li", { key }, t(key), key === "web" && " · " + t("off")))),
        h("p", { className: "tsg-note" }, t("warn")));
      navigation = back(() => setView("steps"));
    } else if (view === "help") {
      content = box("help", h("p", null, t("help")), button("change", t("change"), change, "item"));
      navigation = box("nav", back(() => setView("steps")), button("done", t("continue"), finish, "primary"));
    } else {
      const [action, , instruction, hint] = step;
      const isLast = index === steps.length - 1;
      const isTransfer = steps[0][0] === "copy";
      const image = action === "copy"
        ? box("scene", box("panel", box("caption", name + " → Safari"), box("logo"),
            button("copy", t("copy"), copySite, "primary")),
            h("div", { role: "status" }, copyState && t(copyState)),
            copyState === "manual" && h("input", { value: site, readOnly: true, "aria-label": t("manual"),
              onFocus: event => event.target.select() }))
        : h("div", { className: "tsg-scene", "aria-hidden": true }, artwork(h, box, t, action, index + 1, choice));
      content = h(reactRuntime.Fragment, null, h("p", null, t(instruction)),
        hint === "warn" && h("p", { className: "tsg-note" }, t(hint)),
        index === 0 && button("all", t("all") + " ›", () => setView("all")),
        image,
        hint && hint !== "warn" && h("p", { className: "tsg-note" }, t(hint)),
        action === "more" && button("direct", t("direct"), () => select("safari", true)),
        !isTransfer && !isLast && action !== "more" && button("help", t("missing"), () => setView("help")));
      navigation = box("nav", index > 0 ? back(() => setIndex(index - 1)) : direct && back(() => select("safari")),
        isLast ? button("done", t("done"), finish, "primary") : button("next", t("next"), () => setIndex(index + 1), "primary"));
    }

    return h("dialog", {
      ref: dialog, "data-shortcut-guide": "", className: "tsg", "aria-label": t("open"),
      onCancel: event => { event.preventDefault(); skip(); }
    }, box("body",
      box("top", h("span", { className: "tsg-logo", role: "img", "aria-label": "Trofia" }),
        button("skip", t("skip"), skip)),
      !choosing && view === "steps" && button("change", h(reactRuntime.Fragment, null,
        h("span", null, name + " · iPhone"), h("span", null, t("swap") + " ›")), change, "device", t("change") + " · " + name),
      !choosing && view === "steps" && box("progress", steps.map(([key], j) =>
        h("i", { key, className: j <= index ? "tsg-active" : "" }))),
      h("h2", { tabIndex: -1, ref: heading },
        !choosing && view === "steps" && h("small", null, [t("step"), index + 1, t("of"), steps.length].join(" ")),
        t(title)),
      content, navigation));
  }
  return { Guide, Link };
});
