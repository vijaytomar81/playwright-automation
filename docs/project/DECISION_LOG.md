# Architecture Decision Log

This is the initial consolidated decision baseline.
Detailed decisions will be expanded as each component is implemented.

| Decision | Status |
| --- | --- |
| Unified greenfield framework | Approved |
| Preserve existing reference repositories | Approved |
| Native Playwright runner | Approved |
| Exact dependency versions | Approved |
| Maximum 400 lines per code file | Approved |
| Node.js 24.22.1 and npm 11.19.1 | Approved |
| NVM and repository-level .nvmrc | Approved |
| NodeNext module and module resolution | Approved |
| ES2022 target and strict TypeScript | Approved |
| CommonJS package type | Approved |
| Six centralized TypeScript aliases | Approved |
| tsconfig-paths 4.2.0 for ts-node aliases | Approved |
| Three standard Playwright browser engines | Implemented |
| Native HTML, JSON and JUnit locations | Approved |
| Zero retries as initial foundation default | Implemented |
| Configuration-driven execution hierarchy | Approved |
| Independently configurable mandatory parameters | Approved |
| Nested JSON and typed test data access | Approved |
| Excel reporting during PostExecution | Approved |
| Native JSON as primary reporting source | Approved |
| Reuse and adapt EvidenceFactory | Approved |
| Six mandatory Excel worksheets | Approved |
| Final-attempt business values and actual retry count | Approved |
| Multi-worker and simultaneous execution support | Approved |
| One feature branch per phase | Approved |
| Intermediate verified commits | Approved |

Detailed implementation decisions must be recorded before introducing
new architectural behavior.

<!-- PHASE1-SECURITY-BASELINE -->
## Approved Dependency Security Decisions

| ID | Decision | Status |
|---|---|---|
| AD-062 | Include security remediation in Phase 1. | Approved |
| AD-063 | Standardize Excel processing on ExcelJS subject to compatibility verification. | Approved |
| AD-064 | Remove xlsx after compatibility verification. | Approved and implemented |
| AD-065 | Require zero critical findings and remediation or explicit acceptance of high findings. | Approved |
| AD-066 | Accept the revised baseline of 24 direct dependencies. | Approved |
| AD-067 | Retain ExcelJS 3.10.0 for Phase 1. | Approved |
| AD-068 | Temporarily accept seven moderate package-level findings. | Approved |
| AD-069 | Reassess ExcelJS security during Phases 3 and 4. | Approved |
| AD-070 | Retain dependency installation-script restrictions. | Approved |

### Approved remediation outcome

- Removed xlsx 0.18.5.
- Updated mailparser from 3.9.15 to 3.15.2.
- Updated typescript-eslint from 8.70.1 to 8.74.0.
- Updated eslint from 10.11.0 to 10.16.0.
- Applied approved scoped transitive overrides.
- Reduced lockfile package entries from 540 to 498.
- Reduced full audit findings from 28 to 7.
- Eliminated all reported critical and high findings.
- Retained ExcelJS 3.10.0 without a forced downgrade.
- Retained the unapproved status of the fsevents installation script.

Residual risk acceptance approved on 2026-12-06.

<!-- PHASE1-FINAL-DELIVERY -->

## Versioned Delivery Decision

| ID | Decision | Status |
|---|---|---|
| AD-071 | Replace cumulative ZIP delivery with GitHub-based versioned repository delivery across all eight phases. | Approved |

GitHub is the authoritative source.

Accepted commits, pull requests, version tags and
GitHub releases replace separate cumulative ZIP files.

The eight-phase implementation roadmap and explicit
phase acceptance requirements remain unchanged.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

## Full-Page Screenshot Decision

| ID | Decision | Status |
|---|---|---|
| AD-072 | Enable native full-page screenshots on test failure. | Approved, implemented and verified |

Decision details:

- Screenshot mode: only-on-failure.
- Full-page capture: true.
- Implementation: native Playwright configuration.
- Applicable browsers: Chromium, Firefox and WebKit.
- Applicable execution modes: headed and headless.
- Additional dependencies: none.
- Implementation phase: Phase 1.

Headless verification completed on 2026-12-06.

Headed full-page behavior and future Evidence Factory
integration have not been independently verified.
