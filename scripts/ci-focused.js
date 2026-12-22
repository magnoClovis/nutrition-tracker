const {execFileSync} = require('node:child_process');
const fs = require('node:fs');

function argumentsFor(suite, specs, project) {
  if (!['legacy', 'vite'].includes(suite) || !Array.isArray(specs) || !specs.length ||
      (project && !['desktop-chromium', 'mobile-chromium'].includes(project))) {
    throw new Error('Expected legacy|vite, spec[:line] and optional desktop-chromium|mobile-chromium');
  }
  const filters = specs.map(spec => {
    if (typeof spec !== 'string' || !/^tests\/smoke\/[a-z0-9.-]+\.spec\.js(?::[1-9]\d*)?$/.test(spec) ||
        !fs.existsSync(spec.split(':')[0])) throw new Error('Invalid or missing Playwright spec');
    // Playwright interprets filters as regexes, including on Windows.
    const [name, line] = spec.split('/').pop().split(':');
    return '[/\\\\]' + name.replaceAll('.', '\\.') + '$' + (line ? ':' + line : '');
  });
  return ['test', '--config=' + (suite === 'vite' ? 'playwright.vite.config.js' : 'playwright.config.js'),
    ...(project ? ['--project=' + project] : []),
    ...(specs.every(require('./ci-incremental').isPublic) ? ['--no-deps','--workers=2'] : []),
    ...filters];
}

function run(suite, specs, project) {
  const args = argumentsFor(suite, specs, project);
  const publicOnly = specs.every(require('./ci-incremental').isPublic);
  const env = {...process.env};
  if (publicOnly) {
    env.TROFIA_PUBLIC_SMOKE = '1';
    for (const key of ['NUTRITION_TEST_EMAIL', 'NUTRITION_TEST_PASSWORD', 'FIREBASE_APPCHECK_DEBUG_TOKEN', 'TROFIA_CI_APP_CHECK_TOKEN']) delete env[key];
  } else if (env.TROFIA_PUBLIC_SMOKE || !require('../tests/smoke/test-credentials').hasCredentials) {
    throw new Error('Authenticated test account required; refusing a skipped run');
  }
  execFileSync(process.execPath, [require.resolve('@playwright/test/cli'), ...args], {stdio: 'inherit', env});
}

if (require.main === module) {
  if (process.env.GITHUB_ACTIONS === 'true') {
    const specs = JSON.parse(process.env.SELECTED_SPECS);
    for (const suite of ['legacy', 'vite']) run(suite, specs);
  } else {
    const [suite, spec, project] = process.argv.slice(2);
    run(suite, [spec], project);
  }
}
module.exports = {argumentsFor};
