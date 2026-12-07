# Framework Architecture

## Objective

Provide a unified, configuration-driven Playwright automation framework
supporting multiple businesses, brands, products and channels.

## Layer responsibilities

| Layer | Responsibility |
| --- | --- |
| configLayer | Framework, environment and execution configuration |
| frameworkLayer | Generic discovery, execution and shared infrastructure |
| dataLayer | Excel validation, JSON generation and typed data access |
| automationLayer | Business-specific tests, pages and journeys |
| reportingLayer | Native report integration and EvidenceFactory |
| apiIntegration | API and external service integration |
| testData | Source test data |
| frameworkTests | Framework verification and regression tests |
| docs | Project, framework and onboarding documentation |

## TypeScript aliases

| Alias | Directory |
| --- | --- |
| @config/* | configLayer |
| @framework/* | frameworkLayer |
| @data/* | dataLayer |
| @automation/* | automationLayer |
| @reporting/* | reportingLayer |
| @api/* | apiIntegration |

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

| Package | Exact version |
|---|---|
| dotenv | 17.2.3 |
| exceljs | 3.10.0 |
| googleapis | 170.1.0 |
| imap-simple | 1.6.3 |
| mailparser | 3.15.2 |
| open | 11.0.0 |

### Development dependencies

| Package | Exact version |
|---|---|
| @eslint/js | 10.0.1 |
| @playwright/test | 1.62.1 |
| @types/node | 25.2.0 |
| allure-js-commons | 3.13.0 |
| allure-playwright | 3.13.0 |
| chance | 1.1.13 |
| cross-env | 10.1.0 |
| dependency-cruiser | 18.7.1 |
| eslint | 10.16.0 |
| eslint-config-prettier | 10.1.8 |
| eslint-plugin-playwright | 2.12.0 |
| husky | 9.1.7 |
| lint-staged | 16.4.0 |
| prettier | 3.9.9 |
| ts-node | 10.9.2 |
| tsconfig-paths | 4.2.0 |
| typescript | 5.9.3 |
| typescript-eslint | 8.74.0 |

### Approved transitive overrides

| Dependency selector | Target |
|---|---|
| brace-expansion@2.1.4 | 2.1.7 |
| utf7 > semver | 5.7.2 |
| cross-spawn@7.0.6 | 7.1.1 |
| qs@6.15.3 | 6.17.1 |
| gaxios@7.1.3 | 7.3.1 |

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

Status: Requirements and architecture consolidation.

### Approved business hierarchy

Business -> Brand -> Product -> Channel.


| Business | Brand | Product | Supported channels |
|---|---|---|---|
| Allianz | AZO | Motor | DJ, CTM, CNF, GoCo, MSM |
| Allianz | AZO | Home | DJ, CTM, CNF, GoCo, MSM |
| Allianz | BRI | Motor | DJ, CTM, CNF, GoCo, MSM |
| Partnership | AUDI | Motor | DJ |
| Partnership | CUPRA | Motor | DJ |
| Partnership | SEAT | Motor | DJ |
| Partnership | SKODA | Motor | DJ |
| Partnership | VW | Motor | DJ |

The configuration contains two businesses, seven brands,
two products, five actual channels, eight Business/Brand/Product
combinations and twenty Business/Brand/Product/Channel combinations.

Supported combinations do not imply that executable tests
currently exist for every combination.

DJ is the direct journey channel.

CTM, CNF, GoCo and MSM are classified as PCW channels.

PCW means Price Comparison Website.

PCW is not an additional hierarchy level or an actual channel.

Supporting PCW as a configurable execution group selector
remains pending approval under P2-OD-33.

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

The exact native VS Code and terminal integration mechanisms
remain subject to architectural approval.

Playwright globalSetup alone is insufficient for preparing
data needed during test declaration and discovery.

### Proposed context boundaries

- Execution context: Run identity, requested parameters,
  resolved scope, effective settings and artifact locations.
- Worker context: Worker identity and future isolated resources.
- Test context: Actual hierarchy, test identity and attempt information.

Exact context definitions and propagation mechanisms are pending.

A multi-brand or multi-channel execution must not depend on
one mutable global Brand or Channel value.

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
after resolving the outstanding architectural decisions.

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

| File category | Working tree line ending |
| --- | --- |
| Standard text files | LF |
| Windows batch files (.bat) | CRLF |
| Windows command files (.cmd) | CRLF |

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
