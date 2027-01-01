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
  for(const key of Object.keys(env))if(/^(TROFIA_E5_|NUTRITION_TEST_SECONDARY_)/i.test(key))delete env[key];
  if (publicOnly) {
    env.TROFIA_PUBLIC_SMOKE = '1';
    for (const key of ['NUTRITION_TEST_EMAIL', 'NUTRITION_TEST_PASSWORD', 'FIREBASE_APPCHECK_DEBUG_TOKEN', 'TROFIA_CI_APP_CHECK_TOKEN']) delete env[key];
  } else if (env.TROFIA_PUBLIC_SMOKE || !require('../tests/smoke/test-credentials').hasCredentials) {
    throw new Error('Authenticated test account required; refusing a skipped run');
  }
  execFileSync(process.execPath, [require.resolve('@playwright/test/cli'), ...args], {stdio: 'inherit', env});
}

// Only reviewed public specs. The runtimes serve distinct ports;
// override the default shared output and reporters before starting either.
function verifyPublic(runtime,specs,report,list,workers=1){
  if(![1,2].includes(workers)||report.config.metadata.trofiaRuntime!==runtime || report.config.workers!==workers)
    throw Error('Wrong public environment');
  const {rows,globalErrors}=require('./ci-smoke-report.cjs').analyze(report);
  if(globalErrors||rows.some(row=>!row.clean))throw Error('Public results incomplete');
  const pending=new Set();
  for(const file of specs)for(const project of ['desktop-chromium','mobile-chromium'])
    pending.add(project+':'+file.slice('tests/smoke/'.length));
  function visit(suite){
    for(const spec of suite.specs)for(const t of spec.tests){
      if(!specs.includes('tests/smoke/'+spec.file)||!['desktop-chromium','mobile-chromium'].includes(t.projectId))
        throw Error('Unexpected public test');
      pending.delete(t.projectId+':'+spec.file);
    }
    for(const child of suite.suites||[])visit(child);
  }
  report.suites.forEach(visit);
  if(pending.size)throw Error('Missing public project');
  const ids=rows.map(row=>row.id).sort();
  const discovery=require('./ci-smoke-report.cjs').analyze(list);
  if(list.config.metadata.trofiaRuntime!==runtime||discovery.globalErrors||
    discovery.rows.some(row=>row.outcomes.length))throw Error('Invalid public discovery');
  require('node:assert/strict').deepEqual(ids,discovery.rows.map(row=>row.id).sort());
  return ids;
}

async function publicPair(specs, launch, source=process.env) {
  if (!Array.isArray(specs) || !specs.length || !specs.every(s=>
    typeof s==='string' && require('./ci-incremental').isPublic(s))) throw Error('Public specs required');
  const env = {...source,TROFIA_PUBLIC_SMOKE:'1'};
  for (const k of Object.keys(env))
    if (/NUTRITION_TEST|APPCHECK|APP_CHECK|PLAYWRIGHT_JSON|PLAYWRIGHT_HTML|^TROFIA_E5_/i.test(k)) delete env[k];
  const single=source.TROFIA_DRAFT_RUNTIME==='vite' && require('./ci-incremental').publicCssOnly(specs);
  // Two workers total: one per runtime, or both on isolated Vite fixtures.
  const workers=single&&source.TROFIA_PUBLIC_WORKERS==='2'&&specs.length>1?2:1;
  const commands=(single?['vite']:['legacy','vite']).map(runtime=>[
    ...argumentsFor(runtime,specs,undefined,workers),'--reporter=list','--output=test-results/public-'+runtime
  ]);
  const results=await Promise.allSettled(commands.map(async args=>launch(args,env)));
  if (results.some(r=>r.status!=='fulfilled'||r.value!==0)) throw Error('Public matrix failed');
  return commands.length;
}

// Serial default. Preserve the existing order for public rollback and direct calls.
function runDraft(specs,execute=run,runtime='both'){
  if(!Array.isArray(specs)||!specs.length) throw Error('Empty selection');
  const publicOnly=specs.every(require('./ci-incremental').isPublic);
  const suites=publicOnly?['legacy','vite']:runtime==='vite'?['vite']:['vite','legacy'];
  for(const suite of suites){
    if(!publicOnly&&suite==='legacy'&&runtime==='mixed'){
      const keep=require('./ci-incremental').legacySubset(specs);
      execute(suite,keep.length?keep:specs);
    }else execute(suite,specs);
  }
}

if (require.main === module) {
  if (process.env.GITHUB_ACTIONS === 'true') {
    const specs = JSON.parse(process.env.SELECTED_SPECS);
    if (process.env.TROFIA_PUBLIC_WORKERS==='2' && process.env.TROFIA_PUBLIC_SERIAL!=='1') {
      const inventories=[];
      publicPair(specs,(args,env)=>new Promise((resolve,reject)=>{
        const runtime=args[1].includes('vite')?'vite':'legacy';
        const file='test-results/public-'+runtime+'-'+require('node:crypto').randomUUID()+'.json';
        fs.mkdirSync('test-results',{recursive:true});
        const list=JSON.parse(execFileSync(process.execPath,[require.resolve('@playwright/test/cli'),
          ...args.filter(a=>!a.startsWith('--reporter=')),'--list','--reporter=json'],
          {env,timeout:30000,maxBuffer:16000000,stdio:['ignore','pipe','pipe']}));
        const child=require('node:child_process').spawn(process.execPath,
          [require.resolve('@playwright/test/cli'),...args.map(a=>a==='--reporter=list'?'--reporter=list,json':a)],
          {env:{...env,PLAYWRIGHT_JSON_OUTPUT_FILE:file},stdio:'inherit'});
        child.once('error',reject);
        child.once('close',code=>{
          if(code!==0){
            if(code===1)require('./ci-public-replay.cjs').countercheck(runtime,file,specs);
            return resolve(code);
          }
          try{
            inventories.push(verifyPublic(runtime,specs,JSON.parse(fs.readFileSync(file,'utf8')),list,
              args.includes('--workers=2')?2:1));
            resolve(code);
          }catch(error){reject(error);}
        });
      })).then(count=>{
        require('node:assert/strict').equal(inventories.length,count);
        if(count===2)require('node:assert/strict').deepEqual(inventories[0],inventories[1]);
      }).catch(()=>{console.error('Public matrix failed');process.exitCode=1;});
    } else {
      require('./ci-auth-lanes.cjs').focused(specs,process.env,runDraft)
        .then(summary=>summary&&console.log('CI_OPT_LANES '+JSON.stringify(summary))).catch(error=>{
        console.error('Authenticated matrix failed:',error.code==='ISOLATION'?'isolation':'execution');
        process.exitCode=1;
      });
    }
  } else {
    const [suite, spec, project] = process.argv.slice(2);
    run(suite, [spec], project);
  }
}
module.exports = {argumentsFor,publicPair,verifyPublic,runDraft};
