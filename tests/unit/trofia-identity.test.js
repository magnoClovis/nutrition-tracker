const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..');
const read = relativePath => fs.readFileSync(path.join(root, relativePath), 'utf8');

function pngDimensions(relativePath) {
  const bytes = fs.readFileSync(path.join(root, relativePath));
  assert.equal(bytes.subarray(1, 4).toString('ascii'), 'PNG');
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

test('Trofia identity is consistent across Capacitor, Android and Web', () => {
  const capacitor = JSON.parse(read('capacitor.config.json'));
  const manifest = JSON.parse(read('manifest.json'));
  const androidGradle = read('android/app/build.gradle');
  const androidStrings = read('android/app/src/main/res/values/strings.xml');
  const mainActivity = read('android/app/src/main/java/com/hermegas/trofia/MainActivity.java');

  assert.deepEqual(
    { appId: capacitor.appId, appName: capacitor.appName },
    { appId: 'com.hermegas.trofia', appName: 'Trofia' },
  );
  assert.equal(manifest.name, 'Trofia');
  assert.equal(manifest.short_name, 'Trofia');
  assert.match(androidGradle, /namespace\s*=\s*"com\.hermegas\.trofia"/);
  assert.match(androidGradle, /applicationId "com\.hermegas\.trofia"/);
  assert.match(androidStrings, /<string name="app_name">Trofia<\/string>/);
  assert.match(mainActivity, /^package com\.hermegas\.trofia;/m);
  assert.equal(
    fs.existsSync(path.join(root, 'android/app/src/main/java/com/hermegas/phrona/MainActivity.java')),
    false,
  );
});

test('Web identity uses only the regenerated Trofia icons', () => {
  const manifest = JSON.parse(read('manifest.json'));
  const index = read('index.html');
  const expected = [
    ['trofia-icon-192.png', 192, 192],
    ['trofia-icon-512.png', 512, 512],
    ['trofia-favicon-32.png', 32, 32],
    ['trofia-apple-touch-icon.png', 180, 180],
  ];

  assert.deepEqual(manifest.icons.map(icon => icon.src), [
    'trofia-icon-192.png',
    'trofia-icon-512.png',
  ]);
  const head = index.match(/<head>[\s\S]*?<\/head>/i)?.[0];
  assert.ok(head);
  assert.equal(head.match(/<title\b/gi)?.length, 1);
  assert.match(head, /<title>Trofia<\/title>/);

  for (const [filename, width, height] of expected) {
    assert.deepEqual(pngDimensions(filename), { width, height });
  }

  for (const filename of [
    'phrona-icon-192.png',
    'phrona-icon-512.png',
    'phrona-favicon-32.png',
    'phrona-apple-touch-icon.png',
  ]) {
    assert.equal(fs.existsSync(path.join(root, filename)), false);
  }
});

test('installed identity derives from the approved T and leaf master mark', () => {
  const masterMark = read('assets/brand/trofia-mark.svg');
  const foregroundMark = read('assets/brand/trofia-mark-foreground.svg');
  const generator = read('scripts/generate-brand-icons.mjs');
  const adaptiveIcon = read('android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml');
  const roundAdaptiveIcon = read('android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml');
  const vectorForeground = read('android/app/src/main/res/drawable/ic_launcher_foreground.xml');
  const monochrome = read('android/app/src/main/res/drawable/ic_launcher_monochrome.xml');

  assert.match(masterMark, /<title id="title">Trofia<\/title>/);
  assert.match(masterMark, /<rect[^>]+rx="16\.56"[^>]+fill="url\(#/);
  assert.match(masterMark, /M36 50C59 40 88 43 122 45/);
  assert.match(masterMark, /M118 74C121 49 137 40 173 44/);
  assert.match(foregroundMark, /translate\(54 54\) scale\(1\.016\)/);
  assert.match(read('assets/brand/trofia-mark-square.svg'), /rx="0"/);
  for (const color of ['#124434', '#327c50', '#fff9de', '#bcec80']) {
    assert.ok(masterMark.includes(color));
  }
  assert.match(generator, /trofia-icon-192\.png/);
  assert.match(generator, /trofia-icon-512\.png/);
  assert.match(generator, /ic_launcher_round\.png/);
  assert.match(generator, /ic_launcher_foreground\.png/);

  for (const xml of [adaptiveIcon, roundAdaptiveIcon]) {
    assert.match(xml, /@drawable\/ic_launcher_foreground/);
    assert.match(xml, /@drawable\/ic_launcher_background/);
  }
  for (const name of ['ic_launcher', 'ic_launcher_round']) {
    const xml = read('android/app/src/main/res/mipmap-anydpi-v33/' + name + '.xml');
    assert.match(xml, /@drawable\/ic_launcher_monochrome/);
    assert.match(xml, /@drawable\/ic_launcher_foreground/);
    assert.match(xml, /@drawable\/ic_launcher_background/);
  }
  assert.match(vectorForeground, /android:fillColor="#fff9de"/);
  assert.match(vectorForeground, /android:fillColor="#bcec80"/);
  assert.match(monochrome, /android:fillColor="#171717"/);
  const paths = xml => xml.match(/android:pathData="[^"]+"/g);
  assert.equal(paths(vectorForeground).length, 2);
  assert.deepEqual(paths(monochrome), paths(vectorForeground));
});

test('H2 keeps the approved spacing, paths and amber dot across themes', () => {
  const light = read('assets/brand/trofia-wordmark-claro.svg');
  const dark = read('assets/brand/trofia-wordmark-escuro.svg');
  const contours = s => s.replace(/fill="#[a-f0-9]+"/gi, '');
  assert.equal(contours(light), contours(dark));
  assert.match(light, /translate\(133 0\)/);
  assert.match(light, /fill="#174b37"/);
  assert.match(dark, /fill="#fff9de"/);
  assert.match(light, /<circle[^>]*fill="#ae6510"/);
  assert.match(dark, /<circle[^>]*fill="#d99a3b"/);
  assert.doesNotMatch(light, /<text/);
});
