<!-- PHASE1-FINAL-DELIVERY -->

# Release Notes

## Version 0.1.0 - Framework Foundation

Release status: Candidate pending final acceptance.

### Delivered capabilities

- Exact Node.js and npm runtime baseline.
- Reproducible dependency installation.
- Strict TypeScript configuration.
- Six framework layer path aliases.
- Playwright Chromium, Firefox and WebKit projects.
- Native HTML, JSON and JUnit reporting.
- Full-page failure screenshots and retained failure traces.
- ESLint, Prettier and Dependency Cruiser.
- Shared VS Code configuration.
- Framework foundation regression tests.
- Project architecture and governance documentation.

### Security remediation

- Removed xlsx 0.18.5.
- Updated mailparser to 3.15.2.
- Updated typescript-eslint to 8.74.0.
- Updated eslint to 10.16.0.
- Applied approved scoped transitive overrides.
- Reduced lockfile package entries from 540 to 498.
- Reduced full audit findings from 28 to 7.
- Eliminated all reported critical and high findings.

### Verification

| Check | Result |
|---|---|
| Clean npm installation | PASS |
| Approved dependency baseline | PASS |
| TypeScript compilation | PASS |
| ESLint | PASS |
| Prettier | PASS |
| Dependency Cruiser | PASS |
| Source file line limit | PASS |
| Foundation tests | 9/9 PASS |
| Native reports | PASS |
| Mandatory security gate | PASS |

Final regression duration: 3.75 seconds.

Execution workers: 2.

Verification timestamp: 2026-12-06T18:07:28.366Z.

### Known limitations

- Seven moderate ExcelJS-related findings are accepted
  temporarily under AD-068.
- Deprecated transitive dependencies remain documented.
- Windows and Jenkins validation remain pending.
- Full business-level email and Google APIs integration
  remains pending.
- Execution architecture, Data Layer, Reporting Layer,
  independent parallel runs and business integration
  are assigned to subsequent phases.

### Delivery

The release will be identified by Git tag v0.1.0
after final acceptance and merge into main.

GitHub is the authoritative delivery mechanism.
No separate ZIP delivery is required.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

### Final evidence capture enhancement

AD-072 is implemented and verified.

- Native full-page screenshots on test failure.
- Screenshot attachments available in Playwright JSON.
- Verified on Chromium, Firefox and WebKit.
- Failure trace configuration remains unchanged.
- No additional dependencies.

Latest foundation regression:

- Passed: 9.
- Failed: 0.
- Flaky: 0.
- Skipped: 0.
- Workers: 2.
- Duration: 3.113 seconds.

All four configured quality checks passed.

This verification supersedes the earlier regression
duration recorded in this release note.
