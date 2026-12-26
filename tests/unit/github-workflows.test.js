const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const ci = fs.readFileSync(path.join(root, '.github', 'workflows', 'ci.yml'), 'utf8');
const pages = fs.readFileSync(path.join(root, '.github', 'workflows', 'pages.yml'), 'utf8');
const documentationPreflight = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'documentation-preflight.yml'),
  'utf8'
);
const authenticatedLocalLease = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'authenticated-local-lease.yml'),
  'utf8'
);

const documentationOnlyPatterns = ['documentation/**', '*.md', '*.txt'];

function matchesDocumentationOnlyPattern(filePath) {
  if (filePath.startsWith('documentation/')) return true;
  if (filePath.includes('/')) return false;
  return filePath.endsWith('.md') || filePath.endsWith('.txt');
}

function heavyCiIsSkipped(changedPaths) {
  return changedPaths.length > 0 && changedPaths.every(matchesDocumentationOnlyPattern);
}

test('CI installs the headless shell for each Chromium job and keys quick npm by all lockfiles',()=>{
  assert.equal(ci.match(/run: npx playwright install chromium --only-shell\s*$/gm)?.length,4);
  const quick=ci.split('  quick:')[1].split('  focused:')[0];
  for(const prefix of ['', 'worker/', 'functions/']){
    assert.ok(quick.includes('            '+prefix+'package-lock.json\n') ||
      quick.includes('            '+prefix+'package-lock.json\r\n'));
  }
  for(const config of ['playwright.config.js','playwright.vite.config.js']){
    const source=fs.readFileSync(path.join(root,config),'utf8');
    assert.doesNotMatch(source,/\b(channel|executablePath)\s*:|headless\s*:\s*false/);
  }
  assert.doesNotMatch(ci,/--headed\b/);
});

test('legacy starts only after successful prerequisites; skipped work cannot approve integral',()=>{
  const job=ci.split('\n  test:')[1].split('\n  vite-smoke:')[0];
  const guard=job.split('id: chromium')[1].split('run: npx')[0];
  const gate=job.split('Fail job when a verification failed')[1];
  for(const id of ['preflight','unit','worker','functions']){
    assert.ok(guard.includes("steps."+id+".outcome == 'success'"));
    assert.ok(job.indexOf('id: '+id)<job.indexOf('id: chromium'));
    assert.ok(gate.includes('steps.'+id+'.outcome'));
  }
  assert.match(job,/Run legacy Playwright smoke tests\s+if: .*steps.chromium.outcome == 'success'/);
  assert.match(gate,/steps.smoke.outcome[\s\S]+-ne 'success'[\s\S]+throw/);
});

test('duration uploads stay separate from raw failure reports and never grant approval',()=>{
  for(const runtime of ['legacy','vite']){
    const block=ci.split('id: '+runtime+'_observation')[1].split('retention-days: 30')[0];
    assert.ok(block.includes("steps."+runtime+"_observation.outputs.durations == 'ready'"));
    assert.ok(block.includes('name: ci-duration-'+runtime+'-${{ github.run_id }}-${{ github.run_attempt }}'));
    assert.equal(block.split('path: ')[1].trim(),'ci-duration-'+runtime+'.json');
    assert.doesNotMatch(block,/secrets\.|playwright-report|test-results/);
  }
});

test('only the isolated public selection can request four workers',()=>{
  assert.equal(ci.split('TROFIA_PUBLIC_WORKERS:').length,2);
  assert.match(ci,/if: needs\.plan\.outputs\.mode == 'public'\s+env:\s+TROFIA_PUBLIC_WORKERS: '2'\s+SELECTED_SPECS:[^\n]+\s+run: node scripts\/ci-focused\.js/);
});

test('runs authenticated verification only in CI for each SHA', () => {
  assert.match(ci, /^    timeout-minutes:\s*90$/m);
  assert.match(ci, /NUTRITION_TEST_EMAIL:\s*\$\{\{ secrets\.NUTRITION_TEST_EMAIL \}\}/);
  assert.match(ci, /npm run test:smoke/);
  assert.match(ci, /group:\s*nutrition-authenticated-suite/);
  assert.match(ci, /cancel-in-progress:\s*false/);
  assert.doesNotMatch(pages, /NUTRITION_TEST_(?:EMAIL|PASSWORD)/);
  assert.doesNotMatch(pages, /test:smoke|Full Windows verification|pull_request:/);
});

test('reserves the authenticated CI concurrency group for a bounded local lease', () => {
  assert.match(authenticatedLocalLease, /name:\s*Authenticated local lease/);
  assert.match(authenticatedLocalLease, /workflow_dispatch:/);
  assert.match(authenticatedLocalLease, /lease_id:[\s\S]*required:\s*true[\s\S]*type:\s*string/);
  assert.match(authenticatedLocalLease, /permissions:[\s\S]*contents:\s*read/);
  assert.match(authenticatedLocalLease, /group:\s*nutrition-authenticated-suite/);
  assert.match(authenticatedLocalLease, /cancel-in-progress:\s*false/);
  assert.match(authenticatedLocalLease, /timeout-minutes:\s*60/);
  assert.doesNotMatch(authenticatedLocalLease, /secrets\.|NUTRITION_TEST_|FIREBASE_APPCHECK/);
});

test('deploys Pages only after successful main CI and checks out its exact SHA', () => {
  assert.match(pages, /workflow_run:[\s\S]*workflows: \[CI\][\s\S]*branches: \[main\]/);
  assert.match(pages, /github\.event\.workflow_run\.conclusion == 'success'/);
  const guard = pages.split('if: >-')[1].split('runs-on:')[0].trim().replace(/\s+/g,' ');
  assert.equal(guard, "github.event_name == 'workflow_dispatch' || (github.event_name == 'workflow_run' && " +
    "github.event.workflow_run.event == 'push' && github.event.workflow_run.head_branch == 'main' && " +
    "github.event.workflow_run.head_repository.full_name == github.repository && github.event.workflow_run.conclusion == 'success' && " +
    "github.event.workflow_run.head_sha != '')");
  assert.match(pages, /ref: \$\{\{ github\.event\.workflow_run\.head_sha \|\| github\.sha \}\}/);
  assert.doesNotMatch(pages, /^\s+quality:/m);
  assert.ok(pages.includes("group: pages-${{ github.event_name == 'workflow_dispatch' && github.sha || github.event_name == 'workflow_run' && github.event.workflow_run.head_branch == 'main' && github.event.workflow_run.event == 'push' && github.event.workflow_run.head_repository.full_name == github.repository && github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.head_sha || github.run_id }}"));
  for (const [job,required] of [['deploy','build'],['verify-deployment','deploy']]) {
    const section = pages.split('  '+job+':')[1];
    assert.ok(section);
    assert.ok(section.split('steps:')[0].includes('needs: '+required));
    assert.doesNotMatch(section.split('steps:')[0],/always\(|failure\(/);
  }
});

test('skips heavy CI only when every changed file is documentation-only', () => {
  for (const pattern of documentationOnlyPatterns) {
    const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const occurrences = ci.match(new RegExp(`- ['"]${escapedPattern}['"]`, 'g')) || [];
    assert.equal(occurrences.length, 2, `${pattern} must be ignored for push and pull_request`);
  }

  assert.equal(
    heavyCiIsSkipped(['documentation/README.md', 'documentation/estado-atual/ROADMAP.md']),
    true
  );
  assert.equal(heavyCiIsSkipped(['README.md', 'bug-inventory.txt']), true);
  assert.equal(heavyCiIsSkipped(['documentation/README.md', 'src/App.jsx']), false);
  assert.equal(heavyCiIsSkipped(['README.md', '.github/workflows/ci.yml']), false);
  assert.equal(heavyCiIsSkipped(['docs/README.md']), false);
});

test('runs a lightweight preflight for documentation path changes', () => {
  assert.match(documentationPreflight, /name:\s*Documentation preflight/);
  assert.match(documentationPreflight, /paths:[\s\S]*'documentation\/\*\*'[\s\S]*'\*\.md'[\s\S]*'\*\.txt'/);
  assert.match(documentationPreflight, /scripts\/preflight-release\.ps1/);
  assert.doesNotMatch(documentationPreflight, /npm ci|playwright|test:smoke|test:unit/);
});
