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
- Traces retained on failure.
- Video recording disabled.

Command-line overrides are supported.

For example:

```bash
npm run test:foundation -- --workers=2
npm test -- --project=chromium
```

### Native reporting

| Artifact       | Default location   |
| -------------- | ------------------ |
| HTML report    | playwright-report/ |
| JSON report    | results.json       |
| JUnit report   | results.xml        |
| Test artifacts | test-results/      |

Open the latest HTML report using:

```bash
npm run report:show
```

The current foundation uses one active execution per
workspace. Independent simultaneous run isolation
will be implemented in Phase 5.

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
video: "off",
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

- Latest accepted version: v0.1.0.
- Current development phase: Phase 2 - Execution Architecture.
- Target version: v0.2.0.
- Feature branch: feature/phase-02-execution.
- Phase 2 implementation: Not yet started.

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
