# Phase 5 Windows Verification Checklist

Status: prepared; not yet executed.

Run this checklist on a Windows machine using the pushed Phase 5 branch
contents. Check out `feature/phase-05-parallel-execution` and pull the latest
commit before starting the Windows checks.

## Environment and baseline

- Confirm Node.js `24.22.1` and npm `11.19.1`:

  ```powershell
  node --version
  npm --version
  ```

- Install dependencies and Playwright browsers:

  ```powershell
  npm ci
  npx playwright install
  ```

- Confirm the intended branch and a clean baseline before testing:

  ```powershell
  git branch --show-current
  git status --short
  ```

## Quality and regression checks

Run the repository quality gates and complete framework suite:

```powershell
npm run quality:check
npm run test:framework -- --workers=4
```

Expected: quality checks pass and all framework tests pass, including the
overlapping-invocation test, artifact finalization tests, partial-preparation
tests, reporting lifecycle test, and Chromium, Firefox, and WebKit checks.

For focused reruns:

```powershell
npx playwright test --config=playwright.framework.config.ts frameworkTests/execution/integration/parallel-execution.spec.ts --workers=1
npx playwright test --config=playwright.framework.config.ts frameworkTests/execution/artifacts/native-artifacts.spec.ts frameworkTests/execution/reporters/execution-reporter.spec.ts frameworkTests/execution/integration/partial-preparation.spec.ts frameworkTests/execution/lifecycle/execution-lifecycle.spec.ts frameworkTests/execution/lifecycle/failure-cleanup.spec.ts frameworkTests/reporting/lifecycle-integration.spec.ts --workers=1
```

## Two simultaneous invocations in one checkout

This verifies two distinct Playwright invocations against the same project
root, with the same framework selection and parameters.

1. In two separate PowerShell windows, change to the same repository checkout.
2. Record current run and staging directory names in either window:

   ```powershell
   Get-ChildItem reports -Directory | Select-Object -ExpandProperty Name
   Get-ChildItem playwright-run-staging -Directory -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name
   ```

3. Start this command in both windows as close together as possible:

   ```powershell
   npm run test:framework -- --grep "Resolves the authoritative reports root" --workers=1
   ```

4. Confirm both commands exit with code `0`. Confirm two new, distinct
   `reports/Framework_<RunId>/` folders exist. Each must contain its own
   configured `playwright-artifacts/results.json`, `playwright-artifacts/results.xml`,
   and `test-results/.last-run.json`.
5. Confirm the invocation-specific staging folders for both completed runs
   have been removed after successful finalization. Compare the folder list
   from step 2 so unrelated or still-active staging directories are not
   mistaken for leaks.
6. Confirm the two archived native JSON reports each contain the selected test
   title and neither report overwrote the other.

The automated `parallel-execution.spec.ts` test performs this same overlap on
the current project root and verifies distinct archived outputs.

## Failure and cancellation interaction

- Keep one normal invocation running in one PowerShell window.
- In a second window, start a separate invocation with a deliberately
  non-matching test filter:

  ```powershell
  npm run test:framework -- --grep "Phase5 deliberately unmatched test" --workers=1
  ```

- The unmatched invocation is expected to fail with a no-executable-tests
  diagnostic. Confirm the normal invocation still completes successfully and
  its report contains its own results.
- Repeat with a normal invocation in one window and cancel the other with
  `Ctrl+C`. Confirm cancellation does not remove or alter the sibling run's
  report or active marker. Check that the canceled invocation's run directory
  is not mistaken for a completed run and that its staging is retained for
  diagnosis when finalization did not complete.

## Last-failed handoff and retention

Use a temporary framework spec and remove it when finished:

```powershell
New-Item -ItemType Directory -Force frameworkTests/smoke | Out-Null
@'
import { test } from "@playwright/test";
test("Phase 5 last-failed handoff", () => { throw new Error("Expected verification failure"); });
'@ | Set-Content -Encoding utf8 frameworkTests/smoke/phase5-last-failed.spec.ts
npm run test:framework -- frameworkTests/smoke/phase5-last-failed.spec.ts --workers=1
npm run test:framework -- --last-failed --workers=1
```

Both runs are expected to report the deliberate failure. Confirm the second
run selected the failed test using the previous run's archived
`test-results/.last-run.json`. Confirm the newest completed run folder is
preserved during retention cleanup. Remove the temporary spec afterward:

```powershell
Remove-Item frameworkTests/smoke/phase5-last-failed.spec.ts
```

## Review and evidence

- Record Windows edition/build, Node/npm versions, browser versions, command
  exit codes, test counts, and any failures.
- Check that project-root destinations such as `playwright-artifacts/` and
  `allure-report/` were not overwritten by overlapping invocations; inspect
  each run's archived report directory for its outputs.
- Do not mark the Windows check complete if any run's results, staging,
  diagnostics, generated test data, or last-failed state overlaps another run.
- Phase 6 business journeys and environment/service endpoint settings are
  outside this Phase 5 check. Exercise overlapping hierarchy combinations
  when Phase 6 provides runnable business fixtures.
- The previously recorded Phase 3 Windows check remains accepted with
  exceptions: its named partial-preparation check passed (2/2); Windows Allure
  HTML was excepted because Java was unavailable; full and production npm
  audits could not complete because of corporate TLS certificate verification.
  Those audits were not passed and are not evidence for this Phase 5 check.
