const test = require('node:test');
const assert = require('node:assert/strict');
const { inventory } = require('../../scripts/ci-smoke-inventory.cjs');

test('static inventory separates helper calls from explicit reloads without emitting source', () => {
  const row = inventory('example.spec.js', "openApp(page); setAppLanguage(page, 'pt'); page.reload(); browser.newContext(); page.waitForTimeout(100); usesFrozenLegacyLoader; openApp(page);");
  assert.deepEqual(row, { file: 'example.spec.js', opens: 2, reloads: 1,
    languageChanges: 1, contexts: 1, fixedWaits: 1, runtimeHints: 1 });
});

test('static inventory does not multiply loops or count longer identifiers', () => {
  const row = inventory('a.spec.js', 'for (const tab of tabs) openApp(page); reopenApp(page);');
  assert.equal(row.opens, 1);
  assert.equal(row.reloads, 0);
});
