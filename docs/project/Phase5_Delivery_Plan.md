# Phase 5 Delivery Plan — Parallel Execution and Resource Isolation

| Item           | Plan                                                           |
| -------------- | -------------------------------------------------------------- |
| Version        | v0.5.0                                                         |
| Planned branch | `feature/phase-05-parallel-execution`                          |
| Prerequisite   | Phase 4 accepted                                               |
| Status         | In progress; Mac verification passed; Windows check prepared |

## Objective

Allow independent executions to run simultaneously without sharing or
overwriting one another's run-specific resources and outputs.

## Confirmed implementation contract

- Create one unique invocation ID before reporters and execution data
  preparation start. Keep it stable through configuration evaluation and
  worker propagation.
- Write start-refreshed native reports, framework/data diagnostics and
  execution-generated data beneath `playwright-run-staging/<InvocationId>/`.
- Preserve completed artifacts under the unique `reports/<RunId>/` directory.
- After execution, publish freshly generated, validated test data back to its
  configured output location; do not rewrite files that were only reused.
- Seed each default Playwright last-run file from the most recently completed
  run into the new invocation's private output, then archive Playwright's
  updated state after its internal reporter completes.
- Retention cleanup preserves the report directory containing the newest
  completed last-run state until a newer state is archived.
- Remove only the completed invocation's temporary staging, and only after
  preservation succeeds. Failed finalization retains staging for recovery.
- Keep active run folders out of retention cleanup.
- Allure HTML generation uses the invocation's private staging directory;
  successful HTML is archived in that run's report directory.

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

## Verification record — 2026-12-18

- macOS quality gates passed: typecheck, lint, formatting, and dependency
  boundary checks.
- macOS framework suite passed: 577/577 tests with four Playwright workers,
  including Chromium, Firefox, WebKit, and two overlapping invocations against
  the same project root.
- `git diff --check` passed.
- Windows verification is prepared in the established
  [Windows_Check workflow](../../Windows_Check/README.md); it has not been run.
- The Windows check requires the pushed Phase 5 branch contents. Windows
  verification remains pending; merge and release remain subject to owner
  acceptance.

## Boundaries

This phase owns simultaneous-run and resource isolation. Business journeys
belong to Phase 6; Jenkins integration belongs to Phase 7.
