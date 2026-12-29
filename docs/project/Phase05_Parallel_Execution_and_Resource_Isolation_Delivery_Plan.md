# Phase 5 Delivery Plan — Parallel Execution and Resource Isolation

| Item           | Plan                                                           |
| -------------- | -------------------------------------------------------------- |
| Version        | v0.5.0                                                         |
| Planned branch | `feature/phase-05-parallel-execution`                          |
| Prerequisite   | Phase 4 accepted                                               |
| Status         | Complete; owner accepted the documented Windows Allure HTML exception    |

## Objective

Allow independent executions to run simultaneously without sharing or
overwriting one another's run-specific resources and outputs.

## Confirmed implementation contract

- Generate and reserve one unique RunId workspace before data preparation
  and native reporters start. Use that identity through configuration and
  worker propagation; do not create a second invocation staging directory.
- Write native reports, framework/data diagnostics, browser artifacts, and
  generated execution data directly under `reports/<RunId>/`.
- Keep each run's reports and artifacts in its RunId directory, including
  `results.json`, `results.xml`, Playwright HTML, raw Allure results and
  generated Allure HTML when available.
- Publish JSON, JUnit XML and Playwright HTML to configured project-root
  destinations after finalization. Publish Allure HTML only after successful
  generation. Serialize root publishing so overlapping completions cannot
  interleave files; the latest publisher determines the root-level report set.
  Interrupted runs retain their archive and leave root reports as published
  by another completed run.
- After execution, publish freshly generated, validated test data back to its
  configured output location; do not rewrite files that were only reused.
- Seed each default Playwright last-run file from the most recently completed
  run into the new RunId's `test-results/` directory. Playwright updates that
  file directly in the run workspace.
- Retention cleanup preserves the report directory containing the newest
  completed last-run state until a newer state is archived.
- Retain the RunId workspace as the run archive, including after failed or
  canceled execution. Remove its active marker during normal reporter exit;
  cleanup must not remove another active run.
- Keep active run folders out of retention cleanup.
- Allure HTML generation uses the run's private `allure-results/` and writes
  to its `allure-report/` directory before successful output is published to
  the project root.
- Remove `evidence-reports/` as an unused destination and remove its active
  configuration, ignore and discovery references.

## Delivery sequence

1. Define independent-run requirements, shared-resource risks, and the
   isolation guarantees expected from the framework.
2. Identify run-specific state, temporary resources, browser artifacts, and
   output locations that require isolation.
3. Implement isolation using the established execution context and run
   identity mechanisms.
4. Verify overlapping runs with different and identical hierarchy/parameter
   combinations as applicable.
5. Verify failure, cancellation, and cleanup paths do not leak or remove
   another run's resources.
6. Update architecture, requirements traceability, verification records, and
   release notes.
7. Obtain owner acceptance, merge to `main`, and prepare the approved v0.5.0
   release.

## Verification and completion gate

- Concurrent independent runs do not collide in state, resources, or outputs.
- Failure and cleanup in one run do not affect another run.
- Applicable load/concurrency, regression, and platform checks pass.
- Quality gates and approved functional checks pass; evidence is recorded.
- Owner acceptance is recorded before merge and release.

## Earlier Phase 5 checkpoint — superseded by RunId workspace revision

- macOS quality gates passed: typecheck, lint, formatting, and dependency
  boundary checks.
- macOS framework suite passed at the earlier checkpoint: 577/577 tests with four Playwright workers,
  including Chromium, Firefox, WebKit, and two overlapping invocations against
  the same project root.
- `git diff --check` passed.
- Windows verification is prepared in the established
  [Windows_Check workflow](../../Windows_Check/README.md); it has not been run.
- The Windows check requires the pushed Phase 5 branch contents. Windows
  verification remains pending; merge and release remain subject to owner
  acceptance.

## RunId workspace revision — 2026-12-18

- Removed the separate invocation ID and `playwright-run-staging/` workspace.
- Changed native report generation and pre-execution data generation to use
  the reserved `reports/<RunId>/` directory directly.
- Changed project-root JSON and XML destinations to `results.json` and
  `results.xml`; Playwright HTML uses `playwright-report/`.
- Added serialized publishing of project-root reports and the normal
  `npx playwright show-report playwright-report` command.
- Repository quality gates passed after the revision: typecheck, lint,
  formatting, and dependency boundary checks.
- The final focused artifact, reporter, lifecycle, parallel execution, and
  reporting integration suite passed: 79/79 tests with one worker. This
  includes the interrupted-run check that confirms incomplete runs do not
  publish over project-root reports.
- A full framework run attempted 572 tests with four workers: 520 passed and
  52 were unexpected. Most unexpected results were browser process launch
  failures in the current Mac execution environment; two old assertions
  expecting staging-era destinations were then corrected and passed in
  focused reruns. This full run is not recorded as passed.
- `git diff --check` passed. Windows verification is pending and must retain
  the previously accepted exceptions accurately: Windows Allure HTML was
  excepted because Java was unavailable, and full/production npm audits did
  not complete because of corporate TLS certificate verification. Those
  audits are not recorded as passed.

## Full Mac verification — 2026-12-21

- Repository quality gates passed: typecheck, lint, formatting, and dependency
  boundary checks.
- The complete framework suite passed: 576/576 tests with four workers,
  including Chromium, Firefox, WebKit, and overlapping-run isolation checks.
- The first sandboxed attempt could not launch browsers because macOS denied
  browser process registration. The same suite passed when rerun with the
  required browser process permissions.
- Windows verification was completed on 2026-12-21; see the closure record below.

## Phase 5 closure — 2026-12-21

- The owner accepted Phase 5 as complete with the Windows Allure HTML
  limitation recorded as an environment exception. Java is unavailable on
  the Windows verification machine, so Allure HTML generation cannot succeed
  there.
- Windows quality, Data Layer, discovery, browser foundation and parallel
  execution checks passed. The Phase 5 overlapping-run test passed (1/1).
- The full Windows framework run had 577 passed and one failed test per
  browser. The reporting-only run had 39 passed and one failed test. Each
  failure is the same Allure-dependent lifecycle assertion at
  `frameworkTests/reporting/lifecycle-integration.spec.ts:229`: it expects a
  previously generated staging `index.html` even when Allure generation
  failed on Windows. The reporting suite also records the expected
  `ALLURE_HTML_GENERATION_FAILED` warning.
- The Windows audit commands exited successfully, but their logs reported
  moderate dependency findings (9 in the full audit, 8 in the production
  audit). These findings are recorded as accepted Windows audit exceptions;
  the audits are not described as vulnerability-free.
- Phase 5 isolation requirements are accepted as complete. The Windows
  Allure HTML output remains unavailable on that machine; this does not block
  closure. Phase 6 environment setup and API integration remain planned work;
  fixture integrations are assigned to Phase 7 and business-level journeys to
  Phase 8.

## Boundaries

This phase owns simultaneous-run and resource isolation. Phase 6 owns
environment setup and API integration; Phase 7 owns fixture integrations and
Phase 8 owns business journeys, Phase 9 owns BrowserStack, and Jenkins
integration belongs to Phase 11; final validation belongs to Phase 12.
