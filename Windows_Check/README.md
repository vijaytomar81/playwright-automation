# Windows Regression and Phase 4 Reporting Verification

Run the consolidated Windows verification from the repository root in
PowerShell:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1
```

The script checks the Node.js and npm versions required by `package.json` and
runs `npm ci` followed by the repository quality gates. It then runs the Phase
3 Data Layer functional suite, checks framework discovery, runs the Phase 1
foundation regression on Chromium, Firefox, and WebKit, and runs the complete
framework suite on each of those three browsers. The full suite includes the
Phase 2 execution and discovery checks. A focused Phase 4 reporting run also
checks workbook styles, schema selection, duration formatting, diagnostics,
screenshots, and the eleven-sheet review fixture. The final checks run full and
production npm audits and verify the installed ExcelJS overrides and a
relative hyperlink workbook round trip.

The audits use `--audit-level=high` so accepted moderate findings do not
fail the command. Review the audit logs against AD-120 for any new findings.
The separate cell-note advisory and its usage restrictions remain recorded
in AD-120.

If the Playwright browsers are not installed yet, use:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -InstallBrowsers
```

Use `-SkipInstall` when `node_modules` is already installed from the current
lockfile.

After a successful full regression run, use the focused follow-up without
repeating the browser suites:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -SkipInstall -ExcelJsOnly
```

Omit `-SkipInstall` to run `npm ci` before the focused checks.

Each run gets its own timestamped folder under `Windows_Check/verification/`.
It contains a transcript, one log per check, npm's debug logs, and a summary
with each check's exit code. Generated Playwright report and test-artifact
directories continue to follow the repository's configured reporting paths.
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
