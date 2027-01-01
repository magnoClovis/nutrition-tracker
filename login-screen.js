/**
 * Authentication entry screen for login, registration, password recovery,
 * initial profile persistence, language selection, and theme selection.
 *
 * The UMD module exposes a `createLoginScreen` factory. The host injects React,
 * the real language and profile-validation contracts, seven named Firebase
 * operations from `firebase-storage.js`, the local theme-policy adapters,
 * and browser environment services. The configured component accepts only
 * `onLogin`, `onPendingVerification`, and the optional theme callback.
 *
 * Registration writes have no transaction or rollback;
 * pending verification returns without resetting loading; and the local login
 * language can later be replaced by App.afterAuthenticated. Registration and birth-date bounds use the
 * shared local civil-date helper.
 * Any regression in this module can block entry to the entire product.
 *
 * @module LoginScreen
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LoginScreenModule = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the login screen with application contracts and environment services supplied by the host.
   *
   * @param {Object} dependencies Injected login-screen dependencies.
   * @param {Object} dependencies.React React runtime already loaded by the host.
   * @param {Array<Object>} dependencies.languageOptions Real `LANGUAGE_OPTIONS` from `i18n.js`.
   * @param {function(string): string} dependencies.normalizeLanguage Language normalizer from `i18n.js`.
   * @param {function(string, *, *, *): *} dependencies.pickLang Language selector from `i18n.js`.
   * @param {Object<string, Object>} dependencies.activityLevels Real activity descriptors from `goal-calculator.js`.
   * @param {function(string): boolean} dependencies.isValidBirthDate Birth-date validator from `profile-validation.js`.
   * @param {function(string): boolean} dependencies.isValidGender Gender validator from `profile-validation.js`.
   * @param {function(Object): boolean} dependencies.isValidGoalProfile Goal-profile validator from `profile-validation.js`.
   * @param {function(Object): Object} dependencies.ChoiceField Reusable Trofia list selector.
   * @param {function(Object): Object} dependencies.DateField Reusable Trofia civil-date selector.
   * @param {{signIn: function(string,string,Object=): Promise<*>, checkEmailVerified: function(): Promise<boolean>, signUp: function(string,string,Object=): Promise<*>, updateProfile: function(string): Promise<*>, setValue: function(string,*): Promise<*>, sendVerificationEmail: function(): Promise<*>, sendPasswordResetEmail: function(string): Promise<*>}} dependencies.authService Named Firebase authentication and persistence operations.
   * @param {function(): boolean} dependencies.readPreferredDarkMode Existing theme initializer from app.js.
   * @param {function(boolean): string} dependencies.savePreferredDarkMode Persists an explicit public light/dark choice.
   * @param {{getItem: function(string): (string|null), setItem: function(string,string): void}} dependencies.localStorage Browser-local storage service.
   * @param {{getItem: function(string): (string|null), setItem: function(string,string): void, removeItem: function(string): void}} dependencies.sessionStorage Browser-session storage used only for the non-sensitive onboarding marker.
   * @param {function(): boolean} dependencies.isNativePlatform Native-runtime detector; installed apps always retain their Firebase session.
   * @param {{dataset: Object}} dependencies.documentElement Root document element whose theme dataset is written.
   * @param {function(new: Date, ...*): Date} dependencies.Date Native Date constructor supplied by the host.
   * @param {function(Date=): string} dependencies.localToday Shared local civil-date formatter.
   * @returns {{LoginScreen: function(Object): Object}} Configured login-screen component API.
   */
  function createLoginScreen({
    React,
    languageOptions,
    normalizeLanguage,
    pickLang,
    activityLevels,
    isValidBirthDate,
    isValidGender,
    isValidGoalProfile,
    ChoiceField,
    DateField,
    authService,
    readPreferredDarkMode,
    savePreferredDarkMode,
    localStorage: localStorageService,
    sessionStorage: sessionStorageService,
    isNativePlatform,
    documentElement,
    Date: DateCtor,
    localToday
  }) {
    if (!React || typeof React.createElement !== "function" ||
        typeof React.useState !== "function" || typeof React.useEffect !== "function" ||
        !Array.isArray(languageOptions) || typeof normalizeLanguage !== "function" || typeof pickLang !== "function" ||
        !activityLevels || typeof activityLevels !== "object" ||
        typeof isValidBirthDate !== "function" || typeof isValidGender !== "function" ||
        typeof isValidGoalProfile !== "function" ||
        typeof ChoiceField !== "function" || typeof DateField !== "function" ||
        !authService || typeof authService.signIn !== "function" ||
        typeof authService.checkEmailVerified !== "function" ||
        typeof authService.signUp !== "function" || typeof authService.updateProfile !== "function" ||
        typeof authService.setValue !== "function" ||
        typeof authService.sendVerificationEmail !== "function" ||
        typeof authService.sendPasswordResetEmail !== "function" ||
        typeof readPreferredDarkMode !== "function" || typeof savePreferredDarkMode !== "function" ||
        !localStorageService || typeof localStorageService.getItem !== "function" ||
        typeof localStorageService.setItem !== "function" ||
        !sessionStorageService || typeof sessionStorageService.getItem !== "function" ||
        typeof sessionStorageService.setItem !== "function" ||
        typeof sessionStorageService.removeItem !== "function" ||
        typeof isNativePlatform !== "function" ||
        !documentElement || !documentElement.dataset || typeof DateCtor !== "function" ||
        typeof localToday !== "function") {
      throw new TypeError("LoginScreen requires React, ChoiceField, DateField, i18n, profile validation, Firebase, theme, storage, document, and Date services");
    }

    const LANGUAGE_OPTIONS = languageOptions;
    const ACTIVITY_LEVELS = activityLevels;
    const localStorage = localStorageService;
    const sessionStorage = sessionStorageService;
    const NEW_ACCOUNT_SESSION_KEY = 'trofia:new-account-onboarding';
    const document = { documentElement };
    const Date = DateCtor;
    const fbSignIn = authService.signIn;
    const fbCheckEmailVerified = authService.checkEmailVerified;
    const fbSignUp = authService.signUp;
    const fbUpdateProfile = authService.updateProfile;
    const fbSet = authService.setValue;
    const fbSendVerificationEmail = authService.sendVerificationEmail;
    const fbSendPasswordResetEmail = authService.sendPasswordResetEmail;

    /**
     * Renders the complete authentication entry flow.
     *
     * @param {Object} props Login-screen callbacks.
     * @param {function(boolean): void} props.onLogin Continues after a verified login.
     * @param {function(string,string=,string=): void} props.onPendingVerification Opens verification with the request result.
     * @returns {Object} React element tree for login, registration, and password recovery.
     */
    function LoginScreen({onLogin, onPendingVerification, onThemePreferenceChange}) {
      const [mode, setMode] = React.useState('login');
      const [email, setEmail] = React.useState('');
      const [password, setPassword] = React.useState('');
      const [password2, setPassword2] = React.useState('');
      const [passwordVisible, setPasswordVisible] = React.useState(false);
      const [password2Visible, setPassword2Visible] = React.useState(false);
      const [error, setError] = React.useState('');
      const [resetMessage, setResetMessage] = React.useState('');
      const [loading, setLoading] = React.useState(false);
      const submitting = React.useRef(false);
      const [resetLoading, setResetLoading] = React.useState(false);
      const [keepSignedIn, setKeepSignedIn] = React.useState(false);
      const [registrationCheckpoint, setRegistrationCheckpoint] = React.useState(null);
      const [loginLang, setLoginLang] = React.useState(() => normalizeLanguage(localStorage.getItem('appLang') || 'pt'));
      const [regWeight, setRegWeight] = React.useState('');
      const [regHeight, setRegHeight] = React.useState('');
      const [regName, setRegName] = React.useState('');
      const [regBirthDate, setRegBirthDate] = React.useState('');
      const [regGender, setRegGender] = React.useState('');
      const [regActivityLevel, setRegActivityLevel] = React.useState('');
      const [regGoalType, setRegGoalType] = React.useState('');
      const [regGoalKg, setRegGoalKg] = React.useState('');
      const [regGoalWeeks, setRegGoalWeeks] = React.useState('');
      const [registrationStep, setRegistrationStep] = React.useState(-1);
      const [loginDark, setLoginDark] = React.useState(readPreferredDarkMode);
      React.useEffect(() => {
        document.documentElement.dataset.theme = loginDark ? 'dark' : 'light';
      }, [loginDark]);

      const normalizedLoginLang = normalizeLanguage(loginLang);
      const loginCopy = {
        pt: {
          title: 'Trofia', login: 'Entrar', register: 'Criar conta',
          subtitle: 'Acompanhe sua nutri\u00e7\u00e3o di\u00e1ria e alcance seus objetivos.',
          email: 'Email', password: 'Senha', confirm: 'Confirmar senha',
          lightTheme: 'Usar tema claro', darkTheme: 'Usar tema escuro',
          showPassword: 'Mostrar senha', hidePassword: 'Ocultar senha', keepSignedIn: 'Manter logado',
          loginBtn: 'Entrar', registerBtn: 'Criar conta', processing: 'Processando...',
          forgotPassword: 'Esqueci minha senha', resetSending: 'Enviando...',
          resetSent: 'Se existir uma conta com esse e-mail, enviaremos as instru\u00e7\u00f5es de recupera\u00e7\u00e3o.',
          resetEmailRequired: 'Digite seu e-mail para recuperar a senha.',
          tabLogin: 'Entrar', tabRegister: 'Criar conta', name: 'Seu nome *', birthTitle: 'Data de nascimento *',
          genderPlaceholder: 'G\u00eanero *', choose: 'Selecionar', close: 'Fechar', weightPlaceholder: 'Peso (kg)', heightPlaceholder: 'Altura (cm)',
          male: 'Masculino', female: 'Feminino', errPrefix: 'Erro: ',
          errCredentials: 'Email ou senha incorretos.', errPassword: 'Senha incorreta.',
          errTooMany: 'Muitas tentativas. Tente novamente mais tarde.',
          errExists: 'Este email j\u00e1 tem uma conta. Entre.', errWeak: 'A senha deve ter pelo menos 12 caracteres.',
          errInvalid: 'Email inv\u00e1lido.', errMatch: 'As senhas n\u00e3o coincidem.', errShort: 'A senha deve ter pelo menos 12 caracteres.',
          errOnboardingSave: 'A conta foi criada, mas n\u00e3o foi poss\u00edvel salvar o perfil. Verifique a conex\u00e3o e tente novamente.', retryRegistration: 'Tentar salvar novamente',
          errName: 'O nome \u00e9 obrigat\u00f3rio.', errBirth: 'A data de nascimento \u00e9 obrigat\u00f3ria e deve ser v\u00e1lida.',
          errGender: 'O g\u00eanero \u00e9 obrigat\u00f3rio.'
        },
        en: {
          title: 'Trofia', login: 'Sign in', register: 'Create account',
          subtitle: 'Track your daily nutrition and reach your goals.',
          email: 'Email', password: 'Password', confirm: 'Confirm password',
          lightTheme: 'Use light theme', darkTheme: 'Use dark theme',
          showPassword: 'Show password', hidePassword: 'Hide password', keepSignedIn: 'Keep me signed in',
          loginBtn: 'Sign in', registerBtn: 'Create account', processing: 'Processing...',
          forgotPassword: 'Forgot password?', resetSending: 'Sending...',
          resetSent: 'If an account exists for this email, password recovery instructions will be sent.',
          resetEmailRequired: 'Enter your email to recover your password.',
          tabLogin: 'Sign in', tabRegister: 'Create account', name: 'Your name *', birthTitle: 'Date of birth *',
          genderPlaceholder: 'Gender *', choose: 'Select', close: 'Close', weightPlaceholder: 'Weight (kg)', heightPlaceholder: 'Height (cm)',
          male: 'Male', female: 'Female', errPrefix: 'Error: ',
          errCredentials: 'Incorrect email or password.', errPassword: 'Incorrect password.',
          errTooMany: 'Too many attempts. Try again later.', errExists: 'This email already has an account. Sign in instead.',
          errWeak: 'Password must be at least 12 characters.', errInvalid: 'Invalid email.', errMatch: "Passwords don't match.",
          errShort: 'Password must be at least 12 characters.', errOnboardingSave: 'Your account was created, but the profile could not be saved. Check your connection and try again.', retryRegistration: 'Try saving again', errName: 'Name is required.',
          errBirth: 'Date of birth is required and must be valid.', errGender: 'Gender is required.'
        },
        es: {
          title: 'Trofia', login: 'Iniciar sesi\u00f3n', register: 'Crear cuenta',
          subtitle: 'Registra tu nutrici\u00f3n diaria y avanza hacia tus objetivos.',
          email: 'Email', password: 'Contrase\u00f1a', confirm: 'Confirmar contrase\u00f1a',
          lightTheme: 'Usar tema claro', darkTheme: 'Usar tema oscuro',
          showPassword: 'Mostrar contrase\u00f1a', hidePassword: 'Ocultar contrase\u00f1a', keepSignedIn: 'Mantener la sesi\u00f3n iniciada',
          loginBtn: 'Entrar', registerBtn: 'Crear cuenta', processing: 'Procesando...',
          forgotPassword: 'Olvid\u00e9 mi contrase\u00f1a', resetSending: 'Enviando...',
          resetSent: 'Si existe una cuenta con este email, enviaremos las instrucciones de recuperaci\u00f3n.',
          resetEmailRequired: 'Escribe tu email para recuperar la contrase\u00f1a.',
          tabLogin: 'Entrar', tabRegister: 'Crear cuenta', name: 'Tu nombre *', birthTitle: 'Fecha de nacimiento *',
          genderPlaceholder: 'G\u00e9nero *', choose: 'Seleccionar', close: 'Cerrar', weightPlaceholder: 'Peso (kg)', heightPlaceholder: 'Altura (cm)',
          male: 'Masculino', female: 'Femenino', errPrefix: 'Error: ',
          errCredentials: 'Email o contrase\u00f1a incorrectos.', errPassword: 'Contrase\u00f1a incorrecta.',
          errTooMany: 'Demasiados intentos. Int\u00e9ntalo m\u00e1s tarde.', errExists: 'Este email ya tiene una cuenta. Inicia sesi\u00f3n.',
          errWeak: 'La contrase\u00f1a debe tener al menos 12 caracteres.', errInvalid: 'Email inv\u00e1lido.', errMatch: 'Las contrase\u00f1as no coinciden.',
          errShort: 'La contrase\u00f1a debe tener al menos 12 caracteres.', errOnboardingSave: 'La cuenta se cre\u00f3, pero no se pudo guardar el perfil. Comprueba la conexi\u00f3n e int\u00e9ntalo de nuevo.', retryRegistration: 'Intentar guardar de nuevo', errName: 'El nombre es obligatorio.',
          errBirth: 'La fecha de nacimiento es obligatoria y debe ser v\u00e1lida.', errGender: 'El g\u00e9nero es obligatorio.'
        }
      };
      const S = loginCopy[normalizedLoginLang] || loginCopy.pt;
      const progressiveCopy = {
        pt: {
          continue:'Continuar', back:'Voltar', finish:'Criar conta', step:'Etapa', of:'de',
          intro:'Vamos configurar seu perfil nutricional', why:'Usamos apenas os dados necessários para calcular suas metas.',
          nameTitle:'Como podemos chamar você?', nameText:'Seu nome personaliza a experiência e identifica seu perfil.',
          birthTitle:'Qual é sua data de nascimento?', birthText:'A idade participa do cálculo das necessidades energéticas.',
          genderTitle:'Qual opção o cálculo deve usar?', genderText:'A fórmula nutricional atual utiliza uma destas duas opções.',
          measuresTitle:'Quais são suas medidas atuais?', measuresText:'Peso e altura são necessários para estimar suas metas iniciais.',
          activityTitle:'Como é sua rotina de atividade?', activityText:'Escolha a opção que melhor representa uma semana comum.',
          goalTitle:'Qual é seu objetivo principal?', goalText:'Você poderá ajustar esse objetivo mais tarde nas configurações.',
          reviewTitle:'Revise seu perfil', reviewText:'Confirme os dados antes de criar a conta.',
          activity:'Nível de atividade *', goal:'Objetivo *', maintenance:'Manter o peso', maintenanceDesc:'Manter peso e composição atuais',
          loss:'Perder peso', lossDesc:'Reduzir o peso gradualmente', gain:'Ganhar peso', gainDesc:'Aumentar o peso gradualmente',
          kgLoss:'Quantos kg deseja perder?', kgGain:'Quantos kg deseja ganhar?', weeks:'Em quantas semanas?',
          errMeasures:'Informe peso e altura dentro dos limites indicados.', errActivity:'Selecione seu nível de atividade.', errGoal:'Complete um objetivo válido.',
          account:'Conta', editAccount:'Os dados de acesso serão usados somente ao finalizar a revisão.',
          reviewEmail:'Email', reviewName:'Nome', reviewBirth:'Nascimento', reviewGender:'Opção de cálculo', reviewMeasures:'Medidas', reviewActivity:'Atividade', reviewGoal:'Objetivo'
        },
        en: {
          continue:'Continue', back:'Back', finish:'Create account', step:'Step', of:'of',
          intro:'Let\'s set up your nutrition profile', why:'We only use the details needed to calculate your targets.',
          nameTitle:'What should we call you?', nameText:'Your name personalizes the experience and identifies your profile.',
          birthTitle:'What is your date of birth?', birthText:'Age is part of the energy-needs calculation.',
          genderTitle:'Which option should the calculation use?', genderText:'The current nutrition formula uses one of these two options.',
          measuresTitle:'What are your current measurements?', measuresText:'Weight and height are needed to estimate your initial targets.',
          activityTitle:'What is your activity routine?', activityText:'Choose the option that best represents a typical week.',
          goalTitle:'What is your main goal?', goalText:'You can adjust this goal later in settings.',
          reviewTitle:'Review your profile', reviewText:'Confirm the details before creating your account.',
          activity:'Activity level *', goal:'Goal *', maintenance:'Maintain weight', maintenanceDesc:'Maintain your current weight and body composition',
          loss:'Lose weight', lossDesc:'Reduce weight gradually', gain:'Gain weight', gainDesc:'Increase weight gradually',
          kgLoss:'How many kg do you want to lose?', kgGain:'How many kg do you want to gain?', weeks:'In how many weeks?',
          errMeasures:'Enter weight and height within the indicated limits.', errActivity:'Select your activity level.', errGoal:'Complete a valid goal.',
          account:'Account', editAccount:'Your sign-in details are only used after you finish the review.',
          reviewEmail:'Email', reviewName:'Name', reviewBirth:'Birth date', reviewGender:'Calculation option', reviewMeasures:'Measurements', reviewActivity:'Activity', reviewGoal:'Goal'
        },
        es: {
          continue:'Continuar', back:'Volver', finish:'Crear cuenta', step:'Paso', of:'de',
          intro:'Configuremos tu perfil nutricional', why:'Usamos solo los datos necesarios para calcular tus objetivos.',
          nameTitle:'¿Cómo podemos llamarte?', nameText:'Tu nombre personaliza la experiencia e identifica tu perfil.',
          birthTitle:'¿Cuál es tu fecha de nacimiento?', birthText:'La edad forma parte del cálculo de las necesidades energéticas.',
          genderTitle:'¿Qué opción debe usar el cálculo?', genderText:'La fórmula nutricional actual utiliza una de estas dos opciones.',
          measuresTitle:'¿Cuáles son tus medidas actuales?', measuresText:'El peso y la altura son necesarios para estimar tus objetivos iniciales.',
          activityTitle:'¿Cómo es tu rutina de actividad?', activityText:'Elige la opción que mejor represente una semana habitual.',
          goalTitle:'¿Cuál es tu objetivo principal?', goalText:'Podrás ajustar este objetivo más tarde en la configuración.',
          reviewTitle:'Revisa tu perfil', reviewText:'Confirma los datos antes de crear la cuenta.',
          activity:'Nivel de actividad *', goal:'Objetivo *', maintenance:'Mantener el peso', maintenanceDesc:'Mantener el peso y la composición actuales',
          loss:'Perder peso', lossDesc:'Reducir el peso gradualmente', gain:'Ganar peso', gainDesc:'Aumentar el peso gradualmente',
          kgLoss:'¿Cuántos kg quieres perder?', kgGain:'¿Cuántos kg quieres ganar?', weeks:'¿En cuántas semanas?',
          errMeasures:'Indica peso y altura dentro de los límites señalados.', errActivity:'Selecciona tu nivel de actividad.', errGoal:'Completa un objetivo válido.',
          account:'Cuenta', editAccount:'Los datos de acceso se usarán solo al finalizar la revisión.',
          reviewEmail:'Email', reviewName:'Nombre', reviewBirth:'Nacimiento', reviewGender:'Opción de cálculo', reviewMeasures:'Medidas', reviewActivity:'Actividad', reviewGoal:'Objetivo'
        }
      };
      const P = progressiveCopy[normalizedLoginLang] || progressiveCopy.pt;
      const dateCopy = normalizedLoginLang === 'en'
        ? {title:'Choose date of birth',previousMonth:'Previous month',nextMonth:'Next month',editMonthYear:'Choose month and year',previousYear:'Previous year',nextYear:'Next year',editYear:'Type year',showDays:'Show days',cancel:'Cancel',confirm:'Confirm',close:'Back',backspace:'Delete digit',invalidYear:'Enter a year from 1900 to today.'}
        : normalizedLoginLang === 'es'
          ? {title:'Elegir fecha de nacimiento',previousMonth:'Mes anterior',nextMonth:'Mes siguiente',editMonthYear:'Elegir mes y a\u00f1o',previousYear:'A\u00f1o anterior',nextYear:'A\u00f1o siguiente',editYear:'Escribir a\u00f1o',showDays:'Mostrar d\u00edas',cancel:'Cancelar',confirm:'Confirmar',close:'Volver',backspace:'Borrar d\u00edgito',invalidYear:'Introduce un a\u00f1o entre 1900 y hoy.'}
          : {title:'Escolher data de nascimento',previousMonth:'M\u00eas anterior',nextMonth:'Pr\u00f3ximo m\u00eas',editMonthYear:'Escolher m\u00eas e ano',previousYear:'Ano anterior',nextYear:'Pr\u00f3ximo ano',editYear:'Digitar ano',showDays:'Mostrar dias',cancel:'Cancelar',confirm:'Confirmar',close:'Voltar',backspace:'Apagar d\u00edgito',invalidYear:'Digite um ano entre 1900 e hoje.'};
      const dateLocale = normalizedLoginLang === 'en' ? 'en-US' : normalizedLoginLang === 'es' ? 'es-ES' : 'pt-BR';

      function toggleLoginDark() {
        setLoginDark(d => {
          const next = !d;
          const savedPreference = savePreferredDarkMode(next);
          if (typeof onThemePreferenceChange === 'function') onThemePreferenceChange(savedPreference);
          return next;
        });
      }

      function setLoginLanguage(nextLang) {
        const normalized = normalizeLanguage(nextLang);
        localStorage.setItem('appLang', normalized);
        setLoginLang(normalized);
      }

      function friendlyError(msg) {
        const raw = String(msg || '');
        if (raw.includes('EMAIL_NOT_FOUND') || raw.includes('INVALID_LOGIN_CREDENTIALS') || raw.includes('INVALID_EMAIL')) return S.errCredentials;
        if (raw.includes('WRONG_PASSWORD')) return S.errPassword;
        if (raw.includes('TOO_MANY_ATTEMPTS')) return S.errTooMany;
        if (raw.includes('EMAIL_EXISTS')) return S.errExists;
        if (raw.includes('WEAK_PASSWORD')) return S.errWeak;
        return S.errPrefix + raw;
      }

      const activityOptions = Object.entries(ACTIVITY_LEVELS).map(([value, data]) => ({
        value,
        label: pickLang(normalizedLoginLang, data.pt, data.en, data.es),
        description: pickLang(normalizedLoginLang, data.descPt, data.descEn, data.descEs)
      }));
      const goalOptions = [
        {value:'maintenance', label:P.maintenance, description:P.maintenanceDesc},
        {value:'loss', label:P.loss, description:P.lossDesc},
        {value:'gain', label:P.gain, description:P.gainDesc}
      ];

      function validMeasures() {
        const weight = Number(regWeight);
        const height = Number(regHeight);
        return Number.isFinite(weight) && weight >= 30 && weight <= 300 &&
          Number.isFinite(height) && height >= 100 && height <= 250;
      }

      function validateRegistrationStep(step) {
        if (step === 0 && !regName.trim()) return S.errName;
        if (step === 1 && !isValidBirthDate(regBirthDate)) return S.errBirth;
        if (step === 2 && !isValidGender(regGender)) return S.errGender;
        if (step === 3 && !validMeasures()) return P.errMeasures;
        if (step === 4 && !Object.prototype.hasOwnProperty.call(ACTIVITY_LEVELS, regActivityLevel)) return P.errActivity;
        if (step === 5 && !isValidGoalProfile({
          birthDate:regBirthDate,
          gender:regGender,
          activityLevel:regActivityLevel,
          goalType:regGoalType,
          goalKg:regGoalType === 'maintenance' ? '' : regGoalKg,
          goalWeeks:regGoalType === 'maintenance' ? '' : regGoalWeeks
        })) return P.errGoal;
        return '';
      }

      function advanceRegistration() {
        const validationError = validateRegistrationStep(registrationStep);
        if (validationError) { setError(validationError); return false; }
        setError('');
        setRegistrationStep(step => Math.min(6, step + 1));
        return true;
      }

      async function openVerification(address, name) {
        let result = 'accepted';
        try {
          await fbSendVerificationEmail();
        } catch (error) {
          result = /too-many-requests|TOO_MANY_ATTEMPTS_TRY_LATER/.test(error?.code || error?.message)
            ? 'limited' : 'error';
        }
        onPendingVerification(address, name, result);
      }

      async function handleSubmit(e) {
        e.preventDefault();
        if (submitting.current) return;
        setError('');
        setResetMessage('');
        if (mode === 'register' && registrationStep === -1) {
          if (password !== password2) { setError(S.errMatch); return; }
          if (password.length < 12) { setError(S.errShort); return; }
          setRegistrationStep(0);
          return;
        }
        if (mode === 'register' && registrationStep < 6 && !registrationCheckpoint) {
          advanceRegistration();
          return;
        }
        submitting.current = true;
        setLoading(true);
        let registrationStage = null;
        try {
          if (mode === 'login') {
            sessionStorage.removeItem(NEW_ACCOUNT_SESSION_KEY);
            await fbSignIn(email, password, {remember: isNativePlatform() || keepSignedIn});
            const verified = await fbCheckEmailVerified();
            if (!verified) { await openVerification(email.trim()); return; }
            onLogin(false);
          } else {
            const validationError = [0,1,2,3,4,5].map(validateRegistrationStep).find(Boolean);
            if (validationError) { setError(validationError); setLoading(false); return; }
            const checkpoint = registrationCheckpoint || {
              email: String(email || '').trim(),
              name: regName.trim(),
              birthDate: regBirthDate,
              gender: regGender,
              weight: regWeight,
              height: regHeight,
              activityLevel: regActivityLevel,
              goalType: regGoalType,
              goalKg: regGoalType === 'maintenance' ? '' : regGoalKg,
              goalWeeks: regGoalType === 'maintenance' ? '' : regGoalWeeks,
              language: normalizedLoginLang,
              entryId: Date.now().toString(),
              today: localToday(new Date())
            };
            registrationStage = 'attestation';
            await authService.prepareRegistration?.();
            if (!registrationCheckpoint) {
              registrationStage = 'create';
              const credential = await fbSignUp(checkpoint.email, password, {remember: isNativePlatform()});
              checkpoint.uid = credential?.user?.uid;
              setRegistrationCheckpoint(checkpoint);
            }
            if (checkpoint.uid && authService.currentUid && authService.currentUid() !== checkpoint.uid) {
              setLoading(false);
              setError(pickLang(normalizedLoginLang, 'Entre novamente com a conta criada para concluir o cadastro.', 'Sign back in with the account you created to finish setup.', 'Vuelve a iniciar sesión con la cuenta creada para terminar el registro.'));
              return;
            }
            registrationStage = 'profile';
            sessionStorage.setItem(NEW_ACCOUNT_SESSION_KEY, 'true');
            localStorage.setItem('fb_email', checkpoint.email);
            await fbUpdateProfile(checkpoint.name);
            if (checkpoint.weight || checkpoint.height) {
              const entry = {
                id: checkpoint.entryId,
                date: checkpoint.today,
                weight: checkpoint.weight ? parseFloat(checkpoint.weight) : null,
                height: checkpoint.height ? parseFloat(checkpoint.height) : null
              };
              await fbSet('weightHistory', JSON.stringify([entry]));
            }
            await fbSet('userName', checkpoint.name);
            await fbSet('birthDate', checkpoint.birthDate);
            await fbSet('gender', checkpoint.gender);
            await fbSet('activityLevel', checkpoint.activityLevel);
            await fbSet('goalType', checkpoint.goalType);
            await fbSet('goalKg', checkpoint.goalKg);
            await fbSet('goalWeeks', checkpoint.goalWeeks);
            await fbSet('language', checkpoint.language);
            setRegistrationCheckpoint(null);
            await openVerification(checkpoint.email, checkpoint.name);
          }
        } catch(err) {
          setError(registrationStage === 'attestation'
            ? pickLang(normalizedLoginLang, 'Não foi possível validar o aplicativo. Verifique a conexão e tente novamente.', 'Could not verify the app. Check your connection and try again.', 'No se pudo validar la aplicación. Comprueba la conexión e inténtalo de nuevo.')
            : registrationStage === 'profile' ? S.errOnboardingSave : friendlyError(err.message));
        } finally {
          submitting.current = false;
        }
        setLoading(false);
      }

      /**
       * Sends a Firebase password reset request without exposing whether the email
       * exists. Reads the current email input and writes a local status message.
       */
      async function handlePasswordReset() {
        const cleanEmail = String(email || '').trim();
        setError('');
        setResetMessage('');
        if (!cleanEmail) { setError(S.resetEmailRequired); return; }
        setResetLoading(true);
        try {
          await fbSendPasswordResetEmail(cleanEmail);
          setResetMessage(S.resetSent);
        } catch (err) {
          if (String(err.message || '').includes('EMAIL_NOT_FOUND')) setResetMessage(S.resetSent);
          else setError(friendlyError(err.message));
        } finally {
          setResetLoading(false);
        }
      }

      function switchMode(m) {
        if (registrationCheckpoint) return;
        setMode(m);
        setError('');
        setResetMessage('');
        setPassword('');
        setPassword2('');
        setPasswordVisible(false);
        setPassword2Visible(false);
        setRegistrationStep(-1);
      }

      const inp = {width:'100%',background:'var(--input)',border:'1px solid var(--border2)',color:'var(--text)',padding:'12px 14px',borderRadius:8,fontSize:15,fontFamily:'inherit',boxSizing:'border-box',outline:'none',marginBottom:12};
      function renderPasswordInput({value, onChange, placeholder, visible, onToggle, autoComplete, marginBottom, testId, disabled = false}) {
        const visibilityLabel = visible ? S.hidePassword : S.showPassword;
        return React.createElement('div', {style:{position:'relative',marginBottom}},
          React.createElement('input', {
            type:visible?'text':'password', value, onChange, placeholder, required:true, disabled,
            style:{...inp,marginBottom:0,paddingRight:48}, autoComplete
          }),
          React.createElement('button', {
            type:'button', onClick:onToggle, disabled, 'aria-label':visibilityLabel, title:visibilityLabel,
            'aria-pressed':visible, 'data-testid':testId,
            style:{position:'absolute',right:3,top:3,bottom:3,width:40,display:'flex',alignItems:'center',justifyContent:'center',background:'transparent',border:'none',color:'var(--muted)',borderRadius:6,cursor:'pointer',padding:0}
          }, React.createElement('svg', {
            width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true'
          },
            React.createElement('path', {d:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z'}),
            React.createElement('circle', {cx:12,cy:12,r:3}),
            visible ? React.createElement('path', {d:'M4 4l16 16'}) : null
          ))
        );
      }
      const tabStyle = active => ({flex:1,padding:'10px',background:'none',border:'none',borderBottom:active?'2px solid var(--btn-ok-text,#4a9a4a)':'2px solid var(--border2)',color:active?'var(--btn-ok-text,#4a9a4a)':'var(--muted)',fontSize:11,letterSpacing:1,textTransform:'uppercase',cursor:'pointer',fontFamily:'inherit',transition:'all 0.2s'});
      const loginTheme = loginDark
        ? {'--bg':'#111','--surface':'#161616','--input':'#1e1e1e','--border2':'#2a2a2a','--text':'#e8e0d5','--text3':'#c9bfb0','--muted':'#8a8a8a','--btn-ok':'#1e2e1e','--btn-ok-border':'#3a5a3a','--btn-ok-text':'#7ec87e','--btn-info':'#1a1e2a','--btn-info-border':'#3a3a6a','--btn-info-text':'#8a9ec8','--btn-inactive':'#191919','--btn-warn-text':'#c87e7e'}
        : {'--bg':'#f2f1ed','--surface':'#ffffff','--input':'#f5f3ef','--border2':'#b8b4ac','--text':'#252220','--text3':'#3a3733','--muted':'#6a6662','--btn-ok':'#e8f4e8','--btn-ok-border':'#a8cfa8','--btn-ok-text':'#2a6a2a','--btn-info':'#e8eaf4','--btn-info-border':'#a8aed0','--btn-info-text':'#3a4a8a','--btn-inactive':'#ede9e3','--btn-warn-text':'#8a2a2a'};
      const loginVars = Object.assign({position:'fixed',inset:0,background:loginDark?'#111':'#f2f1ed',display:'flex',alignItems:'center',justifyContent:'center',padding:24,zIndex:99999,overflowY:'auto'}, loginTheme);
      const stepTitleStyle = {fontSize:24,lineHeight:1.2,color:'var(--text)',margin:'0 0 8px',fontWeight:650};
      const stepTextStyle = {fontSize:13,lineHeight:1.55,color:'var(--muted)',margin:'0 0 22px'};
      const labelStyle = {display:'block',fontSize:12,color:'var(--muted)',marginBottom:6};
      const reviewRows = [
        [P.reviewEmail, String(email || '').trim()],
        [P.reviewName, regName.trim()],
        [P.reviewBirth, regBirthDate],
        [P.reviewGender, regGender === 'male' ? S.male : S.female],
        [P.reviewMeasures, `${regWeight} kg · ${regHeight} cm`],
        [P.reviewActivity, activityOptions.find(option => option.value === regActivityLevel)?.label || ''],
        [P.reviewGoal, goalOptions.find(option => option.value === regGoalType)?.label || '']
      ];

      function renderRegistrationProgress() {
        if (registrationStep < 0) return null;
        return React.createElement('div', {'data-registration-progress':'true',style:{marginBottom:24}},
          React.createElement('div', {style:{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--muted)',marginBottom:8}},
            React.createElement('span', null, `${P.step} ${registrationStep + 1} ${P.of} 7`),
            React.createElement('span', null, `${Math.round(((registrationStep + 1) / 7) * 100)}%`)
          ),
          React.createElement('div', {style:{height:5,borderRadius:999,background:'var(--border2)',overflow:'hidden'}},
            React.createElement('div', {style:{height:'100%',width:`${((registrationStep + 1) / 7) * 100}%`,borderRadius:999,background:'var(--btn-ok-text)',transition:'width 260ms ease'}})
          )
        );
      }

      function renderRegistrationStep() {
        if (registrationStep === 0) return React.createElement('div', {className:'registration-step',key:'registration-name'},
          React.createElement('h2', {style:stepTitleStyle}, P.nameTitle),
          React.createElement('p', {style:stepTextStyle}, P.nameText),
          React.createElement('input', {type:'text',value:regName,onChange:e=>setRegName(e.target.value),placeholder:S.name,disabled:Boolean(registrationCheckpoint),style:{...inp,marginBottom:4},autoComplete:'name',autoFocus:true})
        );
        if (registrationStep === 1) return React.createElement('div', {className:'registration-step',key:'registration-birth'},
          React.createElement('h2', {style:stepTitleStyle}, P.birthTitle),
          React.createElement('p', {style:stepTextStyle}, P.birthText),
          React.createElement(DateField, {id:'registration-birth-date',label:S.birthTitle,value:regBirthDate,onChange:setRegBirthDate,disabled:Boolean(registrationCheckpoint),min:'1900-01-01',max:localToday(new Date()),locale:dateLocale,initialViewYear:new Date().getFullYear()-18,strings:dateCopy,style:{marginBottom:4}})
        );
        if (registrationStep === 2) return React.createElement('div', {className:'registration-step',key:'registration-gender'},
          React.createElement('h2', {style:stepTitleStyle}, P.genderTitle),
          React.createElement('p', {style:stepTextStyle}, P.genderText),
          React.createElement(ChoiceField, {id:'registration-gender',label:S.genderPlaceholder,value:regGender,onChange:setRegGender,placeholder:S.choose,closeLabel:S.close,required:true,disabled:Boolean(registrationCheckpoint),options:[{value:'male',label:S.male},{value:'female',label:S.female}],style:{marginBottom:4}})
        );
        if (registrationStep === 3) return React.createElement('div', {className:'registration-step',key:'registration-measures'},
          React.createElement('h2', {style:stepTitleStyle}, P.measuresTitle),
          React.createElement('p', {style:stepTextStyle}, P.measuresText),
          React.createElement('div', {style:{display:'flex',gap:8}},
            React.createElement('input', {type:'number',value:regWeight,onChange:e=>setRegWeight(e.target.value),placeholder:S.weightPlaceholder,min:30,max:300,step:0.1,disabled:Boolean(registrationCheckpoint),style:{...inp,flex:1}}),
            React.createElement('input', {type:'number',value:regHeight,onChange:e=>setRegHeight(e.target.value),placeholder:S.heightPlaceholder,min:100,max:250,step:0.1,disabled:Boolean(registrationCheckpoint),style:{...inp,flex:1}})
          )
        );
        if (registrationStep === 4) return React.createElement('div', {className:'registration-step',key:'registration-activity'},
          React.createElement('h2', {style:stepTitleStyle}, P.activityTitle),
          React.createElement('p', {style:stepTextStyle}, P.activityText),
          React.createElement(ChoiceField, {id:'registration-activity',label:P.activity,value:regActivityLevel,onChange:setRegActivityLevel,placeholder:S.choose,closeLabel:S.close,required:true,disabled:Boolean(registrationCheckpoint),options:activityOptions,style:{marginBottom:4}})
        );
        if (registrationStep === 5) return React.createElement('div', {className:'registration-step',key:'registration-goal'},
          React.createElement('h2', {style:stepTitleStyle}, P.goalTitle),
          React.createElement('p', {style:stepTextStyle}, P.goalText),
          React.createElement(ChoiceField, {id:'registration-goal',label:P.goal,value:regGoalType,onChange:setRegGoalType,placeholder:S.choose,closeLabel:S.close,required:true,disabled:Boolean(registrationCheckpoint),options:goalOptions,style:{marginBottom:12}}),
          (regGoalType === 'loss' || regGoalType === 'gain') && React.createElement(React.Fragment, null,
            React.createElement('label', {style:labelStyle}, regGoalType === 'loss' ? P.kgLoss : P.kgGain),
            React.createElement('input', {type:'number',min:'0.1',step:'0.1',value:regGoalKg,onChange:e=>setRegGoalKg(e.target.value),disabled:Boolean(registrationCheckpoint),style:inp}),
            React.createElement('label', {style:labelStyle}, P.weeks),
            React.createElement('input', {type:'number',min:'1',step:'1',value:regGoalWeeks,onChange:e=>setRegGoalWeeks(e.target.value),disabled:Boolean(registrationCheckpoint),style:inp})
          )
        );
        return React.createElement('div', {className:'registration-step',key:'registration-review','data-registration-review':'true'},
          React.createElement('h2', {style:stepTitleStyle}, P.reviewTitle),
          React.createElement('p', {style:stepTextStyle}, P.reviewText),
          React.createElement('div', {style:{display:'grid',gap:8,marginBottom:8}}, reviewRows.map(([label,value]) => React.createElement('div', {key:label,style:{display:'flex',justifyContent:'space-between',gap:16,padding:'10px 12px',borderRadius:10,background:'var(--input)',border:'1px solid var(--border2)'}},
            React.createElement('span', {style:{fontSize:12,color:'var(--muted)'}}, label),
            React.createElement('strong', {style:{fontSize:13,color:'var(--text)',textAlign:'right',fontWeight:600}}, value)
          )))
        );
      }

      return React.createElement('div', {'data-safe-area-dialog':'24', style: loginVars},
        React.createElement('div', {style:{width:'100%',maxWidth:380,marginBlock:'auto'}},
          React.createElement('div', {style:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginBottom:16}},
            React.createElement('button', {onClick:toggleLoginDark,'aria-label':loginDark?S.lightTheme:S.darkTheme,style:{background:'none',border:'1px solid var(--border2)',color:'var(--muted)',borderRadius:6,padding:'5px 10px',fontSize:13,cursor:'pointer',fontFamily:'inherit'}}, loginDark ? '\u2600' : '\u263e'),
            React.createElement('div', {style:{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}},
              LANGUAGE_OPTIONS.map(option => React.createElement('button', {
                key: option.code,
                onClick:()=>setLoginLanguage(option.code),
                style:{background:option.code===normalizedLoginLang?'var(--btn-info)':'none',border:'1px solid var(--border2)',color:option.code===normalizedLoginLang?'var(--btn-info-text)':'var(--muted)',borderRadius:6,padding:'5px 8px',fontSize:11,cursor:'pointer',fontFamily:'inherit'}
              }, option.flag + ' ' + option.short))
            )
          ),
          React.createElement('div', {style:{textAlign:'center',marginBottom:32}},
            React.createElement('div', {className:'trofia-wordmark trofia-login-brand'}, S.title),
            React.createElement('div', {style:{fontSize:22,color:'var(--text3)',fontWeight:400,marginBottom:8}}, mode === 'login' ? S.login : registrationStep < 0 ? S.register : P.intro),
            React.createElement('p', {style:{fontSize:13,color:'var(--muted)',margin:0,lineHeight:1.5}}, mode === 'login' ? S.subtitle : registrationStep < 0 ? P.editAccount : P.why)
          ),
          registrationStep < 0 && React.createElement('div', {style:{display:'flex',marginBottom:28,borderBottom:'2px solid var(--border2)'}},
            React.createElement('button', {onClick:()=>switchMode('login'), disabled:Boolean(registrationCheckpoint), style:tabStyle(mode==='login')}, S.tabLogin),
            React.createElement('button', {onClick:()=>switchMode('register'), disabled:Boolean(registrationCheckpoint), style:tabStyle(mode==='register')}, S.tabRegister)
          ),
          renderRegistrationProgress(),
          React.createElement('form', {'data-registration-step':mode === 'register' ? String(registrationStep) : undefined,onSubmit:handleSubmit},
            (mode === 'login' || registrationStep < 0) && React.createElement('input', {type:'email',value:email,onChange:e=>setEmail(e.target.value),placeholder:S.email,required:true,disabled:Boolean(registrationCheckpoint),style:inp,autoComplete:'email'}),
            (mode === 'login' || registrationStep < 0) && renderPasswordInput({value:password,onChange:e=>setPassword(e.target.value),placeholder:S.password,visible:passwordVisible,onToggle:()=>setPasswordVisible(visible=>!visible),autoComplete:mode==='login'?'current-password':'new-password',marginBottom:mode==='register'?12:error?8:10,testId:'password-visibility',disabled:Boolean(registrationCheckpoint)}),
            mode === 'login' && !isNativePlatform() && React.createElement('label', {style:{display:'flex',alignItems:'center',gap:8,color:'var(--text3)',fontSize:12,margin:'0 2px 12px',cursor:'pointer'}},
              React.createElement('input', {type:'checkbox',checked:keepSignedIn,onChange:e=>setKeepSignedIn(Boolean(e.target.checked)),'aria-label':S.keepSignedIn}),
              S.keepSignedIn
            ),
            mode === 'login' && React.createElement('button', {type:'button',onClick:handlePasswordReset,disabled:resetLoading || loading,style:{width:'100%',background:'none',border:'none',color:'var(--btn-info-text)',cursor:(resetLoading||loading)?'default':'pointer',fontSize:12,fontFamily:'inherit',textAlign:'right',padding:'0 2px 14px',opacity:(resetLoading||loading)?0.65:1}}, resetLoading ? S.resetSending : S.forgotPassword),
            mode === 'register' && registrationStep < 0 && renderPasswordInput({value:password2,onChange:e=>setPassword2(e.target.value),placeholder:S.confirm,visible:password2Visible,onToggle:()=>setPassword2Visible(visible=>!visible),autoComplete:'new-password',marginBottom:12,testId:'password-confirmation-visibility',disabled:Boolean(registrationCheckpoint)}),
            mode === 'register' && registrationStep >= 0 && renderRegistrationStep(),
            error && React.createElement('div', {style:{color:'#c87e7e',fontSize:12,marginBottom:16,padding:'8px 12px',background:'rgba(200,80,80,0.1)',borderRadius:6,border:'1px solid rgba(200,80,80,0.2)'}}, error),
            resetMessage && React.createElement('div', {style:{color:'var(--btn-ok-text)',fontSize:12,marginBottom:16,padding:'8px 12px',background:'rgba(80,160,80,0.1)',borderRadius:6,border:'1px solid var(--btn-ok-border)',lineHeight:1.4}}, resetMessage),
            React.createElement('div', {style:{display:'flex',gap:10,marginTop:registrationStep >= 0 ? 20 : 0}},
              mode === 'register' && registrationStep >= 0 && !registrationCheckpoint && React.createElement('button', {type:'button','data-registration-back':'true',onClick:()=>{setError('');setRegistrationStep(step=>Math.max(-1,step-1));},style:{minWidth:96,background:'transparent',border:'1px solid var(--border2)',color:'var(--text3)',padding:'13px',borderRadius:8,fontSize:12,cursor:'pointer',fontFamily:'inherit'}}, P.back),
              React.createElement('button', {type:'submit',disabled:loading,style:{flex:1,width:'100%',background:loading?'var(--btn-inactive)':mode==='login'?'var(--btn-ok)':'var(--btn-info)',border:'1px solid ' + (mode==='login'?'var(--btn-ok-border)':'var(--btn-info-border)'),color:loading?'var(--muted)':mode==='login'?'var(--btn-ok-text)':'var(--btn-info-text)',padding:'13px',borderRadius:8,fontSize:12,letterSpacing:1,textTransform:'uppercase',cursor:loading?'default':'pointer',fontFamily:'inherit',transition:'all 0.2s'}}, loading ? S.processing : mode==='login' ? S.loginBtn : registrationCheckpoint ? S.retryRegistration : registrationStep === 6 ? P.finish : P.continue)
            )
          ),
          mode === 'login' && typeof window !== 'undefined' && window.TrofiaShortcutHost?.access(React, loginLang)
        )
      );
    }

    return { LoginScreen };
  }

  return { createLoginScreen };
});
