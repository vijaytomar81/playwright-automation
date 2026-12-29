# Phase 3 Delivery Plan — Data Layer

| Item         | Plan                                                      |
| ------------ | --------------------------------------------------------- |
| Version      | v0.3.0                                                    |
| Branch       | `feature/phase-03-data-layer` (created and pushed)        |
| Prerequisite | Phase 2 accepted and merged into `main`                   |
| Status       | Accepted and completed on 2026-12-15; version tag pending |

## Objective

Read configured consumer workbook data, generate or reuse JSON, validate it,
and make applicable data-driven cases available before native Playwright test
registration.

## Delivery sequence

1. Implement the approved TypeScript product-schema pattern and align its
   field paths with the business-facing Home and Motor workbook drafts.
2. Confirm JSON destination, hierarchy context ownership, and
   required/partial-data validation rules before finalizing generation.
3. Reassess ExcelJS compatibility and security before relying on it; obtain
   approval for any dependency change.
4. Implement approach-independent `GENERATE_DATA` resolution using the
   established parameter precedence: `true` forces fresh generation, `false`
   requires reuse, and omission reuses valid JSON or generates only when it is
   missing.
5. Implement configured workbook processing and fresh JSON generation when
   explicitly requested.
6. Implement reuse of existing JSON by default and validate structure, schema,
   hierarchy and required records.
7. Expose typed, immutable data snapshots before native data-driven test
   registration. Preserve native Playwright discovery, filtering, selection,
   Repeat, and Retry.
8. Add a standalone package command for explicit generation.
9. Verify failure handling, quality gates, CLI and VS Code compatibility, and
   supported macOS/Windows behavior; record the results.
10. Obtain owner acceptance, merge to `main`, and prepare the approved v0.3.0
    release.

## Verification and completion gate

- Valid existing JSON is reused by default; missing JSON is created
  automatically only when `GENERATE_DATA` is omitted.
- Missing or invalid JSON, schema errors, hierarchy mismatch, and
  generation failures stop applicable discovery with actionable diagnostics.
- Data is available before data-driven test registration.
- Native selection, Repeat/Retry, CLI and VS Code behavior pass on macOS and
  Windows.
- Approved quality gates and the Phase 3 functional suite pass; evidence is
  recorded before owner acceptance.
- Documentation and release notes are current before merge and release.

## Boundaries

Reporting and Evidence Factory work belongs to Phase 4; concurrent-run
isolation to Phase 5; environment setup and API integration to Phase 6;
fixture integrations to Phase 7; business journeys to Phase 8; BrowserStack to
Phase 9; Test Explorer hierarchy selection to Phase 10; Jenkins to Phase 11;
and final cross-platform/security validation to Phase 12.
Do not silently
regenerate data or fall back to older JSON after requested generation fails.

See the [approved Phase 3 scope baseline](DELIVERY_PLAN.md#phase-3---data-layer-scope-baseline-v030)
for the detailed in-scope/out-of-scope list.

## Implementation progress — 2026-12-10

- Added `GENERATE_DATA` to explicit and environment parameter collection,
  resolution, immutable execution context validation, and configuration.
- At the time of this initial implementation, omitted `GENERATE_DATA` resolved
  to `false` and `true` was rejected for `specDriven`. The 2026-12-11 AD-107
  update below supersedes that behavior.
- TypeScript compilation and 141 focused parameter, lifecycle, and context
  tests pass on macOS with Node.js 24.22.1 and npm 11.19.1. ESLint, Prettier,
  and Dependency Cruiser also pass (64 modules, 262 dependencies).
- The full existing framework regression discovered 472 tests: 432 passed and
  40 browser-backed tests could not launch. Chromium reported macOS Mach
  rendezvous permission denied (1100); Firefox and WebKit launch tests also
  aborted in this sandbox. These are unresolved environment-limited checks,
  not passing browser verification.
- Native Playwright CLI listing in Discovery mode passed with the default
  approach and with `dataDriven` using both `GENERATE_DATA=false` and
  `GENERATE_DATA=true`. Each listed zero tests because this repository has no
  consumer specs or registered consumer data yet. The initial specDriven
  rejection check is superseded by AD-107; approach-independent acceptance is
  covered by the updated resolver tests.
- ExcelJS 3.10.0 is already pinned. An in-memory XLSX write/read round trip
  passed on Node.js 24.22.1. `npm audit --omit=dev` could not reach the npm
  registry in this environment. Current GitHub Advisory Database search
  results describe high-severity XLSX parsing issues for ExcelJS versions
  through 4.4.0, including [CVE-2026-128340](https://github.com/advisories/GHSA-h6w2-rfp5-4jxx),
  [CVE-2026-128346](https://github.com/advisories/GHSA-66pw-fcw9-5qqq), and
  [CVE-2026-128347](https://github.com/advisories/GHSA-jf4h-9vf8-6gmp), but
  list affected and patched versions as unknown. The owner approved use of
  the existing ExcelJS 3.10.0 pin for Phase 3 workbook processing and Phase 4
  Excel reporting under a documented security exception. This accepts the
  unresolved risk; it does not establish that the advisories are inapplicable
  or that their issues are fixed.
- Added business-facing Home and Motor workbook drafts under
  `testData/templates/` from the owner-provided blank templates. Each draft has
  a Start Here guide, one worksheet per configured Allianz AZO channel, and
  case columns. Test Info and product fields share one table, with Test Info
  represented in the Business area column. Each case includes a Channel value,
  initialized from its worksheet tab. That value overrides execution `CHANNEL`
  and is to be validated against configured hierarchy values for the resolved
  Business, Brand, and Product. Scenario and product data values are blank;
  Channel defaults to each worksheet tab's channel.
- The owner approved the TypeScript product-schema pattern represented by
  `dataLayer/schemas/`: product groups map JSON properties to canonical
  workbook paths, and repeated groups declare their section, count field and
  field mappings. The example uses arrays for repeated collections and objects
  for singular groups. The mappings normalize case, whitespace and hierarchy
  separators when matched to the two descriptive workbook columns.
- Workbook/schema matching and template generation are implemented.
  Generated JSON paths are resolved through the hierarchy-aware discovery
  configuration; Environment is not part of generated data context.

## Approved product-schema pattern — 2026-12-11

The TypeScript schemas in `dataLayer/schemas/` follow the owner's existing
project pattern. Home and Motor define output groups and repeated groups in
separate modules. Schema property names use camelCase (such as
`testInfo.scenarioName`) while source paths resolve against the workbook's
Business area and Field to complete labels. Product values default to strings;
`testInfo.executionFlag` is boolean and `testInfo.executionCount` is integer.
Repeatable records, including claims, convictions, drivers and Home
collections, are represented as arrays in generated JSON.

The workbook's case ID remains the case-column heading and is not a data row.
The Field Guide is not a runtime lookup source.

The schema-driven Excel template utility is available through
`npm run data:template -- product=motor`. Product matching ignores case.
It writes a new,
locally timestamped workbook under `dataLayer/ExcelTemplate/` and creates Start
Here, Field Guide, and configured channel worksheets with three case columns
by default. Each repeated group's `templateCount` sets its maximum supported
records and the number of indexed rows shown in the template. Motor's
`templateOrder` places policyholder repeat sections and additional drivers
before Cover, Direct Debit and Payment.

### Form based and tool based data

Product schemas compose `commonGroup` with a mode-specific `policyGroup` in
each product's `schema.ts`. `commonGroup` holds fields shared by both inputs
(Test Info, account information, Direct Debit and Payment). The `policyGroup`
selects either the form fields or PCW Tool payload fields; these group names
are schema composition metadata and do not appear in generated JSON. Shared
Test Info fields are in `dataLayer/schemas/common/groups.ts`, PCW payload fields
are in `dataLayer/schemas/tool-based/groups.ts`, and
`dataLayer/schemas/product-schemas.ts` is only the product registry.

`configLayer/execution/data.config.ts` is the single source for Data Layer
roots, workbook discovery rules, output naming, and data-mode settings. Its
`DATA_MODES` list defines the supported identifiers used by types, parameter
validation and command-line validation; its default is
`DATA_MODES.formBasedData`. It assigns the `PCW` channel group from
`hierarchy.config.ts` to `toolBasedData` globally; the assignment does not
depend on Business, Brand or Product and does not duplicate the group's channel
names. A request for `toolBasedData` uses the tool mode for channels in that
group and form mode for the remaining valid channels in the selected hierarchy
scope. A `formBasedData` request uses every valid channel in scope. The native
`discovery.config.ts` retains Playwright discovery roots and patterns.
This routing applies the same way to standalone generation and framework
execution, regardless of `APPROACH`. A generation, discovery or validation
failure in a selected mode does not trigger a retry in the other mode.

Input workbooks and generated JSON are separated by mode above the hierarchy:

```text
testData/templates/<dataMode>/<Business>/<Brand>/...
testData/generated/<dataMode>/<Business>/<Brand>/<Product>/<brand>_<product>_<channel>_TestData.json
```

The business-facing form workbooks are stored under
`testData/templates/formBasedData/`. Generate mode-specific product templates
with `npm run data:template -- product=motor dataMode=toolBasedData`; omit
`dataMode` to create a form based template.

## Updated GENERATE_DATA decision — 2026-12-11

The owner revised AD-104 through AD-107. Data preparation is independent of
`APPROACH`. The resolved policy distinguishes explicit `true` (fresh
generation), explicit `false` (reuse only), and omission (reuse valid JSON or
generate when missing). Invalid existing JSON must fail validation; generation
failure must stop the operation without falling back to older JSON. The
standalone package command and runtime lifecycle integration are implemented.

Parameter resolution, the workbook-to-JSON converter, JSON validation and the
`data:generate` package command implement this policy. Configured input and
output roots provide default paths; explicit paths remain available for
standalone generation.

## Data validation implementation progress — 2026-12-11

- Validation issues are categorized as workbook structure, schema matching,
  case values, JSON structure and hierarchy compatibility.
- Blank or `Y` Excel `executionFlag` values map to JSON `true`; `N` maps to
  `false`. Blank `executionCount` maps to integer `1`. Invalid execution values
  warn and exclude the affected case.
- Cases route to their effective configured channel across all channel tabs.
  Generated IDs always have a channel prefix. Duplicate IDs receive numeric
  suffixes and warnings without excluding either case.
- Repeated counts respect the schema maximum. When the enabled flag is `Y`, the
  count must be at least one; populated items beyond the count are ignored.
- Tool-based cases require a non-empty `pcwMessage.payload`. The registered
  `DATA_TOOL_PAYLOAD_EMPTY` warning excludes an empty-payload case from both
  workbook generation and existing JSON reuse validation. If every case for a
  channel has an empty payload, `DATA_TOOL_NO_PAYLOAD_CASES` reports an error
  and that channel JSON is not created or accepted. Other channels continue
  processing. A channel JSON is written only when at least one case passes its
  payload and common-group validation.
- Tool-based schemas retain the same `commonGroup` fields and validation as
  form-based schemas; only the policy group switches to the PCW payload.
- Verification of the channel-level payload rule passed the macOS quality gate
  and all 50 Data Layer functional tests. The Windows verification script
  already runs the full `frameworkTests/dataLayer/` suite; rerun it on Windows
  to verify this update there.
- Generated JSON candidates and existing JSON files share the same schema and
  context validation. Case-level warnings exclude the case from the validated
  data snapshot; workbook-wide errors block generation.
- Validation code is grouped under `dataLayer/validation/`, while workbook
  conversion and template generation live under `dataLayer/generation/`.

## Execution data preparation — 2026-12-12

- Automation configuration now applies the resolved `GENERATE_DATA` policy
  before Playwright imports test files. Fresh generation is independent of
  `APPROACH`; reuse-only validates existing files, and the default policy
  generates only missing files while rejecting invalid existing JSON.
- Missing workbooks and channel sheets are recorded as warnings and skipped.
  Unknown worksheet tabs are warned about and ignored, so other configured
  channel tabs in the same workbook can still be processed. A product workbook
  with no configured channel tabs is an error and its outputs remain untouched.
  A requested generation failure never falls back to an older output. Data
  validation and generation diagnostics are written to the stable
  `playwright-artifacts/data-generation-logs.json` file. Framework execution copies
  that file into `reports/<RunId>/`; standalone `npm run data:generate`
  overwrites the same staging file. Existing timestamped JSON cleanup under
  `reports/data-preparation/` remains separate for previously generated
  diagnostics.
- The diagnostics artifact is the Phase 3 handoff for a later reporting phase
  to include data warnings and errors in Excel. The Data Layer does not depend
  on `reportingLayer`, which remains outside Phase 3.
- `validation-rules.ts` is the authoritative rule catalog. Rule IDs, category,
  severity, and enabled state come from that registry; workbook generation,
  standalone generation, and runtime JSON validation route through the shared
  validation executor. An unregistered rule ID fails closed.
- Input roots, output roots, workbook placement, worksheet mapping, data mode,
  and output file naming are configured together in
  `configLayer/execution/data.config.ts`. Native Playwright roots and matching
  patterns remain in `discovery.config.ts`. Workbook rules can cover one
  workbook per Business, Brand/Product, or Channel; the expected workbook set
  is derived from the hierarchy.
- The example rules configure AZO as one Brand/Product workbook with channel
  tabs, BRI as one workbook per Product/Channel, and Partnership as one
  Business workbook with one brand-named tab per configured brand. The current
  Partnership hierarchy has one product and channel per brand; discovery
  rejects any worksheet-name collision if a future hierarchy maps multiple
  products or channels to the same tab. Generated JSON remains one file per
  Business/Brand/Product/Channel.
- Standalone generation prints the number of unique workbooks expected and
  found for each input/output root pair. Shared Business-level files count
  once even when they cover multiple hierarchy combinations.
- Verification: `GENERATE_DATA=false` validated the 15 existing Allianz JSON
  files before native Playwright listing. Isolated fresh generation for
  Allianz/AZO/Home produced five channel JSON files and a diagnostics artifact.
  Worksheets whose names are not configured channels are ignored without a
  diagnostic; missing configured channel tabs are warned about individually.
  A workbook with no configured channel worksheets is an error for that
  Business/Brand/Product combination.

## Shared testInfo browser field — 2026-12-13

- The shared `testInfo` schema is maintained once in
  `dataLayer/schemas/common/groups.ts` and composed into Home and Motor.
- The `Test Info.Browser` workbook field and `testInfo.browser` JSON property
  accept blank or a browser configured in `browserConfig`. Invalid values
  produce a warning and exclude that case. Valid input is normalized to the
  configured browser key.
- Browser resolution uses the existing native precedence: case value, explicit
  execution parameter, `BROWSER` environment value, then configured default.
  Blank case values are treated as no case override. Native Playwright remains
  responsible for browser creation and execution.

### Mode selection and folder layout

The Data Layer shall support `formBasedData` and `toolBasedData` compositions
for each product schema. Both modes include the schema's `commonGroup` and
select their own `policyGroup`; these composition labels do not add wrapper
objects to generated JSON. The default mode is `formBasedData` and is shared
between standalone data generation and framework execution.

`configLayer/execution/data.config.ts` contains the global mode policy and
workbook discovery settings. When `toolBasedData` is requested, channels in the
configured hierarchy channel groups use that mode; remaining valid channels in
the selected scope use `formBasedData`. A selected mode that fails discovery
or validation must not silently retry in another mode. The execution mode is
independent of `APPROACH`.

Input workbooks and generated JSON are placed below their respective roots in
mode-specific folders, before the hierarchy folders. Each generated file
remains channel-specific. Existing business-facing workbooks are located under
`testData/templates/formBasedData/`.

## Standalone data generation command — 2026-12-11

Run explicit fresh generation for a fully resolved Business, Brand and Product
with:

`npm run data:generate -- business=<Business> brand=<Brand> product=<Product> [channel=<Channel>] [dataMode=<formBasedData|toolBasedData>] [workbook=<xlsx>] [output=<directory>]`

Omitting `channel` generates one file for each configured channel in that
hierarchy scope and warns about missing channel worksheets. Supplying a channel
generates only that channel's file, searching all available channel sheets for
cases assigned to it. If the requested channel has no worksheet and no routed
cases, that product/channel is warned and skipped without failing other
products. When `workbook` and `output` are omitted, `data.config.ts` provides
the input and output roots, workbook rules, and output filename pattern. The
command
validates required levels and supplied values using `hierarchy.config.ts`,
then expands omitted optional levels to every matching hierarchy combination.
It pairs input and output roots by list position and processes each pair in
order. It discovers workbooks according to the matched rule; outputs use
`{outputRoot}/{dataMode}/{Business}/{Brand}/{Product}/{brand}_{product}_{channel}_TestData.json`.
Explicit path arguments override configured roots when one root pair is
configured for `output=`; `workbook=` can be used when the selection resolves
to one Product. A missing workbook or channel worksheet warns and skips only
that hierarchy or channel combination when no eligible cases are found,
leaving its output untouched. A workbook with no configured channel tabs is an
error for its product combination. If no workbook is discovered, generation
fails. Before replacing a generated output,
the existing file is moved into an `archive/` subfolder with a local timestamp.
Generated data is hierarchy-specific and does not include execution
Environment.

Each channel JSON records `totalTestCase`, equal to the number of case objects
in its `testCases` array; reused JSON is rejected if the count is missing or
inconsistent. A case may be assigned to a channel different from its source
worksheet, so generated channels are based on each case's effective channel,
not only on which channel tabs exist. Missing channel tabs still warn, while
eligible cases assigned from other tabs can generate that channel's file.

Each generated case also carries `testMetaData` created by the Data Layer, not
read from workbook fields. It records the project-relative workbook path,
worksheet name, Excel column letter, and original Case ID from the column
heading. The filename is already part of `workbookPath`, so it is not repeated.
`testCaseId` remains the channel-prefixed execution ID.

## Phase 3 closure — 2026-12-15

The project owner accepted Phase 3 and authorized integration into main.
The Windows verification archive recorded all 11 checks passing, including
53 Data Layer tests and 532 framework tests on each of Chromium, Firefox
and WebKit. All four quality gates passed. The archive did not record a Git
SHA, so its exact tested commit could not be independently established.

The accepted scope includes schema-driven form and tool data, validation and
diagnostics, configured workbook discovery, JSON generation and reuse, and
native Playwright registration. Phase 4 owns reporting and evidence integration.
The v0.3.0 tag and release remain pending explicit instruction.

## Phase 3 execution policy follow-up — 2026-12-16

Implementation branch: `feature/phase-03-data-layer-partial-execution`,
created from updated `main` after the Phase 4 merge (`86006fd`).

After Phase 4 merged, the project owner approved AD-122 to revise the
channel-scoped preparation failure behavior. During execution, preparation
errors for an individual channel produce visible skipped tests with a clear
reason; tests for channels with usable fresh data continue. Requested fresh
generation never falls back to stale JSON. Diagnostics for successful and
failed channels remain in the existing run report.

Channel skips alone do not fail the command. Test failures and fatal global
configuration or setup failures remain nonzero. If no selected channel has
usable data, test bodies do not run and the command fails. This is a focused
Phase 3 follow-up; Phase 4 remains closed, and parallel execution and worker
resource isolation remain in Phase 5.

macOS quality gates and the 573-test framework suite passed; the focused
partial-preparation and reporting regressions passed 14/14. Windows
verification remains pending through the named check in
`Windows_Check/Run-Windows-Verification.ps1`. See the
[verification record](VERIFICATION_REPORT.md#phase-3-partial-preparation-follow-up--macos-verification-2026-12-16).
