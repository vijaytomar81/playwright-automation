# Phase 7 Delivery Plan — Fixture Integrations

| Item | Plan |
| --- | --- |
| Planned branch | `feature/phase-07-fixture-integrations` |
| Prerequisite | Phase 6 accepted for the environment and API contracts used here |
| Status | In progress |

## Goal

Complete the shared framework integrations that business Playwright tests use
to access prepared test data, application endpoints, browser selection, and
reporting fields. Keep Playwright responsible for test discovery and execution.

## Scope

- Expose composed native Playwright fixtures through
  `frameworkLayer/execution/fixtures/index.ts`.
- Provide prepared Data Layer cases to `specDriven` and `dataDriven` tests.
- Apply each case's execution count and browser settings, with explicit run
  parameters taking precedence where agreed.
- Provide application endpoints to tests through the endpoint fixture.
- Provide schema-named reporting helpers: `attachReportingField` for one
  field and `attachInTestReport` for a group. Convert input values to strings
  before attaching them through Playwright's native `testInfo.attach` API.
- Enforce business spec signatures and reporting attachment usage with ESLint.
- Keep `npx tsc --noEmit` responsible for TypeScript type checks; it does not
  enforce source-code patterns.

## Verification

- TypeScript compilation passes with `npx tsc --noEmit`.
- ESLint passes with the approved business test signature and reporting
  attachment rules.
- Framework and business specs can import the composed APIs from
  `@framework/execution/fixtures`.
- Reporting attachments are consumed by the existing native-results reader.
- No custom test runner or duplicate data path resolver is introduced.

## Boundaries

Phase 7 delivers reusable fixture integrations. Phase 8 owns approved
business-level tests, POMs, journeys, data and expected outcomes. Phase 9 owns
Playwright Test Explorer hierarchy selection. Phase 10 owns Jenkins integration.
Phase 11 owns final integrated cross-platform and security validation.
