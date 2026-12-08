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

The root playwright.config.ts defines screenshot mode
as only-on-failure with fullPage enabled.

No custom screenshot fixture, utility or reporter is
introduced for this capability.

Screenshots are retained as native Playwright test
attachments and referenced in the native JSON report.

Video remains disabled by default.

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

Phase 6 will integrate business automation.

Phase 7 will integrate Jenkins.

Phase 8 will complete final cross-platform validation.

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
        framework-errors.json
        framework-errors.log
        results.json
        results.xml
        playwright-report/
        test-results/
        allure-results/
        allure-report/
        evidence-reports/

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
- Enforce the approved 400-line source file limit.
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
