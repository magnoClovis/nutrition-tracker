import React from 'react';
import { createPortal } from 'react-dom';
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import * as AddScreenModule from './components/add-screen.js';
import * as AppHeaderNavigationModule from './components/app-header-navigation.js';
import * as BackupModalModule from './components/backup-modal.js';
import * as BodyMetricsCharts from './components/body-metrics-charts.js';
import * as ChoiceFieldModule from './components/choice-field.js';
import * as SearchableChoiceFieldModule from './components/searchable-choice-field.js';
import * as SelectionControlsModule from './components/selection-controls.js';
import * as TemporalFieldModule from './components/temporal-field.js';
import * as DiaryScreenModule from './components/diary-screen.js';
import * as GaResultCardModule from './components/ga-result-card.js';
import * as GenericDialogModule from './components/generic-dialog.js';
import * as ImageMealScreenModule from './components/image-meal-screen.js';
import * as ImageMealAnalysisScreenModule from './components/image-meal-analysis-screen.js';
import * as LoginScreenModule from './components/login-screen.js';
import * as MealEstimateEditorModule from './components/meal-estimate-editor.js';
import * as MealResultSheetModule from './components/meal-result-sheet.js';
import * as ManualMealResultModule from './components/manual-meal-result.js';
import * as MealReviewModalModule from './components/meal-review-modal.js';
import * as MetricsScreenModule from './components/metrics-screen.js';
import * as PantryScreenModule from './components/pantry-screen.js';
import * as PrivacyPanelModule from './components/privacy-panel.js';
import * as ReleaseNotice from './components/release-notice.js';
import * as RequiredProfileModalModule from './components/required-profile-modal.js';
import * as SavedMealCardModule from './components/saved-meal-card.js';
import * as SettingsPanelModule from './components/settings-panel.js';
import * as TutorialOverlayModule from './components/tutorial-overlay.js';
import * as UiPrimitives from './components/ui-primitives.js';
import * as VerifyEmailScreenModule from './components/verify-email-screen.js';
import * as VisualUpdateNoticeModule from './components/visual-update-notice.js';
import * as WeekScreenModule from './components/week-screen.js';
import * as BarcodeScanner from './composite/barcode-scanner-runtime.js';
import * as BodyMetricsModel from './composite/body-metrics-model.js';
import * as DailyNutritionModel from './composite/daily-nutrition-model.js';
import * as DailyEntryModel from './composite/daily-entry-model.js';
import * as DailyEntryPersistence from './composite/daily-entry-persistence.js';
import * as DateUtils from './composite/date-utils.js';
import * as DiaryTicker from './composite/diary-ticker.js';
import * as DishDescriptionAI from './composite/dish-description-ai.js';
import * as EatingPatternsAI from './composite/eating-patterns-ai.js';
import * as FoodAutofillAI from './composite/food-autofill-ai.js';
import * as FoodEntry from './composite/food-entry.js';
import {
  exportFile,
  supportsNativeFileDestinations,
} from './composite/file-export-runtime.js';
import * as HistoricalGoalsModel from './composite/historical-goals-model.js';
import * as HistoryLoaders from './composite/history-loaders.js';
import * as ImageMealFlow from './composite/image-meal-flow.js';
import * as ImageMealRegistration from './composite/image-meal-registration.js';
import * as MealGA from './composite/meal-ga.js';
import * as MealEstimate from './composite/meal-estimate.js';
import * as MealReviewAI from './composite/meal-review-ai.js';
import * as MealImageCaptureRuntime from './composite/meal-image-capture-runtime.js';
import { embeddedMealCameraPreview } from './composite/embedded-camera-preview-runtime.js';
import { goalToastFeedbackRuntime } from './composite/goal-toast-feedback-runtime.js';
import * as NutritionFeedbackAI from './composite/nutrition-feedback-ai.js';
import * as PantrySuggestionsAI from './composite/pantry-suggestions-ai.js';
import * as ProfileValidation from './composite/profile-validation.js';
import * as WeekAggregator from './composite/week-aggregator.js';
import { androidAppRuntime } from './composite/android-app-runtime.js';
import { localReminderRuntime, readLocalReminderPreferences, saveLocalReminderPreferences } from './composite/local-reminders-runtime.js';
import {
  androidSystemBarsRuntime,
  observeSystemBarsTheme,
} from './composite/android-system-bars-runtime.js';
import {
  BACK_HANDLER_PRIORITY,
  createBackNavigationDispatcher,
  resolveNutritionBackAction,
  resolveTabHistoryAfterNavigation,
} from './composite/android-back-navigation.js';
import { createNutritionTrackerController } from './controller/nutrition-tracker-controller.js';
import {
  FB_KEY,
  REPORTS_ENABLED,
  REPORT_SERVER_URL,
  fbCheckEmailVerified,
  fbGetUid,
  fbIsLoggedIn,
  currentAuthUid,
  fbSignOut,
  fbToken,
  initializeFirebase,
  storage,
} from './firebase/firebase-storage.js';
import { getAppCheckToken, initializeAppCheck } from './firebase/app-check-client.js';
import {
  clearLocalAccountData,
  createAccountDeletionClient,
} from './firebase/account-deletion-client.js';
import * as AIClient from './leaf/ai-client.js';
import * as AutosaveScheduler from './leaf/autosave-scheduler.js';
import * as CalendarModel from './leaf/calendar-model.js';
import * as GoalCalculator from './leaf/goal-calculator.js';
import * as HydrationGuard from './leaf/hydration-guard.js';
import * as ImageMealClient from './leaf/image-meal-client.js';
import * as I18n from './leaf/i18n.js';
import * as MealScore from './leaf/meal-score.js';
import * as OpenFoodFacts from './leaf/open-food-facts.js';
import * as RecentMealsModel from './leaf/recent-meals-model.js';
import { resolveAuthenticatedProfileGate } from './leaf/authenticated-profile-gate.js';
import {
  readThemePreference,
  resolveThemePreference,
  saveThemePreference,
} from './leaf/theme-policy.js';

const Recharts = {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
};

// The controller deliberately keeps these factories render-scoped and resolves
// their namespaces from window. Install the explicitly imported ESM facades
// without changing that frozen controller contract.
Object.assign(globalThis, {
  AutosaveScheduler,
  BarcodeScanner,
  DishDescriptionAI,
  DailyEntryModel,
  DailyEntryPersistence,
  EatingPatternsAI,
  FoodAutofillAI,
  FoodEntry,
  HistoryLoaders,
  MealGA,
  MealReviewAI,
  MealScore,
  NutritionFeedbackAI,
  PantrySuggestionsAI,
  SavedMealCardModule,
});

const CURRENT_RELEASE = ReleaseNotice.CURRENT_RELEASE;
const APP_VERSION_LABEL = window.APP_VERSION_LABEL || CURRENT_RELEASE.label;
const MOST_RECENT_TUTORIAL_KEY = 'tutorial_most_recent_version_seen';
const CURRENT_RELEASE_ID = CURRENT_RELEASE.id;
const VISUAL_UPDATE_NOTICE_KEY = 'seenVisualUpdateNotice_0.8.1';
const NEW_ACCOUNT_ONBOARDING_SESSION_KEY = 'trofia:new-account-onboarding';
const tutorialSeenKey = type => `tutorialSeen_${type}`;
const themeServices = () => ({
  storage: localStorage,
  document,
  matchMedia: typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : null,
});
function readPreferredThemePreference() { return readThemePreference(themeServices()); }
function readPreferredDarkMode() {
  return resolveThemePreference(readPreferredThemePreference(), themeServices().matchMedia) === 'dark';
}
function savePreferredDarkMode(darkMode) {
  return saveThemePreference(darkMode ? 'dark' : 'light', themeServices());
}

function hasSeenTutorial(record) {
  return record && (record.value === true || record.value === 'true');
}

const {
  LANGUAGE_OPTIONS,
  normalizeLanguage,
  restoredLanguage,
  getLanguageOption,
  pickLang,
  getLocalizedValue,
  formatLocalizedText,
  createTextGetter,
  localeForLang,
  sortLocaleForLang,
  STRINGS,
  MEAL_KEYS,
  getMealLabelsForLanguage,
  normalizeTabKey,
} = I18n.createI18n();

const {
  rnd,
  quickQtys,
  divisor,
  portionLabel,
  formatDateDMY,
  formatDateDM,
  formatHeaderDate,
  capitalizeFirst,
  localToday,
  addCivilDays,
  differenceInCivilDays,
  lastCivilDayOfMonth,
  addDays,
} = DateUtils.createDateUtils({ normalizeLanguage, pickLang, localeForLang });

const {
  searchProducts: searchOpenFoodFactsProducts,
  getProductByBarcode: getOpenFoodFactsProductByBarcode,
  mapProductToForm: mapOpenFoodFactsProductToForm,
} = OpenFoodFacts.createOpenFoodFacts({
  fetchRequest: (...args) => window.fetch(...args),
});

const {
  callAI: requestAICompletion,
  requestFoodEstimate: requestStructuredFoodEstimate,
  requestDishEstimate: requestStructuredDishEstimate,
  requestPantrySuggestions: requestStructuredPantrySuggestions,
} = AIClient.createAIClient({
  fetchRequest: (...args) => window.fetch(...args),
  getIdToken: () => fbToken(),
  getAppCheckToken,
});
const { AIClientError } = AIClient;

const ACCOUNT_DELETION_FUNCTION_URL =
  'https://europe-southwest1-nutrition-tracker-780b3.cloudfunctions.net/requestAccountDeletion';
const accountDeletionClient = createAccountDeletionClient({
  fetchRequest: (...args) => window.fetch(...args),
  getIdToken: () => fbToken(),
  getAppCheckToken,
  sessionStorage: window.sessionStorage,
  randomUUID: () => window.crypto.randomUUID(),
  functionUrl: ACCOUNT_DELETION_FUNCTION_URL,
});
const firebaseRuntimeConfigured = Boolean(import.meta.env?.VITE_FIREBASE_WEB_APP_ID?.trim());
const ensureAppCheckInitialized = () => firebaseRuntimeConfigured
  ? Promise.resolve().then(() => initializeAppCheck())
  : Promise.resolve();
const ensureAppCheckReady = () => firebaseRuntimeConfigured
  ? ensureAppCheckInitialized().then(() => getAppCheckToken())
  : Promise.resolve(null);

const markBootstrapPhase = phase => {
  document.documentElement.dataset.bootstrapPhase = phase;
  const loading = document.getElementById('loading');
  if (loading) loading.dataset.bootstrapPhase = phase;
};

const imageMealClient = ImageMealClient.createImageMealClient({
  fetchRequest: (...args) => window.fetch(...args),
  getIdToken: () => fbToken(),
  getAppCheckToken,
});

const mealEstimateDomain = MealEstimate.createMealEstimate({
  createItemId: () => (
    typeof window.crypto?.randomUUID === 'function'
      ? window.crypto.randomUUID()
      : `image-meal-${Date.now()}-${Math.random().toString(16).slice(2)}`
  ),
});

const {
  ChoiceField,
} = ChoiceFieldModule.createChoiceField({ React });

const {
  SearchableChoiceField,
} = SearchableChoiceFieldModule.createSearchableChoiceField({
  React,
  createPortal,
  documentObject: document,
});

const {
  CheckboxField,
  SliderField,
} = SelectionControlsModule.createSelectionControls({ React });

const {
  useGenericDialog,
} = GenericDialogModule.createGenericDialog({ React, createPortal, documentObject: document });

const {
  TemporalField,
  DateField,
  NumericKeypad,
  NumericField,
} = TemporalFieldModule.createTemporalField({ React });

const { MealEstimateEditor } = MealEstimateEditorModule.createMealEstimateEditor({
  React,
  pickLang,
  createEmptyItem: mealEstimateDomain.createEmptyItem,
  calculateTotals: mealEstimateDomain.calculateTotals,
  rescaleMealEstimateItem: MealEstimate.rescaleMealEstimateItem,
  ChoiceField,
});

const { MealResultSheet } = MealResultSheetModule.createMealResultSheet({
  React,
  pickLang,
  ChoiceField,
  NumericField,
  createEmptyItem: mealEstimateDomain.createEmptyItem,
  calculateTotals: mealEstimateDomain.calculateTotals,
  rescaleMealEstimateItem: MealEstimate.rescaleMealEstimateItem,
});

const { ImageMealAnalysisScreen } = ImageMealAnalysisScreenModule.createImageMealAnalysisScreen({
  React,
  pickLang,
});

const { ImageMealScreen } = ImageMealScreenModule.createImageMealScreen({
  React,
  pickLang,
  ImageMealAnalysisScreen,
  MealResultSheet,
});

const imageMealRegistration = ImageMealRegistration.createImageMealRegistration({
  createEntryId: () => DailyEntryModel.createIdempotentEntryId(),
  mealKeys: MEAL_KEYS,
});

function prepareEmbeddedMealPhoto(base64) {
  if (typeof base64 !== 'string' || !base64.trim()) {
    throw new MealImageCaptureRuntime.MealImageCaptureError('invalid-image');
  }
  let sourceBlob;
  try {
    sourceBlob = new Blob([
      Uint8Array.from(atob(base64), character => character.charCodeAt(0)),
    ], { type: 'image/jpeg' });
  } catch (error) {
    throw new MealImageCaptureRuntime.MealImageCaptureError('invalid-image', error);
  }

  let previewUrl = URL.createObjectURL(sourceBlob);
  let processedPhoto = null;
  let disposed = false;
  const processingOutcome = MealImageCaptureRuntime.preprocessMealImage(sourceBlob).then(
    photo => {
      processedPhoto = photo;
      if (disposed) photo.dispose();
      return { photo, error: null };
    },
    error => ({ photo: null, error }),
  );

  async function processed() {
    const outcome = await processingOutcome;
    if (outcome.error) throw outcome.error;
    return outcome.photo;
  }

  return {
    get previewUrl() { return previewUrl; },
    get size() { return sourceBlob?.size || 0; },
    get disposed() { return disposed; },
    whenProcessed: processed,
    async toRequestImage() {
      if (disposed) {
        throw new MealImageCaptureRuntime.MealImageCaptureError('image-disposed');
      }
      const photo = await processed();
      if (disposed) {
        throw new MealImageCaptureRuntime.MealImageCaptureError('image-disposed');
      }
      return photo.toRequestImage();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = null;
      sourceBlob = null;
      if (processedPhoto) processedPhoto.dispose();
    },
  };
}

const imageMealFeature = Object.freeze({
  embeddedCameraPreviewProof: embeddedMealCameraPreview,
  addAppStateListener: listener => androidAppRuntime.addAppStateListener(listener),
  canOpenCameraSettings: () => androidAppRuntime.canOpenSettings(),
  openCameraSettings: () => androidAppRuntime.openSettings(),
  ImageMealScreen,
  buildRegistration: imageMealRegistration.buildImageMealRegistration,
  createFlow: ({ onReview, onConfirm }) => ImageMealFlow.createImageMealFlow({
    captureFromCamera: MealImageCaptureRuntime.captureMealImageFromCamera,
    embeddedCameraPreview: embeddedMealCameraPreview,
    preprocessEmbeddedCapture: prepareEmbeddedMealPhoto,
    chooseFromGallery: MealImageCaptureRuntime.chooseMealImageFromGallery,
    analyzeImageMeal: imageMealClient.analyzeImageMeal,
    normalizeMealEstimate: mealEstimateDomain.normalizeMealEstimate,
    validateMealEstimate: MealEstimate.validateMealEstimate,
    onReview,
    onConfirm,
    onCameraHandoffTrace: (stage, timing) => console.info(
      `[Trofia camera handoff] ${stage} elapsed=${timing?.elapsedMs ?? "unknown"}ms delta=${timing?.deltaMs ?? "unknown"}ms`,
    ),
    createAbortController: () => new AbortController(),
    ImageMealClientError: ImageMealClient.ImageMealClientError,
    MealEstimateValidationError: MealEstimate.MealEstimateValidationError,
  }),
});

const {
  SettingsPanel,
} = SettingsPanelModule.createSettingsPanel({
  React,
  languageOptions: LANGUAGE_OPTIONS,
  normalizeLanguage,
  getLanguageOption,
  pickLang,
  signOut: fbSignOut,
  openUrl: window.open.bind(window),
});

const {
  BackupModal,
} = BackupModalModule.createBackupModal({
  React,
  normalizeLanguage,
  pickLang,
  storage,
  localStorage,
  exportFile,
  supportsNativeFileDestinations,
  getBackupContext: () => ({
    exportData: window._exportData || {},
    exportFullBackup: window._exportFullBackup,
    previewFullAccountBackupImport: window.previewFullAccountBackupImport,
    importFullAccountBackup: window.importFullAccountBackup,
    restoreFullAccountBackup: window._restoreFullAccountBackup,
    reloadNutritionData: window._reloadNutritionData,
    reloadApplication: () => window.location.reload(),
  }),
  FileReader: window.FileReader,
  alertUser: async () => undefined,
  reportError: (...args) => console.error(...args),
  localToday,
  addCivilDays,
  CheckboxField,
});

const {
  VerifyEmailScreen,
} = VerifyEmailScreenModule.createVerifyEmailScreen({
  React,
  authService: {
    checkEmailVerified: (...args) => window.fbCheckEmailVerified(...args),
    sendVerificationEmail: (...args) => window.fbSendVerificationEmail(...args),
  },
  localStorage,
  timers: {
    setInterval: window.setInterval.bind(window),
    clearInterval: window.clearInterval.bind(window),
  },
});

const {
  getGreetingPeriod,
  getGreetingEmoji,
  formatTickerAmount,
  buildNutrientTickerSlide,
} = DiaryTicker.createDiaryTicker({ localeForLang, pickLang });

const { canPersistHydratedKey } = HydrationGuard;

const {
  monthDays,
  shiftMonth,
  calendarMarkerFor,
  calendarMonthStats,
} = CalendarModel.createCalendarModel();

const {
  ACTIVITY_LEVELS,
  REST_FACTORS,
  calculateAge,
  getGoalAdjustment,
  defaultProteinMultiplier,
  getProteinMultiplier,
  computeGoals,
} = GoalCalculator.createGoalCalculator();

const {
  buildDayTotals,
  buildActiveLogTotals,
  buildDailyGoalModel,
  classifyDiaryStatus,
  getReachedGoalMetrics,
} = DailyNutritionModel.createDailyNutritionModel({
  rnd,
  getGoalAdjustment,
  getProteinMultiplier,
});

const {
  aggregateRecentMeals,
} = RecentMealsModel.createRecentMealsModel();

const {
  getWeightForDate,
  optionalNumber,
  upsertWeightEntry,
  normalizeWeightHistory,
  calculateBmrForMeasurement,
  buildBodyMetricsModel,
} = BodyMetricsModel.createBodyMetricsModel({
  computeGoals,
  formatDateDM,
  differenceInCivilDays,
  createMeasurementId: () => Date.now().toString(),
});

const {
  resolveHistoricalGoals,
} = HistoricalGoalsModel.createHistoricalGoalsModel({
  computeGoals,
  getWeightForDate,
});

const {
  aggregateWeekRows,
  aggregateMealAverages,
} = WeekAggregator.createWeekAggregator({
  resolveHistoricalGoals,
  formatDateDM,
});

const {
  isValidBirthDate,
  isValidGender,
  isValidActivityLevel,
  isValidGoalProfile,
  getRequiredProfileData,
  hasRequiredProfileData,
  inspectRequiredProfileData,
} = ProfileValidation.createProfileValidation({
  storage,
  activityLevels: ACTIVITY_LEVELS,
});

const {
  LoginScreen,
} = LoginScreenModule.createLoginScreen({
  React,
  languageOptions: LANGUAGE_OPTIONS,
  normalizeLanguage,
  pickLang,
  activityLevels: ACTIVITY_LEVELS,
  isValidBirthDate,
  isValidGender,
  isValidGoalProfile,
  ChoiceField,
  DateField,
  authService: {
    signIn: (...args) => window.fbSignIn(...args),
    checkEmailVerified: (...args) => window.fbCheckEmailVerified(...args),
    signUp: (...args) => window.fbSignUp(...args),
    prepareRegistration: ensureAppCheckReady,
    currentUid: currentAuthUid,
    updateProfile: (...args) => window.fbUpdateProfile(...args),
    setValue: (...args) => window.fbSet(...args),
    sendVerificationEmail: (...args) => window.fbSendVerificationEmail(...args),
    sendPasswordResetEmail: (...args) => window.fbSendPasswordResetEmail(...args),
  },
  readPreferredDarkMode,
  savePreferredDarkMode,
  localStorage,
  sessionStorage,
  isNativePlatform: () => androidAppRuntime.isAvailable(),
  documentElement: document.documentElement,
  Date,
  localToday,
});

const {
  PrivacyPanel,
} = PrivacyPanelModule.createPrivacyPanel({
  React,
  accountService: {
    signIn: (...args) => window.fbSignIn(...args),
    changePassword: async (currentPassword, newPassword) => {
      await window.fbReauthenticate(currentPassword);
      await window.fbUpdatePassword(newPassword);
    },
    getToken: (...args) => window.fbToken(...args),
    signOut: (...args) => window.fbSignOut(...args),
    getSaveSession: () => window._saveSession,
    requestDeletion: () => accountDeletionClient.requestDeletion(),
    prepareDeletion: () => typeof window.fbPrepareAccountDeletion === 'function'
      ? window.fbPrepareAccountDeletion()
      : Promise.resolve(),
    finalizeDeletion: () => typeof window.fbFinalizeAccountDeletion === 'function'
      ? window.fbFinalizeAccountDeletion()
      : window.fbSignOut(),
    suspendAutosaves: () => {
      if (typeof window._accountDeletionAutosaves?.suspend !== 'function') {
        throw new Error('Autosave coordinator is unavailable');
      }
      return window._accountDeletionAutosaves.suspend();
    },
    resumeAutosaves: () => window._accountDeletionAutosaves?.resume?.(),
    clearLocalAccountData: () => clearLocalAccountData({
      localStorage: window.localStorage,
      sessionStorage: window.sessionStorage,
    }),
  },
  localStorage,
  fetchRequest: (...args) => window.fetch(...args),
  firebaseApiKey: FB_KEY,
  timers: {
    setTimeout: window.setTimeout.bind(window),
  },
});

const {
  RequiredProfileModal,
  RequiredProfileReadError,
} = RequiredProfileModalModule.createRequiredProfileModal({
  React,
  normalizeLanguage,
  pickLang,
  ChoiceField,
  DateField,
  activityLevels: ACTIVITY_LEVELS,
  storage,
  isValidBirthDate,
  isValidGender,
  isValidGoalProfile,
  getRequiredProfileData: () => getRequiredProfileData({serverConfirmed: true}),
  hasRequiredProfileData,
  localToday,
});

const {
  Ring,
  Bar,
  ErrorBoundary,
} = UiPrimitives.createUiPrimitives({ React });

const {
  ReleaseNoticeModal,
} = ReleaseNotice.createReleaseNotice({ React, normalizeLanguage });

const {
  TutorialOverlay,
} = TutorialOverlayModule.createTutorialOverlay({ React, normalizeLanguage });

const {
  VisualUpdateNotice,
} = VisualUpdateNoticeModule.createVisualUpdateNotice({
  React,
  normalizeLanguage,
  pickLang,
});

const {
  MealReviewModal,
} = MealReviewModalModule.createMealReviewModal({ React, pickLang });

const {
  GaResultCard,
} = GaResultCardModule.createGaResultCard({ React, pickLang });

const {
  BodyMetricChart,
  WeightTrendChart,
  BmrTrendChart,
  BodyFatTrendChart,
} = BodyMetricsCharts.createBodyMetricsCharts({ React, Recharts, pickLang });

const {
  WeekScreen,
} = WeekScreenModule.createWeekScreen({ React, Recharts, pickLang });

const {
  PantryScreen,
} = PantryScreenModule.createPantryScreen({
  React,
  pickLang,
  portionLabel,
  ChoiceField,
  nativeBarcodePortal: {
    isActive: () => document.body.classList.contains('phrona-native-barcode-scanner-active'),
    render: node => createPortal(node, document.body),
  },
});

const {
  AddScreen,
} = AddScreenModule.createAddScreen({
  React,
  pickLang,
  quickQtys,
  divisor,
  ChoiceField,
  TemporalField,
  NumericField,
  MealEstimateEditor,
  MealResultSheet,
  createManualMealEstimate: ManualMealResultModule.createManualMealEstimate,
  defaultManualQuantity: ManualMealResultModule.defaultManualQuantity,
});

const {
  MetricsScreen,
} = MetricsScreenModule.createMetricsScreen({
  React,
  DateField,
  pickLang,
  formatDateDMY,
  BodyMetricChart,
  WeightTrendChart,
  BmrTrendChart,
  BodyFatTrendChart,
  ChoiceField,
  NumericKeypad,
  NumericField,
});

const {
  DiaryScreen,
} = DiaryScreenModule.createDiaryScreen({
  React,
  TemporalField,
  pickLang,
  sortLocaleForLang,
  localeForLang,
  addDays,
  monthDays,
  shiftMonth,
  calendarMonthStats,
  Ring,
  Bar,
  GaResultCard,
  ChoiceField,
  SearchableChoiceField,
  CheckboxField,
  SliderField,
  collectValidMealEvaluationGroups: MealScore.collectValidMealEvaluationGroups,
});

const {
  AppHeaderNavigation,
} = AppHeaderNavigationModule.createAppHeaderNavigation({ React });

const {
  NutritionTracker,
} = createNutritionTrackerController({
  React,
  services: {
    storage,
    exportFile,
    imageMealFeature,
    goalToastFeedback: goalToastFeedbackRuntime,
    resolveNutritionBackAction,
    resolveTabHistoryAfterNavigation,
  },
  domain: {
    LANGUAGE_OPTIONS,
    normalizeLanguage,
    getLanguageOption,
    pickLang,
    createTextGetter,
    localeForLang,
    sortLocaleForLang,
    STRINGS,
    MEAL_KEYS,
    getMealLabelsForLanguage,
    normalizeTabKey,
    searchOpenFoodFactsProducts,
    getOpenFoodFactsProductByBarcode,
    mapOpenFoodFactsProductToForm,
    requestAICompletion,
    requestStructuredFoodEstimate,
    requestStructuredDishEstimate,
    requestStructuredPantrySuggestions,
    normalizeMealEstimate: mealEstimateDomain.normalizeMealEstimate,
    AIClientError,
    getGreetingPeriod,
    getGreetingEmoji,
    buildNutrientTickerSlide,
    rnd,
    divisor,
    formatDateDMY,
    formatHeaderDate,
    localToday,
    addCivilDays,
    lastCivilDayOfMonth,
    canPersistHydratedKey,
    monthDays,
    calendarMarkerFor,
    ACTIVITY_LEVELS,
    calculateAge,
    getGoalAdjustment,
    defaultProteinMultiplier,
    computeGoals,
    buildDayTotals,
    buildActiveLogTotals,
    buildDailyGoalModel,
    classifyDiaryStatus,
    getReachedGoalMetrics,
    aggregateRecentMeals,
    getWeightForDate,
    optionalNumber,
    upsertWeightEntry,
    normalizeWeightHistory,
    calculateBmrForMeasurement,
    buildBodyMetricsModel,
    resolveHistoricalGoals,
    aggregateWeekRows,
    aggregateMealAverages,
  },
  screens: {
    MealReviewModal,
    WeekScreen,
    PantryScreen,
    AddScreen,
    MetricsScreen,
    DiaryScreen,
    AppHeaderNavigation,
    ChoiceField,
    SearchableChoiceField,
  },
  browser: {
    windowObject: window,
    documentObject: document,
    localStorageObject: localStorage,
    navigatorObject: navigator,
    FileReaderClass: window.FileReader,
    BlobClass: window.Blob,
    URLObject: window.URL,
    fetchRequest: (...args) => window.fetch(...args),
    setTimeoutFn: window.setTimeout.bind(window),
    clearTimeoutFn: window.clearTimeout.bind(window),
    requestAnimationFrameFn: window.requestAnimationFrame.bind(window),
    consoleObject: console,
  },
  constants: {
    APP_VERSION_LABEL,
    REPORT_SERVER_URL,
    REPORTS_ENABLED,
    tutorialSeenKey,
    hasSeenTutorial,
  },
});

function hasSeenCurrentRelease(record) {
  return ReleaseNotice.hasSeenRelease(record, CURRENT_RELEASE_ID);
}

async function markCurrentReleaseSeen() {
  await storage.set(MOST_RECENT_TUTORIAL_KEY, CURRENT_RELEASE_ID).catch(() => {});
}

function profileReadErrorCode(error) {
  let current = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const code = String(current.code || '').trim();
    if (/^[A-Za-z0-9_./-]{1,100}$/.test(code)) return code;
    current = current.cause;
  }
  return 'firestore-profile-read-failed';
}

export function App() {
  const [authed, setAuthed] = React.useState(false);
  const [checking, setChecking] = React.useState(true);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showTutorial, setShowTutorial] = React.useState(false);
  const [tutorialType, setTutorialType] = React.useState('main');
  const [showPrivacy, setShowPrivacy] = React.useState(false);
  const [showBackup, setShowBackup] = React.useState(false);
  const [pendingEmail, setPendingEmail] = React.useState('');
  const [pendingName, setPendingName] = React.useState('');
  const [requiredProfile, setRequiredProfile] = React.useState(null);
  const [profileLoadError, setProfileLoadError] = React.useState(null);
  const [profileChecking, setProfileChecking] = React.useState(false);
  const [lang, setLang] = React.useState(() => normalizeLanguage(localStorage.getItem('appLang') || 'pt'));
  const [showReleaseNotice, setShowReleaseNotice] = React.useState(false);
  const [showVisualUpdateNotice, setShowVisualUpdateNotice] = React.useState(false);
  const [themePreference, setThemePreference] = React.useState(readPreferredThemePreference);
  const [darkMode, setDarkMode] = React.useState(() => resolveThemePreference(themePreference, themeServices().matchMedia) === 'dark');
  const [reminderConfig, setReminderConfig] = React.useState(null);
  const [reminderWaterState, setReminderWaterState] = React.useState(null);
  const [reminderStatus, setReminderStatus] = React.useState('disabled');
  const [reminderRevision, setReminderRevision] = React.useState(0);
  const [reminderDestination, setReminderDestination] = React.useState(null);
  const reminderAccountId = authed && fbIsLoggedIn() ? fbGetUid() : null;
  const releaseAudienceRef = React.useRef(null);
  const profileCompletionAllowedRef = React.useRef(false);
  const backDispatcherRef = React.useRef(null);
  if (!backDispatcherRef.current) {
    backDispatcherRef.current = createBackNavigationDispatcher({
      onUnhandled: () => androidAppRuntime.minimize(),
    });
  }
  const registerBackHandler = React.useCallback(
    registration => backDispatcherRef.current.register(registration),
    [],
  );
  const genericDialog = useGenericDialog({
    registerBackHandler,
    backHandlerPriority: BACK_HANDLER_PRIORITY.nestedPanel + 1,
  });

  React.useEffect(() => {
    let disposed = false;
    let removeListener = () => {};

    androidAppRuntime
      .addBackButtonListener(event => backDispatcherRef.current.dispatch(event))
      .then(remove => {
        if (disposed) {
          void remove();
          return;
        }
        removeListener = remove;
      })
      .catch(error => console.error('Unable to register Android Back listener', error));

    return () => {
      disposed = true;
      void removeListener();
    };
  }, []);

  React.useEffect(() => {
    setReminderWaterState(null);
    setReminderConfig(reminderAccountId
      ? {uid: reminderAccountId, preferences: readLocalReminderPreferences(localStorage, reminderAccountId)}
      : null);
  }, [reminderAccountId]);

  React.useEffect(() => {
    // Do not erase a returning user's pending reminders before Auth finishes
    // restoring the persisted session. A real signed-out state is handled below.
    if (checking || profileChecking || (authed && !reminderAccountId)) return undefined;
    if (reminderAccountId && !requiredProfile && !profileLoadError &&
        reminderConfig?.uid !== reminderAccountId) return undefined;
    let active = true;
    localReminderRuntime.reconcile({
      uid: requiredProfile || profileLoadError ? null : reminderAccountId,
      preferences: reminderConfig?.uid === reminderAccountId ? reminderConfig.preferences : null,
      waterState: reminderWaterState,
      language: lang,
    }).then(result => {
      if (active) setReminderStatus(result.status);
    }).catch(() => {
      if (active) setReminderStatus('error');
    });
    return () => { active = false; };
  }, [checking, profileChecking, authed, requiredProfile, profileLoadError, reminderAccountId, reminderConfig, reminderWaterState, lang, reminderRevision]);

  React.useEffect(() => {
    let disposed = false;
    let removeState = () => {};
    let removeAction = () => {};
    androidAppRuntime.addAppStateListener(({isActive}) => {
      if (isActive) setReminderRevision(value => value + 1);
    }).then(remove => {
      if (disposed) void remove(); else removeState = remove;
    }).catch(() => {});
    localReminderRuntime.addActionListener(kind => setReminderDestination({kind, at: Date.now()}))
      .then(remove => {
        if (disposed) void remove(); else removeAction = remove;
      }).catch(() => {});
    return () => {
      disposed = true;
      void removeState();
      void removeAction();
    };
  }, []);

  async function changeReminderPreferences(next) {
    if (!reminderAccountId || !localReminderRuntime.isAvailable()) return;
    try {
      if (next.enabled && !reminderConfig?.preferences.enabled) {
        if (!await localReminderRuntime.requestPermission()) {
          setReminderStatus('permission-denied');
          return;
        }
      }
      const preferences = saveLocalReminderPreferences(localStorage, reminderAccountId, next);
      setReminderConfig({uid: reminderAccountId, preferences});
    } catch (_) {
      setReminderStatus('error');
    }
  }

  React.useEffect(() => {
    const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const syncResolvedTheme = () => {
      const resolvedDark = resolveThemePreference(themePreference, themeServices().matchMedia) === 'dark';
      setDarkMode(resolvedDark);
      document.documentElement.dataset.theme = resolvedDark ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark-loading', resolvedDark);
    };
    syncResolvedTheme();
    if (themePreference === 'system' && media) {
      media.addEventListener ? media.addEventListener('change', syncResolvedTheme) : media.addListener(syncResolvedTheme);
    }
    const disconnectSystemBars = observeSystemBarsTheme({
      rootElement: document.documentElement,
      runtime: androidSystemBarsRuntime,
      createObserver: listener => new MutationObserver(listener),
      onError: error => console.error('Unable to update Android status bar style', error),
    });
    return () => {
      if (themePreference === 'system' && media) {
        media.removeEventListener ? media.removeEventListener('change', syncResolvedTheme) : media.removeListener(syncResolvedTheme);
      }
      disconnectSystemBars();
    };
  }, [themePreference]);

  function toggleLang(nextLang) {
    const fallback = lang === 'pt' ? 'en' : lang === 'en' ? 'es' : 'pt';
    const nl = normalizeLanguage(nextLang || fallback);
    localStorage.setItem('appLang', nl);
    setLang(nl);
    Promise.resolve(storage.set('language', nl))
      .catch(() => {});
  }

  function changeThemePreference(nextPreference) {
    setThemePreference(saveThemePreference(nextPreference, themeServices()));
  }

  function toggleDark() { changeThemePreference(darkMode ? 'light' : 'dark'); }

  function resetToAuthentication() {
    setAuthed(false);
    setChecking(false);
    setProfileChecking(false);
    setRequiredProfile(null);
    setProfileLoadError(null);
    setShowSettings(false);
    setShowPrivacy(false);
    setShowBackup(false);
    setShowTutorial(false);
    setShowReleaseNotice(false);
    setShowVisualUpdateNotice(false);
    profileCompletionAllowedRef.current = false;
    sessionStorage.removeItem(NEW_ACCOUNT_ONBOARDING_SESSION_KEY);
    releaseAudienceRef.current = null;
  }

  async function handleLogout() {
    try {
      await localReminderRuntime.clearOwned().catch(() => {});
      await Promise.resolve(fbSignOut());
    } catch (_) {
      // The explicit logout remains fail-safe: always expose the login screen.
    } finally {
      resetToAuthentication();
    }
  }

  async function requestReauthenticationAfterSessionExpired() {
    let signOutFailed = false;
    try {
      await localReminderRuntime.clearOwned().catch(() => {});
      await Promise.resolve(fbSignOut());
    } catch (_) {
      signOutFailed = true;
    } finally {
      // Recovery is the real login UI even when the remote sign-out request fails.
      resetToAuthentication();
    }
    if (signOutFailed) {
      throw Object.assign(
        new Error('Unable to complete the authentication transition'),
        { code: 'reauthentication-transition-failed' },
      );
    }
  }

  React.useEffect(() => registerBackHandler({
    id: 'app-shell',
    priority: BACK_HANDLER_PRIORITY.app,
    handler: () => {
      if (pendingEmail) {
        setPendingEmail(null);
        setPendingName('');
        fbSignOut();
        return true;
      }
      if (showTutorial) {
        setShowTutorial(false);
        releaseAudienceRef.current = null;
        return true;
      }
      if (showReleaseNotice) {
        setShowReleaseNotice(false);
        releaseAudienceRef.current = null;
        return true;
      }
      if (showVisualUpdateNotice) {
        setShowVisualUpdateNotice(false);
        return true;
      }
      if (showPrivacy) {
        setShowPrivacy(false);
        return true;
      }
      if (showBackup) {
        setShowBackup(false);
        return true;
      }
      if (showSettings) {
        setShowSettings(false);
        return true;
      }
      return false;
    },
  }), [
    pendingEmail,
    registerBackHandler,
    showBackup,
    showPrivacy,
    showReleaseNotice,
    showSettings,
    showTutorial,
    showVisualUpdateNotice,
  ]);

  async function checkRequiredProfile({isNewAccount = profileCompletionAllowedRef.current, resume = false} = {}) {
    markBootstrapPhase('profile-gate');
    setProfileChecking(true);
    setProfileLoadError(null);
    try {
      if (resume && !(await fbCheckEmailVerified())) {
        setAuthed(false);
        setPendingEmail(localStorage.getItem('fb_email') || '');
        return false;
      }
      const result = await resolveAuthenticatedProfileGate({
        isNewAccount,
        resume,
        getAppCheckToken: ensureAppCheckReady,
        readServerProfile: () => getRequiredProfileData({serverConfirmed: true}),
        hasRequiredProfileData,
        inspectRequiredProfileData,
      });
      if (result.status === 'requires-completion') {
        markBootstrapPhase('profile-completion');
        setRequiredProfile(result.profile);
        return result.status;
      }
      setRequiredProfile(null);
      if (result.status === 'incomplete-existing') {
        markBootstrapPhase('profile-incomplete');
        if (result.diagnostic) {
          console.warn('Authenticated profile gate rejected a server-confirmed profile', result.diagnostic);
        }
        setProfileLoadError({
          code: result.diagnostic?.code || 'profile-incomplete-existing-account',
          canResume: true,
        });
        return false;
      }
      markBootstrapPhase('profile-ready');
      return result.status;
    } catch (error) {
      markBootstrapPhase('profile-error');
      setRequiredProfile(null);
      setProfileLoadError(profileReadErrorCode(error));
      return false;
    } finally {
      setProfileChecking(false);
    }
  }

  async function checkVisualUpdateNotice(isNew) {
    const seen = await storage.get(VISUAL_UPDATE_NOTICE_KEY).catch(() => null);
    if (seen?.value === 'true') return;
    await storage.set(VISUAL_UPDATE_NOTICE_KEY, 'true').catch(() => {});
    if (!isNew) setShowVisualUpdateNotice(true);
  }

  async function afterAuthenticated(isNew) {
    const effectiveIsNew = isNew === true ||
      sessionStorage.getItem(NEW_ACCOUNT_ONBOARDING_SESSION_KEY) === 'true';
    setAuthed(true);
    profileCompletionAllowedRef.current = effectiveIsNew;
    try {
      markBootstrapPhase('app-check');
      await ensureAppCheckReady();
    } catch (error) {
      markBootstrapPhase('app-check-error');
      setRequiredProfile(null);
      setProfileLoadError(profileReadErrorCode(error));
      return;
    }
    storage.set('lastLoginAt', new Date().toISOString()).catch(() => {});
    const savedLang = await storage.get('language').catch(() => null);
    const normalizedSavedLang = normalizeLanguage(savedLang?.value || localStorage.getItem('appLang') || lang || 'pt');
    localStorage.setItem('appLang', normalizedSavedLang);
    setLang(normalizedSavedLang);
    if (savedLang?.value !== normalizedSavedLang) {
      storage.set('language', normalizedSavedLang).catch(() => {});
    }
    const profileStatus = await checkRequiredProfile({isNewAccount: effectiveIsNew});
    if (!profileStatus) return;
    if (profileStatus === 'complete') {
      sessionStorage.removeItem(NEW_ACCOUNT_ONBOARDING_SESSION_KEY);
      profileCompletionAllowedRef.current = false;
    }
    await checkVisualUpdateNotice(effectiveIsNew);
    const tutorialVersion = await storage.get(MOST_RECENT_TUTORIAL_KEY).catch(() => null);
    if (!hasSeenCurrentRelease(tutorialVersion)) {
      releaseAudienceRef.current = effectiveIsNew ? 'new' : 'existing';
      setShowReleaseNotice(true);
      return;
    }
    storage.get(tutorialSeenKey('main')).then(r => {
      if (!hasSeenTutorial(r)) {
        setTutorialType('main');
        setShowTutorial(true);
      }
    }).catch(() => {});
  }

  React.useEffect(() => {
    let active = true;
    if (!firebaseRuntimeConfigured) {
      setChecking(false);
      return () => { active = false; };
    }
    // authStateReady() is the source of truth for persisted modular sessions.
    // Never race it with a timer that signs the user out: under a temporarily
    // slow IndexedDB/network restore, that timer can destroy a valid session
    // while this same bootstrap is still reading it.
    markBootstrapPhase('auth-restore');
    Promise.resolve().then(() => initializeFirebase())
      .then(() => {
        markBootstrapPhase('auth-ready');
        if (!active || !fbIsLoggedIn()) {
          if (active) setChecking(false);
          return null;
        }
        return null;
      })
      .then(async () => {
        if (!active || !fbIsLoggedIn()) return;
        markBootstrapPhase('app-check');
        await ensureAppCheckReady();
        markBootstrapPhase('email-verification');
        const verified = await fbCheckEmailVerified({reload: false});
        if (!verified) {
          setAuthed(false);
          setPendingEmail(localStorage.getItem('fb_email') || '');
          setChecking(false);
          setProfileChecking(false);
          return;
        }
        setAuthed(true);
        markBootstrapPhase('preferences');
        const savedLang = await storage.get('language').catch(() => null);
        const normalizedSavedLang = restoredLanguage(localStorage.getItem('appLang'), savedLang?.value);
        localStorage.setItem('appLang', normalizedSavedLang);
        setLang(normalizedSavedLang);
        storage.set('lastLoginAt', new Date().toISOString()).catch(() => {});
        await checkVisualUpdateNotice(false);
        const tutorialVersion = await storage.get(MOST_RECENT_TUTORIAL_KEY).catch(() => null);
        if (!hasSeenCurrentRelease(tutorialVersion)) {
          releaseAudienceRef.current = 'existing';
          setShowReleaseNotice(true);
        }
        setChecking(false);
        profileCompletionAllowedRef.current = false;
        await checkRequiredProfile({isNewAccount: false});
      })
      .catch(error => {
        markBootstrapPhase('bootstrap-error');
        if (fbIsLoggedIn()) {
          setAuthed(true);
          setRequiredProfile(null);
          setProfileLoadError(profileReadErrorCode(error));
        } else {
          setAuthed(false);
        }
        setChecking(false);
        setProfileChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (checking || profileChecking) {
      if (typeof window.setInitialLoadingText === 'function') {
        window.setInitialLoadingText(pickLang(lang, 'Entrando...', 'Signing in...', 'Iniciando sesión...'));
      }
      return;
    }

    if (!authed || pendingEmail || requiredProfile || profileLoadError) {
      const timer = setTimeout(() => {
        if (typeof window.hideInitialLoading === 'function') window.hideInitialLoading();
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [checking, profileChecking, authed, pendingEmail, requiredProfile, profileLoadError, lang]);

  const shortcut = window.TrofiaShortcutHost?.useFirstVisit(React, lang,
    checking || profileChecking, Boolean(pendingEmail || requiredProfile || profileLoadError));
  if (checking || profileChecking) return null;
  if (shortcut) return shortcut;
  if (pendingEmail) {
    return (
      <VerifyEmailScreen
        email={pendingEmail}
        name={pendingName}
        lang={lang}
        onVerified={isNew => {
          setPendingEmail(null);
          setPendingName('');
          afterAuthenticated(isNew);
        }}
        onBack={() => {
          setPendingEmail(null);
          setPendingName('');
          fbSignOut();
        }}
      />
    );
  }
  if (!authed) {
    return (
      <LoginScreen
        onThemePreferenceChange={setThemePreference}
        onLogin={isNew => {
          setLang(localStorage.getItem('appLang') || 'pt');
          afterAuthenticated(isNew);
        }}
        onPendingVerification={(email, name) => {
          setPendingEmail(email);
          setPendingName(name || '');
          setLang(localStorage.getItem('appLang') || 'pt');
        }}
      />
    );
  }

  return (
    <ErrorBoundary>
      <>
        {profileLoadError ? (
          <RequiredProfileReadError
            lang={lang}
            errorCode={profileLoadError.code || profileLoadError}
            onRetry={() => checkRequiredProfile()}
            onResume={profileLoadError.canResume
              ? () => checkRequiredProfile({isNewAccount: false, resume: true})
              : undefined}
            onLogout={handleLogout}
          />
        ) : requiredProfile ? (
          <RequiredProfileModal
            lang={lang}
            profile={requiredProfile}
            onComplete={() => {
              profileCompletionAllowedRef.current = false;
              sessionStorage.removeItem(NEW_ACCOUNT_ONBOARDING_SESSION_KEY);
              setRequiredProfile(null);
            }}
          />
        ) : null}
        {!requiredProfile && !profileLoadError && (
          <NutritionTracker
            onReminderWaterState={setReminderWaterState}
            reminderDestination={reminderDestination}
            onReminderDestinationConsumed={() => setReminderDestination(null)}
            onOpenSettings={() => setShowSettings(true)}
            onLogout={handleLogout}
            onRequestReauthenticationAfterSessionExpired={requestReauthenticationAfterSessionExpired}
            onStartTutorial={(type = 'main') => {
              setTutorialType(type);
              setShowTutorial(true);
            }}
            onOpenPrivacy={() => setShowPrivacy(true)}
            onOpenBackup={() => setShowBackup(true)}
            externalLang={lang}
            externalDarkMode={darkMode}
            onLanguageChange={toggleLang}
            onDarkModeChange={toggleDark}
            dialogService={genericDialog}
            registerBackHandler={registerBackHandler}
            backHandlerPriority={BACK_HANDLER_PRIORITY.nutrition}
          />
        )}
        {showPrivacy ? (
          <PrivacyPanel
            lang={lang}
            onClose={() => setShowPrivacy(false)}
            onLogout={handleLogout}
          />
        ) : null}
        {showBackup ? (
          <BackupModal
            lang={lang}
            darkMode={darkMode}
            onClose={() => setShowBackup(false)}
            alertUser={genericDialog.alert}
            registerBackHandler={registerBackHandler}
            backHandlerPriority={BACK_HANDLER_PRIORITY.nestedPanel}
          />
        ) : null}
        {showReleaseNotice && !requiredProfile && !profileLoadError ? (
          <ReleaseNoticeModal
            lang={lang}
            onStartTutorial={() => {
              const nextTutorialType = ReleaseNotice.resolveReleaseTutorialType(releaseAudienceRef.current, CURRENT_RELEASE);
              setShowReleaseNotice(false);
              if (nextTutorialType) {
                setTutorialType(nextTutorialType);
                setShowTutorial(true);
              } else {
                if (releaseAudienceRef.current) {
                  markCurrentReleaseSeen();
                  releaseAudienceRef.current = null;
                }
              }
            }}
          />
        ) : null}
        {showVisualUpdateNotice && !requiredProfile && !profileLoadError ? (
          <VisualUpdateNotice
            lang={lang}
            onDismiss={() => setShowVisualUpdateNotice(false)}
          />
        ) : null}
        {showTutorial && !requiredProfile && !profileLoadError ? (
          <TutorialOverlay
            lang={lang}
            type={tutorialType}
            onDone={() => {
              storage.set(tutorialSeenKey(tutorialType), 'true').catch(() => {});
              if (releaseAudienceRef.current) {
                markCurrentReleaseSeen();
                releaseAudienceRef.current = null;
              }
              setShowTutorial(false);
            }}
          />
        ) : null}
        {showSettings ? (
          <SettingsPanel
            reminderPreferences={reminderConfig?.uid === reminderAccountId ? reminderConfig.preferences : null}
            reminderStatus={reminderStatus}
            remindersAvailable={localReminderRuntime.isAvailable()}
            onReminderPreferencesChange={changeReminderPreferences}
            onClose={() => setShowSettings(false)}
            onLogout={handleLogout}
            onOpenBackup={() => setShowBackup(true)}
            onOpenPrivacy={() => setShowPrivacy(true)}
            lang={lang}
            darkMode={darkMode}
            themePreference={themePreference}
            toggleLang={toggleLang}
            toggleDark={toggleDark}
            onThemePreferenceChange={changeThemePreference}
            registerBackHandler={registerBackHandler}
            backHandlerPriority={BACK_HANDLER_PRIORITY.nestedPanel}
          />
        ) : null}
        {genericDialog.dialogNode}
      </>
    </ErrorBoundary>
  );
}
