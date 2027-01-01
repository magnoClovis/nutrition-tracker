'use strict';
// Infrastructure is post-merge only. Workflows, provenance validators, dependencies,
// permissions and unknown inputs are excluded by construction.
const allowed=/^(?:documentation\/(?:estado-atual|historico)\/[\w.-]+\.md|tests\/unit\/[\w.-]+\.test\.js|tests\/smoke\/[\w.-]+\.spec\.js|src\/(?:components|leaf|composite)\/[\w-]+\.jsx?|(?:add-screen|app-header-navigation|diary-screen|meal-result-sheet|nutrition-tracker-controller|pantry-screen|metrics-screen|temporal-field|numeric-field|i18n)\.js|one-ui\.css|scripts\/ci-(?:(?:auth-lanes|legacy-minimum|main-integration|attempt-chain|full-reuse)\.cjs|(?:focused|incremental)\.js)|tests\/smoke\/diary-fixture\.cjs)$/;
// Only these exact reporting/size and recovery fixture transitions qualify.
// In particular this does not allow arbitrary smoke helpers or retry changes.
const recoveryFile='tests/smoke/meal-cleanup.cjs';
const recoveryGuide='tests/smoke/README.md';
const reviewed=new Map([
  [recoveryFile,['7ae6f3cf6f8644279902bc0b789e9a43a2a6832f','80b606b193e4fc3755332b2e022f6bac5c9d9082']],
  [recoveryGuide,['776394ddcb4957def3a8fe0cc0d4842dce87d0d9','661b677eada04f04c48a154295d5cf9608e4e562']],
  ['scripts/ci-smoke-observation.cjs',['9dbcd23ccb61cf11ff455e7e869bffc79567cac5','55e968e379d6d649b9a77fa526be7f19cb6ab5ce']],
  ['scripts/ci-integrated-review.cjs',['d391414de67ca964fbe9d2baf63f2effe7989f29','9548972d5ae624e64087bff3c1ed2fd8b2fe6846']]
]);
const verification=['app.js','nutrition-tracker.jsx','src/App.jsx','login-screen.js',
  'verify-email-screen.js','tests/smoke/app.smoke.spec.js','tests/unit/app-entry.test.js',
  'tests/unit/login-screen.test.js','tests/unit/verify-email-screen.test.js'];
function eligible(paths,before,ref,git,ready=false){
  const infra=paths.some(p=>p.startsWith('scripts/ci-'));
  if(ready&&infra)return false;
  const auth=!infra&&verification.every(p=>paths.includes(p));
  if(paths.includes(recoveryFile)||paths.includes(recoveryGuide)){
    if(!infra||![recoveryFile,recoveryGuide,'tests/unit/meal-cleanup.test.js',
      'tests/smoke/authenticated-flows.spec.js'].every(p=>paths.includes(p)))return false;
  }
  if(infra){
    if(!paths.includes('tests/unit/ci-integrated-review.test.js'))return false;
  }else if(!auth&&(!paths.includes('add-screen.js')||!paths.includes('app-header-navigation.js')))return false;
  const raw=git('diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',before,ref).split('\0');
  if(raw.pop()!==''||raw.length!==2*paths.length)return false;
  const pending=new Set(paths);
  for(let i=0;i<raw.length;i+=2){
    const file=raw[i+1];
    const m=/^:(100644|000000) 100644 ([a-f0-9]{40}) ([a-f0-9]{40}) ([MA])$/.exec(raw[i]);
    if(!pending.delete(file)||!m||(m[1]==='000000')!==(m[4]==='A'))return false;
    if(auth){
      if(m[4]!=='M'||!(verification.includes(file)||/^documentation\/(?:estado-atual|historico)\/[\w-][\w.-]*\.md$/.test(file)))return false;
    }else if(reviewed.has(file)){
      if(!reviewed.get(file).every((hash,index)=>hash===m[index+2]))return false;
    }else if(!allowed.test(file))return false;
  }
  if(pending.size)return false;
  const proofFiles=['.github/workflows/ci.yml','scripts/ci-job-proof.cjs','scripts/ci-merge-evidence.cjs',
    'scripts/ci-independent-jobs.cjs','scripts/ci-observation-summary.cjs','scripts/ci-operations.cjs'];
  const blobs=git('rev-parse',...[before,ref].flatMap(rev=>proofFiles.map(p=>rev+':'+p))).trim().split(/\s+/);
  return blobs.length===2*proofFiles.length&&proofFiles.every((_,i)=>
    /^[a-f0-9]{40}$/.test(blobs[i])&&blobs[i]===blobs[i+proofFiles.length]);
}
function witness(pair,jobs,tree,checkout){
  const [legacy,vite]=pair;
  const full='3a1f21a9aa7757d5deeb7f4dca90c06a89c2a2c7be0bde4c1656d45df4481f4a';
  const gate=jobs.find(j=>j.name==='Trofia - integral');
  if(!gate||gate.conclusion!=='success'||gate.steps.filter(s=>
    s.name==='Require both complete jobs on this revision'&&s.status==='completed'&&s.conclusion==='success').length!==1||
    pair.length!==2||legacy.runtime!=='legacy'||vite.runtime!=='vite'||legacy.legacyPolicy||vite.legacyPolicy||
    legacy.clean!==211||legacy.pending!==10||vite.clean!==221||vite.pending!==0||
    !pair.every(x=>x.tree===tree&&x.checkout===checkout&&x.expected===221&&x.observed===221&&
      x.inventoryDigest===full&&x.observedIds===full&&x.missing===0&&x.globalErrors===0))
    throw Error('Independent full inventory not confirmed');
}
module.exports={eligible,witness};
