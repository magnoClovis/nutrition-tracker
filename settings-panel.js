/**
 * Settings panel for appearance, language, data tools, managed AI status,
 * feedback, and account logout.
 *
 * The UMD module exposes a `createSettingsPanel` factory. The host injects its
 * React runtime, the real language contracts from `i18n.js`, a browser-like
 * Firebase sign-out service, and a URL-opening service. The component receives
 * callbacks and current UI settings through props and returns a React element
 * tree.
 *
 * Logout calls the injected sign-out service first, tolerates its errors, then
 * invokes `onLogout` and `onClose` in that order. The host's current `onLogout`
 * implementation signs out again; this intentional duplicate call is preserved
 * as an explicitly documented compatibility behavior.
 *
 * @module SettingsPanel
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.SettingsPanelModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the settings panel with UI, localization, and environmental services supplied by the host.
   *
   * @param {Object} dependencies Injected settings-panel dependencies.
   * @param {Object} dependencies.React React runtime already loaded by the host.
   * @param {Array<Object>} dependencies.languageOptions Real `LANGUAGE_OPTIONS` from `i18n.js`.
   * @param {function(string): string} dependencies.normalizeLanguage Language normalizer from `i18n.js`.
   * @param {function(string): Object} dependencies.getLanguageOption Language descriptor reader from `i18n.js`.
   * @param {function(string, *, *, *): *} dependencies.pickLang Language selector from `i18n.js`.
   * @param {function(): (*|Promise<*>)} dependencies.signOut Firebase sign-out service from `firebase-storage.js`.
   * @param {function(string, string, string): *} dependencies.openUrl Browser URL-opening service, normally bound `window.open`.
   * @returns {{SettingsPanel: function(Object): Object}} Configured settings-panel component API.
   */
  function createSettingsPanel({
    React,
    languageOptions,
    normalizeLanguage,
    getLanguageOption,
    pickLang,
    signOut,
    openUrl
  }) {
    if (!React || typeof React.createElement !== "function" || typeof React.useState !== "function" ||
        !Array.isArray(languageOptions) || typeof normalizeLanguage !== "function" ||
        typeof getLanguageOption !== "function" || typeof pickLang !== "function" ||
        typeof signOut !== "function" || typeof openUrl !== "function") {
      throw new TypeError("SettingsPanel requires React, i18n, signOut, and openUrl dependencies");
    }

    const LANGUAGE_OPTIONS = languageOptions;
    const fbSignOut = signOut;

    /**
     * Renders settings and delegates application actions through explicit callbacks.
     *
     * @param {Object} props Settings-panel props.
     * @param {function(): void} props.onClose Closes the panel.
     * @param {function(): void} props.onLogout Runs the host logout state transition.
     * @param {function(): void} props.onOpenBackup Opens backup and restore.
     * @param {function(): void} props.onOpenPrivacy Opens privacy and security.
     * @param {string} props.lang Active application language.
     * @param {boolean} props.darkMode Whether dark mode is active.
     * @param {'light'|'dark'|'system'} props.themePreference Stored theme preference.
     * @param {function(string): void} props.toggleLang Changes the active language.
     * @param {function(): void} props.toggleDark Toggles the active color mode.
     * @param {function(string): void} props.onThemePreferenceChange Persists an enumerated theme preference.
     * @param {Object} [props.reminderPreferences] Device-local reminder preferences for the current account.
     * @param {function(Object): void} [props.onReminderPreferencesChange] Applies explicit reminder choices.
     * @param {function(Object): function(): void} [props.registerBackHandler] Registers nested Android Back handling.
     * @param {number} [props.backHandlerPriority] Dispatcher priority for the nested handler.
     * @returns {Object} React element tree for the settings panel.
     */
    function SettingsPanel({
      onClose,
      onLogout,
      onOpenBackup,
      onOpenPrivacy,
      lang,
      darkMode,
      themePreference = darkMode ? 'dark' : 'light',
      toggleLang,
      toggleDark,
      onThemePreferenceChange,
      reminderPreferences,
      reminderStatus,
      remindersAvailable = false,
      onReminderPreferencesChange,
      registerBackHandler,
      backHandlerPriority
    }) {
      const [showFeedbackConfirm, setShowFeedbackConfirm] = React.useState(false);
      const [languageMenuOpen, setLanguageMenuOpen] = React.useState(false);
    
      const normalizedLang = normalizeLanguage(lang || 'pt');
      const currentLanguage = getLanguageOption(normalizedLang);
      const feedbackFormUrl = normalizedLang === 'pt'
        ? 'https://forms.gle/KYg6WKRDzgWkKC5U7'
        : 'https://forms.gle/4WUAXiWHAWd5vJ94A';
    
      const S = {
        title: pickLang(normalizedLang, 'Configura\u00e7\u00f5es', 'Settings', 'Configuraci\u00f3n'),
        appearance: pickLang(normalizedLang, 'Apar\u00eancia', 'Appearance', 'Apariencia'),
        languageTitle: pickLang(normalizedLang, 'Idioma', 'Language', 'Idioma'),
        languageHint: pickLang(normalizedLang, 'Escolha o idioma da interface.', 'Choose the interface language.', 'Elige el idioma de la interfaz.'),
        themeTitle: pickLang(normalizedLang, 'Tema', 'Theme', 'Tema'),
        themeHint: pickLang(normalizedLang, 'Escolha claro, escuro ou acompanhe o sistema.', 'Choose light, dark, or follow the system.', 'Elige claro, oscuro o sigue el sistema.'),
        themeLight: pickLang(normalizedLang, 'Claro', 'Light', 'Claro'),
        themeDark: pickLang(normalizedLang, 'Escuro', 'Dark', 'Oscuro'),
        themeSystem: pickLang(normalizedLang, 'Sistema', 'System', 'Sistema'),
        data: pickLang(normalizedLang, 'Dados', 'Data', 'Datos'),
        backup: pickLang(normalizedLang, 'Backup e restaurar', 'Backup & restore', 'Copia de seguridad y restauraci\u00f3n'),
        privacy: pickLang(normalizedLang, 'Privacidade e seguran\u00e7a', 'Privacy & security', 'Privacidad y seguridad'),
        intelligence: pickLang(normalizedLang, 'Intelig\u00eancia', 'Intelligence', 'Inteligencia'),
        aiReady: pickLang(
          normalizedLang,
          'IA do Trofia \u2014 configurada',
          'Trofia AI \u2014 configured',
          'IA de Trofia \u2014 configurada'
        ),
        aiReadyHint: pickLang(
          normalizedLang,
          'As fun\u00e7\u00f5es com \u2726 est\u00e3o sujeitas à verificação da sessão.',
          '\u2726 features require session verification.',
          'Las funciones con \u2726 est\u00e1n sujetas a la verificación de la sesión.'
        ),
        feedbackSupport: pickLang(normalizedLang, 'Feedback e suporte', 'Feedback & support', 'Comentarios y soporte'),
        reminders: pickLang(normalizedLang, 'Lembretes', 'Reminders', 'Recordatorios'),
        remindersEnable: pickLang(normalizedLang, 'Ativar lembretes locais', 'Enable local reminders', 'Activar recordatorios locales'),
        remindersHint: pickLang(normalizedLang, 'O Android pode pedir permissão. Os horários são aproximados; nenhum dado de saúde aparece na notificação.', 'Android may ask for permission. Times are approximate; notifications contain no health data.', 'Android puede pedir permiso. Los horarios son aproximados; las notificaciones no incluyen datos de salud.'),
        remindersUnavailable: pickLang(normalizedLang, 'Disponíveis apenas no aplicativo Android.', 'Available only in the Android app.', 'Disponibles solo en la aplicación Android.'),
        remindersDenied: pickLang(normalizedLang, 'Permissão de notificação desativada nas configurações do Android.', 'Notification permission is disabled in Android settings.', 'El permiso de notificaciones está desactivado en los ajustes de Android.'),
        remindersError: pickLang(normalizedLang, 'Não foi possível confirmar o agendamento. Tente novamente.', 'Could not confirm scheduling. Please try again.', 'No se pudo confirmar la programación. Inténtalo de nuevo.'),
        remindersWater: pickLang(normalizedLang, 'Pausas para beber água', 'Water breaks', 'Pausas para beber agua'),
        remindersDaily: pickLang(normalizedLang, 'Início, meio e fim do dia', 'Morning, midday and evening', 'Inicio, mitad y final del día'),
        remindersWindow: pickLang(normalizedLang, 'Horário ativo', 'Active hours', 'Horario activo'),
        feedbackLabel: pickLang(normalizedLang, 'Enviar feedback / reportar erro', 'Send feedback / report a bug', 'Enviar comentarios / reportar error'),
        feedbackHint: pickLang(normalizedLang, 'Abre um formul\u00e1rio em uma nova aba.', 'Opens a form in a new tab.', 'Abre un formulario en una nueva pesta\u00f1a.'),
        feedbackTitle: pickLang(normalizedLang, 'Enviar feedback', 'Send feedback', 'Enviar comentarios'),
        feedbackMessage: pickLang(
          normalizedLang,
          'Voc\u00ea ser\u00e1 redirecionado para um Google Forms em uma nova aba. Use o formul\u00e1rio para enviar sugest\u00f5es, reportar erros ou anexar imagens.',
          'You will be redirected to a Google Forms page in a new tab. Use the form to send suggestions, report bugs, or attach screenshots.',
          'Se abrir\u00e1 Google Forms en una nueva pesta\u00f1a. Usa el formulario para enviar sugerencias, reportar errores o adjuntar capturas.'
        ),
        feedbackCancel: pickLang(normalizedLang, 'Cancelar', 'Cancel', 'Cancelar'),
        feedbackOpen: pickLang(normalizedLang, 'Abrir formul\u00e1rio', 'Open form', 'Abrir formulario'),
        account: pickLang(normalizedLang, 'Conta', 'Account', 'Cuenta'),
        logout: pickLang(normalizedLang, 'Sair da conta', 'Sign out', 'Cerrar sesi\u00f3n')
      };
    
      async function doLogout() {
        try {
          await Promise.resolve(fbSignOut());
        } catch (_) {}
        onLogout();
        onClose();
      }
      function openFeedbackForm() {
        openUrl(feedbackFormUrl, '_blank', 'noopener,noreferrer');
        setShowFeedbackConfirm(false);
        onClose();
      }
      function chooseLanguage(code) {
        toggleLang(code);
        setLanguageMenuOpen(false);
      }

      const nestedBackStateRef = React.useRef(null);
      nestedBackStateRef.current = () => {
        if (showFeedbackConfirm) {
          setShowFeedbackConfirm(false);
          return true;
        }
        if (languageMenuOpen) {
          setLanguageMenuOpen(false);
          return true;
        }
        return false;
      };
      React.useEffect(() => {
        if (typeof registerBackHandler !== 'function') return undefined;
        return registerBackHandler({
          id: 'settings-panel',
          priority: Number(backHandlerPriority) || 0,
          handler: () => nestedBackStateRef.current(),
        });
      }, [registerBackHandler, backHandlerPriority]);
    
      const sectionTitle = label => React.createElement('div', {
        style:{padding:'16px 20px 6px',fontSize:11,letterSpacing:2,textTransform:'uppercase',color:'var(--muted)',fontWeight:700}
      }, label);
    
      const rowBtn = (label, onClick, danger, hint, leading) => React.createElement('button', {onClick, style:{
        display:'flex',alignItems:'center',gap:12,width:'100%',background:'none',border:'none',borderTop:'1px solid var(--border2)',
        color:danger?'var(--btn-warn-text)':'var(--text2)',padding:'15px 20px',fontSize:14,cursor:'pointer',fontFamily:'inherit',textAlign:'left'
      }},
        leading ? React.createElement('span', {style:{fontSize:17,width:22,textAlign:'center',flex:'0 0 22px'}}, leading) : null,
        React.createElement('span', {style:{flex:1}},
          React.createElement('span', null, label),
          hint ? React.createElement('span', {style:{display:'block',fontSize:12,color:'var(--muted)',marginTop:4,lineHeight:1.35}}, hint) : null
        )
      );

      const infoRow = (label, hint, leading) => React.createElement('div', {style:{
        display:'flex',alignItems:'center',gap:12,width:'100%',borderTop:'1px solid var(--border2)',
        color:'var(--text2)',padding:'15px 20px',fontSize:14,boxSizing:'border-box'
      }},
        React.createElement('span', {style:{fontSize:17,width:22,textAlign:'center',flex:'0 0 22px'}}, leading),
        React.createElement('span', {style:{flex:1}},
          React.createElement('span', null, label),
          React.createElement('span', {style:{display:'block',fontSize:12,color:'var(--muted)',marginTop:4,lineHeight:1.35}}, hint)
        )
      );
    
      const languageButton = React.createElement('div', {style:{borderTop:'1px solid var(--border2)',padding:'0 20px 12px'}},
        React.createElement('button', {
          onClick:()=>setLanguageMenuOpen(open=>!open),
          style:{width:'100%',display:'flex',alignItems:'center',gap:12,background:'none',border:'none',color:'var(--text2)',padding:'15px 0 8px',fontSize:14,cursor:'pointer',fontFamily:'inherit',textAlign:'left'}
        },
          React.createElement('span', {style:{fontSize:18,width:24,textAlign:'center'}}, currentLanguage.flag),
          React.createElement('span', {style:{flex:1}},
            React.createElement('span', null, S.languageTitle + ': ' + currentLanguage.label),
            React.createElement('span', {style:{display:'block',fontSize:12,color:'var(--muted)',marginTop:4,lineHeight:1.35}}, S.languageHint)
          ),
          React.createElement('span', {style:{transform:languageMenuOpen?'rotate(180deg)':'rotate(0deg)',transition:'transform 160ms ease'}}, '\u25be')
        ),
        React.createElement('div', {style:{
          overflow:'hidden',maxHeight:languageMenuOpen?170:0,opacity:languageMenuOpen?1:0,transform:languageMenuOpen?'translateY(0)':'translateY(-4px)',
          transition:'max-height 180ms ease, opacity 160ms ease, transform 160ms ease',border:languageMenuOpen?'1px solid var(--border2)':'1px solid transparent',borderRadius:10,background:'var(--bg)'
        }},
          LANGUAGE_OPTIONS.map(option => React.createElement('button', {
            key: option.code,
            onClick:()=>chooseLanguage(option.code),
            style:{width:'100%',display:'flex',alignItems:'center',gap:10,justifyContent:'space-between',background:option.code===normalizedLang?'var(--btn-ok)':'transparent',border:'none',borderTop:'1px solid var(--border2)',color:option.code===normalizedLang?'var(--btn-ok-text)':'var(--text2)',padding:'11px 12px',cursor:'pointer',fontFamily:'inherit',fontSize:13,textAlign:'left'}
          },
            React.createElement('span', null, option.flag + ' ' + option.label),
            option.code === normalizedLang ? React.createElement('span', null, '\u2713') : null
          ))
        )
      );

      const themeSelector = React.createElement('div', {style:{borderTop:'1px solid var(--border2)',padding:'14px 20px 16px'}},
        React.createElement('div', {style:{fontSize:14,color:'var(--text2)',marginBottom:4}}, S.themeTitle),
        React.createElement('div', {style:{fontSize:12,color:'var(--muted)',lineHeight:1.35,marginBottom:12}}, S.themeHint),
        React.createElement('div', {role:'group','aria-label':S.themeTitle,style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}},
          [
            ['light', S.themeLight, '\u2600'],
            ['dark', S.themeDark, '\u263e'],
            ['system', S.themeSystem, '\u25d0']
          ].map(([value, label, icon]) => {
            const selected = themePreference === value;
            return React.createElement('button', {
              key:value,
              type:'button',
              'aria-label':label,
              'aria-pressed':selected,
              onClick:()=>typeof onThemePreferenceChange === 'function' ? onThemePreferenceChange(value) : toggleDark(),
              style:{border:selected?'1px solid var(--accent)':'1px solid var(--border2)',background:selected?'var(--btn-ok)':'var(--surface3)',color:selected?'var(--btn-ok-text)':'var(--text2)',borderRadius:10,padding:'10px 6px',fontFamily:'inherit',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:5,fontSize:12,fontWeight:selected?700:500}
            }, React.createElement('span', {style:{fontSize:17}}, icon), label);
          })
        )
      );

      const reminderPrefs = reminderPreferences || {enabled:false,water:true,daily:false,activeStart:'09:00',activeEnd:'20:00'};
      const reminderWindow = `${reminderPrefs.activeStart}-${reminderPrefs.activeEnd}`;
      const reminderSettings = React.createElement('div', {style:{borderTop:'1px solid var(--border2)',padding:'12px 20px 16px',fontSize:13,color:'var(--text2)'}},
        React.createElement('button', {
          type:'button',
          'aria-pressed': reminderPrefs.enabled === true,
          disabled: !remindersAvailable || typeof onReminderPreferencesChange !== 'function',
          onClick: () => onReminderPreferencesChange({...reminderPrefs,enabled:!reminderPrefs.enabled}),
          style:{width:'100%',textAlign:'left',padding:'10px 0',background:'none',border:'none',color:'var(--text2)',fontFamily:'inherit',fontSize:14,cursor:remindersAvailable?'pointer':'default'}
        }, `${reminderPrefs.enabled ? '\u2611' : '\u2610'} ${S.remindersEnable}`),
        React.createElement('div', {style:{color:'var(--muted)',fontSize:12,lineHeight:1.4,marginBottom:10}},
          !remindersAvailable ? S.remindersUnavailable : reminderStatus === 'permission-denied' ? S.remindersDenied : reminderStatus === 'error' ? S.remindersError : S.remindersHint),
        remindersAvailable ? React.createElement(React.Fragment, null,
          [['water',S.remindersWater],['daily',S.remindersDaily]].map(([key,label]) => React.createElement('label', {key,style:{display:'flex',gap:10,alignItems:'center',padding:'8px 0'}},
            React.createElement('input', {type:'checkbox',checked:reminderPrefs[key],disabled:!reminderPrefs.enabled,onChange:event=>onReminderPreferencesChange({...reminderPrefs,[key]:event.target.checked})}), label)),
          React.createElement('label', {style:{display:'flex',gap:10,alignItems:'center',justifyContent:'space-between',padding:'8px 0'}},
            S.remindersWindow,
            React.createElement('select', {
              value:reminderWindow,
              disabled:!reminderPrefs.enabled,
              'aria-label':S.remindersWindow,
              onChange:event=>{
                const [activeStart,activeEnd] = event.target.value.split('-');
                onReminderPreferencesChange({...reminderPrefs,activeStart,activeEnd});
              },
              style:{background:'var(--surface3)',color:'var(--text2)',border:'1px solid var(--border2)',borderRadius:8,padding:'7px 8px',fontFamily:'inherit'}
            }, [['08:00-18:00','08:00–18:00'],['09:00-20:00','09:00–20:00'],['10:00-21:00','10:00–21:00']].map(([value,label]) => React.createElement('option',{key:value,value},label))))
        ) : null
      );
    
      return React.createElement(React.Fragment, null,
        React.createElement('div', {onClick:onClose, style:{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:9999,display:'flex',alignItems:'flex-end'}},
          React.createElement('div', {'data-safe-area-sheet':'true', onClick:e=>e.stopPropagation(), style:{background:'var(--surface,#fff)',borderRadius:'18px 18px 0 0',width:'100%',maxHeight:'86vh',paddingBottom:'calc(20px + var(--app-safe-bottom))',overflowY:'auto',boxShadow:'0 -4px 40px rgba(0,0,0,0.6)'}},
            React.createElement('div',{style:{textAlign:'center',padding:'14px 0 4px',cursor:'pointer'},onClick:onClose},
              React.createElement('div',{style:{width:32,height:4,background:'var(--border2)',borderRadius:2,margin:'0 auto'}})
            ),
            React.createElement('div',{style:{paddingBottom:8}},
              sectionTitle(S.appearance),
              languageButton,
              themeSelector,
              sectionTitle(S.data),
              rowBtn(S.backup, ()=>{onClose(); onOpenBackup && onOpenBackup();}, false, null, '\ud83d\udcbe'),
              rowBtn(S.privacy, ()=>{onClose(); onOpenPrivacy && onOpenPrivacy();}, false, null, '\ud83d\udd12'),
              sectionTitle(S.reminders),
              reminderSettings,
              sectionTitle(S.intelligence),
              infoRow(S.aiReady, S.aiReadyHint, '\u2726'),
              sectionTitle(S.feedbackSupport),
              typeof window !== 'undefined' && window.TrofiaShortcutHost?.access(React, normalizedLang),
              rowBtn(S.feedbackLabel, ()=>setShowFeedbackConfirm(true), false, S.feedbackHint, '\ud83d\udcac'),
              sectionTitle(S.account),
              rowBtn(S.logout, doLogout, true, null, '\u23fb')
            )
          )
        ),
        showFeedbackConfirm ? React.createElement('div', {
          'data-safe-area-dialog':'20',
          onClick:()=>setShowFeedbackConfirm(false),
          style:{position:'fixed',inset:0,background:'rgba(0,0,0,0.45)',zIndex:10001,display:'flex',alignItems:'center',justifyContent:'center',padding:20}
        },
          React.createElement('div', {
            onClick:e=>e.stopPropagation(),
            style:{background:'var(--surface,#fff)',color:'var(--text)',border:'1px solid var(--border2)',borderRadius:14,width:'100%',maxWidth:420,padding:22,boxShadow:'0 18px 60px rgba(0,0,0,0.35)'}
          },
            React.createElement('div', {style:{fontSize:13,letterSpacing:2,textTransform:'uppercase',color:'var(--text2)',marginBottom:12}}, S.feedbackTitle),
            React.createElement('div', {style:{fontSize:14,lineHeight:1.5,color:'var(--muted)',marginBottom:20}}, S.feedbackMessage),
            React.createElement('div', {style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}},
              React.createElement('button', {onClick:()=>setShowFeedbackConfirm(false), style:{background:'var(--surface)',border:'1px solid var(--border2)',color:'var(--text2)',borderRadius:8,padding:'12px 10px',fontSize:11,letterSpacing:1,textTransform:'uppercase',cursor:'pointer',fontFamily:'inherit'}}, S.feedbackCancel),
              React.createElement('button', {onClick:openFeedbackForm, style:{background:'var(--btn-ok)',border:'1px solid var(--btn-ok-border)',color:'var(--btn-ok-text)',borderRadius:8,padding:'12px 10px',fontSize:11,letterSpacing:1,textTransform:'uppercase',cursor:'pointer',fontFamily:'inherit'}}, S.feedbackOpen)
            )
          )
        ) : null
      );
    }

    return { SettingsPanel };
  }

  return { createSettingsPanel };
});

