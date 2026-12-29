# Framework Architecture

## Objective

Provide a unified, configuration-driven Playwright automation framework
supporting multiple businesses, brands, products and channels.

## Layer responsibilities

| Layer           | Responsibility                                          |
| --------------- | ------------------------------------------------------- |
| configLayer     | Framework, environment and execution configuration      |
| frameworkLayer  | Generic discovery, execution and shared infrastructure  |
| dataLayer       | Excel validation, JSON generation and typed data access |
| automationLayer | Business-specific tests, pages and journeys             |
| reportingLayer  | Native report integration and EvidenceFactory           |
| apiIntegration  | API and external service integration                    |
| testData        | Source test data                                        |
| frameworkTests  | Framework verification and regression tests             |
| docs            | Project, framework and onboarding documentation         |

## TypeScript aliases

| Alias         | Directory       |
| ------------- | --------------- |
| @config/*     | configLayer     |
| @framework/*  | frameworkLayer  |
| @data/*       | dataLayer       |
| @automation/* | automationLayer |
| @reporting/*  | reportingLayer  |
| @api/*        | apiIntegration  |

## Current foundation

- TypeScript with NodeNext module resolution and CommonJS package type.
- Native Playwright test runner.
- Chromium, Firefox and WebKit projects.
- Strict compilation and centralized Playwright settings.
- Native HTML, JSON and JUnit reporting.
- ESLint, Prettier and Dependency Cruiser.

## Planned execution lifecycle

Configuration and parameter validation
-> PreExecution data preparation
-> Test discovery
-> Execution planning
-> Native Playwright execution
-> PostExecution reporting.

## Planned execution hierarchy

Business -> Brand -> Product -> Channel.

The hierarchy and mandatory parameter rules will be configuration-driven.

## Planned data architecture

Excel source data will be validated and converted into nested JSON.
Tests will consume JSON through a centralized typed data provider.

## Planned reporting architecture

Playwright native JSON will be the primary execution result source.
EvidenceFactory will generate schema-driven Excel reports during PostExecution.

## Planned parallel execution

Support multiple workers and independent simultaneous runs.
Run-specific artifacts and shared resource isolation will be introduced
during the parallel execution phase.

<!-- PHASE1-SECURITY-BASELINE -->

## Approved Phase 1 Dependency Architecture

### Excel processing

ExcelJS 3.10.0 is the approved Excel-processing library for
the Data Layer and Reporting Layer.

SheetJS (xlsx) has been removed from the framework.

ExcelJS supports the verified workbook, worksheet, formatting,
cached formula result, validation and hyperlink requirements.

The Data Layer will use ExcelJS for schema-driven workbook
processing and template generation.

The Reporting Layer will use ExcelJS for PostExecution
reporting based on the authoritative Playwright JSON report.

Full implementation and regression remain assigned to
Phases 3 and 4.

### Production dependencies

| Package     | Exact version |
| ----------- | ------------- |
| dotenv      | 17.2.3        |
| exceljs     | 3.10.0        |
| googleapis  | 170.1.0       |
| imap-simple | 1.6.3         |
| mailparser  | 3.15.2        |
| open        | 11.0.0        |

### Development dependencies

| Package                  | Exact version |
| ------------------------ | ------------- |
| @eslint/js               | 10.0.1        |
| @playwright/test         | 1.62.1        |
| @types/node              | 25.2.0        |
| allure-js-commons        | 3.13.0        |
| allure-playwright        | 3.13.0        |
| chance                   | 1.1.13        |
| cross-env                | 10.1.0        |
| dependency-cruiser       | 18.7.1        |
| eslint                   | 10.16.0       |
| eslint-config-prettier   | 10.1.8        |
| eslint-plugin-playwright | 2.12.0        |
| husky                    | 9.1.7         |
| lint-staged              | 16.4.0        |
| prettier                 | 3.9.9         |
| ts-node                  | 10.9.2        |
| tsconfig-paths           | 4.2.0         |
| typescript               | 5.9.3         |
| typescript-eslint        | 8.74.0        |

### Approved transitive overrides

| Dependency selector   | Target |
| --------------------- | ------ |
| brace-expansion@2.1.4 | 2.1.7  |
| utf7 > semver         | 5.7.2  |
| cross-spawn@7.0.6     | 7.1.1  |
| qs@6.15.3             | 6.17.1 |
| gaxios@7.1.3          | 7.3.1  |

The brace-expansion override is retained in package.json,
although its original affected dependency chain was removed
during Batch 2. The current ESLint-related instances resolve
brace-expansion 5.1.2.

The utf7 semver override requires continued compatibility
verification during email integration.

No additional direct dependencies were introduced during
security remediation.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

## AD-072 Native Full-Page Evidence Capture

Playwright remains responsible for automatic failure
screenshot capture.

`configLayer/playwright.config.ts` defines screenshot
mode as only-on-failure with fullPage enabled, video
and trace retention on failure, alongside the other
Playwright execution policies.

No custom screenshot fixture, utility or reporter is
introduced for this capability.

Screenshots are retained as native Playwright test
attachments and referenced in the native JSON report.

Trace mode remains retain-on-failure.

The future Evidence Factory will consume native
screenshot attachments during PostExecution.

Evidence Factory integration compatibility remains
subject to Phase 4 verification.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## Phase 2 - Execution Architecture

Status: Functional architecture approved; implementation pending.

### Approved business hierarchy

Business -> Brand -> Product -> Channel.

| Business    | Brand | Product | Supported channels      |
| ----------- | ----- | ------- | ----------------------- |
| Allianz     | AZO   | Motor   | DJ, CTM, CNF, GoCo, MSM |
| Allianz     | AZO   | Home    | DJ, CTM, CNF, GoCo, MSM |
| Allianz     | BRI   | Motor   | DJ, CTM, CNF, GoCo, MSM |
| Partnership | AUDI  | Motor   | DJ                      |
| Partnership | CUPRA | Motor   | DJ                      |
| Partnership | SEAT  | Motor   | DJ                      |
| Partnership | SKODA | Motor   | DJ                      |
| Partnership | VW    | Motor   | DJ                      |

The configuration contains two businesses, seven brands,
two products, five actual channels, eight Business/Brand/Product
combinations and twenty Business/Brand/Product/Channel combinations.

Supported combinations do not imply that executable tests
currently exist for every combination.

DJ is the direct journey channel.

CTM, CNF, GoCo and MSM are classified as PCW channels.

PCW means Price Comparison Website.

PCW is not an additional hierarchy level or an actual channel.

PCW is an approved configurable execution group selector
under AD-076 and P2-OD-33. Implementation remains pending.

Allianz supersedes LV and Partnership supersedes FERRY
as Business names in the unified framework.

Existing reference repositories remain unchanged.

### Approved architectural principles

- Maintain one unified configuration-driven framework.
- Separate configuration values, types and generic processing.
- Do not create separate business-specific execution engines.
- Configure mandatory hierarchy parameters independently.
- Apply every supplied hierarchy filter.
- Omitted optional parameters do not restrict execution scope.
- Reject unsupported hierarchy combinations.
- Resolve test hierarchy explicitly rather than parsing test titles.
- Use actual discovered tests as the basis for execution planning.
- Delegate test scheduling and execution to native Playwright.
- Preserve native VS Code discovery and individual execution.
- Prepare discovery-dependent data before test declarations.
- Maintain centralized execution information and artifact paths.
- Avoid unsafe shared mutable execution state.
- Preserve native Playwright JSON as the authoritative
  technical execution result source.
- Perform business Excel reporting during PostExecution.
- Preserve selected-scope non-executed instances and reasons.
- Exclude tests outside the selected scope from its reporting.
- Support controlled finalization after successful and
  unsuccessful execution.

### Target logical lifecycle

1. Configuration and parameter resolution.
2. Parameter and hierarchy validation.
3. Execution context initialization.
4. PreExecution preparation.
5. Native Playwright discovery.
6. Test inventory and execution planning.
7. Native Playwright execution, unless discovery-only.
8. Applicable finalization and PostExecution processing.

This is the logical target lifecycle.

The functional integration requirements are approved.
The exact native VS Code and terminal mechanisms require
technical proof of concept before permanent implementation.

Playwright globalSetup alone is insufficient for preparing
data needed during test declaration and discovery.

### Approved logical context boundaries

- Execution context: Run identity, requested parameters,
  resolved scope, effective settings and artifact locations.
- Worker context: Worker identity and future isolated resources.
- Test context: Actual hierarchy, test identity and attempt information.

Logical context boundaries are approved. Exact types and
propagation mechanisms remain subject to technical verification.

A supplied hierarchy parameter accepts one value only.
Omitted optional parameters and configured channel groups may
resolve multiple hierarchy combinations. Actual test hierarchy
must not depend on mutable global Brand, Product or Channel values.

### Future layer compatibility

Phase 3 will implement schema-driven data generation,
validation and typed data access.

Phase 4 will implement Evidence Factory reporting and
complete result reconciliation.

Phase 5 will implement independent simultaneous-run
isolation and worker resource management.

Phase 6 will complete environment setup and API integration.

Phase 7 delivers shared fixture integrations. Phase 8 implements approved
business-level tests and journeys. Phase 9 integrates BrowserStack. Phase 10
delivers Playwright Test Explorer hierarchy selection. Phase 11 integrates
Jenkins; Phase 12 completes final cross-platform validation.

### Proposed Phase 2 source organization

- configLayer/execution/
- frameworkLayer/execution/parameters/
- frameworkLayer/execution/context/
- frameworkLayer/execution/lifecycle/
- frameworkLayer/execution/discovery/
- frameworkLayer/execution/planning/
- frameworkLayer/execution/errors/
- frameworkLayer/execution/artifacts/
- frameworkTests/execution/

This folder organization is a proposal only.

Final source files and directory boundaries will be approved
after the focused Playwright technical proofs of concept.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->

## Phase 2 — Approved architectural refinements

### Configurable channel groups

AD-076 approves PCW as a configurable execution selector resolving
CTM, CNF, GoCo and MSM.

Channel groups do not introduce another hierarchy level.
Discovery, execution planning, Data Layer and Reporting Layer
operate on resolved actual channels.

Group expansion must respect configured hierarchy combinations
and must not produce duplicate combinations.

Implementation remains pending.

### Cross-platform source consistency

AD-077 establishes repository-level line-ending management
through the root .gitattributes file.

| File category                | Working tree line ending |
| ---------------------------- | ------------------------ |
| Standard text files          | LF                       |
| Windows batch files (.bat)   | CRLF                     |
| Windows command files (.cmd) | CRLF                     |

Git attributes provide consistent checkout behaviour across
macOS, Windows and Linux without requiring global Git changes.

Prettier continues to enforce LF for supported source files.

The configuration is implemented and verified on macOS.
Windows verification remains pending.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->

## Phase 2 - Cross-platform directory preservation

### AD-078 - Preserve approved directory structure

Git does not track empty directories. All approved framework
directories must therefore contain at least one tracked file
to remain available across fresh repository clones.

Empty directories shall contain an empty .gitkeep placeholder.

The initial placeholder locations are:

- frameworkLayer/.gitkeep
- dataLayer/.gitkeep
- automationLayer/.gitkeep
- reportingLayer/.gitkeep
- apiIntegration/.gitkeep
- testData/.gitkeep
- docs/framework/.gitkeep
- docs/guides/.gitkeep
- docs/migration/.gitkeep

Placeholders may be removed when permanent tracked files
are introduced into the respective directories.

The approved architecture, layer responsibilities and
dependency-cruiser configuration remain unchanged.

Fresh clones must not require manual creation of approved
framework directories before quality verification.

### AD-077 - Windows verification update

The repository-level LF rules have been successfully applied
to the five previously affected Windows source files.

The existing Windows system-level core.autocrlf setting
remains unchanged.

Existing working tree files required local normalization.
The final Git restore operation retained LF line endings
and restored a clean working tree.

No permanent source code changes were made from Windows.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->

## Verified cross-platform repository architecture

Verification completed: 7 December 2026.

### AD-077 — Repository line-ending consistency

The approved .gitattributes configuration establishes LF as the default
repository text-file line ending, with CRLF exceptions for .bat and .cmd files.

The existing Prettier LF configuration remains unchanged.

macOS and Windows quality gates passed after the correction.
No global or system Git configuration changes were required.

The .bat and .cmd exceptions remain configured but have not been
independently exercised.

### AD-078 — Approved directory preservation

Git does not preserve empty directories without tracked content.

The following nine directories contain tracked, empty .gitkeep placeholders:

- frameworkLayer
- dataLayer
- automationLayer
- reportingLayer
- apiIntegration
- testData
- docs/framework
- docs/guides
- docs/migration

Together with configLayer, frameworkTests and docs/project, these constitute
the 12 approved directories covered by the preservation verification.

An independent GitHub clone confirmed all 12 directories and all nine
tracked, empty placeholders.

Placeholders are temporary structural files and must be removed when
permanent tracked content makes them unnecessary.

The dependency-cruiser scope remains unchanged.

### Execution compatibility

Native Playwright terminal and VS Code execution have been verified on
macOS and Windows.

Windows browser-project selection was verified with Chromium alone and
with Chromium, Firefox and WebKit together.

Native reports currently use fixed paths and represent the latest
report-producing execution. Concurrent independent execution isolation
remains subject to the approved later-phase architecture.

These corrections do not alter the framework's approved business hierarchy,
execution lifecycle or future layer responsibilities.

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Approved Phase 2 architecture baseline

Decision references: P2-OD-01 through P2-OD-33.

### Parameter resolution

Default mandatory configuration:

    business: true
    brand: true
    product: false
    channel: false

Every flag is independently configurable.

Each supplied hierarchy parameter accepts one value.
Trim whitespace and resolve case-insensitively to canonical values.

Precedence: explicit input, environment variables, configuration defaults.

Defaults cannot satisfy mandatory hierarchy parameters.
Omitted optional parameters do not restrict the selected scope.

Validate parent-child relationships using central configuration.
For example, Allianz with AUDI must identify that AUDI belongs
to Partnership and identify valid Allianz brands.

Do not silently correct invalid hierarchy relationships.

PCW is a single configurable selector expanding internally to
CTM, CNF, GoCo and MSM within the valid selected hierarchy.

### Environment configuration

Initial supported environments: DEV, TEST, UAT, DEMO and NFT.

Business execution requires an explicit environment.
Environment-dependent discovery also requires an environment.
Standalone framework tests and independent discovery are exempt.

Adding environments must not require core framework branching.
Required application, authentication and API configuration must
be supplied where applicable. No silent environment fallback.

### Browser resolution

Supported browsers: chromium, firefox and webkit.
Configurable default: chromium.

Precedence:

1. Explicit test-case browser.
2. Explicit execution browser parameter.
3. BROWSER environment variable.
4. Configured default browser.

The execution browser is a fallback, not a restriction on
test-case overrides. Invalid browser values must not silently fall back.

Each selected logical business test uses one resolved browser.
One run may contain tests using different browsers.

Native Playwright browser execution remains authoritative.
Directly restricting all tests to one native project is insufficient
when test-case browser overrides require other browsers.

Exact native project, fixture and VS Code integration remains
subject to technical proof of concept.

### Context and lifecycle

Run context contains run identity, requested parameters,
resolved scope, environment, browser fallback, mode and paths.

Worker context contains worker identity and isolated resources.

Test context contains actual hierarchy, business identity,
resolved browser and execution-attempt information.

Resolved configuration is typed and immutable.
Mutable evidence and results are maintained separately.

Required context and discovery-dependent data must be available
before test declarations are evaluated.

Use native Playwright discovery, scheduling, retries, browser
management, fixtures, assertions and technical reporting.

PreExecution prepares the required scope, data, discovery inventory
and execution plan. Discovery-only mode does not execute test bodies.

PostExecution preserves original outcomes and performs applicable
finalization after successful or unsuccessful execution.

Forced termination cannot guarantee finalization.

### Discovery and execution planning

Use explicit typed test metadata rather than title or ID parsing.

Logical identity consists of Business, Brand, Product, Channel
and TestCaseId. Preserve native Playwright identity separately.

Distinguish logical tests, resolved execution instances and attempts.

Execute all eligible tests by default or explicitly selected tests.
Reject unknown, ambiguous or out-of-scope selections.

Retain selected-scope ineligible and unexecuted tests with reasons.
Exclude tests outside the selected scope and unselected tests.

Valid discovery-only operations may return an empty inventory.
Execution with no applicable or executable tests is non-success.

### Artifact contracts

The proposed central artifact root is reports.
Each independent run uses a unique run-specific directory.

    reports/<runId>/
        discovery.json
        discovery.html
        execution-plan.json
        execution-summary.json
        execution-summary.html
        framework-logs.json
        data-preparation-logs.json
        results.json
        results.xml
        playwright-report/
        test-results/
        allure-results/
        allure-report/

Not every artifact is generated in every mode or delivery phase.

Discovery JSON and HTML share one authoritative inventory.
The execution plan references selected tests and resolved browsers.

Native JSON remains the authoritative technical execution result.

Phase 2 establishes summary contracts and basic outcome handling.
Phase 4 completes reporting and EvidenceFactory integration.
Phase 5 completes simultaneous-run and worker resource isolation.

Preserve unrelated artifacts and validate resolved output paths.
Do not indiscriminately delete previous run directories.

### Framework errors

Use a lightweight structured error contract with run identity,
timestamp, category, code, message and safe diagnostic details.

Report errors through console output and applicable JSON and log files.
Do not duplicate ordinary native Playwright assertion failures.

Preserve original execution outcomes even when finalization fails.
Required reporting failures must not produce false overall success.

Exact schemas, error codes and implementation mechanisms remain
subject to implementation refinement and verification.

<!-- PHASE2-POC-CLOSURE -->

## Milestone 2.0.2 - Verified native execution architecture

Verification completed: 7 December 2026.

### Native browser integration

The technical POC demonstrated the following integration mechanisms:

- A single native Playwright execution project.
- One native test registration per logical test.
- Browser-specific extended test types using the native browserName
  fixture option.
- Test-case browser override precedence over execution fallback.
- Browser-independent logical test discovery.
- Native browser, context and page lifecycle management.
- Mixed-browser parallel execution using native workers.

The configured default browser remains Chromium.

Invalid execution browser input must not prevent logical test
discovery. Invalid input must be rejected during execution,
including execution of tests with explicit browser overrides.

Global setup validation and automatic worker-level validation
were demonstrated successfully.

### Native resource lifecycle

Playwright remains responsible for browser creation, reuse,
context isolation, page creation and resource cleanup.

Compatible tests can reuse a worker-scoped browser while
receiving independent test-scoped contexts and pages.

Native worker replacement following assertion failure was
verified across Chromium, Firefox and WebKit.

### Native reporting integration

Native HTML, JSON and JUnit reporting remains supported.

Native screenshots, traces, videos and explicit test attachments
remain compatible with the verified single-project approach.

The native project name does not identify the actual browser
when multiple browser engines execute within one project.

Explicit runtime browser metadata was demonstrated successfully.
The permanent metadata contract remains subject to implementation.

### Implementation boundaries

The verified mechanisms establish technical feasibility.
They do not constitute permanent framework implementation.

Complete execution context, business initialization, discovery
planning, run-specific artifact paths and controlled finalization
remain subject to implementation and acceptance verification.

Phase 3 through Phase 8 delivery boundaries remain unchanged.

Detailed verification results and limitations are recorded in
VERIFICATION_REPORT.md under the Milestone 2.0.2 closure.

<!-- PHASE2-SOURCE-ORGANIZATION -->

## Milestone 2.0.3 - Approved final source organization

Approval date: 8 December 2026.

The final source organization was approved following review of
the existing foundation, consolidated technical POC source,
component responsibilities, dependency boundaries and
implementation checkpoint allocations.

This section supersedes the earlier proposed Phase 2 source
organization. All other approved architectural requirements
and verified native integration principles remain applicable.

### Approved architectural decisions

- AD-079 - Final source directory and file organization.
- AD-080 - Separation of configuration and runtime type ownership.
- AD-081 - Dedicated native Playwright fixture components.
- AD-082 - Dedicated native reporter integration components.
- AD-083 - Discovery-time initialization separate from global setup.
- AD-084 - Separation of lifecycle coordination and reporter integration.
- AD-085 - Preservation of three-browser foundation verification.
- AD-086 - Internal execution component dependency boundaries.
- AD-087 - Component-oriented automated verification organization.
- AD-088 - Permanent source allocation across C01-C04.

### Approved permanent implementation structure

The following structure identifies the planned permanent source
files. Existing unrelated foundation files remain unchanged.

C01, C02 and C03 identify the initial implementation checkpoint.

    configLayer/
        playwright.config.ts                     [C02 - modify]
        execution/
            execution.types.ts                   [C01]
            hierarchy.config.ts                  [C01]
            environment.config.ts                [C01]
            execution.config.ts                  [C01]

    frameworkLayer/
        execution/
            parameters/
                parameter.types.ts               [C01]
                parameter-resolver.ts            [C01]
                hierarchy-resolver.ts            [C01]
                environment-resolver.ts          [C01]
                browser-resolver.ts              [C01]
            context/
                context.types.ts                 [C02]
                run-context.ts                   [C02]
                context-propagation.ts           [C02]
            fixtures/
                execution.fixture.ts             [C02]
                browser.fixture.ts               [C02]
            lifecycle/
                initialize-execution.ts          [C02]
                pre-execution.ts                 [C02]
                post-execution.ts                [C02]
                global-setup.ts                  [C02]
            discovery/
                discovery.types.ts               [C03]
                test-metadata.ts                 [C03]
                test-inventory.ts                [C03]
                discovery-report.ts              [C03]
            planning/
                planning.types.ts                [C03]
                test-selection.ts                [C03]
                execution-plan.ts                [C03]
            reporters/
                execution.reporter.ts            [C03]
            artifacts/
                artifact-paths.ts                [C02]
                execution-summary.ts             [C03]
            errors/
                framework-error.ts               [C01]
                error-reporter.ts                [C02]

    playwright.config.ts                         [C02 - modify]
    package.json                                 [C03 - modify]

Existing components may be extended in subsequent checkpoints
where required by the approved implementation sequence.

### Approved automated verification structure

    frameworkTests/
        foundation/
            playwright.spec.ts                   [C02 - modify]
        execution/
            parameters/
                parameter-resolver.spec.ts       [C01]
                hierarchy-resolver.spec.ts       [C01]
                environment-resolver.spec.ts     [C01]
                browser-resolver.spec.ts         [C01]
            context/
                run-context.spec.ts              [C02]
                context-propagation.spec.ts      [C02]
            lifecycle/
                initialization.spec.ts           [C02]
                execution-lifecycle.spec.ts      [C02]
                native-browser.spec.ts           [C02]
                context-isolation.spec.ts        [C02]
                failure-cleanup.spec.ts           [C02]
            discovery/
                test-metadata.spec.ts            [C03]
                test-inventory.spec.ts           [C03]
                discovery-report.spec.ts         [C03]
            planning/
                test-selection.spec.ts           [C03]
                execution-plan.spec.ts           [C03]
            reporters/
                execution-reporter.spec.ts       [C03]
            artifacts/
                artifact-paths.spec.ts           [C02]
                execution-summary.spec.ts        [C03]
                native-artifacts.spec.ts         [C04]
            integration/
                execution-modes.spec.ts          [C04]
                execution-integration.spec.ts    [C04]

Supporting verification files and configurations may be
introduced where necessary. Intentional failure scenarios
must not cause routine framework verification to fail.

### Component responsibilities

| Component     | Responsibility                                               |
| ------------- | ------------------------------------------------------------ |
| Configuration | Centralized values, hierarchy, environments and policies     |
| Parameters    | Input normalization, precedence, resolution and validation   |
| Context       | Immutable execution context and process propagation          |
| Fixtures      | Native Playwright extensions and runtime context integration |
| Lifecycle     | Initialization, PreExecution and PostExecution coordination  |
| Discovery     | Explicit metadata, logical inventory and discovery reports   |
| Planning      | Test selection and execution plan generation                 |
| Reporters     | Native reporter adapters and delegated outcome handling      |
| Artifacts     | Run-specific paths and execution summary contracts           |
| Errors        | Structured framework errors and safe diagnostics             |

### Type ownership

Configuration contracts belong to configLayer.

Raw inputs, normalized parameters and resolved execution scope
belong to the parameter components.

Run, worker and test context contracts belong to the context
components.

Test identity, metadata and inventory contracts belong to
discovery components.

Selection and execution plan contracts belong to planning
components.

Shared types must be imported rather than independently
redefined. Configuration must not depend on runtime components.

### Layer dependency boundaries

- configLayer remains independent of framework and business
  implementation.
- frameworkLayer consumes configuration and remains independent
  of business test implementations.
- automationLayer consumes generic framework functionality.
- frameworkTests consumes the components under verification.
- The root Playwright configuration may consume configuration
  and applicable framework integration components.
- Detailed dataLayer integration remains within Phase 3.
- Detailed reportingLayer integration remains within Phase 4.
- No new apiIntegration implementation is required in Phase 2.

### Internal execution dependency boundaries

The following table defines primary component dependencies.
Type-only dependencies must also preserve architectural
direction and must not introduce circular dependencies.

| Component      | Primary dependencies                                  |
| -------------- | ----------------------------------------------------- |
| Errors         | Node.js APIs                                          |
| Parameters     | Configuration and errors                              |
| Artifact paths | Configuration and errors                              |
| Context        | Parameters, artifact paths and errors                 |
| Fixtures       | Context, parameters and native Playwright             |
| Discovery      | Context, metadata, parameters and artifact paths      |
| Planning       | Discovery inventory, parameters and errors            |
| Lifecycle      | Applicable execution components and native Playwright |
| Reporters      | Native Playwright and applicable execution components |

Lower-level components must not depend on lifecycle
coordination or reporter adapters.

Execution summary generation may consume applicable execution
outcome contracts without introducing reverse dependencies
into artifact path resolution.

The existing dependency verification gate remains mandatory.
Detailed architectural boundary compliance must be reviewed
during permanent implementation.

### Discovery-time initialization

Discovery-dependent configuration, context and required
resources must be available before applicable test declarations.

Discovery-time initialization must not rely exclusively on
native global setup.

Initialization must support applicable native Playwright
processes and entry points without introducing a replacement
runner or scheduler.

Global setup and automatic worker-level validation remain
applicable execution integration mechanisms.

Invalid execution browser input must not prevent logical
discovery but must prevent execution, including tests with
explicit browser overrides.

The exact initialization and context propagation mechanisms
remain subject to permanent implementation verification.

### Native reporter integration

The execution reporter is a lightweight native integration
adapter. It delegates inventory, planning, outcome processing
and finalization to the responsible execution components.

Candidate native reporter integration points include:

- onBegin for applicable discovered test information.
- onTestBegin for applicable execution identity.
- onTestEnd for native attempt outcome information.
- onError for applicable framework diagnostics.
- onEnd for applicable controlled finalization.

These integration points remain subject to implementation
verification.

Reporter callbacks alone must not be assumed to enforce
selection validation or pre-execution planning requirements.

The complete applicable execution plan must be persisted
before test bodies execute. Invalid selections must prevent
execution.

Native HTML, JSON and JUnit reporters remain supported.
The framework execution reporter supplements native reporting
rather than replacing it.

### Foundation regression preservation

The existing foundation verifies three scenarios across
Chromium, Firefox and WebKit.

The transition from three native projects to one execution
project must preserve all nine foundation test executions.

Foundation scenarios will be explicitly registered for each
supported browser using reusable native browser-specific
test types.

These are distinct framework verification scenarios and do
not represent duplicate registration of logical business tests.

Standalone framework verification remains exempt from
mandatory business hierarchy and environment requirements.

### Implementation checkpoint allocation

| Checkpoint | Scope                                                       |
| ---------- | ----------------------------------------------------------- |
| C01        | Configuration and parameter resolution                      |
| C02        | Execution context, lifecycle and native fixture integration |
| C03        | Discovery, selection, planning and reporter integration     |
| C04        | Integrated verification and Phase 2 acceptance              |

The approved milestone sequence and commit checkpoints remain
unchanged.

The source inventory is a planning baseline, not a mandatory
file count. Empty or unnecessary source files must not be
introduced solely to satisfy the planned inventory.

### Architectural safeguards

- Preserve native Playwright scheduling and resource management.
- Do not introduce custom browser, context or page managers.
- Do not retain verification-only POC diagnostic wrappers.
- Do not introduce business-specific execution branching.
- Preserve immutable resolved execution configuration.
- Preserve native outcomes, reporting and artifact behavior.
- Preserve the existing four quality gates.
- Enforce the approved 400-line implementation source-file limit, excluding *.spec.ts files.
- Preserve strict TypeScript requirements.
- Preserve approved dependency versions and path aliases.
- Remove directory placeholders when permanent tracked content
  makes them unnecessary.
- Preserve macOS and Windows compatibility.
- Preserve all approved future-phase implementation boundaries.

### Implementation verification outstanding

Source organization approval does not constitute permanent
implementation acceptance.

The following mechanisms require implementation verification:

- Discovery-time initialization across native entry points.
- Safe run context propagation between Playwright processes.
- Complete applicable discovery inventory availability.
- Selection enforcement before test body execution.
- Execution plan persistence before test body execution.
- Controlled finalization preserving native outcomes.
- Isolation of intentional failure verification scenarios.
- Preservation of existing three-browser foundation coverage.
- Permanent source dependency boundary compliance.

Phase 3 through Phase 8 delivery boundaries remain unchanged.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## Framework-wide engineering architecture

Approved: 8 December 2026.

Decision reference: AD-089.
Requirement reference: NFR-ENG-001.

The framework follows the engineering standards EP-01
through EP-15 defined in PROJECT_INSTRUCTIONS.md.

The following architectural practices establish their
application across all framework layers and delivery phases.

### Component design

- Maintain focused component responsibilities.
- Keep closely related functionality together.
- Prefer composition of focused functions and modules.
- Introduce abstractions only where justified by actual
  implementation requirements.
- Keep component interfaces focused on consumer needs.
- Preserve established behavioural contracts.
- Maintain independently testable components.

### Configuration and shared contract ownership

- Maintain one authoritative source for each shared
  configuration value and contract.
- Reuse applicable native Playwright and TypeScript types.
- Derive types from authoritative value collections where
  practical.
- Import shared contracts rather than independently
  redefining equivalent types.
- Keep generic configuration contracts independent of
  concrete business values and runtime implementation.
- Maintain configuration-driven Business, Brand, Product,
  Channel and environment extensibility.
- Keep configuration values separate from parameter
  resolution and runtime execution state.

### Dependency management

- Preserve approved layer and component dependency direction.
- Apply dependency boundaries to runtime and type-only imports.
- Depend on focused, stable contracts where appropriate.
- Avoid circular dependencies and unnecessary coupling.
- Do not introduce reverse dependencies solely to reuse
  configuration values or derive types.
- Introduce dependency injection only where it provides
  a justified implementation or testability benefit.

### Configuration-driven extensibility

Adding supported businesses, brands, products, channels
or environments must not require business-specific
branching in generic framework resolution logic.

Changes to configurable policies must remain within their
responsible configuration components wherever practical.

New functional capabilities may require implementation
changes within their responsible components.

Configuration-driven extensibility does not require
speculative abstractions or support for unapproved features.

### Immutability and runtime state

- Use read-only contracts for immutable configuration.
- Apply runtime immutability protection where required.
- Do not assume TypeScript readonly declarations alone
  prevent runtime mutation.
- Separate immutable resolved configuration and execution
  context from mutable runtime evidence and results.
- Preserve applicable run, worker and test isolation.

### Native-first integration

- Prefer native Playwright public APIs, types and fixtures.
- Preserve native scheduling, resource management,
  discovery, reporting and diagnostic behaviour.
- Introduce custom functionality only for approved
  requirements not adequately supported by native features.
- Avoid unnecessary wrappers around native functionality.
- Verify uncertain integration mechanisms before permanent
  implementation.

### Architectural compliance review

Review applicable engineering standards during every
implementation batch and before its checkpoint commit.

The review must establish that:

- Components preserve their approved responsibilities.
- Shared values and contracts have authoritative ownership.
- Generic logic remains independent of business-specific
  implementation.
- Dependencies follow approved architectural direction.
- Interfaces and abstractions remain proportional to need.
- Configuration and context immutability are preserved.
- Native functionality is reused wherever applicable.
- Components remain readable, maintainable and testable.

Record material findings and their resolution in the
applicable verification documentation.

Automated quality gates support but do not replace
architectural compliance review.

### Impact on approved architecture

AD-089 supplements the existing architectural decisions,
including AD-080 and AD-086.

The approved source organization, component boundaries,
functional behaviour, dependency baseline and implementation
checkpoint allocations remain unchanged.

No additional framework layer, mandatory design pattern,
dependency injection container or replacement Playwright
execution mechanism is introduced.

All existing phase boundaries and acceptance criteria
remain applicable.

<!-- PHASE2-C01-IMPLEMENTED-ARCHITECTURE -->

## Milestone 2.1 - Implemented execution configuration architecture

Implementation and component verification date: 8 December 2026.

Checkpoint: C01.

This section supplements the approved Milestone 2.0.3
architecture and supersedes its C01 source inventory where
affected by AD-090, AD-091 and AD-092.

### Approved architectural refinements

- AD-090 - Dedicated browser configuration.
- AD-091 - Shared parameter resolution utilities and
  applicable channel-group diagnostics.
- AD-092 - Focused component test organization.

### Implemented C01 source organization

    configLayer/
        execution/
            execution.types.ts
            hierarchy.config.ts
            environment.config.ts
            browser.config.ts
            execution.config.ts

    frameworkLayer/
        execution/
            parameters/
                parameter.types.ts
                parameter-resolver.ts
                hierarchy-resolver.ts
                environment-resolver.ts
                browser-resolver.ts
                parameter-utils.ts
            errors/
                framework-error.ts

Total implementation source files: 12.

### Configuration component responsibilities

| File                  | Responsibility                                                              |
| --------------------- | --------------------------------------------------------------------------- |
| execution.types.ts    | Authoritative configuration contracts and shared configuration types        |
| hierarchy.config.ts   | Supported business hierarchy and configurable channel groups                |
| environment.config.ts | Supported environment definitions                                           |
| browser.config.ts     | Supported browsers and configurable default browser                         |
| execution.config.ts   | Mandatory hierarchy policies, hierarchy defaults and default execution mode |

Configuration components remain independently maintained.

The execution configuration does not aggregate hierarchy,
environment or browser configuration.

The consuming parameter resolver composes the applicable
configuration components.

Configuration contracts remain independent of framework
runtime implementation.

Browser names reuse the applicable native Playwright
public type rather than introducing an independent
browser-name type definition.

The dedicated browser configuration provides a focused
ownership boundary for browser-related settings.

Browser version pinning, browser distribution channels
and additional launch policies are not implemented in C01.

### Parameter component responsibilities

| File                    | Responsibility                                                               |
| ----------------------- | ---------------------------------------------------------------------------- |
| parameter.types.ts      | Raw inputs, parameter sources, resolved values and hierarchy scope contracts |
| parameter-resolver.ts   | Composition and coordination of execution parameter resolution               |
| hierarchy-resolver.ts   | Hierarchy resolution, filtering, channel groups and relationship validation  |
| environment-resolver.ts | Environment resolution and validation                                        |
| browser-resolver.ts     | Execution-level browser fallback resolution and validation                   |
| parameter-utils.ts      | Shared input precedence and canonical value resolution                       |

The parameter resolver supports injected configuration
for independent component verification and configuration-driven
extension.

Shared parameter utilities centralize:

- Explicit input, environment input and fallback precedence.
- Preservation of supplied empty and whitespace-only inputs.
- Parameter source attribution.
- Whitespace normalization.
- Case-insensitive canonical value resolution.

Domain-specific validation remains within the responsible
resolver components.

Mandatory hierarchy validation occurs before applying
configuration defaults.

Invalid supplied values are rejected rather than silently
replaced by lower-precedence values.

### Implemented hierarchy resolution

The approved hierarchy contains:

- Two businesses.
- Seven brands.
- Two products.
- Five actual channels.
- Eight Business/Brand/Product combinations.
- Twenty Business/Brand/Product/Channel combinations.

Business and Brand are mandatory by default.

Product and Channel are optional by default.

Every mandatory flag remains independently configurable.

Omitted optional parameters without configured defaults
do not restrict the resolved hierarchy scope.

Lower-level selection remains supported when higher-level
parameters are optional and omitted.

PCW expands to CTM, CNF, GoCo and MSM within applicable
configured hierarchy combinations.

Channel groups do not become actual channel values in
resolved hierarchy combinations.

Relationship diagnostics identify applicable configured
ownership and valid alternatives.

Channel-group alternatives are included only when at least
one group member is applicable to the current hierarchy scope.

Groups without any configured actual channel members
are not accepted as valid channel selectors.

### Environment and browser resolution

Supported environments are DEV, TEST, UAT, DEMO and NFT.

Environment definitions are centrally extensible.

Environment resolution supports required and optional
operation policies without silently applying an environment
fallback.

Application, authentication and API configuration contracts
are available for applicable future integration.

Actual environment-specific application settings and
credentials are not introduced in C01.

Supported browsers are chromium, firefox and webkit.

The configured default browser is chromium.

Execution-level browser precedence is:

1. Explicit execution browser input.
2. Environment browser input.
3. Configured default browser.

Test-case browser override integration remains within C02.

Actual runtime browser identification remains subject to
native fixture and execution integration.

### Execution mode resolution

The supported modes are discovery and execution.

The configured default mode is execution.

Mode resolution shares the common parameter precedence
and canonical value resolution mechanisms.

Actual discovery-only execution and complete discovery
coordination remain within C03.

### Structured framework error foundation

framework-error.ts owns the foundational FrameworkError
contract.

The contract extends the native Error type and preserves
native error behaviour and optional cause information.

Framework errors contain:

- Error category.
- Error code.
- Human-readable message.
- Read-only structured diagnostic details.

Diagnostic details are copied and protected against
unintended mutation.

Run identity, timestamps, console diagnostics and applicable
JSON and log artifacts remain responsibilities of subsequent
runtime error reporting integration.

### Immutability and dependency boundaries

Configuration values and resolved parameter results are
protected against unintended mutation.

Configuration and parameter contracts use read-only types.

Applicable nested configuration collections and resolved
hierarchy combinations are frozen.

Parameter components consume configuration contracts,
shared parameter utilities and the foundational error contract.

No dependency on lifecycle, discovery, planning, reporting
or business test implementation is introduced.

The existing approved architectural dependency direction
remains unchanged.

### Implemented C01 automated verification organization

    frameworkTests/
        execution/
            parameters/
                browser-resolver.spec.ts
                environment-resolver.spec.ts
                hierarchy-resolver.spec.ts
                hierarchy-diagnostics.spec.ts
                parameter-resolver.spec.ts
                parameter-utils.spec.ts

| Test component                    | Logical tests |
| --------------------------------- | ------------: |
| Browser resolution                |            22 |
| Environment resolution            |            20 |
| Hierarchy resolution              |            21 |
| Hierarchy diagnostics             |             3 |
| Consolidated parameter resolution |            22 |
| Shared parameter utilities        |             6 |
| Total                             |            94 |

Dedicated hierarchy diagnostic and parameter utility test
files preserve focused responsibilities and compliance with
the mandatory 400-line limit.

All 94 component tests and all nine existing foundation
test executions passed on macOS.

All 18 implementation and verification files comply with
the mandatory source-file length limit.

All four mandatory quality gates passed.

Applicable engineering principles EP-01 through EP-15
were reviewed and accepted within the C01 scope.

Detailed verification evidence is maintained in
VERIFICATION_REPORT.md.

### Repository structure

frameworkLayer/.gitkeep is removed because permanent
framework source files now preserve the directory.

Other applicable directory placeholders remain unchanged.

### Implementation boundaries and outstanding integration

C01 establishes configuration and parameter resolution
components rather than a complete execution architecture.

The existing native three-project Playwright foundation
remains unchanged until C02.

Outstanding integration includes:

- Runtime input collection and environment variable binding.
- Operation-specific mandatory parameter enforcement.
- Complete runtime configuration validation.
- Discovery-time initialization.
- Invalid execution browser handling across discovery
  and execution entry points.
- Immutable run, worker and test contexts.
- Native browser fixtures and test-case browser overrides.
- Run-specific artifact paths.
- Structured runtime error reporting.
- Discovery inventory, selection and execution planning.
- Controlled finalization.
- Permanent Windows and integrated Phase 2 verification.

Dependency Cruiser verifies circular and unresolved
dependencies. Detailed dependency-direction compliance
continues to require architectural review.

No additional automated dependency-direction enforcement
is introduced in C01.

### Scope preservation

No functional requirements, dependencies, path aliases
or implementation checkpoint allocations are changed.

The C02, C03 and C04 source allocations remain applicable.

Phase 3 through Phase 8 delivery boundaries remain unchanged.

C01 component verification does not constitute complete
Phase 2 acceptance.

<!-- PHASE2-CORRECTED-EXECUTION-ARCHITECTURE -->

## Phase 2 - Corrected execution architecture

Approval date: 8 December 2026.

Architectural references: AD-093 through AD-097.

Status: Approved; permanent implementation and
integrated verification pending.

### Architecture precedence

This section establishes the current approved
execution architecture.

Where earlier architectural descriptions conflict
with this section, AD-093 through AD-097 govern.

Previously verified native compatibility mechanisms,
completed C01 implementation and accepted engineering
standards remain applicable.

### Architectural objectives

- Native Playwright-first implementation.
- Centralized configuration and parameter resolution.
- Directory-based business test discovery.
- Explicit logical test identity.
- Independent execution context ownership.
- Native browser and worker resource management.
- Native report generation.
- Simple PostExecution artifact preservation.
- Common lifecycle for both execution approaches.
- Cross-platform compatibility.
- Minimal framework-specific abstractions.

### Execution configuration ownership

The execution configuration consists of independently
owned configuration components:

    configLayer/
        execution/
            execution.types.ts
            hierarchy.config.ts
            environment.config.ts
            execution.config.ts
            browser.config.ts
            execution-registry.config.ts

Component responsibilities:

| Component                    | Responsibility                                        |
| ---------------------------- | ----------------------------------------------------- |
| execution.types.ts           | Shared execution configuration contracts              |
| hierarchy.config.ts          | Valid hierarchy combinations and channel groups       |
| environment.config.ts        | Supported environments and applicable settings        |
| execution.config.ts          | Mandatory parameters, defaults and execution policies |
| browser.config.ts            | Supported browsers and configurable default browser   |
| execution-registry.config.ts | Business test directory associations                  |

The existing hierarchy configuration remains
authoritative for valid business combinations.

The execution registry owns business test directory
locations, not hierarchy validation policy.

Configuration components shall remain independent
and immutable.

Do not aggregate unrelated configuration components
into an unnecessary central configuration object.

### Business execution registry

The execution registry associates each valid hierarchy
combination with its business test directory.

Registry paths are relative to automationLayer.

The following illustrates the complete approved
registry mapping:

    Allianz:
        AZO:
            Motor:
                DJ: Allianz/AZO/Motor/DJ
                CTM: Allianz/AZO/Motor/CTM
                CNF: Allianz/AZO/Motor/CNF
                GoCo: Allianz/AZO/Motor/GoCo
                MSM: Allianz/AZO/Motor/MSM
            Home:
                DJ: Allianz/AZO/Home/DJ
                CTM: Allianz/AZO/Home/CTM
                CNF: Allianz/AZO/Home/CNF
                GoCo: Allianz/AZO/Home/GoCo
                MSM: Allianz/AZO/Home/MSM
        BRI:
            Motor:
                DJ: Allianz/BRI/Motor/DJ
                CTM: Allianz/BRI/Motor/CTM
                CNF: Allianz/BRI/Motor/CNF
                GoCo: Allianz/BRI/Motor/GoCo
                MSM: Allianz/BRI/Motor/MSM
    Partnership:
        AUDI:
            Motor:
                DJ: Partnership/AUDI/Motor/DJ
        CUPRA:
            Motor:
                DJ: Partnership/CUPRA/Motor/DJ
        SEAT:
            Motor:
                DJ: Partnership/SEAT/Motor/DJ
        SKODA:
            Motor:
                DJ: Partnership/SKODA/Motor/DJ
        VW:
            Motor:
                DJ: Partnership/VW/Motor/DJ

The registry contains twenty business directory
associations.

It shall not contain:

- Individual spec filenames.
- Individual TestCaseIds.
- Test data filenames.
- Business test implementation.
- Browser launch configuration.
- Execution scheduling logic.

Validate registry coverage and associations against
the authoritative hierarchy configuration.

Reject invalid paths and ambiguous associations.

Do not create a separate PCW directory.

PCW is a configured selector that resolves to
applicable actual channel combinations.

### Business test directory organization

Each registered business test directory supports
two execution approach directories.

Example:

    automationLayer/
        Allianz/
            AZO/
                Motor/
                    DJ/
                        specDriven/
                            quote.spec.ts
                            purchase.spec.ts
                        dataDriven/
                            quote.spec.ts
                            purchase.spec.ts

The filenames above are illustrative only.

The registry references the DJ directory rather
than individual spec files.

Reusable page objects, journeys and supporting
business components remain separate from the
individual spec registration responsibilities.

Their detailed organization remains within
the approved business integration phase.

Actual business test directories and business
implementation are introduced during Phase 8.

Do not create unnecessary empty business directories
during Phase 2.

### Native discovery integration

The framework determines the applicable business
test directory scope.

Playwright determines which tests exist within
that scope.

The discovery configuration flow is:

    Requested execution parameters
        -> Parameter resolution
        -> Resolved hierarchy combinations
        -> Execution registry directory resolution
        -> Native Playwright testDir and testMatch
        -> Native spec file discovery
        -> Native test registration
        -> Structured discovery inventory

The framework shall use native testDir and testMatch
capabilities to configure applicable discovery scope.

Use multiple native testMatch patterns where the
resolved scope contains multiple business directories.

Example requested scope:

    Business: Allianz
    Brand: AZO
    Product: Motor
    Channel: PCW

Resolved actual channels:

    CTM
    CNF
    GoCo
    MSM

Illustrative business-only native configuration:

    testDir: "./automationLayer"

    testMatch:
        - "**/Allianz/AZO/Motor/CTM/**/*.spec.ts"
        - "**/Allianz/AZO/Motor/CNF/**/*.spec.ts"
        - "**/Allianz/AZO/Motor/GoCo/**/*.spec.ts"
        - "**/Allianz/AZO/Motor/MSM/**/*.spec.ts"

The final root configuration must also preserve
applicable independent framework test discovery.

The example demonstrates business directory filtering,
not the complete root Playwright configuration.

Do not introduce a custom filesystem test scanner,
dynamic spec loader or replacement discovery engine.

New applicable spec files shall be discovered
without individual execution registry modifications.

Retain a single native Playwright execution project.

### Discovery-time configuration context

Discovery-time configuration initialization provides
the information required to register applicable tests.

Responsibilities include:

- Collect requested execution parameters.
- Resolve applicable configuration and hierarchy.
- Resolve discovery scope.
- Make discovery-dependent data available.
- Establish applicable native discovery configuration.
- Resolve browser fallback for native registration.

Discovery-time initialization shall not assume
that an actual test execution will follow.

Do not create an execution-specific identity merely
because Playwright loads its configuration.

Do not depend exclusively on global setup for
discovery-time initialization.

Preserve native VS Code Test Explorer discovery.

Independent framework operations remain exempt from
mandatory business hierarchy and environment inputs.

Invalid execution browser input shall not prevent
logical test discovery.

Strict execution validation remains applicable before
test bodies execute.

### Logical business test identity

The authoritative logical business identity remains:

    Business
    Brand
    Product
    Channel
    TestCaseId

Business hierarchy association is established through
the explicit execution registry mapping.

The source location of a registered native test
shall be associated with its applicable registry entry.

Do not infer business hierarchy from arbitrary
folder names, test titles or TestCaseId conventions.

Individual business spec files shall not require
hardcoded Business, Brand, Product and Channel values.

Explicit TestCaseId metadata remains required.

Retain native Playwright test identity for technical
reconciliation.

Distinguish:

- Logical business test identity.
- Resolved execution instance.
- Native execution attempt.
- Retry attempt.

Reject ambiguous business identity associations.

The exact native metadata representation and
association mechanism remain implementation details
subject to integrated verification.

### Spec-driven execution

Spec-driven files declare individual tests using
native Playwright test registration.

Each logical business test has explicit TestCaseId
metadata and its applicable test implementation.

The framework shall not maintain a separate list
of individual spec-driven test registrations.

### Test Data-driven execution

Test Data-driven files register individual native
Playwright tests using applicable data records.

Required records must be available before native
test registration.

Each applicable record shall produce its intended
logical test registration without unintended
duplication.

Actual Data Layer integration remains within Phase 3.

Phase 2 shall use synthetic verification data
where required.

Both execution approaches share the same discovery,
selection, execution context, planning and reporting
architecture.

### Execution selection and planning

Native Playwright discovery is authoritative.

The framework shall derive its structured inventory
from applicable native discovery information.

The inventory shall retain:

- Logical business identity.
- Native technical identity.
- Applicable source information.
- Resolved browser.
- Eligibility.
- Applicable non-execution reasons.

Execute all eligible tests within the selected
scope by default.

Support individual and multiple test selection.

Validate explicit selections before execution.

Reject unknown, ambiguous and out-of-scope selections.

Retain applicable selected-scope ineligible and
unexecuted tests with meaningful reasons.

Exclude out-of-scope and unselected tests.

Use supported native Playwright selection mechanisms.

Persist the applicable execution plan before
test bodies execute.

Do not introduce a custom test scheduler.

### Execution-specific identity

An actual independent execution shall receive
a fresh execution identity.

Configuration-session identity and execution
identity have separate responsibilities.

The approved business-readable naming convention is:

    <Brand>_<Product>_<Channel>_<LocalTimestamp>

Illustrative run directory:

    reports/AZO_Motor_DJ_20261208_153045_123/

Use a cross-platform-safe local timestamp with
millisecond precision.

Support optional hierarchy parameters, channel
groups and independent framework operations.

Maintain collision protection and prevent overwriting
previous preserved artifacts.

The exact optional parameter labels and collision
handling mechanism remain implementation details.

The execution identity shall remain authoritative
throughout the applicable execution lifecycle.

### Runtime context ownership

Retain separate typed immutable contracts for
run, worker and test contexts.

Run context owns:

- Execution identity.
- Requested execution parameters.
- Resolved execution parameters and scope.
- Effective environment and browser fallback.
- Execution mode.
- Applicable artifact locations.

Worker context owns:

- Associated run context.
- Native worker identity.
- Native parallel worker identity.
- Applicable native browser identity.

Test context owns:

- Associated worker context.
- Logical business test identity where applicable.
- Native test identity.
- Execution attempt identity.
- Actual runtime browser name and version.

Mutable business evidence and execution results
shall remain separate from immutable context.

Propagate the execution-specific context using
supported native integration mechanisms.

Prevent stale context reuse between independent
executions within persistent native sessions.

Replacement workers shall receive the correct
current execution context.

Do not serialize unnecessary sensitive information.

### Native execution lifecycle

The corrected execution lifecycle separates
discovery initialization from actual execution.

Conceptual execution flow:

    Configuration and discovery initialization
        -> Native test discovery and registration
        -> Inventory and selection validation
        -> Execution-specific identity
        -> PreExecution coordination
        -> Execution plan persistence
        -> Native Playwright execution
        -> Native reporter completion
        -> PostExecution artifact preservation
        -> Applicable framework finalization

This flow describes responsibility boundaries.

The precise native callback sequence shall follow
the supported Playwright lifecycle.

Do not assume that terminal and persistent VS Code
sessions have identical global setup boundaries.

Native global setup may perform applicable
initialization and validation.

It shall not be the sole owner of independent
execution identity or per-execution finalization.

Native reporter integration shall coordinate
applicable execution-specific lifecycle activities.

Native fixtures shall consume applicable runtime
context without assuming ownership of the complete
execution lifecycle.

### PreExecution responsibilities

PreExecution coordinates applicable framework
preparation before test bodies execute.

Responsibilities include:

- Strict applicable parameter validation.
- Execution identity and context preparation.
- Applicable artifact destination preparation.
- Discovery inventory and selection validation.
- Execution plan persistence.
- Applicable resource preparation.

Discovery-dependent preparation must occur before
native test registration where required.

Do not delay discovery-dependent data preparation
until test execution fixtures run.

### Native browser and resource ownership

Retain the previously approved native browser
integration mechanism.

Browser precedence remains:

1. Explicit test-case browser override.
2. Explicit execution browser input.
3. BROWSER environment variable.
4. Configured default browser.

The configured default remains Chromium.

Native Playwright owns:

- Browser creation and reuse.
- Browser context creation and isolation.
- Page creation and cleanup.
- Worker scheduling.
- Parallel execution.
- Retry handling.
- Worker replacement.
- Native assertion outcomes.

Do not introduce a custom browser resource manager.

Retain actual native runtime browser identification.

Preserve all nine existing foundation test
executions across Chromium, Firefox and WebKit.

### Native artifact generation

Native Playwright reporters remain responsible for
generating reports and test artifacts directly in the
reserved `reports/<RunId>/` workspace.

Applicable native artifact names remain:

    results.json
    results.xml
    playwright-report/
    test-results/

The framework shall not regenerate native
Playwright reports.

Native reporting configuration remains responsible
for native report generation.

Each execution receives one RunId before reporter
configuration and execution data preparation. Native
JSON and JUnit results, Playwright HTML, test artifacts,
Allure results and HTML, framework errors,
data-preparation diagnostics and generated execution data
are written directly under `reports/<RunId>/`. Framework
and data-preparation logs are files at the RunId root;
there is no intermediate `playwright-artifacts/` folder.
PreExecution and native Playwright may refresh only
destinations inside that RunId workspace.
Freshly generated, validated test data is also copied
back to its configured shared output path after execution.
Data files that were only reused are not republished.

After finalization, publish `results.json`, `results.xml`
and `playwright-report/` to their configured project-root
locations. Publish root `allure-report/` only after
successful generation. A project-root publish lock keeps
overlapping runs from interleaving those shared outputs;
the last run to publish supplies the root-level report set.
The terminal prints `npx playwright show-report playwright-report`.

Failed or canceled runs retain their RunId workspaces for
diagnosis. Normal reporter exit removes only that run's
active marker. Retention cleanup skips active run folders
and the report folder containing the newest completed
Playwright last-run state.

Each reporting destination is configured as one typed
entry containing its relative `path` and a `type` of
`file` or `directory`. Retention cleanup selects folder
destinations from that type instead of maintaining a
separate directory list.

For configured destinations directly under a nonactive
`reports/<runId>/`, cleanup checks the destination
folder's age. If expired, it removes that folder as a
complete tree; it does not inspect descendants or
individual files. Expired `reports/<runId>/` folders
are also removed as complete trees. Active run folders
remain untouched. Project-root output destinations are
not retention cleanup targets.

Centralized artifact path handling shall distinguish:

- Native artifact source locations.
- Framework-generated artifact locations.
- Final run-specific preservation destinations.

Validate applicable source and destination paths.

Prevent accidental association of stale artifacts
with a subsequent execution.

Do not perform indiscriminate cleanup of unrelated
or previously preserved artifacts.

### PostExecution artifact preservation

After applicable native reporters have completed,
PostExecution shall preserve applicable native
execution artifacts.

The final run directory structure is:

    reports/
        <runId>/
            discovery.json
            discovery.html
            execution-plan.json
            execution-summary.json
            execution-summary.html
            framework-logs.json
            data-preparation-logs.json
            results.json
            results.xml
            playwright-report/
            test-results/
            allure-results/
            allure-report/
            test-data/

Not every artifact is applicable to every mode
or delivery phase.

Native artifact preservation shall retain filenames,
contents and applicable directory structures.

Preserve native report portability and applicable
evidence attachment relationships.

Native Playwright JSON remains authoritative
for native execution outcomes.

Do not overwrite previously preserved run directories.

Phase 5 extends these contracts to simultaneous
independent runs.

### Discovery-only lifecycle

Discovery mode shall use the same applicable
configuration resolution and native discovery logic.

Conceptual flow:

    Configuration and discovery initialization
        -> Native test discovery and registration
        -> Structured discovery inventory
        -> Applicable discovery JSON and HTML
        -> Applicable diagnostics

Discovery-only operations shall not:

- Execute business test bodies.
- Perform execution-specific native report preservation.
- Generate execution-specific Excel reports.

Valid empty discovery is supported with an explicit
reason.

Execution with no applicable executable tests
shall produce a non-success outcome.

### Reporting Layer integration boundary

Phase 4 introduces actual native Allure integration,
Evidence Factory and schema-driven Excel reporting.

The applicable PostExecution reporting sequence is:

    Native report completion
        -> Native artifact preservation
        -> Native results and business evidence consumption
        -> Schema-driven Excel report generation

Native Playwright and Allure reporting mechanisms
remain authoritative for their native artifacts.

Excel reporting consumes applicable native results
and captured business evidence.

Existing approved Excel report naming and schema
requirements remain applicable.

Do not introduce Excel generation or actual Allure
integration prematurely during Phase 2.

### Error handling and controlled finalization

Retain the existing lightweight structured
framework error contract.

Preserve:

- Execution identity where available.
- Timestamp.
- Error category.
- Error code.
- Actionable message.
- Safe diagnostic details.

Provide applicable console, JSON and log diagnostics.

Preserve native assertion failures and original
native execution outcomes.

Do not replace native test failures with unrelated
framework finalization errors.

Required framework finalization failures shall
remain visible in the overall execution disposition.

Attempt applicable controlled finalization after
successful and unsuccessful executions.

Forced termination remains subject to native
process lifecycle limitations.

Do not introduce elaborate recovery infrastructure
without a justified requirement.

### Permanent source organization refinement

Retain the previously approved execution component
organization and C01 implementation.

Extend the planned configuration inventory with:

    configLayer/
        execution/
            execution-registry.config.ts    [C03]

The existing component organization remains:

    frameworkLayer/
        execution/
            parameters/
            context/
            fixtures/
            lifecycle/
            discovery/
            planning/
            reporters/
            artifacts/
            errors/

Refine existing C02 components to separate
configuration-session and execution-specific ownership.

Integrate execution registry resolution with
applicable C03 discovery configuration components.

Introduce supporting source and verification files
only where justified by component responsibilities.

The previous source-file inventory is a planning
baseline, not a mandatory file count.

Do not retain unnecessary components solely to
match the previous planned inventory.

### Component dependency boundaries

Maintain the approved configuration and runtime
type ownership separation.

The following responsibility boundaries apply:

| Component     | Responsibility                                      |
| ------------- | --------------------------------------------------- |
| Configuration | Immutable settings and directory associations       |
| Parameters    | Input normalization and parameter resolution        |
| Context       | Configuration and runtime context contracts         |
| Fixtures      | Native fixture extensions and context consumption   |
| Discovery     | Registry integration, metadata and native inventory |
| Planning      | Selection validation and execution plan             |
| Lifecycle     | PreExecution and PostExecution coordination         |
| Reporters     | Native lifecycle integration                        |
| Artifacts     | Path validation, preservation and summaries         |
| Errors        | Structured framework diagnostics                    |

Configuration shall not depend on runtime lifecycle
or reporter components.

Lower-level components shall not depend on
higher-level lifecycle coordination.

Fixtures shall not own execution-wide finalization.

Artifact path resolution shall not depend on
reporter implementation.

Native reporter integration shall delegate applicable
framework operations to their responsible components.

Avoid circular dependencies, unnecessary abstractions
and duplicated configuration ownership.

### Engineering and verification boundaries

Apply engineering principles EP-01 through EP-15.

Retain the mandatory 400-line implementation source-file limit.
Test specification files (*.spec.ts) are exempt under AD-102.
Organize test specifications according to functional responsibility,
verification scope and maintainability.

Retain TypeScript, ESLint, Prettier and Dependency
Cruiser verification.

Complete remaining C02, C03 and C04 implementation
before consolidated runtime verification.

Retain applicable checkpoint-level static checks.

Perform consolidated macOS verification followed
by consolidated Windows verification.

Reuse existing verified native compatibility
evidence within its original verified scope.

Do not repeat standalone technical POCs without
a genuine implementation blocker.

### Phase boundaries

| Phase    | Applicable scope                                            |
| -------- | ----------------------------------------------------------- |
| Phase 2  | Execution architecture and sequential artifact preservation |
| Phase 3  | Data Layer integration                                      |
| Phase 4  | Reporting Layer, Allure and Evidence Factory                |
| Phase 5  | Simultaneous independent-run and resource isolation         |
| Phase 6  | Environment setup and API integration                       |
| Phase 7  | Fixture integrations                                        |
| Phase 8  | Business-level tests and journeys                           |
| Phase 9  | BrowserStack integration                                    |
| Phase 10 | Playwright Test Explorer hierarchy selection                |
| Phase 11 | Jenkins integration                                         |
| Phase 12 | Final integrated validation                                 |

No additional dependency, path alias, replacement
Playwright runner or business-specific execution
engine is introduced.

The corrected architecture is approved.

Permanent implementation, integrated verification
and Phase 2 acceptance remain outstanding.

## Phase 2 - Configurable browser resolution and test identity

Approved decisions: AD-099 and AD-100.

Status: Approved; implementation pending.

### Browser configuration ownership

configLayer/execution/browser.config.ts remains the
authoritative configuration component for:

- Supported browsers.
- Default browser.
- Browser selection priority.

The supported browser selection sources are:

- testCase
- execution
- default

The initial priority order is:

    testCase
    execution
    default

The priority is evaluated from highest to lowest.

Within the execution source, explicit execution input
takes precedence over the BROWSER environment variable.

The testCase source may originate from spec metadata
or test data and remains optional.

### Centralized browser resolution

frameworkLayer/execution/parameters/browser-resolver.ts
owns browser selection and validation.

The resolver shall:

- Validate the configured priority.
- Require every supported source exactly once.
- Reject unknown or duplicate sources.
- Validate supplied browser values.
- Select the first available source according to
  the configured priority.
- Continue resolution when a source is absent.
- Reject invalid supplied values during execution.

Invalid execution browser input shall not prevent
logical test discovery.

Browser selection priority shall not be duplicated
within fixtures, discovery, planning or reporting.

### Native browser integration

The browser fixture shall consume the centralized
browser resolution mechanism.

Preserve:

- Native browserName fixture options.
- Reusable native browser-specific test types.
- One resolved browser per logical business test.
- Native browser creation and reuse.
- Native browser context and page isolation.
- Native worker scheduling and replacement.
- Actual runtime browser name and version.

Do not introduce custom browser resource managers
or replacement execution mechanisms.

### Test metadata ownership

frameworkLayer/execution/discovery/test-metadata.ts
owns business test metadata validation and resolution.

Business hierarchy shall originate from the approved
execution directory registry.

TestCaseId is mandatory for data-consuming spec-driven tests and
data-driven tests. Spec-driven metadata selects one exact prepared case;
data-driven registration creates one native test for each eligible case.

Data-driven TestCaseId values originate from test data.

Optional test-case browser metadata shall be resolved
through the centralized browser resolver.

Test metadata shall not duplicate hierarchy configuration
or browser selection policies.

### Logical and native test identity

When TestCaseId is available, retain the logical
business identity:

    Business
    Brand
    Product
    Channel
    TestCaseId

When TestCaseId is absent, use native Playwright test
identity for internal identification and correlation.

Preserve native Playwright identity for every test.

Retain native test titles for human-readable discovery
and reporting.

Do not generate artificial business TestCaseIds or
derive them from test titles or folder names.

Missing TestCaseId shall remain absent in applicable
metadata and reporting artifacts.

Discovery, selection, execution planning and reporting
shall consistently consume the resolved identity.

Preserve the distinction between logical tests,
resolved execution instances and execution attempts.

Prevent unintended duplicate logical test registration.

### Architectural boundaries

- Configuration owns browser selection policy.
- Parameter resolution owns browser selection logic.
- Execution registry owns business hierarchy mapping.
- Discovery owns test metadata and identity resolution.
- Planning consumes resolved test inventory.
- Native fixtures consume resolved browser selection.
- Reporting consumes resolved identity and actual
  runtime execution information.

Preserve the approved framework-wide engineering
standards and existing dependency boundaries.

### Implementation allocation

C03 includes targeted corrections to the existing
C01 and C02 implementations where required by
AD-099 and AD-100.

The existing approved source organization remains
applicable.

No additional dependency, configuration file or
execution layer is introduced.

### Superseded architectural provisions

AD-099 supersedes fixed browser selection precedence.

AD-100 supersedes mandatory TestCaseId metadata
for every business test.

All unaffected architectural decisions remain applicable.

Affected functionality shall be included in consolidated
Phase 2 component and cross-platform verification.

## Repeat and retry execution architecture - AD101

### Architectural principles

Repeat and retry are independent execution concepts.
Native Playwright remains responsible for test scheduling,
execution, retries and worker lifecycle management.

The framework shall not introduce a custom repeat or retry
execution engine.

### Repeat configuration and resolution

Case registration derives repetition from the selected Data Layer case.
The framework has no separate `REPEAT` execution parameter.

For both spec-driven and data-driven tests, the selected Data Layer case's
`testInfo.executionCount` determines the Repeat value. A user-supplied native
Playwright `--repeat-each` value overrides the case value. The values must
never be multiplied. Remove the framework-specific `REPEAT` parameter.
Case counts remain positive integers; the Data Layer's blank workbook default
is 1.

### Native execution integration

Each case registers the required number of native Playwright tests. If the
user supplies `--repeat-each`, case registration uses one native test and
Playwright applies the requested repeat count.

Native Playwright registration and execution mechanisms shall
be used to achieve the resolved execution frequency.

The implementation must apply the same case-level Repeat policy in either
selected approach without multiplying repeat values.

Repeated executions preserve the business TestCaseId,
when supplied, and the resolved browser.

### Retry configuration

The existing global Playwright retries configuration remains
the single source of truth for retry behaviour.

The existing default value of 0 is retained.

### Data Layer case and browser consumption

Both approaches consume the channel JSON already prepared for the selected
Business, Brand, Product, Channel and data mode. Reuse the preparation
handoff's resolved paths and run-specific copies; do not reconstruct paths or
duplicate Data Layer validation in registration or fixtures.

Spec-driven metadata selects one exact `testCaseId`; missing and unknown IDs
are errors. Data-driven discovery registers one native Playwright test per
case. For both approaches, a case with `executionFlag: false` is registered
and visibly skipped by its data fixture.

For browser selection, an explicit execution browser input wins over the
selected case's `testInfo.browser`; the configured default applies when the
case has no browser value. Product data exposed to tests must be
schema-backed and provide TypeScript completion and spelling checks.

Business tests use the composed native fixtures exported by
`frameworkLayer/execution/fixtures/index.ts`. Structured execution warnings
and errors use `frameworkLayer/execution/errors`; Data Layer validation
diagnostics remain owned by the Data Layer.

The fixture barrel exposes `getTestData(sourceFile, testCaseId?)` for
discovery-time loading. Supplying an ID returns one case; omitting it returns
the ID-keyed case collection. Business specs use native `test.describe()`,
`test.use({ testCaseId, browserName })`, and `test()` calls. The runtime
fixture provides the complete channel case map as `testData` and the selected
`testCaseId`. It skips a selected case when its effective `executionFlag` is
false. An ESLint rule checks this structure in every spec under
`automationLayer/tests/`.

The fields `executionFlag`, `executionCount`, and case `browser` may be
omitted by a user-defined schema. The framework applies defaults of true, 1,
and the configured default browser. An explicit execution browser input
overrides the case browser.

Business specs add schema-approved reporting fields through
`attachReportingField(testInfo, field, value)` for one field or
`attachInTestReport(testInfo, values)` for a group. Field names use the
`EvidenceField` type from the reporting schema. Each input value is converted
to a string before attachment; dates use ISO text, while objects and arrays
use JSON text. The helpers write native Playwright attachments in the format
consumed by the native-results reader. Direct Playwright `attach()` calls are
rejected by ESLint outside the helper and low-level reporting reader tests.

`npx tsc --noEmit` checks TypeScript validity and schema-defined field names.
ESLint enforces the business spec structure and use of the reporting helper;
TypeScript does not enforce those source patterns.

No framework-specific retry parameter, test data override
or spec-level retry override is supported.

Native Playwright manages retry scheduling, worker replacement
and execution outcomes.

### Discovery and reporting boundaries

Discovery shall preserve logical test identity without
introducing unnecessary repeat management structures.

Duplicate identity validation shall distinguish legitimate
repetition from duplicate logical test declarations.

Execution and Reporting Layers shall consume native repeat
and retry information wherever applicable.

### Delivery allocation

Phase 2 implements execution-level Repeat configuration,
resolution, validation and native execution integration.

Phase 3 implements data-driven Repeat resolution and
per-case native registration integration.

Phase 4 implements reporting of repeated executions
and native retry outcomes.

### Engineering compliance

The implementation shall follow Native-first, KISS, YAGNI,
DRY, SSOT and separation of concerns principles.

## Single test approach and native selection - AD-103

### Configuration ownership

Execution Mode and Test Approach remain independent
configuration concepts.

The execution configuration shall own the default
test approach.

Supported canonical approaches:

- specDriven
- dataDriven

The initial default shall be specDriven.

The centralized parameter resolver shall resolve APPROACH
using the approved parameter precedence and normalization
rules.

Requested and resolved approach values shall be retained
within the applicable immutable configuration and run
contexts.

### Registry-based native discovery

The execution registry shall continue to reference
parent business test directories.

Each registered business directory supports:

    specDriven/
    dataDriven/

Resolve the applicable business directories using the
requested hierarchy.

Resolve only the selected approach directory within
each applicable business directory.

Native Playwright testMatch configuration shall consume
the resolved directory scope.

Do not discover both approaches within the same
business run.

Discovery and Execution modes shall share the same
approach resolution and native discovery configuration.

Do not introduce custom filesystem scanners, test
importers or alternative discovery engines.

### Native test selection

Native Playwright shall remain authoritative for:

- Individual and multiple test selection.
- Title and tag filtering.
- Test exclusion.
- Spec file and location filtering.
- Test listing.
- VS Code test discovery, execution and debugging.

The framework shall not introduce a custom TEST_CASE_ID
parameter or an alternative test selection engine.

Structured TestCaseId metadata shall remain independent
of native test selection.

Retain the approved business identity validation and
native identity reconciliation under AD-100.

Native multiple-test matches shall not be rejected
solely because multiple tests match a selection pattern.

### Execution planning

Execution planning shall consume the native selected
test inventory.

The execution plan shall describe applicable tests,
resolved browsers and execution eligibility.

The framework shall not replace native Playwright
filtering, scheduling, Repeat, Retry or worker management.

Both approaches shall share the same lifecycle,
execution context, artifact and reporting architecture.

### Superseded architectural provisions

AD-103 supersedes architectural provisions permitting
mixed specDriven and dataDriven execution within one run.

AD-103 supersedes custom selection validation where
it duplicates native Playwright selection semantics.

AD-101 Repeat and Retry policies remain applicable
within the selected approach.

## Explicit data generation and JSON reuse - AD-104

### Separation of responsibilities

Data generation and test execution shall remain
separate responsibilities.

The Data Layer shall own:

- Source data access.
- Data transformation.
- JSON generation.
- Schema validation.
- Hierarchy compatibility validation.
- Typed data access.

### Product schema representation

Product schemas shall be defined in TypeScript with `groups` for singular
objects and `repeatedGroups` for collections. Field mapping property names
define JSON keys; mapping values name canonical source paths built from the
workbook's Business area and Field to complete columns. Repeated groups declare
their section, count field, field mappings and any nested repeated groups.
Normalize case, whitespace and equivalent hierarchy separators when matching
schema paths to workbook labels. Emit scalar workbook values as strings.

The workbook's case ID is its test-case column heading. The Field Guide is not
a runtime field lookup source. JSON destination and required/partial-data rules
remain subject to the Phase 3 delivery contract.

The Execution Layer shall consume validated data
required for native test registration.

Native Playwright shall retain ownership of test
registration, discovery, filtering and execution.

### Data generation control

GENERATE_DATA shall control whether existing generated
JSON is reused or fresh JSON is generated.

The centrally configured default policy shall reuse validated JSON when it
exists and generate JSON only when it is missing. This policy is independent of
the selected test approach.

    GENERATE_DATA=false
        Resolve existing generated JSON.
        Validate structure and compatibility.
        Fail if the JSON is missing or invalid.

    GENERATE_DATA=true
        Generate fresh JSON.
        Validate generated data.
        Fail the operation if generation fails.

When GENERATE_DATA is omitted, reuse and validate existing JSON; generate only
if the applicable JSON is missing. An existing invalid JSON file must fail
validation rather than be replaced silently.

The policy applies independently of APPROACH. A package command may invoke
generation directly once the generator has been implemented.

Do not silently fall back to existing data when
required fresh generation fails.

### Discovery-time data availability

Data required for native test registration shall be
available before discovery.

Native global setup alone shall not be considered
sufficient for every discovery scenario.

The Phase 3 implementation shall preserve native CLI
and VS Code discovery compatibility.

Generated data shall supply applicable test records
without introducing a custom execution engine.

Retain approved partial data validation, immutable
data snapshot and business identity requirements.

### Delivery boundaries

Phase 2 establishes approach selection, registry-based
native discovery and the common execution lifecycle.

Phase 3 implements GENERATE_DATA, JSON generation,
existing JSON reuse, validation and data-driven
native test registration.

Phase 4 implements applicable evidence reporting.

Phase 5 addresses simultaneous execution and
worker-specific resource isolation.

Phase 6 implements environment setup and API integrations. Phase 7 completes
shared fixture integrations; Phase 8 implements business test journeys.

Detailed Data Layer implementation decisions remain
within the approved Phase 3 delivery scope.

All unaffected architectural decisions remain applicable.

## Phase 2 — Execution Scope Architecture (AD-105)

### Architectural Separation

Business execution and independent framework verification are
separate operation scopes.

Operation scope determines the applicable native Playwright
discovery boundaries and parameter validation requirements.

The absence of business hierarchy parameters must not determine
whether an operation is business execution or framework verification.

### Business Operation Scope

Business discovery and execution use the execution registry,
resolved hierarchy and selected APPROACH to determine applicable
native Playwright test discovery patterns.

- specDriven is the configured default approach.
- dataDriven is an explicitly selectable alternative.
- Only one approach is applicable to an individual operation.
- Discovery is restricted to applicable registered directories
  within automationLayer.
- All frameworkTests directories are excluded.
- Applicable mandatory hierarchy and environment validation
  requirements are enforced.

### Framework Verification Scope

Independent framework verification is restricted to frameworkTests,
including foundation and execution-layer verification tests.

Business test directories within automationLayer are excluded.

Business hierarchy and execution environment parameters are not
mandatory for independent framework verification.

### Foundation Verification Scope

Foundation verification is restricted to frameworkTests/foundation.

Business tests and other framework verification tests are excluded.

Foundation verification retains the independent framework
parameter validation policy.

### Shared Configuration and Infrastructure

Authoritative configuration settings remain centrally owned.

Operation-specific native Playwright configurations must reuse
applicable shared configuration and infrastructure without
duplicating authoritative settings.

The execution registry remains authoritative for business
directory selection.

The centralized parameter resolver remains authoritative for
parameter normalization, precedence and validation.

Business tests may consume reusable framework infrastructure
without discovering framework verification test cases.

### Native Playwright Integration

Scope isolation must occur through native Playwright discovery
configuration before unrelated test cases are registered.

Native Playwright remains responsible for:

- Test discovery and registration.
- Test filtering and selection.
- Browser, context and page lifecycle.
- Worker scheduling and parallel execution.
- Repeat and retry execution.
- Native reporting and artifacts.
- VS Code discovery, execution and debugging.

No custom runner, custom test selection engine or post-registration
skipping mechanism is introduced for execution scope isolation.

### Command Integration

- npm test: business execution.
- npm run test:framework: independent framework verification.
- npm run test:foundation: foundation-only verification.

The precise native configuration entry points and VS Code
integration mechanism will be established during implementation.

### Implementation Status

Approved architecture; implementation pending under C03.

Cross-platform runtime verification remains scheduled under C04.

### Run Identity Derivation Refinement

Run Identity generation remains the responsibility of
frameworkLayer/execution/context/run-context.ts.

The immutable ConfigurationContext provides the authoritative
operation scope and resolved hierarchy parameters.

For independent framework verification, the identity prefix
is Framework, regardless of supplied hierarchy parameters.

For business operations:

- Use the resolved Brand as the leading value when available.
- Otherwise, use the resolved Business value when available.
- Otherwise, use the generic Business label.
- Represent omitted Brand, Product and Channel values using ALL.
- Retain only the first occurrence of ALL.
- Preserve explicitly selected Product and Channel values
  in their respective hierarchy order.

The identity generation mechanism must not infer operation
scope from the presence or absence of hierarchy parameters.

Run Identity examples:

- AZO_Motor_DJ_20261209_104200_123
- AZO_Motor_ALL_20261209_104200_123
- AZO_ALL_20261209_104200_123
- AZO_ALL_DJ_20261209_104200_123
- Allianz_ALL_Motor_DJ_20261209_104200_123
- Allianz_ALL_20261209_104200_123
- Partnership_ALL_20261209_104200_123
- Business_ALL_20261209_104200_123
- Framework_20261209_104200_123

The existing local timestamp generation, atomic directory
reservation, collision suffix handling and artifact path
resolution mechanisms remain unchanged.

Context propagation validation must reuse the authoritative
Run Identity generation mechanism without duplicating
the naming rules.

This refinement supersedes the previous prefix derivation
under AD-093 while preserving existing component ownership
and architectural boundaries.

### Phase 2 context responsibility refinement

The execution context layer separates context validation
from context propagation:

- context.types.ts: Authoritative context contracts.
- run-context.ts: Immutable context and identity construction.
- context-validation.ts: Context structure, identity,
  resolved parameter and artifact destination consistency
  validation.
- context-propagation.ts: Serialization, deserialization,
  environment publication, retrieval and cleanup.

Context propagation delegates validation to the dedicated
validation module. The validation module does not depend on
context propagation.

Internal environment variable names remain encapsulated.
Consumers use context management functions rather than
accessing internal environment keys directly.

This refinement preserves existing functional requirements,
native Playwright ownership and approved execution lifecycle
behavior while supporting the Single Responsibility
Principle and AD102 source length requirement.

### AD107 — Native artifact finalization boundary

Mandatory native execution artifact preservation remains
within the native reporter onEnd() lifecycle callback.

This preserves the supported ability to report mandatory
framework finalization failures through the native execution
status.

Playwright internally registers its LastRunReporter after
configured reporters. The framework seeds the new RunId's
`test-results/.last-run.json` from the newest completed run
before Playwright filters tests. Playwright reads and writes
the file directly in the RunId workspace. Explicit last-run
file overrides remain under caller control.

## AD108 - Simplified native-first reporting architecture

Native Playwright owns discovery, selection, scheduling,
execution, retries and authoritative test outcomes.

The framework shall provide only the additional business
configuration, context, validation, lifecycle coordination,
artifact preservation and error handling required by
approved requirements.

Remove custom discovery report generation, execution plan
persistence and execution summary generation.

Remove redundant planning abstractions where native
Playwright and existing internal validation are sufficient.

### Phase 2 execution artifacts

    reports/
        <runId>/
            playwright-report/
            test-results/
            results.json
            results.xml
            framework-errors.json

Framework error JSON is conditional. Native attachments
are preserved when applicable.

AD107 remains applicable to native last-run operational
state.

Successful discovery-only operations use native listing
without custom reports or unnecessary run directories.

### Phase 4 reporting additions

    reports/
        <runId>/
            allure-results/
            allure-report/

Native results.json remains the authoritative source of
test execution outcomes.

Excel reporting consumes applicable business metadata,
captured evidence and structured framework error records.

Framework error persistence must remain available when
Excel generation fails, where filesystem access permits.

The exact Phase 4 Excel presentation and data contracts
shall be finalized during Phase 4.

This section supersedes earlier conflicting artifact
inventories and custom reporting source organization.

### AD109 - Hierarchy-derived directory architecture

The supported business hierarchy is the single authoritative
source for automation directory resolution.

Directory resolution follows this sequence:

1. Resolve and validate execution parameters.
2. Resolve applicable canonical hierarchy combinations.
3. Resolve the selected execution approach.
4. Derive the corresponding automation directory paths.
5. Supply the applicable native Playwright discovery patterns.
6. Allow Playwright to perform discovery, selection and execution.

The canonical directory convention is:

automationLayer/tests/<Business>/<Brand>/<Product>/<Channel>/<Approach>/

The execution directory resolver shall consume resolved hierarchy
combinations rather than a separately maintained directory registry.

The following configuration components are superseded:

- configLayer/execution/execution-registry.config.ts
- ExecutionRegistryConfiguration type
- Explicit registry-to-hierarchy synchronization validation

Business hierarchy validation remains the responsibility of the
hierarchy resolver.

Channel groups expand into their supported canonical channels.
A channel group does not introduce an additional automation directory.

Missing automation directories shall remain compatible with
incremental business implementation and native discovery behaviour.

This architecture does not change native Playwright ownership of
test discovery, filtering, scheduling, retries or execution.

This approved architecture supersedes earlier explicit directory
mapping provisions. Implementation and verification remain pending.

### AD110 - Native test suite validation architecture

Native Playwright suites and TestCase objects provide the
authoritative discovered and selected test information.

The framework shall validate these objects directly without
constructing a duplicate discovered-test representation.

Execution preparation follows this sequence:

1. Obtain the native selected tests through suite.allTests().
2. Validate source location and operation scope ownership.
3. Validate applicable business metadata and hierarchy ownership.
4. Validate resolved browser registration.
5. Validate native and logical test identity uniqueness.
6. Confirm at least one selected test is not natively skipped.
7. Publish the successfully prepared run context.
8. Allow native Playwright execution to proceed.

Unexpected source ownership shall result in preparation failure
rather than silent exclusion from a framework inventory.

Native Playwright retains ownership of discovery, selection,
scheduling, repetitions, retries and execution outcomes.

Business metadata and logical identity contracts remain separate
from native test information.

The following source organization changes apply:

- Rename discovery/test-inventory.ts to discovery/test-validation.ts.
- Rename test-inventory.spec.ts to test-validation.spec.ts.
- Remove obsolete inventory-specific types from discovery.types.ts.
- Retain business metadata and logical identity contracts.
- Simplify execution reporter integration.

Temporary validation lookup structures are permitted.

No custom test inventory, execution plan or replacement reporting
artifact shall be introduced.

Discovery-only operations retain native listing and applicable
registration-time validation without mandatory suite-wide
framework validation.

This section supersedes earlier conflicting inventory architecture.
Implementation and verification remain pending.

## AD111 - Configuration-driven, hierarchy-agnostic architecture

The configuration layer owns the ordered hierarchy level definitions and
nested canonical hierarchy tree. Derive combinations internally; do not
maintain a separate combination registry. Groups reference configured levels
and canonical values. A single-level hierarchy stores its canonical values in
the tree root array; a zero-level configuration uses an empty tree and requires
no hierarchy path.

The parameter resolver derives hierarchy inputs from configured levels.
Runtime context, metadata, logical identity and discovery consume the same
ordered canonical scope. Validate malformed trees, duplicate or conflicting
names, invalid groups and unsafe path segments. Retain native identity fallback
and native Playwright ownership of discovery, scheduling and execution.

The canonical directory convention becomes the configured automation root,
followed by canonical values in configured level order, then the configured
approach directory. Native matching uses configured discovery patterns.
Independent framework discovery remains isolated.

Add discovery.config.ts and reporting.config.ts under configLayer/execution.
Discovery configuration owns automation roots, approach directories and test
matching. Data input/output roots, workbook discovery conventions and data-mode
selection are owned together by `configLayer/execution/data.config.ts`.
Hierarchy level definitions own ordered run identity inclusion, fallback
roles and omitted-value labels, so renaming or changing levels does not require
edits in another configuration file. Reporting configuration owns the report
root, generic unspecified identity label and artifact destinations. Validate
invalid roles, unsafe placeholders and conflicting destinations. Future Allure
and evidence reporting remain Phase 4 responsibilities. Test data and schema
configuration remain within their respective approved future phases.

### Independent VS Code integration boundary

The proposed companion is an optional independently maintained VS Code
extension, distributed as a VSIX if feasible. Its view sits alongside the
native Playwright view. It reads existing authoritative configuration and
supplies selected parameters through the existing playwright.env interface,
subject to compatibility verification. No duplicated configuration or domain
rules, custom runner, official extension modification or core dependency is
permitted. Preserve the single native execution project and existing browser
precedence. Verify selection persistence, refresh, actual runtime browser,
Run, Debug, repeated changes and native reporting before implementation.

The verified AD111 framework baseline must remain unchanged during companion
implementation. Any integration requirement for a core change is a blocker
requiring owner approval. Exact companion packaging and persistence mechanisms
remain to be established.

This section supersedes fixed hierarchy names, depth and directory conventions
in earlier architecture, including AD109, only where they conflict. AD109
and AD110 were implemented and passed Mac acceptance on the previous baseline;
see VERIFICATION_REPORT.md. AD111 framework implementation and Mac/Windows
verification are complete on the current branch. Phase 2 was accepted and
merged into `main` on 2026-12-10. Optional IDE integration remains a separate
pending activity. Phase 3 scope is defined in DELIVERY_PLAN.md.

## AD-121 - Reporting configuration and lifecycle

Consumer configuration owns ordered execution field definitions, schema
selections and Summary layout. The Reporting Layer validates IDs, labels,
references and section ownership. Shared field order determines the columns
when multiple formats apply. Configuration validation runs before native
Playwright configuration is returned.

The ordered field definitions live in
`reportingLayer/schema/evidence.schema.ts`.
`reportingLayer/schema/summary.schema.ts` owns the Summary section and field order.
The native results determine which evidence fields are used in the execution.
The Excel writer will select matching schema fields in schema order.
The evidence schema defines field names, readable labels and column order.
It combines common, hierarchy, Motor, Home and metadata fields and derives evidence field
identifiers from the combined schema, such as `testCaseId` and `Test Case Id`.
The renderer will write standard values as left-aligned text and handle
`screenshot` as a relative hyperlink.

Native Playwright and Allure reporters retain ownership of their output.
PostExecution preserves native artifacts, consumes execution results and
applicable diagnostics, resolves screenshot copies and generates the workbook.
Execution-triggered preparation failures need an execution identity and
diagnostic destination before test bodies start. Standalone generation and
discovery remain outside execution reporting.

The reporting configuration checkpoint implements validation and ordering.
M02 adds native result ingestion and explicit preparation and framework
diagnostic readers in `reportingLayer/ingestion/`. Native results determine
field presence across the execution. Reporting values can be attached by
configured field name, with an `evidence:<field>` name, or in a JSON object
named `evidence`. File attachments require an explicit artifact root.
M03 adds `reportingLayer/evidence/collect-screenshots.ts`. It copies native
screenshots into the run directory using collision-safe short names, preserves
original artifacts and returns workbook-relative links for the last failed
attempt. M04 adds `reportingLayer/excel/generate-workbook.ts`, which writes the
schema-driven workbook directly in the reserved run directory and constructs
relative screenshot hyperlinks. M05 connects the reporting operations to
PostExecution after native reporters complete. Native Allure writes raw
results directly into the run directory. Allure HTML is generated in that
run's `allure-report/` directory. When the installed CLI succeeds, the output
is published to the project-root `allure-report/`. If the CLI is unavailable
or generation fails, the framework prints a warning and stores it in the
run's `framework-logs.json`; this warning alone does not fail execution.
AD-126 supersedes the earlier invocation-staging decisions for Phase 5.
Fatal global execution preparation failures are propagated to global setup
and the reporter so that execution stops and diagnostics can be included in
the run workbook. Under AD-122, channel-scoped preparation failures remain
available through discovery, and the execution fixtures skip only tests owned
by affected channels with an actionable reason. Browser metadata is
attached during test execution, including the actual version when a native
browser context or test context is used. Finalization operations are attempted
independently and failures are recorded in the run diagnostics.

M05.1 adds `reportingLayer/style/reporting.style.ts` for workbook appearance.
The style resolver validates configuration against the active evidence and
Summary schemas and applies property-level overrides to Excel cells.
Summary section headings and field labels and values can be customized.
Execution and diagnostic sheets support header and cell styles, with optional
column overrides. Status and hyperlink styles supply the corresponding cell
appearance before worksheet and field overrides are applied.

Overall Status is calculated from the configured pass basis and threshold in
`configLayer/execution/reporting.config.ts`. The default first-attempt
basis divides first-attempt passes by executed tests. Flaky tests passed after
a retry and are excluded from the numerator. The optional final-outcome basis
includes them. Skipped tests are excluded from the denominator. The unrounded
percentage determines Stable or Unstable. With no executed tests the status
is blank. Execution and preparation errors remain available in diagnostics.

The Summary separates Passed and Flaky counts. Its displayed percentages
use Total Tests as the denominator, including skipped tests. The native
Passed worksheet continues to contain all tests with a successful final
outcome, including flaky tests.

The execution workbook is named `<RunId>.xlsx` using the run directory's
basename. The writer rejects nonportable names and protects existing files
from being overwritten.

Summary section headings use a common style and ordinary Summary fields use
a white background. Test Execution Summary retains its status colors. Workbook
cells have wrapping disabled. Execution Metrics is omitted from Summary.

### Post-closure email body reporting extension

Reporting operations create `email-body.html` under the active RunId archive.
Its source template is `reportingLayer/email/templates/execution-email.md`;
the email renderer fills the placeholders with escaped run data and inline
email-safe table markup. The renderer does not send email or own transport
configuration.

`reportingLayer/ingestion/execution-summary.ts` builds the outcome summary once
for both the workbook and email. It retains the workbook's outcome semantics
and exposes the final-outcome pass rate for the email display. Failed and
flaky records are listed according to their independent numeric-or-`all`
limits. When a list is shortened, its shown and total counts are stated;
optional report links are accepted only as HTTP or HTTPS URLs.

`configLayer/execution/reporting.config.ts` owns the reporting destinations,
duration format, overall status, workbook diagnostic visibility and email
palette and scenario limits. `reportingLayer/config/validate-reporting-config.ts`
validates settings before execution. Email colors must be six-digit
hexadecimal values and are inserted into inline styles so the template remains
self-contained.
This is a Phase 4 post-closure extension; email sending and Jenkins-specific
link resolution remain outside its scope.

The browser fixture captures the native browser version and channel during
browser registration. An unconfigured channel is reported as Playwright
bundled, or Custom executable when an executable path is configured. Device
reports the Playwright mobile emulation setting as Desktop or Mobile. It does
not identify a physical device model. Browser fixture registration launches
the native browser to obtain its actual version.

## Phase 6 API integration architecture

API integrations are grouped under `apiIntegration` by service: Gmail under
`apiIntegration/gmail-api`, Claims under `apiIntegration/claims-api`, Support
Portal API under `apiIntegration/backoffice-api`, Testing API under
`apiIntegration/testing-api`, and ActiveMQ under
`apiIntegration/active-mq-portal`. Shared API authentication handling lives
under `apiIntegration/auth`.

Each environment owns separate `backoffice-api.config.ts` and
`testing-api.config.ts` files. Those files hold hierarchy-scoped gateway base
URLs and credential profile names. HTTP methods, query construction, and
request bodies live in the operation files under their API integration
folders. Operation identifiers are exported next to their operation
implementations; there are no separate operation-name registries. Each of the
Claims, BackOffice API, and Testing API integrations has an
`operation-auth.config.ts` file that imports those identifiers and assigns an
authentication scheme to each operation. Shared routes used by multiple
operations remain in the owning integration's shared route configuration.
Authentication types and shared request authentication live under
`apiIntegration/auth`; environment registry types remain under
`configLayer/environment`. `apiIntegration/index.ts` is the public barrel for
the integrations; tests can import operations from that boundary. ActiveMQ
destination names live with their owning API integration.

Claims environment mappings can expose separate named gateway roots when an
API uses more than one gateway. Create Claim and Update Claim select
`claimsWriteGateway`; Full Policy Lookup selects `claimsCommonGateway`. The
TEST mapping uses the approved TEST write and TEST common gateways. Each
environment keeps its own URL values and secret profile names.

Implemented Claims operations include Motor and Home Create Claim and Update
Claim, plus Full Policy Lookup. Create and update bodies are built from the
product template and loss-code mapping. Update supports POST with the full
request and PATCH with the requested update fields. Gmail supports OAuth
message reading, matching by recipient/date/subject and optional body text,
and verification-code extraction. The BackOffice API exposes Get Interaction,
Search Party, Get Party Invoices, Get Policy Delinquency History and Get
External Claims. Testing API exposes Send Backdate Request, Preview Backdating
and Change Payment Day; the last operation is grouped under `payment-day`,
while the other two are grouped under `backdating`. These Testing API calls
share the Backdating Tool route. ActiveMQ destination definitions are
centralized under `apiIntegration/active-mq-portal`.

Operation authentication can select Basic Auth, Bearer token, API key in a
header or query parameter, or Basic/Bearer combined with an API key. Shared
request code applies the configured scheme and resolves secret profile names
from the selected environment's ignored secret file. It does not expose
secret values in environment diagnostics or request errors.

BackOffice and Testing API use separate secret profiles even when their
operations share a gateway base URL. Their central operation auth configs
currently select Basic Auth plus query API key, based on the supplied URL
pattern. Confirm whether the username and password authenticate each request
or obtain a Bearer token. Request bodies remain caller supplied until the
consumer journey schemas are approved.

Known TEST gateway URLs are used as temporary placeholders in environment
configs without confirmed URLs. These mappings are explicit and visible for
replacement; they do not cause runtime fallback between environments.
