const test = require('node:test');
const assert = require('node:assert/strict');
const {
  detectBrowser, isEligible, isSafeEntry, hasSeen, markSeen,
} = require('../../shortcut-eligibility.js');

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const safari = iphone + ' Version/18.2 Mobile/15E148 Safari/604.1';
const browsers = [
  ['safari', safari],
  ...[
    ['chrome', 'CriOS/131.0.6778.134'],
    ['firefox', 'FxiOS/133.0'],
    ['edge', 'EdgiOS/131.0.2903.92'],
    ['opera', 'OPiOS/2.2.0'],
    ['opera', 'OPT/4.0.0'],
    ['opera', 'OPX/2.1'],
  ].map(([name, token]) => [name, iphone + ' ' + token + ' Mobile/15E148 Safari/604.1']),
  ['internal', iphone + ' Mobile/15E148 Instagram 350.0.0'],
  ['unknown', iphone + ' Mobile/15E148'],
];

for (const [name, ua] of browsers) {
  const token = ua.slice(iphone.length).trim().split('/')[0];
  test('iPhone recognizes ' + name + ' (' + token + ') and excludes native and standalone', () => {
    assert.equal(detectBrowser(ua), name);
    for (const native of [false, true]) {
      for (const standalone of [false, true]) {
        assert.equal(isEligible({ua, native, standalone}), !native && !standalone,
          JSON.stringify({native, standalone}));
      }
    }
  });
}

test('the shortcut is never offered to Android web, tablets, desktops or an unidentified device', () => {
  for (const ua of [
    'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
    safari.replace('iPhone; CPU iPhone OS', 'iPad; CPU OS'),
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.2 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
    '',
  ]) {
    assert.equal(isEligible({ua, native:false, standalone:false}), false, ua);
  }
  assert.equal(detectBrowser(''), 'unknown');
});

test('public entry accepts only the root and Pages mount, with optional index.html', () => {
  for (const origin of ['https://example.invalid', 'http://localhost:5173']) {
    for (const path of ['/', '/index.html', '/nutrition-tracker/', '/nutrition-tracker/index.html']) {
      assert.equal(isSafeEntry(origin + path), true, origin + path);
      for (const suffix of [
        '?mode=verifyEmail&oobCode=fixture', '?mode=resetPassword', '?continueUrl=%2F',
        '?lang=es', '#recoverEmail', '#/login', '?', '#',
      ]) {
        assert.equal(isSafeEntry(origin + path + suffix), false, path + suffix);
      }
    }
  }
});

test('unsafe origins, credentials, relative entries and unrelated paths bypass the guide', () => {
  for (const url of [
    '', 'not a URL', '/', 'index.html', '//example.invalid/', '/nutrition-tracker/',
    'file:///index.html', 'capacitor://localhost/', 'ftp://example.invalid/', 'about:blank',
    'https://fixture@example.invalid/', 'http://fixture:sample@example.invalid/index.html',
    'https://example.invalid/nutrition-tracker', 'https://example.invalid/nutrition-tracker/privacy/',
    'https://example.invalid/another/index.html', 'https://example.invalid/__/auth/action',
    'https://example.invalid/index.html/extra',
  ]) assert.equal(isSafeEntry(url), false, url);
});

function storageFor(values) {
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

test('one local marker survives account changes, stays per storage and resets on site data clear', () => {
  const values = new Map([['appLang', 'es'], ['tutorialSeen_main', 'true']]);
  const storage = storageFor(values);
  assert.equal(hasSeen(storage), false);
  assert.equal(values.size, 2);
  markSeen(storage);
  assert.equal(hasSeen(storageFor(values)), true);
  assert.equal(values.size, 3);
  const first = new Map(values);
  values.set('fb_uid', 'fixture-a');
  assert.equal(hasSeen(storageFor(values)), true);
  values.delete('fb_uid');
  assert.equal(hasSeen(storageFor(values)), true);
  values.set('fb_uid', 'fixture-b');
  markSeen(storageFor(values));
  assert.equal(values.get('fb_uid'), 'fixture-b');
  values.delete('fb_uid');
  assert.deepEqual(values, first);
  assert.equal(values.get('appLang'), 'es');
  assert.equal(values.get('tutorialSeen_main'), 'true');
  assert.equal(hasSeen(storageFor(new Map())), false);
  values.clear();
  assert.equal(hasSeen(storage), false);
});

test('missing storage, blocked reads and failed writes do not interrupt navigation', () => {
  const denied = () => { throw Object.assign(new Error('blocked'), {name:'SecurityError'}); };
  const full = () => { throw Object.assign(new Error('full'), {name:'QuotaExceededError'}); };
  for (const storage of [null, undefined, {getItem:denied, setItem:denied}, {getItem:()=>null, setItem:full}]) {
    assert.doesNotThrow(() => hasSeen(storage));
    assert.doesNotThrow(() => markSeen(storage));
  }
  assert.equal(hasSeen(storageFor(new Map())), false);
});
