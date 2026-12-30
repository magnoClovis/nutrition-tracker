const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const sources = [
  ['runtime', path.join(root, 'index.html')],
  ['legacy fixture', path.join(root, 'tests/fixtures/index.legacy.html')],
];

for (const [label, file] of sources) {
  test(`${label}: renders the approved branded startup layer`, () => {
    const source = fs.readFileSync(file, 'utf8');

    assert.match(source, /id="loading" role="status" aria-live="polite" aria-atomic="true"/);
    assert.match(source, /class="initial-loading-mark"/);
    const guard = source.indexOf("classList.add('android-brand-pending')");
    assert.ok(guard >= 0 && guard < source.indexOf('class="initial-loading-mark"'));
    assert.match(source, /\.android-brand-pending \.initial-loading-mark\{visibility:hidden;animation-play-state:paused\}/);
    assert.ok(source.includes("classList.remove('android-brand-pending')"));
    const artwork = source.split('class="initial-loading-mark"')[1].split('</svg>')[0];
    const curves = svg => Array.from(svg.matchAll(/<path[^>]* d="([^"]+)"/g), m => m[1]);
    const master = fs.readFileSync(path.join(root, 'assets/brand/trofia-wordmark-claro.svg'), 'utf8');
    assert.deepEqual(curves(artwork), curves(master));
    assert.match(artwork, /class="brand-letters"/);
    assert.match(artwork, /class="brand-dot" cx="338" cy="55"/);
    assert.match(source, /clip-path="url\(#brand-opening\)"/);
    assert.doesNotMatch(source, /border-top-color:#2a6a2a;animation:spin/);
  });

  test(`${label}: localizes honest startup copy without inventing phases`, () => {
    const source = fs.readFileSync(file, 'utf8');

    assert.match(source, /localStorage\.getItem\('appLang'\)/);
    assert.match(source, /'Loading…'/);
    assert.match(source, /'Cargando…'/);
    assert.match(source, /'Carregando…'/);
    assert.doesNotMatch(source, /Calculando calorias|Detectando ingredientes/);
  });

  test(`${label}: keeps the layer visible for the approved minimum and fails closed`, () => {
    const source = fs.readFileSync(file, 'utf8');

    assert.match(source, /window\.INITIAL_LOADING_MIN_MS = 900/);
    assert.match(source, /Math\.max\(0, window\.INITIAL_LOADING_MIN_MS - elapsed\)/);
    assert.match(source, /if \(window\.initialLoadingHideRequested\) return/);
    assert.match(source, /clearTimeout\(window\.initialLoadingHideTimer\)/);
    assert.match(source, /fade.finished.then/);
    assert.match(source, /if \(!loading.classList.contains\('is-ready'\)\) return/);
    assert.match(source, /window\.initialLoadingHideRequested = false/);
    assert.match(source, /el\.classList\.remove\('is-hidden', 'is-ready'\)/);
  });

  test(`${label}: exposes a static reduced-motion presentation`, () => {
    const source = fs.readFileSync(file, 'utf8');

    assert.match(source, /@media \(prefers-reduced-motion:reduce\)/);
    assert.match(source, /#loading,#loading \*.*animation:none!important/);
    assert.match(source, /\.brand-signature,\.brand-letters,\.brand-dot\{transform:none\}/);
  });
}
