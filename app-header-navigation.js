/**
 * Presentational application header and primary navigation.
 *
 * The UMD factory receives React explicitly. All localized text, state and
 * environmental actions are supplied by the NutritionTracker controller.
 * In particular, language/theme persistence, external links and the two
 * ephemeral menu states remain outside this module.
 *
 * Known behavior intentionally preserved:
 * - navigation has no request sequencing for the tutorial gate;
 * - the language submenu can remain expanded after the gear menu is toggled;
 * - the Add screen remains a pseudo-tab and is absent from the primary list.
 *
 * @module AppHeaderNavigation
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AppHeaderNavigationModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the application header with an explicit React dependency.
   *
   * @param {Object} dependencies Injected dependencies.
   * @param {Object} dependencies.React React runtime supplied by the host.
   * @returns {{AppHeaderNavigation: function(Object): Object}} Component API.
   */
  function createAppHeaderNavigation({ React }) {
    if (!React || typeof React.createElement !== "function") {
      throw new TypeError("AppHeaderNavigation requires React");
    }

    const h = React.createElement;

    const menuIcons = {
      "language": "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M2.5 12h19M12 2.5C6.5 6 6.5 18 12 21.5 17.5 18 17.5 6 12 2.5",
      "theme": "M19.9 14.6A8.8 8.8 0 0 1 9.4 4.1a8.85 8.85 0 1 0 10.5 10.5ZM16.8 2.5q.4 3.8 3.8 4.1-3.4.4-3.8 4.1-.4-3.7-3.8-4.1 3.4-.3 3.8-4.1Z",
      "diary-tutorial": "M5 3.5h11Q20 3.5 20 7v10q0 3.5-4 3.5H6Q4 20.5 4 18V5Q4 3.5 5 3.5ZM8 4v16M12 9l4 3-4 3Z",
      "trofia-ai": "M10 3C10.8 8.8 12.2 11 18 12 12.2 13 10.8 15.2 10 21 9.2 15.2 7.8 13 2 12 7.8 11 9.2 8.8 10 3ZM15.5 7C15.5 3.5 18 2.3 21.5 2.3 21.5 5.7 19 7.5 15.5 7Z",
      "settings": "M3 5.5h3m5 0h10M3 12h10m5 0h3M3 18.5h4m5 0h9M11 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
      "backup": "M4 10A8.4 8.4 0 1 1 5 17M3.3 5.5l.2 5 4.9-.5M12 7.5V12l3.2 2.1",
      "privacy": "M12 2.4Q16 5 20 5.5V11Q20 17.6 12 21.6 4 17.6 4 11V5.5Q8 5 12 2.4ZM8.6 11.6l2.4 2.5 4.6-5",
      "tutorial": "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9.5c0-4.4 6.4-4.2 6.4-.5 0 2.8-3.4 2.3-3.4 5M12 17v.2",
      "feedback": "M7 3.5h10q4 0 4 4v6q0 4-4 4h-6l-5.8 3.6.6-4Q3 16.4 3 13.5v-6q0-4 4-4ZM7.5 9h9m-9 4h5",
      "logout": "M11 3H6Q3 3 3 6V18Q3 21 6 21H11M10 12H22M17 7l5 5-5 5"
    };

    function renderMenuAction(action) {
      return h("button", {
        type: "button", key: action.key, "data-account-action": action.key,
        onClick: action.onClick
      }, icon(menuIcons[action.key], 22), h("span", null, action.label));
    }

    // The mobile title and desktop library summary share the same source counts.
    function libraryHeading({ counts, uiText, newFoodOpen, setNewFoodOpen }, mobile) {
      const [foods, meals, supplements] = counts;
      const title = uiText("Alimentos", "Foods", "Alimentos");
      if (mobile) {
        const labels = [
          foods === 1 ? uiText("alimento","food","alimento") : uiText("alimentos","foods","alimentos"),
          meals === 1 ? uiText("refeição","meal","comida") : uiText("refeições","meals","comidas"),
          supplements === 1 ? uiText("suplemento","supplement","suplemento") : uiText("suplementos","supplements","suplementos")
        ];
        return h("div", { className: "foods-heading" },
          h("div", null, h("h1", { "data-header-title": true }, title),
            h("p", null, counts.map((n, i) => h("span", { key: i }, n, " ", labels[i])))),
          h("button", { type:"button", className:"pantry-library-new-button", "aria-expanded":newFoodOpen,
            onClick: () => setNewFoodOpen(open => !open) },
            newFoodOpen ? uiText("Fechar","Close","Cerrar") : uiText("+ Novo","+ New","+ Nuevo")));
      }
      const saved = foods === 1 ? uiText("salvo","saved","guardado") : uiText("salvos","saved","guardados");
      const models = meals === 1 ? uiText("modelo","template","modelo") : uiText("modelos","templates","modelos");
      return h("div", { className:"foods-heading", "data-header-status-chip":"true" },
        h("div", {className:"foods-intro"}, icon(tabPaths.despensa,24),
          h("div",null,h("h1",null,title),h("p",null,uiText(
            "Organize alimentos, refeições salvas e suplementos para reutilizar no Diário.",
            "Organize foods, saved meals and supplements to reuse in the Diary.",
            "Organiza alimentos, comidas guardadas y suplementos para reutilizarlos en el Diario.")))),
        h("div", {className:"foods-stats"},
          h("div",null,h("span",null,title),h("strong",null,foods," ",saved)),
          h("div",null,h("span",null,uiText("Refeições","Meals","Comidas")),h("strong",null,meals," ",models))));
    }

    // Geometry from DiaryTimeline.dc.html. Localized labels supply accessible names.
    const tabPaths = {
      diario: "M8 3h8a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM8 8h8M8 12h8M8 16h5",
      despensa: "M3 11h18a9 9 0 0 1-18 0ZM12 7c0-2 1-3 3-4",
      semana: "M5 20V11M12 20V5M19 20v-7",
      metricas: "M4 20h16M6 16l4-5 3 3 5-7"
    };

    function icon(path, size = 20) {
      return h("svg", {
        "aria-hidden": "true", focusable: "false", viewBox: "0 0 24 24",
        width: size, height: size, fill: "none", stroke: "currentColor",
        strokeWidth: size === 24 ? 2.2 : 1.8, strokeLinecap: "round", strokeLinejoin: "round"
      }, h("path", { d: path }));
    }

    function renderNavigation({ activeTab, isMobileView, navItems, onOpenTab, onOpenAdd, addLabel, isAddOpen, diaryPlacement }) {
      const showAdd = onOpenAdd && navItems.some(item => item.key === activeTab);
      const createTab = item => h("button", {
        type: "button",
        "aria-current": activeTab === item.key ? "page" : undefined,
        "data-tutorial": "tab-" + item.key,
        key: item.key,
        onClick: () => onOpenTab(item.key),
        style: {
          flex: isMobileView ? "0 0 auto" : 1,
          minWidth: isMobileView ? 96 : 0,
          padding: isMobileView ? "10px 14px" : "10px 0",
          background: activeTab === item.key ? "var(--tab-active)" : "transparent",
          border: "none",
          borderBottom: activeTab === item.key ? "2px solid #c8a96e" : "2px solid transparent",
          color: activeTab === item.key ? "#c8a96e" : "#444",
          fontSize: 14,
          fontWeight: 400,
          letterSpacing: 1,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          cursor: "pointer"
        }
      }, tabPaths[item.key] && icon(tabPaths[item.key]), h("span", null, item.label));
      const navChildren = showAdd
        ? [...navItems.slice(0, 2).map(createTab), h("button", {
          type: "button",
          key: "open-log-sheet",
          "data-tutorial": "open-log-sheet",
          "data-diary-nav-add": "true",
          "aria-expanded": Boolean(isAddOpen),
          "aria-controls": "diary-create-menu",
          "aria-label": addLabel || "Adicionar alimento",
          onClick: onOpenAdd
        }, icon("M12 5v14M5 12h14", 24)), ...navItems.slice(2).map(createTab)]
        : navItems.map(createTab);
      return h("div", {
        "data-app-nav": "true",
        "data-nav-add": showAdd ? "true" : undefined,
        "data-app-nav-placement": diaryPlacement ? "standalone" : "header",
        style: diaryPlacement ? {
          display: "flex",
          gap: isMobileView ? 8 : 0,
          borderTop: "1px solid var(--border3)",
          borderBottom: "1px solid var(--border)",
          marginTop: 10,
          marginLeft: isMobileView ? -14 : -20,
          marginRight: isMobileView ? -14 : -20,
          overflowX: isMobileView ? "auto" : "visible",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: isMobileView ? "none" : "auto",
          padding: isMobileView ? "0 12px" : 0,
          background: "var(--surface)",
          animation: "softIn 220ms ease-out both"
        } : {
          display: "flex",
          gap: isMobileView ? 8 : 0,
          borderBottom: "1px solid var(--border)",
          marginTop: 0,
          overflowX: isMobileView ? "auto" : "visible",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: isMobileView ? "none" : "auto",
          padding: isMobileView ? "0 12px" : 0,
          background: "var(--surface)",
          order: 2,
          animation: "softIn 220ms ease-out both"
        }
      }, navChildren);
    }

    function renderMiniProgress(item, isMobileView) {
      const pct = Math.max(0, Math.min(100, item.goal ? item.value / item.goal * 100 : 0));
      return h("div", {
        key: item.label,
        style: {
          minWidth: isMobileView ? 120 : 180,
          flex: "1 1 180px",
          padding: "0 4px"
        }
      }, h("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          alignItems: "baseline",
          marginBottom: 4
        }
      }, h("span", {
        style: {
          color: "var(--muted)",
          fontSize: 11,
          letterSpacing: 1,
          textTransform: "uppercase"
        }
      }, item.label), h("span", {
        style: {
          color: item.value > item.goal ? "var(--btn-warn-text)" : item.color,
          fontSize: 12,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap"
        }
      }, Math.round(item.value), " / ", item.goal, item.unit)), h("div", {
        style: {
          height: 5,
          borderRadius: 999,
          background: "var(--track)",
          overflow: "hidden"
        }
      }, h("div", {
        style: {
          width: pct + "%",
          height: "100%",
          borderRadius: 999,
          background: item.value > item.goal ? "var(--btn-warn-text)" : item.color
        }
      })));
    }

    function renderGoalToast(goalToast, isMobileView) {
      if (!goalToast) return null;
      const isWarning = goalToast.tone === "warning";
      return h("div", {
        role: "status",
        "aria-live": "polite",
        "data-safe-area-toast": "true",
        "data-goal-toast": "true",
        style: {
          position: "fixed",
          top: 14,
          left: "50%",
          zIndex: 10050,
          width: isMobileView ? "calc(100% - 24px)" : "min(560px, calc(100% - 32px))",
          transform: `translate(-50%, ${goalToast.visible ? "0" : "-120%"})`,
          opacity: goalToast.visible ? 1 : 0,
          transition: "transform 280ms ease-out, opacity 220ms ease-out",
          pointerEvents: "none",
          background: isWarning ? "#fff7df" : "#e7f5e8",
          border: `1px solid ${isWarning ? "#d9bd6a" : "#91cf96"}`,
          color: isWarning ? "#7a5b13" : "#1f6b2b",
          borderRadius: 14,
          boxShadow: "0 12px 28px rgba(0,0,0,0.16)",
          padding: isMobileView ? "12px 14px" : "13px 16px",
          display: "flex",
          gap: 10,
          alignItems: "center",
          justifyContent: "space-between"
        }
      }, h("div", { style: { minWidth: 0 } },
        h("div", {
          style: {
            fontSize: isMobileView ? 13 : 14,
            fontWeight: 700,
            lineHeight: 1.25
          }
        }, goalToast.text),
        h("div", {
          style: {
            fontSize: isMobileView ? 12 : 13,
            color: isWarning ? "#8b6a1c" : "#2f7b39",
            marginTop: 2
          }
        }, goalToast.detail)
      ), h("div", {
        style: { flex: "0 0 auto", fontSize: 18, lineHeight: 1 }
      }, isWarning ? "!" : "\u2713"));
    }

    function renderNotification(notification) {
      if (!notification) return null;
      const content = typeof notification === "string"
        ? { text: notification }
        : notification;
      const message = String(content?.text || "");
      if (!message) return null;
      const isErr = message.startsWith("Erro") || message.startsWith("Error");
      return h("div", {
        role: "status",
        "aria-live": "polite",
        "data-weigh-in-notice": content.presentation === "weigh-in" ? "true" : undefined,
        "data-app-notification": content.actionLabel ? "action" : "status",
        style: {
          margin: "8px 16px 0",
          background: isErr ? "var(--notif-err-bg)" : "var(--notif-ok-bg)",
          border: `1px solid ${isErr ? "var(--notif-err-border)" : "var(--notif-ok-border)"}`,
          color: isErr ? "var(--notif-err-text)" : "var(--notif-ok-text)",
          padding: "7px 14px",
          borderRadius: 6,
          fontSize: 14,
          textAlign: "center",
          order: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12
        }
      }, h("span", null, message), content.actionLabel && typeof content.onAction === "function"
        ? h("button", {
          type: "button",
          "data-notification-action": "true",
          onClick: content.onAction,
          style: {
            minHeight: 36,
            padding: "0 14px",
            border: "none",
            borderRadius: 999,
            background: "var(--btn-ok)",
            color: "var(--btn-ok-text)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer"
          }
        }, content.actionLabel)
        : null);
    }

    /**
     * Renders the application header, status strip and primary tab navigation.
     *
     * @param {Object} props Fully resolved presentation state and callbacks.
     * @param {string} props.activeTab Current controller-owned tab key.
     * @param {boolean} props.isMobileView Whether the mobile layout is active.
     * @param {string} props.title Localized application title.
     * @param {string} props.dateText Localized visible-date text.
     * @param {boolean} props.menuOpen Controller-owned gear-menu state.
     * @param {boolean} props.languageMenuOpen Controller-owned language submenu state.
     * @param {Array<Object>} props.languageOptions Resolved language options.
     * @param {Array<Object>} props.menuActions Resolved menu actions.
     * @param {Array<Object>} props.navItems Resolved primary navigation items.
     * @param {function(string): void} props.onOpenTab Tab-selection callback.
     * @returns {Object} React element for the header and navigation.
     */
    function AppHeaderNavigation(props) {
      const {
        activeTab,
        isMobileView,
        title,
        dateText,
        menuOpen,
        languageMenuOpen,
        onToggleMenu,
        onCloseMenu,
        onToggleLanguageMenu,
        darkMode,
        profileInitials,
        languageLabel,
        languageOptions,
        onSelectLanguage,
        darkModeLabel,
        onToggleDarkMode,
        menuActions,
        tickerNode,
        dayOfLabel,
        isTraining,
        onToggleDayType,
        trainingLabel,
        restLabel,
        currentWeight,
        bmi,
        bmiLabel,
        metricsTitle,
        onOpenMetrics,
        navItems,
        onOpenTab,
        onOpenAdd,
        addLabel,
        isAddOpen,
        miniProgressItems,
        summaryNode,
        goalToast,
        notification
      } = props;

      const date = props.diaryDate;
      const section = props.titleInHeader
        ? navItems.find(item => item.key === activeTab)
        : null;
      return h(React.Fragment, null, h("div", {
        "data-diary-top": date ? "true" : undefined,
        "data-section-header": section ? "true" : undefined,
        "data-app-header": "true",
        inert: props.backgroundOnly ? "" : undefined,
        "aria-hidden": props.backgroundOnly || undefined,
        "data-active-tab": activeTab,
        style: {
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          padding: isMobileView ? "10px 14px 8px" : "12px 20px 10px",
          position: "sticky",
          top: 0,
          zIndex: menuOpen ? 900 : 80,
          boxShadow: "0 2px 14px rgba(0,0,0,0.06)",
          transition: "padding 240ms ease, box-shadow 240ms ease, background-color 240ms ease",
          display: "flex",
          flexDirection: "column"
        }
      }, h("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          order: 0
        }
      }, date ? h("div", { style: { minWidth: 0 } },
        h("h1", { "data-header-title": "true" }, title),
        h("button", {
          type: "button", "data-diary-calendar-trigger": "true", onClick: date.openCalendar,
          "aria-haspopup": "dialog", "aria-expanded": date.calendarOpen
        }, dateText, h("svg", {
          width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
          strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
        }, h("path", { d: "M6 9l6 6 6-6" })))
      ) : props.library && isMobileView ? libraryHeading(props.library, true) : section ? h("h1", { "data-header-title": "true" }, section.label) : h("div", null,
        h("div", {
          "data-header-title": "true",
          className: title === "Trofia" ? "trofia-wordmark trofia-header-brand" : undefined,
          style: {
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: 0,
            color: "var(--text)",
            textTransform: "none",
            marginBottom: 2
          }
        }, title),
        props.desktopDateNode || h("div", {
          style: { fontSize: 12.5, color: "var(--text3)", fontStyle: "italic" }
        }, dateText)
      ), h("div", {
        style: { position: "relative", display: "flex", alignItems: "center", gap: 6 }
      }, date && !date.isToday && h("button", {
        type: "button", "data-diary-today": "true", onClick: date.goToday
      }, date.todayLabel), props.helpNode, h("button", {
        onClick: onToggleMenu, "aria-expanded": menuOpen,
        "data-tutorial": "menu-settings",
        "data-diary-profile": activeTab === "diario" ? "true" : undefined,
        "aria-label": props.settingsLabel || "Abrir configurações",
        style: {
          background: menuOpen ? "var(--input)" : "none",
          border: "1px solid var(--border2)",
          color: "var(--muted)",
          borderRadius: 6,
          padding: "6px 10px",
          fontSize: 14,
          cursor: "pointer",
          lineHeight: 1
        }
      }, activeTab === "diario" && profileInitials ? profileInitials : icon(menuIcons.settings, 18)), menuOpen && h(React.Fragment, null,
        h("div", {
          onClick: onCloseMenu,
          style: { position: "fixed", inset: 0, zIndex: 99 }
        }),
        h("div", { "data-account-menu": true },
        h("button", {
          type: "button", onClick: onToggleLanguageMenu, "aria-expanded": languageMenuOpen
        }, icon(menuIcons.language, 22), languageLabel,
          h("small", null, languageOptions.find(option => option.isCurrent)?.label,
            icon(languageMenuOpen ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6", 16))),
        languageMenuOpen && languageOptions.map(option => h("button", {
          type: "button", key: option.code, "data-language": option.code,
          "aria-pressed": option.isCurrent, onClick: () => onSelectLanguage(option.code)
        }, option.label, option.isCurrent && icon("M5 12l5 5 9-10", 18))),
        h("button", {
          type: "button", onClick: onToggleDarkMode, role: "switch", "aria-checked": !!darkMode
        }, icon(menuIcons.theme, 22), darkModeLabel, h("span", { "aria-hidden": true })),
        menuActions.map(renderMenuAction)
        )
      ))), isMobileView && props.weekNode,
      props.library && !isMobileView && libraryHeading(props.library, false),
      !props.library && !date && !section && h("div", {
        "data-header-status-chip": "true",
        style: {
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginTop: 10,
          order: 1
        }
      }, tickerNode, h("span", {
        style: { fontSize: 14, color: "var(--muted)" }
      }, dayOfLabel), h("button", {
        "data-tutorial": "day-type",
        "aria-pressed": !!isTraining,
        onClick: onToggleDayType,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          fontFamily: "inherit"
        }
      }, h("div", {
        style: {
          width: 52,
          height: 28,
          borderRadius: 14,
          background: isTraining ? "var(--toggle-train-border)" : "var(--toggle-rest-border)",
          position: "relative",
          transition: "background 0.2s",
          flexShrink: 0,
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)"
        }
      }, h("div", {
        style: {
          position: "absolute",
          top: 3,
          left: isTraining ? 27 : 3,
          width: 22,
          height: 22,
          borderRadius: 11,
          background: "#ffffff",
          transition: "left 0.2s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: "none"
        }
      })), h("span", {
        style: {
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: 1,
          color: isTraining ? "var(--toggle-train-text)" : "var(--toggle-rest-text)"
        }
      }, isTraining ? trainingLabel : restLabel)), !isMobileView && props.weekNode, currentWeight && h("button", {
        onClick: onOpenMetrics,
        title: metricsTitle,
        "data-profile-stats": !isMobileView || undefined,
        style: {
          background: "none",
          border: "none",
          fontSize: 14,
          color: "var(--muted)",
          marginLeft: "auto",
          cursor: "pointer",
          fontFamily: "inherit",
          padding: 0
        }
      }, isMobileView ? currentWeight + "kg" + (bmi ? " · " + bmiLabel + " " + bmi : "")
        : h(React.Fragment, null,
          h("span", null, props.weightLabel, h("strong", null, currentWeight, " kg")),
          bmi && h("span", null, bmiLabel, h("strong", null, bmi)))))),
      !props.backgroundOnly && activeTab === "diario" && renderNavigation({
        activeTab,
        isMobileView,
        navItems,
        onOpenTab,
        onOpenAdd,
        addLabel,
        isAddOpen,
        diaryPlacement: true
      }),
      !props.library && !date && !section && miniProgressItems.length > 0 && h("div", {
        style: {
          display: activeTab === "diario" ? "none" : "flex",
          gap: isMobileView ? 10 : 18,
          alignItems: "center",
          marginTop: 10,
          padding: isMobileView ? "0 4px" : "0 8px",
          boxSizing: "border-box",
          animation: "softIn 240ms ease-out both",
          order: 3
        }
      }, miniProgressItems.map(item => renderMiniProgress(item, isMobileView))),
      !props.library && !section && summaryNode,
      renderGoalToast(goalToast, isMobileView),
      renderNotification(notification),
      activeTab !== "diario" && renderNavigation({
        activeTab,
        isMobileView,
        navItems,
        onOpenTab,
        onOpenAdd,
        addLabel,
        isAddOpen,
        diaryPlacement: false
      }));
    }

    return { AppHeaderNavigation };
  }

  return { createAppHeaderNavigation };
});
