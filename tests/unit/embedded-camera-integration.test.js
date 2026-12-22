const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('C3 composes the bounded native preview into the real image-meal flow', () => {
  const app = read('src/App.jsx');
  const controller = read('nutrition-tracker-controller.js');
  assert.match(app, /embeddedCameraPreview:\s*embeddedMealCameraPreview/);
  assert.match(app, /preprocessEmbeddedCapture:\s*prepareEmbeddedMealPhoto/);
  assert.match(app, /function prepareEmbeddedMealPhoto[\s\S]*preprocessMealImage\(sourceBlob\)/);
  assert.match(app, /previewUrl[\s\S]*whenProcessed:\s*processed[\s\S]*toRequestImage/);
  assert.match(controller, /onCameraSurface:[\s\S]*startEmbeddedCamera/);
  assert.match(controller, /onEmbeddedCapture:[\s\S]*captureEmbeddedCamera/);
  assert.match(controller, /onEmbeddedPhotoPainted:[\s\S]*confirmEmbeddedPhotoPainted/);
  assert.match(controller, /onEmbeddedPhotoPaintFailed:[\s\S]*rejectEmbeddedPhotoPaint/);
  assert.match(controller, /onCancelCamera:[\s\S]*cancelEmbeddedCamera/);
  assert.match(app, /addAppStateListener:[\s\S]*androidAppRuntime\.addAppStateListener/);
  assert.match(app, /openCameraSettings:[\s\S]*androidAppRuntime\.openSettings/);
  assert.match(controller, /data-camera-open-settings[\s\S]*data-image-meal-choose-gallery/);
  assert.match(controller, /onChoose: async [^]*?await flow\.cancelEmbeddedCamera\(\)[^]*?await flow\.chooseFromGallery\(\)/);
  assert.match(controller, /onBarcode: async [^]*?await closeImageMealMode\(\)[^]*?setBarcodeModalOpen\(true\)/);
  assert.match(controller, /data-camera-close[\s\S]*focus\(\{ preventScroll: true \}\)/);
  assert.match(controller, /!isActive[\s\S]*interruptEmbeddedCamera/);
  assert.match(controller, /imageMealCameraActive:[\s\S]*cancelImageMealCamera/);
});

test('C3 preserves a localized transparent viewport, HTML controls, theme tokens, and reduced motion', () => {
  const css = read('one-ui.css');
  assert.match(css, /html:has\(\[data-camera-native-active="true"\]\)/);
  assert.match(css, /\[data-embedded-camera="true"\][\s\S]*border-radius:\s*26px/);
  assert.match(css, /\[data-camera-corner\][\s\S]*radial-gradient/);
  assert.match(css, /\[data-camera-controls="true"\][\s\S]*backdrop-filter:\s*blur/);
  assert.match(css, /@keyframes embeddedCameraOpen/);
  assert.match(css, /@keyframes embeddedCameraCapture/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\[data-embedded-camera="true"\]\s*\{\s*animation:\s*none/);
  assert.match(css, /\[data-camera-corner\][\s\S]*--camera-stage-radius/);
  assert.match(css, /\[data-camera-shutter="true"\][\s\S]*var\(--accent-action-fill\)/);
  assert.match(css, /body:has\(\[data-camera-native-active="true"\]\)[\s\S]*overflow:\s*hidden/);
  assert.match(css, /body:has\(\[data-camera-geometry-locked="true"\]\) \[data-app-main="adicionar"\][\s\S]*overflow:\s*hidden/);
  assert.match(css, /body:has\(\[data-camera-geometry-ready="true"\]\) \[data-app-main="adicionar"\]/);
  assert.match(css, /body:has\(\[data-one-ui-root\]\[data-theme="dark"\]\):has\(\[data-camera-native-active="true"\]\)/);
  assert.match(css, /data-camera-shutter[\s\S]*\):focus-visible\s*\{[\s\S]*outline:\s*3px/);
  assert.match(css, /data-image-meal-announcement[\s\S]*clip:\s*rect/);
  assert.match(css, /data-camera-permission-recovery[\s\S]*accent-danger-bg/);
  assert.match(css, /data-image-meal-state="camera-frozen"[\s\S]*data-camera-frozen-photo/);
  assert.match(css, /data-camera-stage-overlay[\s\S]*position:\s*fixed/);
  assert.match(css, /data-camera-backdrop-pane[\s\S]*backdrop-filter:\s*blur/);
  assert.match(css, /data-camera-stage-viewport[\s\S]*grid-area:\s*2 \/ 2/);
  assert.match(css, /data-camera-flash="true"[\s\S]*height:\s*46px/);
  assert.match(css, /data-camera-close="true"[\s\S]*width:\s*46px[\s\S]*height:\s*46px/);
});

test('CAM-RED-4 wires the native flash command to the localized accessible control', () => {
  const controller = read('nutrition-tracker-controller.js');
  const flow = read('image-meal-flow.js');
  const screen = read('image-meal-screen.js');
  const preview = read('src/composite/embedded-camera-preview.js');
  const css = read('one-ui.css');
  assert.match(controller, /onCameraFlashToggle:[\s\S]*toggleEmbeddedCameraFlash/);
  assert.match(flow, /toggleEmbeddedCameraFlash[\s\S]*supportedModes\.includes\("torch"\)/);
  assert.match(flow, /native-capture-resolved[\s\S]*setFlashMode\("off"\)/);
  assert.match(screen, /Flash encendido/);
  assert.match(screen, /data-camera-flash[\s\S]*aria-pressed/);
  assert.match(preview, /setFlashMode\(\{ flashMode \}\)/);
  assert.match(preview, /currentFlashMode !== 'off'[\s\S]*flashMode: 'off'/);
  assert.match(css, /data-camera-flash-state="on"[\s\S]*#f4c26b/);
});
