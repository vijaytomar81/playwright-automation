# playwright-automation

Unified Playwright Automation Framework

<!-- PHASE1-FINAL-DELIVERY -->

## Playwright Automation Framework

Version: 0.1.0

Phase 1 establishes the foundation of a unified,
configuration-driven Playwright and TypeScript
automation framework.

### Prerequisites

- Node.js 24.22.1
- npm 11.19.1
- Visual Studio Code
- Playwright Test for VS Code extension
- ESLint VS Code extension
- Prettier VS Code extension

### Installation

Clone the authorized GitHub repository and open its
root directory in VS Code.

On macOS, with NVM configured:

```bash
nvm use
npm ci
npm run browser:install
```

On Windows, activate the approved Node.js and npm
versions using an appropriate version manager.

Windows and Jenkins execution against this baseline
remain subject to future validation.

### Execution commands

| Command                 | Purpose                               |
| ----------------------- | ------------------------------------- |
| npm test                | Execute discovered tests              |
| npm run test:list       | Discover tests without execution      |
| npm run test:headed     | Execute in headed mode                |
| npm run test:foundation | Execute foundation regression         |
| npm run report:show     | Open native Playwright HTML report    |
| npm run browser:install | Install Playwright browsers           |
| npm run quality:check   | Execute all configured quality checks |
| npm run typecheck       | TypeScript compilation validation     |
| npm run lint            | ESLint validation                     |
| npm run lint:fix        | Apply supported ESLint fixes          |
| npm run format          | Apply configured source formatting    |
| npm run format:check    | Verify source formatting              |
| npm run deps:check      | Verify dependency rules               |

### Browser configuration

The foundation supports Chromium, Firefox and WebKit.

Default execution settings:

- Headless execution.
- One worker.
- Zero retries.
- Fully parallel execution enabled.
- Viewport of 1280 by 720.
- Full-page screenshots on failure.
- Videos retained on failure.
- Traces retained on failure.

Execution and artifact policies are configured in
`configLayer/playwright.config.ts`.

Command-line overrides are supported.

For example:

```bash
npm run test:foundation -- --workers=2
npm test -- --project=chromium
```

### Native reporting

| Artifact         | Default location                                                         |
| ---------------- | ------------------------------------------------------------------------ |
| HTML report      | reports/<RunId>/playwright-report/ and project-root `playwright-report/` |
| JSON report      | reports/<RunId>/results.json and project-root `results.json`             |
| JUnit report     | reports/<RunId>/results.xml and project-root `results.xml`               |
| Framework errors | reports/<RunId>/framework-logs.json                                      |
| Data diagnostics | reports/<RunId>/data-preparation-logs.json                               |
| Email body       | reports/<RunId>/email-body.html                                          |
| Test artifacts   | reports/<RunId>/test-results/                                            |
| Test data        | reports/<RunId>/test-data/                                               |

Each execution generates native reports, framework logs, browser artifacts,
and test data directly in its reserved `reports/<RunId>/` workspace. After
finalization, JSON, JUnit XML and the Playwright HTML report are published to
their default project-root locations. Successfully generated Allure HTML is
published to project-root `allure-report/` as well. A publish lock keeps the
shared root report set from interleaving when runs finish together; the latest
run to publish supplies the root-level reports. Each run's archive remains
available under its own RunId.

Open the latest published HTML report using:

```bash
npx playwright show-report playwright-report
```

Framework and data-preparation logs remain directly under each run's
RunId directory. Browser artifacts and Playwright's native
`.last-run.json` are kept inside that run's `test-results/` directory. Each
overlapping execution uses a separate RunId workspace. Freshly generated,
validated test data is also copied back to its configured `testData` output
path after execution; reused files are not copied back.

Each execution also stores an email-ready HTML body in `email-body.html`.
Its palette and failed/flaky scenario limits are configurable in
`reportingLayer/config/email-template.config.ts`. Set each limit to a positive
number or `"all"`. The generated body is not sent automatically.

For default Playwright last-run paths, each run starts with a private copy of
the most recently completed run's `.last-run.json`. Playwright updates that
copy directly in the RunId workspace. Runs that overlap use the latest
completed state available when each starts.

### Framework architecture

| Layer           | Responsibility                        |
| --------------- | ------------------------------------- |
| configLayer     | Framework and execution configuration |
| frameworkLayer  | Shared framework capabilities         |
| dataLayer       | Schema-driven test data               |
| automationLayer | Business automation                   |
| reportingLayer  | PostExecution reporting               |
| apiIntegration  | External service integration          |
| testData        | Test data assets                      |
| frameworkTests  | Framework verification                |
| docs            | Project and framework documentation   |

Only the Phase 1 foundation is implemented.
The remaining layer responsibilities describe the
approved future architecture.

Empty directories are not tracked by Git and may
not appear in a fresh clone until implemented.

### Security baseline

- 24 exact direct dependencies.
- 498 non-root lockfile package entries.
- ExcelJS 3.10.0 is the approved Excel library.
- SheetJS (xlsx) has been removed.
- Zero reported critical findings.
- Zero reported high findings.
- Seven accepted moderate package-level findings.

The residual findings originate from the ExcelJS
dependency tree and require reassessment during
Phases 3 and 4.

Do not perform unapproved dependency upgrades or
automatically approve dependency installation scripts.

### Project documentation

See docs/project/ for the authoritative requirements,
architecture, decisions, delivery plan, change tracker,
project instructions and verification report.

### Versioned delivery

GitHub is the authoritative source repository.

Each phase is developed on its own feature branch,
verified, explicitly accepted, merged through a pull
request and identified by a version tag.

Separate cumulative ZIP delivery is discontinued.

See RELEASE_NOTES.md for release information.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

### Full-page failure screenshots

Under AD-072, Playwright captures the entire scrollable
webpage when a test fails.

The native screenshot configuration is:

```typescript
screenshot: {
    mode: "only-on-failure",
    fullPage: true
},
video: "retain-on-failure",
trace: "retain-on-failure",
```

Full-page capture does not include the operating system
desktop or browser toolbar.

This configuration has been verified in headless mode
on Chromium, Firefox and WebKit.

No additional dependencies or custom screenshot
utilities are required.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## Current project status

- Latest released version: v0.1.0.
- Phase 2: Accepted and merged into `main` on 2026-12-10.
- Phase 2 version tag/release: Pending; v0.2.0 has not been released.
- Current development phase: Phase 3 - Data Layer.
- Target version: v0.3.0.
- Feature branch: `feature/phase-03-data-layer`.

Phase 1 was formally accepted on 2026-12-06.

Git tags identify accepted framework baselines.
Intermediate GitHub releases are not mandatory under AD-073.

### Business hierarchy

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

### Phase 2 scope

- Configuration-driven business hierarchy.
- Execution parameter resolution and validation.
- Centralized execution context.
- PreExecution and PostExecution lifecycle.
- Native Playwright discovery.
- Test inventory and execution planning.
- Discovery-only and selected execution.
- Native VS Code and terminal compatibility.

All 33 Phase 2 functional architectural decisions are approved.
Technical integration mechanisms remain subject to proof of concept.

The existing Phase 1 execution commands and dependency
baseline remain unchanged during documentation alignment.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->

## Cross-platform development verification

Verified on 7 December 2026.

The framework foundation is operational on both macOS and Windows.

| Verification                        | macOS           | Windows         |
| ----------------------------------- | --------------- | --------------- |
| Node.js 24.22.1 and npm 11.19.1     | Passed          | Passed          |
| Quality gates                       | 4/4 passed      | 4/4 passed      |
| Approved directory structure        | 12/12 available | 12/12 available |
| Foundation regression               | 9/9 passed      | 9/9 passed      |
| VS Code Test Explorer               | Passed          | 9/9 passed      |
| Native HTML, JSON and JUnit reports | Passed          | Passed          |

Cross-platform line-ending consistency is governed by AD-077.
Git directory preservation is governed by AD-078.

An independent GitHub clone on macOS confirmed that all 12 approved
directories and all nine tracked, empty directory placeholders are
available without manual directory creation.

macOS remains the primary development environment.
Windows is a verified development and execution environment.

Phase 1 remains accepted under v0.1.0.
These cross-platform corrections belong to Phase 2 and do not reopen
or modify the accepted Phase 1 baseline.

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Approved Phase 2 execution architecture

Architecture approval: 33/33 functional decisions.
Target release: v0.2.0.
Implementation status: Pending.

Business and Brand are mandatory by default. Product and Channel
are optional. All four mandatory flags are independently configurable.

Each supplied hierarchy parameter accepts a single value.
Validation follows the configured parent-child relationships.

Supported environments: DEV, TEST, UAT, DEMO and NFT.
Business execution requires an explicit environment.

Chromium is the configurable default browser. A single execution
browser may be supplied. An individual test-case browser override
takes priority over the execution browser and default.

Discovery and Execution modes share native Playwright discovery.
Each selected logical business test uses its resolved browser.

Run-specific artifacts, typed execution context and structured
framework errors support future data, reporting and parallel phases.

Native Playwright execution, VS Code compatibility, simplicity,
macOS and Windows compatibility and Jenkins readiness are required.

The approved architecture does not change existing Phase 1 commands
until the corresponding implementation is completed and verified.

Next milestone: 2.0.3 - Final source organization.

<!-- PHASE2-POC-CLOSURE -->

## Phase 2 - Technical POC completion

Status as of 7 December 2026:

| Milestone                              | Status    |
| -------------------------------------- | --------- |
| 2.0.1 - Architecture documentation     | Completed |
| 2.0.2 - Technical proof of concept     | Closed    |
| 2.0.3 - Final source organization      | Next      |
| Permanent execution implementation     | Pending   |
| Integrated verification and acceptance | Pending   |
| v0.2.0 release                         | Pending   |

Technical verification results:

- Approved functional architectural decisions: 33/33.
- Technical POC activity groups: 12/12 passed.
- Consolidated Windows verification: 25/25 passed.
- Native Playwright execution mechanisms verified.
- Temporary POC sources archived outside the repository.
- No dependency changes.

Phase 2 remains in progress.

The accepted v0.1.0 release remains unchanged.

Detailed verification results and limitations are maintained in
docs/project/VERIFICATION_REPORT.md.

<!-- PHASE2-SOURCE-ORGANIZATION-README -->

## Phase 2 - Approved permanent source organization

Architecture approval date: 8 December 2026.

The final Phase 2 source organization has been explicitly
approved following the foundation review and successful
technical POC milestone.

Architectural decisions AD-079 through AD-088 establish
the permanent source organization, component responsibilities,
type ownership, dependency boundaries and implementation
checkpoint allocation.

### Planned permanent execution structure

    configLayer/
        execution/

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

    frameworkTests/
        foundation/
        execution/
            parameters/
            context/
            lifecycle/
            discovery/
            planning/
            reporters/
            artifacts/
            integration/

This structure represents the approved implementation target.
The permanent execution components have not yet been implemented.

The complete approved source file inventory and component
dependency boundaries are documented in
[ARCHITECTURE.md](docs/project/ARCHITECTURE.md).

### Execution architecture principles

- Centralized configuration and parameter resolution.
- Explicit business hierarchy and environment validation.
- Typed immutable execution context.
- Discovery-time initialization.
- Single native Playwright execution project.
- One native registration per logical business test.
- Configurable browser fallback and test-case browser overrides.
- Native browser, context and page lifecycle management.
- Native mixed-browser parallel execution.
- Explicit test metadata and execution planning.
- Run-specific artifact paths.
- Structured framework error reporting.
- Controlled finalization preserving native execution outcomes.
- Native HTML, JSON and JUnit reporting.

The existing three-browser foundation verification coverage
will be preserved during permanent implementation.

### Phase 2 delivery status

| Milestone | Description                                      | Status                                    |
| --------- | ------------------------------------------------ | ----------------------------------------- |
| 2.0.2     | Technical POC                                    | Completed                                 |
| 2.0.3     | Final source organization                        | Approved; closure at documentation commit |
| 2.1       | Execution configuration and parameter resolution | Pending                                   |
| 2.2       | Execution context and lifecycle                  | Pending                                   |
| 2.3       | Discovery and execution planning                 | Pending                                   |
| 2.4       | Integrated verification and Phase 2 acceptance   | Pending                                   |

### Permanent implementation checkpoints

| Checkpoint | Implementation scope                                        |
| ---------- | ----------------------------------------------------------- |
| C01        | Configuration and parameter resolution                      |
| C02        | Execution context, lifecycle and native fixture integration |
| C03        | Discovery, selection, planning and reporter integration     |
| C04        | Integrated verification and Phase 2 acceptance              |

Each checkpoint will be implemented and verified before its
corresponding commit.

The approved dependencies, runtime versions, TypeScript aliases,
quality gates and future-phase delivery boundaries remain unchanged.

### Authoritative project documentation

- [Project instructions](docs/project/PROJECT_INSTRUCTIONS.md)
- [Requirements](docs/project/REQUIREMENTS.md)
- [Architecture](docs/project/ARCHITECTURE.md)
- [Decision log](docs/project/DECISION_LOG.md)
- [Phase scope overview](docs/project/PHASE_SCOPE.md)
- [Phase delivery plans](docs/project/PHASE_DELIVERY_PLAN.md)
- [Delivery plan](docs/project/DELIVERY_PLAN.md)
- [Change tracker](docs/project/CHANGE_TRACKER.md)
- [Verification report](docs/project/VERIFICATION_REPORT.md)
- [Release notes](RELEASE_NOTES.md)

The approved source organization does not constitute permanent
implementation acceptance.

Permanent runtime verification and Phase 2 acceptance remain
pending.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## Framework-wide engineering standards

The framework follows SOLID and complementary engineering
principles approved under AD-089.

Development emphasizes focused component responsibilities,
configuration-driven extensibility, authoritative shared
contracts, loose coupling, simplicity, immutability and
native Playwright functionality.

Engineering compliance is reviewed during implementation
and before each checkpoint commit.

The authoritative engineering standards are documented in
[PROJECT_INSTRUCTIONS.md](docs/project/PROJECT_INSTRUCTIONS.md).

The corresponding non-functional requirement NFR-ENG-001
is documented in
[REQUIREMENTS.md](docs/project/REQUIREMENTS.md).

Architectural application is documented in
[ARCHITECTURE.md](docs/project/ARCHITECTURE.md).

### Latest development status

Milestone 2.0.3 is complete.

Milestone 2.1, checkpoint C01, is in progress.

Configuration contract refinement is being performed
following adoption of the framework-wide engineering
standards.

Permanent Phase 2 implementation, integrated verification
and acceptance remain pending.

<!-- PHASE2-C01-EXECUTION-CONFIGURATION -->

## Phase 2 - Execution configuration and parameter resolution

Checkpoint: C01.

Implementation and component verification completed
on 8 December 2026.

Repository delivery closure remains in progress.

### Implemented capabilities

- Centralized, typed and immutable execution configuration.
- Configuration-driven business hierarchy.
- Independently configurable mandatory hierarchy parameters.
- Hierarchy parameter normalization and validation.
- Configurable channel-group resolution.
- Parent-child relationship validation.
- Actionable hierarchy ownership and alternative diagnostics.
- Centrally extensible environment configuration.
- Configurable execution browser fallback.
- Discovery and Execution mode resolution.
- Shared parameter resolution utilities.
- Foundational structured framework errors.

### Configuration locations

| Configuration file                          | Responsibility                                  |
| ------------------------------------------- | ----------------------------------------------- |
| configLayer/execution/execution.types.ts    | Shared configuration contracts                  |
| configLayer/execution/hierarchy.config.ts   | Business hierarchy and channel groups           |
| configLayer/execution/environment.config.ts | Supported environments                          |
| configLayer/execution/browser.config.ts     | Supported browsers and default browser          |
| configLayer/execution/execution.config.ts   | Mandatory policies, defaults and execution mode |

Configuration components are maintained independently
and composed by the execution parameter resolver.

### Supported business hierarchy

| Business    | Brand | Product | Channels                |
| ----------- | ----- | ------- | ----------------------- |
| Allianz     | AZO   | Motor   | DJ, CTM, CNF, GoCo, MSM |
| Allianz     | AZO   | Home    | DJ, CTM, CNF, GoCo, MSM |
| Allianz     | BRI   | Motor   | DJ, CTM, CNF, GoCo, MSM |
| Partnership | AUDI  | Motor   | DJ                      |
| Partnership | CUPRA | Motor   | DJ                      |
| Partnership | SEAT  | Motor   | DJ                      |
| Partnership | SKODA | Motor   | DJ                      |
| Partnership | VW    | Motor   | DJ                      |

The configuration supports twenty valid
Business/Brand/Product/Channel combinations.

Supported combinations do not imply that business
automation tests currently exist for every combination.

PCW is a configurable channel-group selector covering
CTM, CNF, GoCo and MSM.

PCW is not an actual channel or an additional
business hierarchy level.

### Default execution parameter policies

| Parameter   | Default policy                              |
| ----------- | ------------------------------------------- |
| Business    | Mandatory                                   |
| Brand       | Mandatory                                   |
| Product     | Optional                                    |
| Channel     | Optional                                    |
| Environment | Required for applicable business operations |
| Browser     | Chromium                                    |
| Mode        | Execution                                   |

Each hierarchy mandatory flag is independently configurable.

Parameter precedence:

1. Explicit input.
2. Environment input.
3. Configured default, where applicable.

Configuration defaults cannot satisfy mandatory
hierarchy parameters.

Supplied parameter values are trimmed and resolved
case-insensitively to their canonical configured values.

Invalid values are rejected rather than silently corrected.

### Supported environments

- DEV
- TEST
- UAT
- DEMO
- NFT

Environment definitions are centrally extensible.

No environment is silently selected as a fallback.

Environment-specific application, authentication and
API settings remain subject to applicable integration.

### Supported browsers

- Chromium
- Firefox
- WebKit

The configured execution browser fallback is Chromium.

Supported browsers and the default browser are maintained
in the dedicated browser configuration component.

Test-case browser override integration and actual runtime
browser identification remain within C02.

### Component verification

Run the browser-independent C01 component tests using:

    npx --no-install playwright test \
        frameworkTests/execution/parameters \
        --project=chromium --reporter=list

Run the existing three-browser foundation regression using:

    npm run test:foundation

Run all mandatory quality gates using:

    npm run quality:check

### Latest C01 verification results

| Verification activity            | Result                        |
| -------------------------------- | ----------------------------- |
| Component tests                  | 94 of 94 passed               |
| Foundation regression            | 9 of 9 passed                 |
| Total successful test executions | 103 of 103                    |
| Failed or skipped tests          | 0                             |
| Mandatory quality gates          | 4 of 4 passed                 |
| Maximum 400-line file limit      | 18 of 18 compliant            |
| Engineering compliance           | Satisfactory within C01 scope |

Permanent C01 implementation verification was performed
on macOS.

Permanent Windows and integrated Phase 2 verification
remain outstanding.

### Current implementation boundaries

C01 provides configuration and parameter resolution
components.

The existing native Playwright execution commands,
three-browser project configuration and foundation
verification remain unchanged.

Business execution parameters are not yet connected
to native Playwright runtime entry points.

Discovery-only mode resolution is implemented, but actual
discovery-only operation is not yet integrated.

The subsequent checkpoints will implement:

- C02 - Execution context, lifecycle and native fixtures.
- C03 - Discovery, selection, planning and reporter integration.
- C04 - Integrated verification and Phase 2 acceptance.

No additional dependencies or TypeScript path aliases
have been introduced.

The Phase 2 target release remains v0.2.0.

### Authoritative project documentation

- [Project instructions](docs/project/PROJECT_INSTRUCTIONS.md)
- [Requirements](docs/project/REQUIREMENTS.md)
- [Architecture](docs/project/ARCHITECTURE.md)
- [Decision log](docs/project/DECISION_LOG.md)
- [Delivery plan](docs/project/DELIVERY_PLAN.md)
- [Change tracker](docs/project/CHANGE_TRACKER.md)
- [Verification report](docs/project/VERIFICATION_REPORT.md)
- [Release notes](RELEASE_NOTES.md)

Detailed architectural decisions, requirements,
implementation status and verification evidence are
maintained in the authoritative project documentation.

<!-- PHASE2-C01-CROSS-PLATFORM-STATUS -->

## Phase 2 - C01 cross-platform implementation status

Last verified: 2026-12-08.

The execution configuration and parameter resolution
components have been implemented and successfully
verified on macOS and Windows.

### Verified compatibility

| Component  | Version |
| ---------- | ------- |
| Node.js    | 24.22.1 |
| npm        | 11.19.1 |
| Playwright | 1.62.1  |
| TypeScript | 5.9.3   |

### Verification results

| Verification            | macOS   | Windows |
| ----------------------- | ------- | ------- |
| Component tests         | 94/94   | 94/94   |
| Chromium foundation     | 3/3     | 3/3     |
| Firefox foundation      | 3/3     | 3/3     |
| WebKit foundation       | 3/3     | 3/3     |
| Total test executions   | 103/103 | 103/103 |
| Mandatory quality gates | 4/4     | 4/4     |
| File-length compliance  | 18/18   | 18/18   |

Combined successful test executions: 206/206.

No failed or skipped tests were recorded.

All 18 new TypeScript files were verified to use
LF line endings on Windows.

No platform-specific framework source corrections
or dependency changes were required.

### Historical C01 implementation boundary (superseded)

C01 provides the verified configuration and parameter
resolution foundation for the execution architecture.

The existing native Playwright foundation remains
operational on both supported platforms.

The new parameter resolution components are not yet
fully integrated into the native execution lifecycle.

This status described the C01 checkpoint before C02-C04 implementation and is
retained for history. C02-C04 and AD111 are now complete; see the current
project status below.

### Authoritative project references

- [Architecture](docs/project/ARCHITECTURE.md)
- [Requirements](docs/project/REQUIREMENTS.md)
- [Delivery plan](docs/project/DELIVERY_PLAN.md)
- [Decision log](docs/project/DECISION_LOG.md)
- [Change tracker](docs/project/CHANGE_TRACKER.md)
- [Verification report](docs/project/VERIFICATION_REPORT.md)

Phase 2 remains under development.

Release v0.2.0 has not yet been published.

<!-- PHASE2-CORRECTED-ARCHITECTURE-OVERVIEW -->

## Phase 2 - Corrected execution architecture overview

Updated: 8 December 2026.

Architectural references: AD-093 through AD-097.

Status: Approved architecture; implementation in progress.

This section reflects the current approved execution
architecture and supersedes conflicting earlier
architecture descriptions.

### Framework design

The framework follows a native Playwright-first
architecture with centralized configuration,
typed execution context and modular responsibilities.

Native Playwright remains responsible for:

- Test discovery and registration.
- Test scheduling and execution.
- Browser, context and page management.
- Parallel workers and retries.
- Assertions and native execution outcomes.
- Native reporting and artifact generation.

The framework provides:

- Execution parameter resolution.
- Business test directory resolution.
- Structured discovery inventory.
- Test selection and execution planning.
- Immutable execution context.
- PreExecution and PostExecution coordination.
- Native artifact preservation.
- Structured framework diagnostics.

### Execution configuration

    configLayer/
        execution/
            execution.types.ts
            hierarchy.config.ts
            environment.config.ts
            execution.config.ts
            browser.config.ts
            execution-registry.config.ts

The execution registry is an approved C03 addition.

The hierarchy configuration defines valid business
combinations.

The execution registry associates those combinations
with their applicable business test directories.

Individual spec filenames and TestCaseIds are not
maintained in the registry.

### Business test organization

Each registered business test directory supports
spec-driven and Test Data-driven execution.

Illustrative structure:

    automationLayer/
        Allianz/
            AZO/
                Motor/
                    DJ/
                        specDriven/
                            quote.spec.ts
                        dataDriven/
                            quote.spec.ts

The framework resolves applicable business directories
from the requested execution parameters.

Native Playwright discovers applicable spec files
using its native discovery configuration.

New spec files within registered directories do not
require individual registry updates.

Business hierarchy is associated through the explicit
execution registry mapping.

Individual business spec files do not require
hardcoded Business, Brand, Product and Channel values.

Explicit TestCaseId metadata remains required.

Actual business test implementation remains
assigned to Phase 6.

### Execution lifecycle

    Configuration and parameter resolution
        -> Business directory resolution
        -> Native Playwright discovery
        -> Inventory and selection validation
        -> Execution-specific identity
        -> PreExecution and execution planning
        -> Native Playwright execution
        -> Native reporter completion
        -> PostExecution artifact preservation
        -> Applicable framework finalization

Discovery-time configuration context is separate
from execution-specific runtime identity.

Every independent execution receives its own
execution identity.

Both execution approaches share the same applicable
framework lifecycle.

### Discovery and Execution modes

Discovery mode:

- Resolves applicable configuration and scope.
- Discovers applicable native Playwright tests.
- Produces structured discovery information.
- Does not execute business test bodies.
- Does not perform execution-specific native report
  preservation or Excel generation.

Execution mode:

- Discovers applicable tests.
- Validates selection and eligibility.
- Prepares execution context and execution plan.
- Executes applicable tests using native Playwright.
- Preserves applicable completed execution artifacts.

Native terminal and VS Code compatibility remain
mandatory.

### Browser resolution

Supported browsers:

- Chromium.
- Firefox.
- WebKit.

Browser precedence:

1. Explicit test-case browser override.
2. Explicit execution browser input.
3. BROWSER environment variable.
4. Configured default browser.

The configured default is Chromium.

The framework retains a single native Playwright
execution project.

Native Playwright remains responsible for actual
browser and resource management.

### Execution identity and artifacts

The approved execution directory naming convention is:

    <Brand>_<Product>_<Channel>_<LocalTimestamp>

Illustrative execution directory:

    reports/AZO_Motor_DJ_20261208_153045_123/

Execution identities must remain unique.

Previous preserved execution artifacts must not
be overwritten.

Native Playwright reports are generated directly in the
per-run report directory. At completion, supported reports
are copied to their configured project-root locations.

During PostExecution, applicable completed native
reports and artifacts are preserved under:

    reports/<runId>/

Applicable native artifact names include:

    results.json
    results.xml
    playwright-report/
    test-results/

The framework preserves native report contents
rather than regenerating native reports.

Framework-generated discovery, execution planning,
summary and diagnostic artifacts use the applicable
centralized artifact path contracts.

Actual Allure integration and schema-driven Excel
reporting remain assigned to Phase 4.

Full simultaneous independent-run isolation remains
assigned to Phase 5.

### Current implementation status

| Checkpoint | Scope                                       | Status                                |
| ---------- | ------------------------------------------- | ------------------------------------- |
| C01        | Configuration and parameter resolution      | Completed and verified                |
| C02        | Execution context and lifecycle             | Corrective implementation in progress |
| C03        | Discovery, selection and execution planning | Pending                               |
| C04        | Integrated verification and acceptance      | Pending                               |

C01 completed 103 test executions on macOS and
103 test executions on Windows.

All 206 executions passed.

The original native compatibility verification
remains valid within its verified scope.

Initial C02 static quality verification was completed
before subsequent engineering corrections.

Targeted diagnostics demonstrated the feasibility
of execution-specific identity propagation and
native artifact preservation.

Permanent C02, C03 and C04 runtime acceptance
remains pending.

### Remaining delivery sequence

1. Complete authoritative documentation corrections.
2. Complete C02 corrective implementation.
3. Complete C03 implementation.
4. Complete C04 integrated acceptance tests.
5. Perform consolidated engineering and quality review.
6. Perform consolidated macOS runtime verification.
7. Perform consolidated Windows runtime verification.
8. Complete requirements traceability and acceptance.
9. Complete Phase 2 repository delivery.

Applicable checkpoint-level static checks remain
mandatory.

### Engineering standards

The framework follows approved engineering
principles EP-01 through EP-15.

Implementation remains subject to:

- TypeScript strict type checking.
- ESLint verification.
- Prettier formatting verification.
- Dependency Cruiser verification.
- Mandatory 400-line source-file limit.
- Approved component dependency boundaries.
- Native-first implementation.
- Cross-platform compatibility.

### Authoritative project documentation

Detailed requirements, architectural decisions,
implementation status and verification evidence
are maintained in:

- docs/project/PROJECT_INSTRUCTIONS.md
- docs/project/REQUIREMENTS.md
- docs/project/ARCHITECTURE.md
- docs/project/DECISION_LOG.md
- docs/project/DELIVERY_PLAN.md
- docs/project/CHANGE_TRACKER.md
- docs/project/VERIFICATION_REPORT.md
- RELEASE_NOTES.md

The latest released version remains v0.1.0. Phase 2 was accepted and merged
into `main` on 2026-12-10. The v0.2.0 tag/release remains pending.

## AD111 generic framework implementation status

Updated 2026-12-10. The AD111 framework changes are implemented and verified
on macOS and Windows, committed and merged from `feature/phase-02-execution`.
The hierarchy, automation discovery roots and approach paths, report
destinations, and run identity policy are consumer-configured. The framework
source contains no fixed hierarchy level names and retains native Playwright
discovery and execution ownership. Each hierarchy level carries its run
identity role (`include`, `fallback` or `exclude`) and its placeholder for an
omitted value.
The default placeholders are `AllBusinesses`, `AllBrands`, `AllProducts` and
`AllChannels`. All hierarchy levels are optional; omitting them selects all
matching configured combinations. `reporting.config.ts` contains no
hierarchy-level names, so renaming or reshaping levels requires no duplicate
reporting edits.

Mac static quality gates passed 4/4. The framework suite passed 466/466
executions on Chromium, Firefox and WebKit. Windows verification on
2026-12-10 also passed all four quality gates and 466/466 executions in each
browser. Native framework listing found 466 tests; the configured automation
roots currently contain no consumer specs. Optional VS Code companion
compatibility remains separate and pending. Phase 2 is accepted and merged;
v0.2.0 remains unreleased.
