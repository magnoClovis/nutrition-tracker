const {execFileSync} = require('node:child_process');
const fs = require('node:fs');

function argumentsFor(suite, specs, project, publicWorkers=2) {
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
  const publicOnly = specs.every(require('./ci-incremental').isPublic);
  if (publicOnly && ![1,2,3,4].includes(publicWorkers)) throw Error('Invalid public worker limit');
  const both = new Set(specs.map(s=>s.split(':')[0])).size === 2;
  const limit = both && !project ? publicWorkers : Math.min(publicWorkers,2);
  return ['test', '--config=' + (suite === 'vite' ? 'playwright.vite.config.js' : 'playwright.config.js'),
    ...(project ? ['--project=' + project] : []),
    ...(publicOnly ? ['--no-deps','--workers='+limit] : []),
    ...filters];
}

function run(suite, specs, project) {
  const args = argumentsFor(suite, specs, project,Number(process.env.TROFIA_PUBLIC_WORKERS || 2));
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

// Only the two reviewed public specs. The runtimes serve distinct ports;
// override the default shared output and reporters before starting either.
async function publicPair(specs, launch, source=process.env) {
  if (!Array.isArray(specs) || !specs.length || !specs.every(s=>
    typeof s==='string' && require('./ci-incremental').isPublic(s))) throw Error('Public specs required');
  const env = {...source,TROFIA_PUBLIC_SMOKE:'1'};
  for (const k of Object.keys(env))
    if (/NUTRITION_TEST|APPCHECK|APP_CHECK|PLAYWRIGHT_JSON|PLAYWRIGHT_HTML/i.test(k)) delete env[k];
  const commands=['legacy','vite'].map(runtime=>[
    ...argumentsFor(runtime,specs,undefined,2),'--reporter=list','--output=test-results/public-'+runtime
  ]);
  const results=await Promise.allSettled(commands.map(async args=>launch(args,env)));
  if (results.some(r=>r.status!=='fulfilled'||r.value!==0)) throw Error('Public matrix failed');
}

if (require.main === module) {
  if (process.env.GITHUB_ACTIONS === 'true') {
    const specs = JSON.parse(process.env.SELECTED_SPECS);
    if (process.env.TROFIA_PUBLIC_WORKERS==='4' && process.env.TROFIA_PUBLIC_SERIAL!=='1') {
      publicPair(specs,(args,env)=>new Promise((resolve,reject)=>{
        const child=require('node:child_process').spawn(process.execPath,
          [require.resolve('@playwright/test/cli'),...args],{env,stdio:'inherit'});
        child.once('error',reject);
        child.once('close',resolve);
      })).catch(()=>{console.error('Public matrix failed');process.exitCode=1;});
    } else for (const suite of ['legacy', 'vite']) run(suite, specs);
  } else {
    const [suite, spec, project] = process.argv.slice(2);
    run(suite, [spec], project);
  }
}
module.exports = {argumentsFor,publicPair};
