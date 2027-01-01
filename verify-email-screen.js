/**
 * Email-verification screen for the Trofia authentication flow.
 *
 * The UMD module exposes a `createVerifyEmailScreen` factory. The host injects
 * React, named Firebase authentication services from `firebase-storage.js`,
 * browser-local storage, and interval services. The configured component takes
 * user/display props and returns a React element tree.
 *
 * A truthy `lang` prop takes precedence over the persisted `appLang` value.
 * Portuguese, English, and Spanish use independent copy; unknown languages
 * fall back to Portuguese. Polling remains fixed at 5000 ms, with the `active`
 * guard and interval cleanup order preserved. Only explicit actions send mail.
 *
 * @module VerifyEmailScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.VerifyEmailScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the verification screen with runtime and environmental services supplied by the host.
   *
   * @param {Object} dependencies Injected verification-screen dependencies.
   * @param {Object} dependencies.React React runtime already loaded by the host.
   * @param {{checkEmailVerified: function(): Promise<boolean>, sendVerificationEmail: function(): Promise<void>}} dependencies.authService Named Firebase authentication services from `firebase-storage.js`.
   * @param {{getItem: function(string): (string|null)}} dependencies.localStorage Browser-local storage service.
   * @param {{setInterval: function(function(): void, number): *, clearInterval: function(*): void}} dependencies.timers Browser interval services.
   * @returns {{VerifyEmailScreen: function(Object): Object}} Configured verification-screen component API.
   */
  function createVerifyEmailScreen({
    React,
    authService,
    localStorage: localStorageService,
    timers
  }) {
    if (!React || typeof React.createElement !== "function" ||
        typeof React.useState !== "function" || typeof React.useEffect !== "function" ||
        !authService || typeof authService.checkEmailVerified !== "function" ||
        typeof authService.sendVerificationEmail !== "function" ||
        !localStorageService || typeof localStorageService.getItem !== "function" ||
        !timers || typeof timers.setInterval !== "function" ||
        typeof timers.clearInterval !== "function") {
      throw new TypeError("VerifyEmailScreen requires React, authentication, localStorage, and timer services");
    }

    const localStorage = localStorageService;
    const fbCheckEmailVerified = authService.checkEmailVerified;
    const fbSendVerificationEmail = authService.sendVerificationEmail;
    const setInterval = timers.setInterval;
    const clearInterval = timers.clearInterval;

    /**
     * Renders the verification status screen and polls until the account email is verified.
     *
     * @param {Object} props Verification-screen props.
     * @param {string} props.email Email address awaiting verification.
     * @param {string} props.name Registration name; a truthy value marks a new account.
     * @param {string} props.lang Current language, taking precedence over persisted `appLang`.
     * @param {function(boolean): void} props.onVerified Continues authentication after verification.
     * @param {function(): void} props.onBack Returns to the login screen.
     * @returns {Object} React element tree for the verification screen.
     */
    function VerifyEmailScreen({ email, name, lang, initialResult = '', onVerified, onBack }) {
      const requestedLang = String(lang || localStorage.getItem('appLang') || 'pt')
        .trim().toLowerCase().split('-')[0];
      const currentLang = ['pt', 'en', 'es'].includes(requestedLang) ? requestedLang : 'pt';
      const localize = (pt, en, es) => currentLang === 'en' ? en : currentLang === 'es' ? es : pt;
      const [status, setStatus] = React.useState(initialResult);
      const sending = React.useRef(false);
      const isNew = !!name; // name only passed on new registrations

      // Poll every 5s to check if email was verified
      React.useEffect(() => {
        let active = true;
        const interval = setInterval(async () => {
          try {
            const verified = await fbCheckEmailVerified();
            if (verified && active) {
              clearInterval(interval);
              onVerified(isNew);
            }
          } catch(e) {}
        }, 5000);
        return () => { active = false; clearInterval(interval); };
      }, []);

      async function resend() {
        if (sending.current) return;
        sending.current = true;
        setStatus('sending');
        try {
          await fbSendVerificationEmail();
          setStatus('accepted');
        } catch (error) {
          setStatus(/too-many-requests|TOO_MANY_ATTEMPTS_TRY_LATER/.test(error?.code || error?.message)
            ? 'limited' : 'error');
        } finally {
          sending.current = false;
        }
      }

      const inp = {
        width:'100%', background:'var(--input,#1e1e1e)',
        border:'1px solid var(--border2,#333)', color:'var(--text1,#fff)',
        padding:'11px 14px', borderRadius:10, fontSize:14,
        fontFamily:'inherit', boxSizing:'border-box'
      };

      return React.createElement('div', {
        style: {
          minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
          background:'var(--surface-page,#f2f1ed)', padding:20, boxSizing:'border-box',
          '--surface':'var(--surface-block,#fff)',
          '--text1':'var(--text-primary,#1c1c1a)',
          '--text2':'var(--text-secondary,#575750)',
          '--accent':'var(--accent-action-text,#27500a)',
          '--border2':'var(--border-soft,#96968c)'
        }
      },
        React.createElement('div', {
          style: {
            background:'var(--surface,#fff)', borderRadius:20, padding:'36px 28px',
            width:'100%', maxWidth:420, textAlign:'center',boxSizing:'border-box',overflowWrap:'anywhere',
            boxShadow:'0 8px 40px rgba(0,0,0,0.5)',
            border:'1px solid var(--border2,#333)'
          }
        },
          // Icon
          React.createElement('div', {style:{fontSize:52, marginBottom:16}}, '\uD83D\uDCE7'),

          // Title
          React.createElement('h2', {
            style:{margin:'0 0 8px', fontSize:20, color:'var(--text1,#fff)', fontWeight: 600}
          }, localize(
            name ? 'Ol\xe1, ' + name + '! Verifique seu email \uD83D\uDC4B' : 'Verifique seu email',
            name ? 'Hi, ' + name + '! Verify your email \uD83D\uDC4B' : 'Verify your email',
            name ? '\xA1Hola, ' + name + '! Verifica tu correo electr\xF3nico \uD83D\uDC4B' : 'Verifica tu correo electr\xF3nico'
          )
          ),

          React.createElement('p', {
            style:{margin:'0 0 24px', fontSize:13, color:'var(--text2,#aaa)', lineHeight:1.6}
          }, localize('E-mail pendente: ', 'Pending email: ', 'Correo pendiente: '),
            React.createElement('strong', {style:{overflowWrap:'anywhere'}}, email),
            localize('. Abra o link de verificação para continuar. Esta tela se atualiza automaticamente.',
              '. Open the verification link to continue. This screen updates automatically.',
              '. Abre el enlace de verificación para continuar. Esta pantalla se actualiza automáticamente.')
          ),

          // Spinner / waiting indicator
          React.createElement('div', {
            style:{
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              marginBottom:24, color:'var(--text2,#aaa)', fontSize:12
            }
          },
            React.createElement('div', {
              style:{
                width:14, height:14, borderRadius:'50%',
                border:'2px solid var(--accent,#7ec87e)',
                borderTopColor:'transparent',
                animation:'spin 1s linear infinite'
              }
            }),
            localize('Aguardando verifica\xe7\xe3o...', 'Waiting for verification...', 'Esperando la verificaci\xF3n...')
          ),

          React.createElement('p', {
            role:'status', 'aria-live':'polite',
            style:{color:'var(--text1,#fff)', fontSize:13, marginBottom:12}
          }, status === 'accepted'
            ? localize('Pedido de envio aceito. A entrega pode levar alguns minutos.', 'Request accepted. Delivery may take a few minutes.', 'Solicitud aceptada. La entrega puede tardar unos minutos.')
            : status === 'sending'
              ? localize('Solicitando envio…', 'Requesting email…', 'Solicitando envío…')
              : status === 'limited'
                ? localize('Muitas tentativas. Aguarde antes de solicitar outro link.', 'Too many attempts. Wait before requesting another link.', 'Demasiados intentos. Espera antes de solicitar otro enlace.')
                : status === 'error'
                  ? localize('Não foi possível confirmar o envio. Tente novamente.', 'Could not confirm the request. Please try again.', 'No se pudo confirmar el envío. Inténtalo de nuevo.')
                  : localize('Se precisar, solicite um novo link abaixo.', 'Request a new link below if needed.', 'Si lo necesitas, solicita un nuevo enlace abajo.')
          ),

          // Resend button
          React.createElement('button', {
            onClick: resend,
            disabled: status === 'sending',
            style:{
              width:'100%', padding:'12px', borderRadius:10, marginBottom:12,
              background:'var(--accent,#7ec87e)', border:'none',
              color:'var(--accent-action-bg,#eaf3de)', fontSize:13, fontWeight: 600,
              cursor:'pointer', fontFamily:'inherit', letterSpacing:0.5
            }
          }, localize('Reenviar email de verifica\xe7\xe3o', 'Resend verification email', 'Reenviar correo de verificaci\xF3n')),

          // Back button
          React.createElement('button', {
            onClick: onBack,
            style:{
              width:'100%', padding:'11px', borderRadius:10,
              background:'none', border:'1px solid var(--border2,#333)',
              color:'var(--text2,#aaa)', fontSize:13,
              cursor:'pointer', fontFamily:'inherit'
            }
          }, localize('\u2190 Voltar para o login', '\u2190 Back to login', '\u2190 Volver al inicio de sesi\xF3n'))
        )
      );
    }

    return { VerifyEmailScreen };
  }

  return { createVerifyEmailScreen };
});
