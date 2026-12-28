'use strict';

// Static review hints only. Never used to skip a test or infer runtime coverage.
const fs = require('node:fs');
const path = require('node:path');

function inventory(file, source) {
  const count = pattern => [...source.matchAll(pattern)].length;
  return {
    file,
    opens: count(/\bopenApp\s*\(/g),
    reloads: count(/\bpage\.reload\s*\(/g),
    languageChanges: count(/\bsetAppLanguage\s*\(/g),
    contexts: count(/\bbrowser\.newContext\s*\(/g),
    fixedWaits: count(/\bpage\.waitForTimeout\s*\(/g),
    runtimeHints: count(/\b(?:legacy|vite|usesFrozenLegacyLoader)\b/gi)
  };
}

if (require.main === module) {
  const root = path.join(__dirname, '../tests/smoke');
  const files = fs.readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.spec.js'))
    .map(entry => path.join(entry.parentPath, entry.name)).sort();
  if (!files.length) throw new Error('No smoke specs found');
  const rows = files.map(file => inventory(path.relative(root, file).split(path.sep).join('/'),
    fs.readFileSync(file, 'utf8')));
  console.log(JSON.stringify({ unit: 'textual occurrences, including cutover', rows }, null, 2));
}
module.exports = { inventory };
