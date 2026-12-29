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
- For both approaches, use the selected case's `executionCount` as the repeat
  count. A user-supplied native Playwright `--repeat-each` value overrides the
  case count; never multiply the values. Missing `executionCount` defaults to
  1, and remove the framework `REPEAT` parameter.
- For both approaches, an explicit browser execution parameter overrides the
  selected case's browser. If the case has no browser value, use the configured
  default browser.
- Provide application endpoints to tests through the endpoint fixture.
- Provide schema-named reporting helpers: `attachReportingField` for one
  field and `attachInTestReport` for a group. Convert input values to strings
  before attaching them through Playwright's native `testInfo.attach` API.
- Enforce business spec signatures and reporting attachment usage with ESLint.
- ESLint checks every `automationLayer/tests/**/*.spec.ts` for imports of
  `test`, `expect` and `getTestData` from the fixture barrel; `getTestData()`
  loading from `__filename`; native `test.describe()` and `test()` calls; a
  case-scoped `test.use()` containing `testCaseId` and `browserName` sourced
  from the selected case's resolved browser; and `testData` and `testCaseId`
  in the test callback fixtures.
- ESLint rejects direct Playwright `attach()` calls outside the reporting
  helper and low-level reporting reader tests.
- Keep `npx tsc --noEmit` responsible for TypeScript type checks; it does not
  enforce source-code patterns.

## Verification

- TypeScript compilation passes with `npx tsc --noEmit`.
- ESLint passes with the approved business test signature and reporting
  attachment rules.
- Framework and business specs can import the composed APIs from
  `@framework/execution/fixtures`.
- Repetition and browser selection follow the case data and explicit execution
  parameter precedence described above.
- Reporting attachments are consumed by the existing native-results reader.
- No custom test runner or duplicate data path resolver is introduced.

## Boundaries

Phase 7 delivers reusable fixture integrations. Phase 8 owns approved
business-level tests, POMs, journeys, data and expected outcomes. Phase 9 owns
BrowserStack integration. Phase 10 owns Playwright Test Explorer hierarchy
selection. Phase 11 owns Jenkins integration. Phase 12 owns final integrated
cross-platform and security validation.
