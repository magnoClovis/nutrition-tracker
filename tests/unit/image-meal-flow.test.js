const test = require('node:test');
const assert = require('node:assert/strict');
const MealEstimate = require('../../meal-estimate.js');

const implementations = [
  ['UMD', () => Promise.resolve(require('../../image-meal-flow.js'))],
  ['ESM', () => import('../../src/composite/image-meal-flow.js')],
];

function contractTest(name, callback) {
  implementations.forEach(([format, load]) => {
    test(`${format}: ${name}`, async () => callback(await load()));
  });
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function remoteEstimate(overrides = {}) {
  return {
    status: 'identified',
    dishName: 'Rice bowl',
    overallConfidence: 'medium',
    assumptions: ['Visible serving'],
    items: [{
      name: 'Rice', quantity: 120, unit: 'g', estimatedGrams: 120,
      protein: 3, kcal: 156, carbs: 34, fat: 0.4, fiber: 0.5,
      salt: null, sugars: null, satfat: null, confidence: 'medium',
    }],
    ...overrides,
  };
}

function createFixture(module, overrides = {}) {
  let nextId = 0;
  const domain = MealEstimate.createMealEstimate({ createItemId: () => `item-${++nextId}` });
  const photos = [];
  const reviews = [];
  const confirmations = [];
  const aborts = [];
  const embeddedCalls = [];
  class ClientError extends Error {
    constructor(code, retryAfterSeconds, scope) {
      super(code);
      this.code = code;
      this.retryAfterSeconds = retryAfterSeconds;
      this.scope = scope;
    }
  }
  function photo(name) {
    const value = {
      name,
      previewUrl: `blob:${name}`,
      disposed: false,
      dispose() { this.disposed = true; },
      async toRequestImage() { return { mimeType: 'image/jpeg', data: name }; },
    };
    photos.push(value);
    return value;
  }
  const flow = module.createImageMealFlow({
    captureFromCamera: overrides.captureFromCamera || (async () => photo('camera')),
    embeddedCameraPreview: overrides.embeddedCameraPreview,
    preprocessEmbeddedCapture: overrides.preprocessEmbeddedCapture || (async value => photo(`embedded-${value}`)),
    chooseFromGallery: overrides.chooseFromGallery || (async () => photo('gallery')),
    analyzeImageMeal: overrides.analyzeImageMeal || (async () => remoteEstimate()),
    normalizeMealEstimate: domain.normalizeMealEstimate,
    validateMealEstimate: MealEstimate.validateMealEstimate,
    onReview: overrides.onReview || (async value => { reviews.push(value); }),
    onConfirm: overrides.onConfirm || (async value => { confirmations.push(value); }),
    createAbortController: () => {
      const controller = {
        signal: {},
        abort() { aborts.push(true); this.signal.aborted = true; },
      };
      return controller;
    },
    ImageMealClientError: ClientError,
    MealEstimateValidationError: MealEstimate.MealEstimateValidationError,
    onCameraHandoffTrace: overrides.onCameraHandoffTrace,
    frozenPhotoPaintTimeoutMs: overrides.frozenPhotoPaintTimeoutMs,
    analysisTimeoutMs: overrides.analysisTimeoutMs,
    setTimer: overrides.setTimer,
    clearTimer: overrides.clearTimer,
    now: overrides.now,
  });
  return { flow, photos, reviews, confirmations, aborts, embeddedCalls, photo, ClientError };
}

contractTest('moves from empty to camera/gallery photo and disposes replaced or discarded blobs', async module => {
  const fixture = createFixture(module);
  const phases = [];
  fixture.flow.subscribe(state => phases.push(state.phase));
  assert.equal(fixture.flow.getState().phase, 'empty');

  await fixture.flow.captureFromCamera();
  const first = fixture.flow.getState().photo;
  assert.equal(first.previewUrl, 'blob:camera');
  await fixture.flow.chooseFromGallery();
  assert.equal(first.disposed, true);
  assert.equal(fixture.flow.getState().photo.previewUrl, 'blob:gallery');
  fixture.flow.discard();
  assert.equal(fixture.photos[1].disposed, true);
  assert.equal(fixture.flow.getState().phase, 'empty');
  assert.deepEqual(phases, ['capturing', 'photo', 'capturing', 'photo', 'empty']);
});

contractTest('opens, captures, and cancels the bounded Android preview without invoking fullscreen capture', async module => {
  let fullscreenCalls = 0;
  const calls = [];
  const embeddedCameraPreview = {
    isSupported: () => true,
    async start(surface) { calls.push(['start', surface]); },
    async getSupportedFlashModes() { calls.push(['flash-modes']); return ['off', 'on', 'auto']; },
    async capture() { calls.push(['capture']); return 'native-jpeg'; },
    async stop() { calls.push(['stop']); },
  };
  const fixture = createFixture(module, {
    captureFromCamera: async () => { fullscreenCalls += 1; return fixture.photo('fullscreen'); },
    embeddedCameraPreview,
  });
  const surface = { id: 'camera-surface' };

  assert.equal((await fixture.flow.captureFromCamera()).phase, 'camera-opening');
  assert.equal((await fixture.flow.startEmbeddedCamera(surface)).phase, 'camera-active');
  assert.equal((await fixture.flow.captureEmbeddedCamera()).phase, 'camera-frozen');
  assert.equal(fixture.flow.getState().photo.previewUrl, 'blob:embedded-native-jpeg');
  assert.deepEqual(fixture.flow.getState().cameraFlashModes, ['off', 'on', 'auto']);
  assert.equal(fullscreenCalls, 0);
  assert.deepEqual(calls, [['start', surface], ['flash-modes'], ['capture']]);
  assert.equal((await fixture.flow.confirmEmbeddedPhotoPainted()).phase, 'photo');
  assert.deepEqual(calls.at(-1), ['stop']);

  await fixture.flow.captureFromCamera();
  assert.equal((await fixture.flow.cancelEmbeddedCamera()).phase, 'photo');
  assert.equal(fixture.flow.getState().photo.previewUrl, 'blob:embedded-native-jpeg');
  assert.deepEqual(calls.at(-1), ['stop']);
});

contractTest('keeps the native camera alive until the frozen photo paint is confirmed', async module => {
  const calls = [];
  const trace = [];
  const fixture = createFixture(module, {
    onCameraHandoffTrace: stage => trace.push(stage),
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push('start'); },
      async getSupportedFlashModes() { calls.push('flash-modes'); return ['off', 'torch']; },
      async capture() { calls.push('capture'); return 'paint-order'; },
      async stop() { calls.push('stop'); },
    },
  });

  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const frozen = await fixture.flow.captureEmbeddedCamera();
  assert.equal(frozen.phase, 'camera-frozen');
  assert.deepEqual(calls, ['start', 'flash-modes', 'capture']);
  assert.deepEqual(trace, [
    'native-capture-start',
    'native-capture-resolved',
    'preview-prepared',
    'preprocess-resolved',
    'frozen-state-emitted',
  ]);

  const painted = await fixture.flow.confirmEmbeddedPhotoPainted();
  assert.equal(painted.phase, 'photo');
  assert.deepEqual(calls, ['start', 'flash-modes', 'capture', 'stop']);
  assert.deepEqual(trace, [
    'native-capture-start',
    'native-capture-resolved',
    'preview-prepared',
    'preprocess-resolved',
    'frozen-state-emitted',
    'paint-confirmed',
    'native-stop-start',
    'native-stop-resolved',
    'photo-state-emitted',
  ]);
});

contractTest('records sanitized monotonic durations for every camera handoff boundary', async module => {
  const ticks = [100, 350, 355, 430, 435, 500, 501, 620, 621];
  const callbacks = [];
  const fixture = createFixture(module, {
    now: () => ticks.shift(),
    onCameraHandoffTrace: (stage, timing) => callbacks.push({ stage, timing }),
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async capture() { return 'timed'; },
      async stop() {},
    },
  });

  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  await fixture.flow.captureEmbeddedCamera();
  await fixture.flow.confirmEmbeddedPhotoPainted();

  assert.deepEqual(fixture.flow.getCameraHandoffTrace(), [
    { stage: 'native-capture-start', elapsedMs: 0, deltaMs: 0 },
    { stage: 'native-capture-resolved', elapsedMs: 250, deltaMs: 250 },
    { stage: 'preview-prepared', elapsedMs: 255, deltaMs: 5 },
    { stage: 'preprocess-resolved', elapsedMs: 330, deltaMs: 75 },
    { stage: 'frozen-state-emitted', elapsedMs: 335, deltaMs: 5 },
    { stage: 'paint-confirmed', elapsedMs: 400, deltaMs: 65 },
    { stage: 'native-stop-start', elapsedMs: 401, deltaMs: 1 },
    { stage: 'native-stop-resolved', elapsedMs: 520, deltaMs: 119 },
    { stage: 'photo-state-emitted', elapsedMs: 521, deltaMs: 1 },
  ]);
  assert.deepEqual(
    callbacks.map(({ stage, timing }) => ({ stage, ...timing })),
    fixture.flow.getCameraHandoffTrace().map(entry => ({ stage: entry.stage, ...entry })),
  );
  const exported = fixture.flow.getCameraHandoffTrace();
  exported[0].elapsedMs = 999;
  assert.equal(fixture.flow.getCameraHandoffTrace()[0].elapsedMs, 0);
});

contractTest('freezes the native preview before background preprocessing completes', async module => {
  const preprocessing = deferred();
  const trace = [];
  const immediatePhoto = {
    previewUrl: 'blob:raw-native-capture',
    disposed: false,
    whenProcessed: () => preprocessing.promise,
    async toRequestImage() {
      const processed = await preprocessing.promise;
      return processed.toRequestImage();
    },
    dispose() { this.disposed = true; },
  };
  const fixture = createFixture(module, {
    preprocessEmbeddedCapture: () => immediatePhoto,
    onCameraHandoffTrace: stage => trace.push(stage),
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async capture() { return 'raw-native-capture'; },
      async stop() {},
    },
  });

  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const frozen = await fixture.flow.captureEmbeddedCamera();

  assert.equal(frozen.phase, 'camera-frozen');
  assert.equal(frozen.photo.previewUrl, 'blob:raw-native-capture');
  assert.deepEqual(trace, [
    'native-capture-start',
    'native-capture-resolved',
    'preview-prepared',
    'frozen-state-emitted',
  ]);

  preprocessing.resolve(fixture.photo('normalized-native-capture'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(trace.includes('preprocess-resolved'), true);
});

contractTest('starts honest analysis only after the frozen frame painted and native stop resolved', async module => {
  const analysis = deferred();
  const calls = [];
  const trace = [];
  const fixture = createFixture(module, {
    analyzeImageMeal: () => analysis.promise,
    onCameraHandoffTrace: stage => trace.push(stage),
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push('start'); },
      async capture() { calls.push('capture'); return 'continuous'; },
      async stop() { calls.push('stop'); },
    },
  });

  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  await fixture.flow.captureEmbeddedCamera();
  const handoff = fixture.flow.confirmEmbeddedPhotoPainted('pt');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fixture.flow.getState().phase, 'processing');
  assert.deepEqual(calls, ['start', 'capture', 'stop']);
  assert.ok(trace.indexOf('native-stop-resolved') < trace.indexOf('analysis-started'));
  analysis.resolve(remoteEstimate());
  const result = await handoff;
  assert.equal(result.phase, 'result');
});

contractTest('toggles the live flash with torch preference and restores off after capture', async module => {
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push(['start']); },
      async getSupportedFlashModes() { return ['off', 'on', 'torch']; },
      async setFlashMode(mode) { calls.push(['flash', mode]); },
      async capture() { calls.push(['capture']); return 'flash-jpeg'; },
      async stop() { calls.push(['stop']); },
    },
  });

  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  assert.equal(fixture.flow.getState().cameraFlashMode, 'off');
  assert.equal((await fixture.flow.toggleEmbeddedCameraFlash()).cameraFlashMode, 'torch');
  assert.equal((await fixture.flow.toggleEmbeddedCameraFlash()).cameraFlashMode, 'off');
  await fixture.flow.toggleEmbeddedCameraFlash();
  const frozen = await fixture.flow.captureEmbeddedCamera();
  assert.equal(frozen.phase, 'camera-frozen');
  assert.equal(frozen.cameraFlashMode, 'off');
  assert.deepEqual(calls, [
    ['start'],
    ['flash', 'torch'],
    ['flash', 'off'],
    ['flash', 'torch'],
    ['capture'],
    ['flash', 'off'],
  ]);
});

contractTest('keeps the camera usable and exposes a nonfatal state when flash switching fails', async module => {
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async getSupportedFlashModes() { return ['off', 'on']; },
      async setFlashMode() { throw Object.assign(new Error('native flash failed'), { code: 'preview-flash-mode-failed' }); },
      async capture() { return 'fallback-jpeg'; },
      async stop() {},
    },
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const failed = await fixture.flow.toggleEmbeddedCameraFlash();
  assert.equal(failed.phase, 'camera-active');
  assert.equal(failed.cameraFlashMode, 'off');
  assert.equal(failed.cameraFlashChanging, false);
  assert.equal(failed.cameraFlashError, 'preview-flash-mode-failed');
});

contractTest('keeps the last confirmed flash state when switching it off fails', async module => {
  let flashChanges = 0;
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async getSupportedFlashModes() { return ['off', 'torch']; },
      async setFlashMode() {
        flashChanges += 1;
        if (flashChanges === 2) {
          throw Object.assign(new Error('native flash failed'), { code: 'preview-flash-mode-failed' });
        }
      },
      async capture() { return 'fallback-jpeg'; },
      async stop() {},
    },
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  assert.equal((await fixture.flow.toggleEmbeddedCameraFlash()).cameraFlashMode, 'torch');
  const failed = await fixture.flow.toggleEmbeddedCameraFlash();
  assert.equal(failed.phase, 'camera-active');
  assert.equal(failed.cameraFlashMode, 'torch');
  assert.equal(failed.cameraFlashChanging, false);
  assert.equal(failed.cameraFlashError, 'preview-flash-mode-failed');
});

contractTest('restores the previous photo when frozen handoff is interrupted', async module => {
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async capture() { return 'replacement'; },
      async stop() { calls.push('stop'); },
    },
  });
  await fixture.flow.chooseFromGallery();
  const previous = fixture.flow.getState().photo;
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  await fixture.flow.captureEmbeddedCamera();
  const replacement = fixture.flow.getState().photo;

  const cancelled = await fixture.flow.interruptEmbeddedCamera();
  assert.equal(cancelled.phase, 'photo');
  assert.equal(cancelled.photo, previous);
  assert.equal(replacement.disposed, true);
  assert.equal(previous.disposed, false);
  assert.deepEqual(calls, ['stop']);
});

contractTest('stops and rejects a frozen frame that never paints', async module => {
  let timeoutCallback;
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async capture() { return 'never-painted'; },
      async stop() { calls.push('stop'); },
    },
    frozenPhotoPaintTimeoutMs: 25,
    setTimer(callback) { timeoutCallback = callback; return 7; },
    clearTimer() {},
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const frozen = await fixture.flow.captureEmbeddedCamera();
  const failedPhoto = frozen.photo;
  assert.equal(frozen.phase, 'camera-frozen');

  timeoutCallback();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fixture.flow.getState().phase, 'error');
  assert.equal(fixture.flow.getState().error, 'camera-unavailable');
  assert.equal(failedPhoto.disposed, true);
  assert.deepEqual(calls, ['stop']);
});

contractTest('maps embedded preview permission and startup errors without hiding gallery recovery', async module => {
  for (const [sourceCode, expected] of [
    ['camera-permission-denied', 'permission-denied'],
    ['preview-start-failed', 'camera-unavailable'],
    ['preview-start-timeout', 'camera-unavailable'],
    ['preview-capture-timeout', 'camera-unavailable'],
    ['preview-capture-empty', 'invalid-photo'],
  ]) {
    const fixture = createFixture(module, {
      embeddedCameraPreview: {
        isSupported: () => true,
        async start() { throw Object.assign(new Error(sourceCode), { code: sourceCode }); },
        async capture() { return 'unused'; },
        async stop() {},
      },
    });
    await fixture.flow.captureFromCamera();
    const state = await fixture.flow.startEmbeddedCamera({});
    assert.equal(state.phase, 'error');
    assert.equal(state.error, expected);
  }
});

contractTest('background interruption cancels only the embedded camera and preserves the previous photo', async module => {
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push('start'); },
      async capture() { return 'unused'; },
      async stop() { calls.push('stop'); },
    },
  });
  await fixture.flow.chooseFromGallery();
  const previous = fixture.flow.getState().photo;
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const state = await fixture.flow.interruptEmbeddedCamera();
  assert.equal(state.phase, 'photo');
  assert.equal(state.photo, previous);
  assert.deepEqual(calls, ['start', 'stop']);
});

contractTest('ignores a native start rejection that arrives after camera cancellation', async module => {
  const pending = deferred();
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      start: () => pending.promise,
      async capture() { return 'unused'; },
      async stop() {},
    },
  });
  await fixture.flow.captureFromCamera();
  const starting = fixture.flow.startEmbeddedCamera({});
  await fixture.flow.cancelEmbeddedCamera();
  pending.reject(Object.assign(new Error('late failure'), { code: 'preview-start-failed' }));
  const state = await starting;
  assert.equal(state.phase, 'empty');
  assert.equal(state.error, null);
});

contractTest('disposes a late preprocessed capture after the flow is destroyed', async module => {
  const pendingCapture = deferred();
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push('start'); },
      capture: () => pendingCapture.promise,
      async stop() { calls.push('stop'); },
    },
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const capture = fixture.flow.captureEmbeddedCamera();
  const destroying = fixture.flow.destroy();
  pendingCapture.resolve('late-jpeg');
  await capture;
  await destroying;
  const latePhoto = fixture.photos.find(photo => photo.name === 'embedded-late-jpeg');
  assert.equal(latePhoto.disposed, true);
  assert.equal(fixture.flow.getState().phase, 'empty');
  assert.ok(calls.filter(call => call === 'stop').length >= 1);
});

contractTest('destroy disposes the retained photo while an embedded camera session is active', async module => {
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() {},
      async capture() { return 'unused'; },
      async stop() {},
    },
  });
  await fixture.flow.chooseFromGallery();
  const retained = fixture.flow.getState().photo;
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  await fixture.flow.destroy();
  assert.equal(retained.disposed, true);
  assert.equal(fixture.flow.getState().photo, null);
});

contractTest('destroy invalidates callbacks immediately but waits for native stop before clearing state', async module => {
  const stopping = deferred();
  const calls = [];
  const fixture = createFixture(module, {
    embeddedCameraPreview: {
      isSupported: () => true,
      async start() { calls.push('start'); },
      async getSupportedFlashModes() { return ['off', 'torch']; },
      async capture() { return 'unused'; },
      stop() { calls.push('stop'); return stopping.promise; },
    },
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.startEmbeddedCamera({});
  const destroying = fixture.flow.destroy();
  assert.deepEqual(calls, ['start', 'stop']);
  assert.equal(fixture.flow.getState().phase, 'camera-active');
  stopping.resolve();
  const state = await destroying;
  assert.equal(state.phase, 'empty');
});

contractTest('processes a photo into an editable normalized result with stable item ids', async module => {
  const analyzed = [];
  const fixture = createFixture(module, {
    analyzeImageMeal: async input => {
      analyzed.push(input);
      return remoteEstimate();
    },
  });
  await fixture.flow.captureFromCamera();
  const result = await fixture.flow.process('en');

  assert.equal(result.phase, 'result');
  assert.equal(result.estimate.dishName, 'Rice bowl');
  assert.equal(result.estimate.items[0].id, 'item-1');
  assert.deepEqual(analyzed[0].image, { mimeType: 'image/jpeg', data: 'camera' });
  assert.equal(analyzed[0].language, 'en');
  assert.ok(analyzed[0].signal);
});

contractTest('cancels processing, keeps the photo, and ignores a late response', async module => {
  const pending = deferred();
  const fixture = createFixture(module, { analyzeImageMeal: () => pending.promise });
  await fixture.flow.captureFromCamera();
  const processing = fixture.flow.process('pt');
  assert.equal(fixture.flow.getState().phase, 'processing');
  fixture.flow.cancelProcessing();
  assert.equal(fixture.flow.getState().phase, 'photo');
  assert.equal(fixture.aborts.length, 1);
  pending.resolve(remoteEstimate());
  await processing;
  assert.equal(fixture.flow.getState().phase, 'photo');
  assert.equal(fixture.flow.getState().estimate, null);
});

contractTest('times out the whole analysis, aborts transport, and preserves the same photo for retry', async module => {
  const firstAnalysis = deferred();
  let timeoutCallback;
  let analyses = 0;
  const fixture = createFixture(module, {
    analyzeImageMeal: () => {
      analyses += 1;
      return analyses === 1 ? firstAnalysis.promise : Promise.resolve(remoteEstimate());
    },
    analysisTimeoutMs: 45,
    setTimer(callback) { timeoutCallback = callback; return 91; },
    clearTimer() {},
  });
  await fixture.flow.captureFromCamera();
  const retainedPhoto = fixture.flow.getState().photo;
  const processing = fixture.flow.process('pt');
  await new Promise(resolve => setImmediate(resolve));
  timeoutCallback();
  const timedOut = await processing;
  assert.equal(timedOut.phase, 'error');
  assert.equal(timedOut.error, 'analysis-timeout');
  assert.equal(timedOut.photo, retainedPhoto);
  assert.equal(retainedPhoto.disposed, false);
  assert.equal(fixture.aborts.length, 1);

  const retried = await fixture.flow.process('pt');
  assert.equal(retried.phase, 'result');
  assert.equal(retried.photo, retainedPhoto);
  firstAnalysis.resolve(remoteEstimate({ dishName: 'late result' }));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fixture.flow.getState().estimate.dishName, 'Rice bowl');
});

contractTest('does not let a cancelled analysis clear the deadline of an immediate retry', async module => {
  const attempts = [deferred(), deferred()];
  const timers = new Map();
  let timerId = 0;
  let analysisIndex = 0;
  const fixture = createFixture(module, {
    analyzeImageMeal: () => attempts[analysisIndex++].promise,
    analysisTimeoutMs: 45,
    setTimer(callback) {
      timerId += 1;
      timers.set(timerId, callback);
      return timerId;
    },
    clearTimer(id) { timers.delete(id); },
  });
  await fixture.flow.captureFromCamera();
  const first = fixture.flow.process('pt');
  await new Promise(resolve => setImmediate(resolve));
  fixture.flow.cancelProcessing();
  const second = fixture.flow.process('pt');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([...timers.keys()], [2]);

  attempts[0].reject(Object.assign(new Error('cancelled'), { name: 'AbortError' }));
  await first;
  assert.deepEqual([...timers.keys()], [2]);
  timers.get(2)();
  const timedOut = await second;
  assert.equal(timedOut.error, 'analysis-timeout');
});

contractTest('dismisses an actionable analysis error back to the preserved photo', async module => {
  let fixture;
  fixture = createFixture(module, {
    analyzeImageMeal: async () => { throw new fixture.ClientError('network-unavailable'); },
  });
  await fixture.flow.captureFromCamera();
  const retainedPhoto = fixture.flow.getState().photo;
  assert.equal((await fixture.flow.process('pt')).error, 'network-unavailable');
  const dismissed = fixture.flow.dismissAnalysisError();
  assert.equal(dismissed.phase, 'photo');
  assert.equal(dismissed.photo, retainedPhoto);
  assert.equal(retainedPhoto.disposed, false);
});

contractTest('separates not-food and not-identifiable from transport errors', async module => {
  for (const status of ['not-food', 'not-identifiable']) {
    const fixture = createFixture(module, {
      analyzeImageMeal: async () => remoteEstimate({
        status,
        dishName: '',
        overallConfidence: 'low',
        assumptions: [],
        items: [],
      }),
    });
    await fixture.flow.captureFromCamera();
    const state = await fixture.flow.process('es');
    assert.equal(state.phase, 'not-identifiable');
    assert.equal(state.notIdentifiableReason, status);
  }
});

contractTest('maps every distinct capture and analysis failure with quota metadata', async module => {
  const captureCases = [
    ['camera-permission-denied', 'permission-denied'],
    ['image-processing-failed', 'invalid-photo'],
  ];
  for (const [sourceCode, expected] of captureCases) {
    const fixture = createFixture(module, {
      captureFromCamera: async () => { throw Object.assign(new Error(sourceCode), { code: sourceCode }); },
    });
    assert.equal((await fixture.flow.captureFromCamera()).error, expected);
  }

  const analysisCases = [
    ['quota-reached', 'quota-reached'],
    ['session-expired', 'session-expired'],
    ['service-unavailable', 'service-unavailable'],
    ['network-unavailable', 'network-unavailable'],
    ['invalid-response', 'invalid-response'],
  ];
  for (const [sourceCode, expected] of analysisCases) {
    let fixture;
    fixture = createFixture(module, {
      analyzeImageMeal: async () => { throw new fixture.ClientError(sourceCode, 41, 'image-user'); },
    });
    await fixture.flow.captureFromCamera();
    const state = await fixture.flow.process('pt');
    assert.equal(state.error, expected);
    assert.equal(state.retryAfterSeconds, 41);
    assert.equal(state.scope, 'image-user');
  }
});

contractTest('validates edits, confirms once, disposes the photo, and preserves edits on save failure', async module => {
  const fixture = createFixture(module);
  await fixture.flow.captureFromCamera();
  await fixture.flow.process('pt');
  fixture.flow.updateEstimate({ ...fixture.flow.getState().estimate, dishName: '' });
  const invalid = await fixture.flow.confirm();
  assert.equal(invalid.phase, 'result');
  assert.ok(invalid.validationErrors.some(error => error.path === 'dishName'));

  fixture.flow.updateEstimate({ ...fixture.flow.getState().estimate, dishName: 'Edited bowl' });
  const confirmed = await fixture.flow.confirm();
  assert.equal(confirmed.phase, 'confirmed');
  assert.equal(fixture.confirmations[0].dishName, 'Edited bowl');
  assert.equal(fixture.photos[0].disposed, true);

  const failing = createFixture(module, { onConfirm: async () => { throw new Error('write failed'); } });
  await failing.flow.captureFromCamera();
  await failing.flow.process('pt');
  const failed = await failing.flow.confirm();
  assert.equal(failed.phase, 'result');
  assert.equal(failed.error, 'confirmation-failed');
  assert.equal(failing.photos[0].disposed, false);
  assert.equal(failed.estimate.dishName, 'Rice bowl');
});

contractTest('validates and normalizes the optional review without confirming or disposing the photo', async module => {
  const fixture = createFixture(module);
  await fixture.flow.captureFromCamera();
  await fixture.flow.process('pt');
  const photo = fixture.flow.getState().photo;

  fixture.flow.updateEstimate({ ...fixture.flow.getState().estimate, dishName: '' });
  const invalid = await fixture.flow.review();
  assert.ok(invalid.validationErrors.some(error => error.path === 'dishName'));
  assert.equal(fixture.reviews.length, 0);

  fixture.flow.updateEstimate({ ...fixture.flow.getState().estimate, dishName: 'Reviewed bowl' });
  const reviewed = await fixture.flow.review();
  assert.equal(reviewed.phase, 'result');
  assert.equal(reviewed.error, null);
  assert.equal(fixture.reviews[0].dishName, 'Reviewed bowl');
  assert.equal(fixture.confirmations.length, 0);
  assert.equal(photo.disposed, false);
});

contractTest('keeps the edited photo result available when opening review fails', async module => {
  const fixture = createFixture(module, {
    onReview: async () => { throw new Error('review unavailable'); },
  });
  await fixture.flow.captureFromCamera();
  await fixture.flow.process('pt');
  const failed = await fixture.flow.review();

  assert.equal(failed.phase, 'result');
  assert.equal(failed.error, 'invalid-response');
  assert.equal(failed.estimate.dishName, 'Rice bowl');
  assert.equal(fixture.photos[0].disposed, false);
});

contractTest('Diary opens the embedded preview once and leaves browsers idle', async module => {
  let calls = 0;
  for (const supported of [false, true]) {
    const {flow} = createFixture(module, {
      captureFromCamera: async () => { throw new Error('unexpected picker'); },
      embeddedCameraPreview: { isSupported: () => supported, async start() { calls++; }, async stop() {} }
    });
    await flow.openEmbeddedFromDiary();
    assert.equal(flow.getState().phase, supported ? 'camera-opening' : 'empty');
    if (!supported) continue;
    await flow.startEmbeddedCamera({});
    await flow.openEmbeddedFromDiary();
    assert.equal(flow.getState().phase, 'camera-active');
    await flow.cancelEmbeddedCamera();
    assert.equal(flow.getState().phase, 'empty');
  }
  assert.equal(calls, 1);
});
