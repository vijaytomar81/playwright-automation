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
