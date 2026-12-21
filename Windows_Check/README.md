# Windows Regression and Phase 4–5 Verification

Run the consolidated Windows verification from the repository root in
PowerShell:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1
```

The script checks the Node.js and npm versions required by `package.json`,
reuses the existing `node_modules` installation, and runs the repository
quality gates. It then runs the Phase
3 Data Layer functional suite, checks framework discovery, runs the Phase 1
foundation regression on Chromium, Firefox, and WebKit, and runs the complete
framework suite on each of those three browsers. The full suite includes the
Phase 2 execution and discovery checks. A focused Phase 4 reporting run also
checks workbook styles, schema selection, duration formatting, diagnostics,
screenshots, and the eleven-sheet review fixture. The final checks run full and
production npm audits and verify the installed ExcelJS overrides and a
relative hyperlink workbook round trip.

The verification also runs a named Phase 3 partial-preparation regression. It
checks mixed channel success and skip reporting, stale JSON protection, and
the all-channels-failed outcome; its result is recorded separately in the run
archive.

Phase 5 adds the named `13_phase5_parallel_execution` check. It starts two
Playwright CLI runs concurrently against the same checkout and verifies that
each succeeds with a separate `reports/<RunId>/` archive. It also checks that
the serialized project-root `results.json`, `results.xml`, and
`playwright-report/` destinations contain a complete report from one run. The
framework and data-preparation logs (`framework-logs.json` and
`data-preparation-logs.json`) are stored directly in each RunId folder, along
with `results.json` and `results.xml`; there is no intermediate
`playwright-artifacts/` directory. The full framework and reporting suites
exercise RunId workspaces, artifact preservation, cleanup, email-body
generation, and publishing Allure HTML to the project root when generation
succeeds. The reporting suite verifies the shared Excel/email outcomes and
the per-run `email-body.html`. Its result is included in the timestamped logs
and summary.

For a manual failure/cancellation interaction check, create a temporary
60-second framework test:

```powershell
New-Item -ItemType Directory -Force frameworkTests/smoke | Out-Null
@'
import { test } from "@playwright/test";
test("Phase 5 cancellation check", async () => {
    await new Promise((resolve) => setTimeout(resolve, 60000));
});
'@ | Set-Content -Encoding utf8 frameworkTests/smoke/phase5-cancellation.spec.ts
```

Run that spec in one PowerShell window while a normal framework run is active
in a second window. Use `Ctrl+C` in the first window. Confirm the other run
finishes successfully with its own report and that the canceled run does not
leave an active marker or alter the sibling's outputs. Repeat with an
intentionally unmatched `--grep` filter to check that a failed run does not
change the sibling's outputs. Remove the temporary test after the check:

```powershell
Remove-Item frameworkTests/smoke/phase5-cancellation.spec.ts
```

Phase 5 does not add business journeys. Overlap using different and identical
business hierarchy/parameter combinations should be exercised when Phase 6
provides runnable business fixtures; the current automated overlap check uses
the same framework test selection and parameter set in both runs.

To run only the focused overlapping-run regression without the complete
Windows verification:

```powershell
npm run test:framework -- frameworkTests/execution/integration/parallel-execution.spec.ts --workers=1
```

For a manual `--last-failed` handoff check, temporarily add a failing framework
spec, run it once, then rerun the previous failure through Playwright's native
selection:

```powershell
New-Item -ItemType Directory -Force frameworkTests/smoke | Out-Null
@'
import { test } from "@playwright/test";
test("Phase 5 last-failed handoff", () => { throw new Error("Expected verification failure"); });
'@ | Set-Content -Encoding utf8 frameworkTests/smoke/phase5-last-failed.spec.ts
npm run test:framework -- frameworkTests/smoke/phase5-last-failed.spec.ts --workers=1
npm run test:framework -- --last-failed --workers=1
Remove-Item frameworkTests/smoke/phase5-last-failed.spec.ts
```

Confirm each run reports the deliberate failure and that the second run
selected it from the previous completed run's archived
`test-results/.last-run.json`. The temporary spec is not part of the commit.

The earlier Phase 3 Windows check was accepted with exceptions: the named
partial-preparation check passed 2/2; Windows Allure HTML was excepted because
Java was unavailable; and full/production npm audits could not complete because
of corporate TLS certificate verification. Those audits were not passed. The
Phase 5 Windows report must preserve those exceptions accurately.

The audits use `--audit-level=high` so accepted moderate findings do not
fail the command. Review the audit logs against AD-120 for any new findings.
The separate cell-note advisory and its usage restrictions remain recorded
in AD-120.

If the Playwright browsers are not installed yet, use:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -InstallBrowsers
```

The default run reuses `node_modules`. Use `-InstallDependencies` to run
`npm ci` when the lockfile has changed, dependencies are missing, or a clean
installation is needed.

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -InstallDependencies
```

The existing `-SkipInstall` switch remains supported for older commands.

After a successful full regression run, use the focused follow-up without
repeating the browser suites:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -ExcelJsOnly
```

Add `-InstallDependencies` to run `npm ci` before the focused checks.

Each run gets its own timestamped folder under `Windows_Check/verification/`.
It contains a transcript, one log per check, npm's debug logs, and a summary
with each check's exit code. Generated Playwright report and test-artifact
directories follow the repository's configured reporting paths. Per-run
diagnostic and native reports are retained under `reports/<RunId>/`; completed
runs publish `results.json`, `results.xml`, `playwright-report/`, and generated
`allure-report/` to their configured project-root locations. The console prints
`npx playwright show-report playwright-report` for the published Playwright
report.
After all checks finish, the script creates
`windows-check-<timestamp>.zip` in `Windows_Check/verification/`, containing
that run's timestamped log folder. The logs and run ZIP are Git-ignored.

To run the focused ExcelJS smoke check separately, use

```powershell
node .\Windows_Check\Verify-ExcelJs-Compatibility.cjs
npm audit --audit-level=high
npm audit --omit=dev --audit-level=high
```

## Optional eleven-sheet visual review

To generate a review workbook with representative diagnostics, run

```powershell
$env:REPORTING_DEMO = "1"
npm run test:framework -- frameworkTests/reporting/reporting-demo.spec.ts
Remove-Item Env:REPORTING_DEMO
```

The example intentionally fails one test and returns exit code 1. Its
`<RunId>_AllSheetsDemo.xlsx` is written under `reports/<RunId>/`. The standard
execution workbook is written alongside it. The verification script leaves
this example disabled and runs the non-failing eleven-sheet fixture test.
