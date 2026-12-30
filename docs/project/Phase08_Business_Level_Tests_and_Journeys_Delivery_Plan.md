# Phase 8 Delivery Plan — Business-Level Tests and Journeys

| Item           | Plan                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------- |
| Version        | v0.8.0                                                                                   |
| Planned branch | `feature/phase-08-business-test-journeys`                                                |
| Prerequisite   | Phase 7 fixture integrations accepted; Phase 6 contracts accepted for operations used |
| Status         | In progress; UI journey foundation is being defined before page and test implementation  |

## Objective

Implement approved business-level tests using the accepted framework,
environment configuration, API integrations, Data Layer, reporting and
isolation capabilities.

## Scope definition

Before implementing each journey, record the approved Business, Brand,
Product, Channel and Environment scope; source test case and action details;
POMs and UI actions when UI automation applies; API operations when the
journey is API-only or includes API steps; required test data and its source;
external dependencies; and expected outcomes.

Do not infer business rules, hierarchy values, journey steps, test data or
expected outcomes. Keep environment URLs, credentials and API keys in the
Phase 6 environment configuration and secret profiles.

### Agreed UI-first journey approach

- Begin with UI journeys. The initial journey scope covers New Business, MTA,
  MTC, Renewal and owner-approved subjourneys across the configured hierarchy
  and environment values. Environment readiness does not block defining the
  journey structure; target readiness is checked when execution depends on it.
- Resolve application routes through the Phase 6 environment configuration
  and endpoint fixture. The consuming test supplies the resolved route and
  other journey inputs, including prepared business data, to the journey.
- New Business is one journey with Annual and Monthly variants. Payment
  frequency is supplied as journey data; share journey steps where the
  approved UI flow is the same. MTA may contain multiple separately named
  subjourneys, each with its own journey file.
- Keep journey names in `automationLayer/journeys/journey.catalog.ts`. The
  catalog maps names such as `newBusiness.Annual` and `newBusiness.Monthly`
  to individual journey files under `automationLayer/journeys/`; it does not
  contain journey steps. Add MTA subjourneys to the catalog as they are
  approved. Do not add a generic reuse-scope directory. Put genuinely shared
  UI helpers under `automationLayer/pages/utils/` or another folder whose name
  describes its responsibility.
- Journey functions may capture UI evidence into an evidence object supplied
  by the consuming test. The test attaches the collected, schema-approved
  fields with `attachInTestReport` in `finally`, so values captured before a
  later failure remain available in the report. Journey files do not call the
  reporting helper directly.
- Case IDs select test data in Playwright specs. Expected business outcomes
  are asserted in specs. Neither belongs in the reusable journey setup.
- Use the other project's exported files as reference material only. The
  current project's configured hierarchy, environment and approved journey
  sources remain authoritative.

## Native Data Layer case consumption

Both `specDriven` and `dataDriven` tests consume the prepared channel JSON
selected by Business, Brand, Product, Channel and data mode. Reuse the paths
resolved during Data Layer preparation, including run-specific copies. Test
registration and fixtures must not independently reconstruct those paths or
repeat Data Layer validation.

- A `specDriven` test selects exactly one case with `test.use({ testCaseId,
  browserName })`. Missing or unknown IDs fail with a clear framework
  diagnostic.
- A `dataDriven` journey is authored once. During native Playwright discovery,
  register one native test for each case and use `testCaseId` to
  connect registration to its data.
- Cases default to `executionFlag: true`. Register cases with either flag
  value; visibly skip a test when its selected case has
  `executionFlag: false`, for both approaches.
- Use Phase 7 fixture behavior for case repetition and browser selection:
  `executionCount` controls repetition unless native `--repeat-each` is
  supplied, and an explicit browser execution input overrides the case browser.
  Missing values use the Phase 7 defaults.
- Expose schema-backed, product-specific data properties to test authors so
  editor completion and TypeScript catch misspelled field names. Keep runtime
  validation in the Data Layer.

Business tests import the final composed Playwright `test` and `expect` from
`frameworkLayer/execution/fixtures/index.ts`. The data-case fixture composes
with the existing browser and application-endpoint fixtures. Use the existing
execution error layer for structured framework warnings and errors; keep Data
Layer validation diagnostics in the Data Layer.

The fixture barrel exports `getTestData(sourceFile, testCaseId?)` for
discovery-time loading. Supplying an ID returns one case; omitting it returns
the ID-keyed case collection. Business tests use native `test.describe()`,
`test.use({ testCaseId, browserName })`, and `test()` calls. The runtime
fixture provides the complete channel case map as `testData` and the selected
`testCaseId`; it skips a selected case when its effective `executionFlag` is
false. ESLint checks every spec under `automationLayer/tests/` for imports of
`test`, `expect` and `getTestData` from the fixture barrel; `getTestData()`
loading from `__filename`; native `test.describe()` and `test()` calls; a
case-scoped `test.use()` containing `testCaseId` and `browserName`; and test
callback fixtures `testData` and `testCaseId`. Phase 7 owns the exact fixture
and browser source checks.

Optional execution-control fields are normalized by the framework: missing
`executionFlag` defaults to true, missing `executionCount` to 1, and missing
case browser to the configured default. A user-supplied execution browser
overrides the case browser.

Business specs add schema-approved report fields through the fixture API:
`attachReportingField(testInfo, field, value)` for one field and
`attachInTestReport(testInfo, values)` for a group. The field name is typed
from the reporting evidence schema, and all input values are converted to
strings before native Playwright attachment. Dates are written as ISO text;
objects and arrays are written as JSON text. ESLint rejects direct Playwright
`attach()` calls across TypeScript source except inside the helper and
low-level reporting reader tests. `npx tsc --noEmit` checks types but does
not enforce source patterns such as `test.describe()`, `test.use()`, or use
of these helpers.

The focused additions are:

```text
frameworkLayer/execution/
├── discovery/data-case-registration.ts
└── fixtures/data-case.fixture.ts
```

Existing preparation, schema, parameter, fixture-export and documentation
files may be updated to support the agreed interfaces and execution policy.

## POM organization and reuse

For UI automation, organize each page object as two files:

- `<page-name>.locators.ts` defines the page's native Playwright `Locator`
  instances using its `Page`.
- `<page-name>.actions.ts` defines page actions using those locators and
  native Playwright APIs.

Keep POMs outside individual spec files. Reuse a POM at the narrowest approved
scope where the same page and interactions apply: cross-business shared,
business shared, brand shared, or product specific. Place journey specs under
their registered hierarchy and execution-approach directories; shared POMs
remain independently importable from those specs. Do not copy a POM into each
brand or product when the approved UI behavior is shared. Keep genuinely
different page behavior in its owning scope.

Illustrative organization (scope names are placeholders):

```text
automationLayer/
  pages/
    shared/<page-name>/
      <page-name>.locators.ts
      <page-name>.actions.ts
    <Business>/
      shared/<page-name>/
        <page-name>.locators.ts
        <page-name>.actions.ts
      products/<Product>/<page-name>/
        <page-name>.locators.ts
        <page-name>.actions.ts
      <Brand>/
        shared/<page-name>/
          <page-name>.locators.ts
          <page-name>.actions.ts
        <Product>/<page-name>/
          <page-name>.locators.ts
          <page-name>.actions.ts
  tests/
    <Business>/<Brand>/<Product>/<Channel>/
      specDriven/
        *.spec.ts
      dataDriven/
        *.spec.ts
```

Use the shared locations only when the page implementation is actually common
at that scope. Business-product POMs under `products/<Product>` are reusable
across brands only when their UI behavior is the same. Brand-shared POMs apply
across products of that brand. Keep browser interaction on Playwright's native
`Page`, `Locator`, and locator APIs. Do not add a custom locator abstraction or
duplicate page objects to represent hierarchy combinations. Create only the
POMs needed by approved journeys; a POM is not required for API-only journeys.
The base journey names and consumer input contract may be established before
the page sequence is finalized. Add the page locator and action files after
the UI pages and their behavior have been reviewed.

## Delivery sequence

1. Record approved journey groups and names, hierarchy and environment
   coverage, variants and subjourneys. Keep the other project's source as
   reference unless it is explicitly approved as an authoritative journey
   source.
2. Define the journey consumer input contract and
   `automationLayer/journeys/journey.catalog.ts`. The catalog maps approved
   journey names to their individual flow files. Resolve application routes
   through Phase 6 configuration and pass the resolved route, prepared
   business data and evidence collector from the consuming test. Keep journey
   execution on native Playwright APIs.
3. Review the approved UI sequence and identify its pages, actions, captured
   evidence and shared UI helpers. Then implement the two-file locator/action
   POM for each required page under `automationLayer/pages/`.
4. Implement each approved journey flow under `automationLayer/journeys/`,
   using its page action files. Keep New Business Annual/Monthly variants
   together where their approved UI flow is shared; give distinct MTA
   subjourneys their own journey files.
5. Add native Playwright specs under
   `automationLayer/tests/<Business>/<Brand>/<Product>/<Channel>/<Approach>/`.
   Specs select case data, pass resolved routes and journey inputs, assert
   approved outcomes, and attach collected UI evidence through the fixture
   reporting helper, including when a later journey step fails.
6. Run approved cases when their case IDs, test data, dependencies and
   expected outcomes are ready. Treat open Phase 6 contracts or target checks
   as prerequisites only for journeys that depend on those operations or
   targets.
7. Record verification evidence, update traceability and obtain owner
   acceptance.

## Verification and completion gate

- Every implemented journey traces to an owner-approved test case.
- Required POMs, actions, API operations, test data and expected outcomes are
  documented and match the approved source material.
- Journey files consume caller-supplied route and business inputs; case
  registration and business outcome assertions remain in native Playwright
  specs.
- UI evidence captured before a journey failure remains attached through the
  spec's `finally` block and the fixture reporting helper.
- Applicable tests pass with expected diagnostics and reporting.
- Parallel-run isolation remains compatible with these business tests.
- Verification evidence and owner acceptance are recorded.

## Boundaries

Phase 8 owns business-level test cases and journeys. BrowserStack integration
belongs to Phase 9, Playwright Test Explorer hierarchy selection to Phase 10,
Jenkins credential injection to Phase 11, and final integrated cross-platform
and security validation to Phase 12.
