# Smoke tests

Focused draft pilot (off by default): see documentation/estado-atual/CI_OPT_POLITICAS.md.
Only the isolated focused CI runner may split its local mutex. Never share
playwright/.auth/user-secondary.json or upload the session directory. Keep
local runs serial and use the standard account coordinator.

These tests are intentionally small and separate from the app code. They catch
the failures that have caused most regressions so far: boot errors, blank tabs,
language persistence, settings, backup, and logout.

## Sanitized browser diagnostics

The authenticated browser harness keeps HTTP 400 and unexpected console/page
errors as failures. On failure it reports the scenario phase, an allowlisted
domain, a path with variable segments redacted, request method, HTTP status and
error class. Query strings, request/response bodies, headers, account IDs,
credentials and raw exception messages are never copied into this diagnostic.
Unknown domains are labeled `external-host`; unknown URL segments become
`:redacted`. A network request failure is diagnostic context, not by itself a
new assertion failure. A 400 is not automatically ignored; use the sanitized
origin to investigate it before changing any allowlist.

On a bootstrap timeout, the harness also reports only fixed boolean state of
`#loading`, its hide request/timers, whether the app shell exists, and an
allowlisted `document.readyState`. It never copies loading text or profile
contents. `net::ERR_ABORTED` requests alone do not establish why bootstrap
stalled; compare the DOM state and the order of events before changing runtime.

The GenericDialog export fixture has one explicitly classified console marker,
`controlled-export-error`. It is emitted only for the static, intentionally
thrown `Falha visual controlada` error. The visual test still requires exactly
two such errors; an unexpected export error remains critical. Never restore raw
console messages merely to satisfy a test assertion.

Fixture restoration must be inside `finally` and every independent restore
action must be attempted even when an earlier one fails. A failure is reported
as `authenticated-fixture-restore-failed:<step>`, without the fixture value.
Each comma-separated path uses one-based action indices, not counts. For example,
`2.1,2.3` denotes failures in children 1 and 3 of the second restoration action.

In authenticated-flows, await mealFixture registration before the first fixture write.
The cleanup context uses the existing setup state, not the scenario's mutable
storage. Before mutation it opens a recovery writer, verifies its identity
and checks the scenario snapshots. On teardown it closes the scenario page,
restores through the already-open writer, then checks the result in a fresh
context. Only successful verification permits the backup timeout annotation.
Identity or restoration errors block reuse; never infer recovery from a
subsequent green case. This is not a durable backup against worker loss.

## One-time setup

```powershell
cd C:\Users\clovi\OneDrive\GitHub\nutrition-tracker
npm.cmd install
npx.cmd playwright install chromium
```

## Run public smoke tests

```powershell
npm.cmd run test:smoke
```

If PowerShell still cannot find `npm.cmd`, add Node to the current terminal
session and run it through the full path:

```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
& "C:\Program Files\nodejs\npm.cmd" run test:smoke
```

## Run preflight plus smoke tests

```powershell
npm.cmd test
```

## Run authenticated smoke tests

Use a disposable Firebase test account, never a personal account. Fill the
ignored local file `tests/test-user.local.json` manually:

```json
{
  "email": "",
  "password": ""
}
```

Keep the fields empty until the disposable account is available. The file and
the generated `playwright/.auth/user.json` session are ignored by Git. After the
first successful login, Playwright reuses that storage state instead of logging
in before every authenticated test.

For future CI runs, set `NUTRITION_TEST_EMAIL` and
`NUTRITION_TEST_PASSWORD` through GitHub Secrets. Environment variables take
priority over the local JSON file.

When neither source has complete credentials, authenticated tests are skipped
with this message:

```text
credenciais de teste não configuradas — preencha tests/test-user.local.json ou defina NUTRITION_TEST_EMAIL/NUTRITION_TEST_PASSWORD
```

Firebase Auth and Firestore are the only real remote integrations used by the
authenticated suite. The managed AI Worker, Open Food Facts, and the advanced-report server are
always intercepted; the tests never send real requests to those services.

### Shared-account coordination

The authenticated suites mutate language, pantry fixtures, and diary data in
one shared disposable account. They must never run concurrently.

The global authenticated setup provides three fail-closed guards:

- an atomic `%LOCALAPPDATA%\Trofia\authenticated-smoke.lock` serializes local
  worktrees; a dead-process or older-than-two-hours lock can be reclaimed;
- before login, a local run refuses to start while the GitHub Actions workflow
  `CI` is queued or running. Only public run IDs appear in the error.
- after that fast guard, a local run dispatches `Authenticated local lease`,
  waits until it owns the shared `nutrition-authenticated-suite` concurrency
  group, and only then logs in. Teardown cancels the lease and waits for its
  completion before releasing the local lock.

Typical guard messages are:

```text
authenticated-smoke-local-run-active
authenticated-smoke-github-ci-active:<public-run-id>
```

Do not delete a live lock or bypass these errors. Wait for the other run to
finish. GitHub Actions already serializes its own authenticated runs through
the `nutrition-authenticated-suite` concurrency group.

The workflow `.github/workflows/authenticated-local-lease.yml` reserves that
same group and has a 60-minute safety timeout if a local process dies before
teardown. Acquisition, listing, cancellation or confirmation failures stop the
local suite before it can use the shared account. The workflow receives only an
opaque UUID and does not receive Firebase credentials, App Check tokens or user
data.

Tests that need filled and empty Diary states must not search for arbitrary
pre-existing meals in the shared account. Reserve distinct historical civil
dates that do not overlap other fixtures, snapshot both dates, write and verify
the controlled state in fresh browser contexts before opening the visual
context, navigate directly to the exact dates, assert the fixture-specific
marker, and restore plus re-verify both snapshots in `finally`.

Lease cancellation is idempotent. If the first `gh run cancel` call fails
transiently, teardown reads the public run state: an already completed run is
accepted, while a still-active run receives another cancellation request inside
the existing bounded release window. The suite still fails closed if completion
cannot be confirmed; do not manually delete the local lock while its owner
process is alive.

For authenticated Vite runs, define all three App Check inputs in the same
process from `npm run build:vite` through Playwright:

```text
FIREBASE_APPCHECK_DEBUG_TOKEN
VITE_FIREBASE_WEB_APP_ID
VITE_RECAPTCHA_ENTERPRISE_SITE_KEY
```

The debug token is a registered secret and must never be printed, traced or
committed. The `VITE_*` values must already exist when the bundle is built.
Missing configuration remains a fail-closed error; do not replace it with a
retry, larger timeout or forced UI action.

The test runner starts the app locally at `http://127.0.0.1:8765/index.html`.
That local server is implemented in Node at `tests/smoke/serve-static.js`, so
Python is not required for the smoke suite.

## Organização ORG-PREP

Este README pré-existente continua sendo o guia de setup e lease autenticado. Para cada arquivo que for movido durante a ORG, acrescentar aqui: arquivo | fluxo | origem | projeto Playwright | fixture/restauração. Os arquivos atuais serão mapeados na ORG-0; esta preparação não muda o gate.
