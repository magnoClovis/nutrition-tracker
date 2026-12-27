'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

// Only a full CI invocation can opt in. Never share results across workers
// via the account, GitHub artifacts, another run or a different checkout.
function enabled(env = process.env) {
  return env.TROFIA_BACKUP_RETRY === '1' && env.GITHUB_ACTIONS === 'true' &&
    ['test','vite-smoke'].includes(env.GITHUB_JOB) && env.GITHUB_RUN_ATTEMPT === '1' &&
    /^[1-9]\d*$/.test(env.GITHUB_RUN_ID) && /^[a-f0-9]{40}$/.test(env.GITHUB_SHA);
}
function permit(project, id, env) {
  if (!enabled(env) || !id || !['desktop-chromium','mobile-chromium'].includes(project.name))
    throw Error('backup-retry-scope');
  const digest = createHash('sha256').update(JSON.stringify([env.GITHUB_RUN_ID,
    env.GITHUB_RUN_ATTEMPT,env.GITHUB_SHA,env.GITHUB_JOB,project.name,id])).digest('hex');
  return path.join(project.outputDir, '.backup-retry-'+digest);
}
function consume(info, env = process.env) {
  if (!info.retry) return;
  if (info.retry !== 1) throw Error('backup-retry-limit');
  // No permit after assertion errors, broken cleanup, interrupted workers or setup failures.
  fs.unlinkSync(permit(info.project,info.testId,env));
}
function authorize(test, result, env = process.env) {
  if (!enabled(env) || result.retry !== 0 || result.status !== 'timedOut' ||
      test.expectedStatus !== 'passed' || test.retries !== 1 ||
      path.basename(test.location.file) !== 'authenticated-flows.spec.js' ||
      test.title !== 'exports, previews, imports, and verifies a real backup round trip' ||
      result.errors.length !== 1 ||
      !Number.isSafeInteger(test.timeout) || test.timeout <= 0 ||
      !result.errors[0].message?.includes('Test timeout of '+test.timeout+'ms exceeded.') ||
      !result.annotations.some(a=>a.type==='backup-export-timeout-restored')) return false;
  fs.writeFileSync(permit(test.parent.project(),test.id,env),'',{flag:'wx'});
  return true;
}
class BackupReporter {
  onTestEnd(test, result) {
    if (authorize(test,result)) console.log('CI_OPT_BACKUP retry permitted after verified cleanup');
    if (result.retry === 1 && result.status === 'passed' && enabled() &&
        path.basename(test.location.file)==='authenticated-flows.spec.js') {
      const note = 'Backup: instabilidade no primeiro teste; segunda tentativa aprovada no mesmo job.';
      console.log('::warning::'+note);
      if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,note+'\n');
    }
  }
}
module.exports = BackupReporter;
Object.assign(module.exports,{enabled,authorize,consume});
