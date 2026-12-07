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

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## Phase 2 Approved Decisions

| ID | Decision | Status |
|---|---|---|
| AD-073 | Use Git tags for accepted baselines without mandatory intermediate GitHub releases. Simplify routine Git verification and retain permanent repository documentation. | Approved |
| AD-074 | Replace LV with Allianz as the Business name in the unified framework. | Approved |
| AD-075 | Replace FERRY with Partnership as the Business name in the unified framework. | Approved |

Approval date: 2026-12-06.

AD-073 partially supersedes AD-071.

GitHub-based delivery, one feature branch per phase,
explicit phase acceptance and pull request merging remain
approved and unchanged.

Mandatory intermediate GitHub releases are discontinued.

Routine successful Git operations require user confirmation,
not repeated screenshots or commit-ID verification.

AD-074 and AD-075 apply to the unified framework.
They do not authorize changes to existing reference repositories.

### Previously approved execution decisions

- Unified configuration-driven execution architecture.
- Four-level Business, Brand, Product and Channel hierarchy.
- Independent mandatory parameter configuration.
- Omitted optional parameters remain unrestricted.
- Every supplied hierarchy parameter is applied as a filter.
- Unsupported combinations are rejected.
- Native Playwright discovery and execution.
- Inventory-driven execution planning.
- Individual and data-driven test selection.
- Discovery-only execution.
- Centralized execution information.
- Preparation of discovery-dependent data before discovery.
- Native Playwright JSON as the authoritative result source.
- Excel reporting during PostExecution.
- Native VS Code Test Explorer compatibility.
- Future multi-worker and independent simultaneous runs.

### Phase 2 outstanding decision register

All entries below are pending approval.

The proposed directions are discussion baselines,
not approved implementation instructions.

#### Group A - Configuration and parameters

| ID | Decision | Proposed direction |
|---|---|---|
| P2-OD-01 | Default mandatory parameters | All hierarchy parameters optional by default |
| P2-OD-02 | Multiple parameter values | Comma-separated external values and typed arrays internally |
| P2-OD-03 | Parameter normalization | Trim and match configured values case-insensitively |
| P2-OD-04 | Parameter precedence | Explicit input, environment variables, configuration defaults |
| P2-OD-05 | Environment configuration | Central supported environment list |
| P2-OD-06 | Default environment | Explicit environment unless an approved default exists |
| P2-OD-07 | Browser selection | Preserve three native browser projects |
| P2-OD-08 | Execution mode | Explicit discovery or execution mode |
| P2-OD-33 | PCW group selection | Configurable selector expanding to CTM, CNF, GoCo and MSM |

#### Group B - Lifecycle and context

| ID | Decision | Proposed direction |
|---|---|---|
| P2-OD-09 | Terminal orchestration | Thin orchestration delegating execution to native Playwright |
| P2-OD-10 | VS Code lifecycle integration | Verify native supported integration mechanisms |
| P2-OD-11 | Context representation | Typed immutable execution context |
| P2-OD-12 | Worker context propagation | Explicit serialization or native supported mechanisms |
| P2-OD-13 | Test hierarchy association | Explicit metadata or registration |
| P2-OD-14 | Run identifier | Timestamp plus collision-resistant identifier |
| P2-OD-15 | Lifecycle failure handling | Controlled finalization preserving original execution status |
| P2-OD-16 | Context availability during discovery | Resolve required context before test declarations |

#### Group C - Discovery and planning

| ID | Decision | Proposed direction |
|---|---|---|
| P2-OD-17 | Discovery mechanism | Native Playwright discovery |
| P2-OD-18 | Test metadata declaration | Explicit typed metadata |
| P2-OD-19 | Stable test identity | Hierarchy, business test case ID and Playwright instance identity |
| P2-OD-20 | Multiple browser instances | Distinguish logical tests from browser-specific instances |
| P2-OD-21 | Zero discovered tests | Explicit non-success for execution requests with no applicable tests |
| P2-OD-22 | Invalid individual selection | Reject unresolved or ambiguous identifiers |
| P2-OD-23 | Discovery report structure | Structured JSON and readable HTML |
| P2-OD-24 | Execution plan persistence | Structured JSON artifact |
| P2-OD-25 | Disabled and invalid tests | Preserve known selected-scope instances with reasons |

#### Group D - Artifacts and reporting boundaries

| ID | Decision | Proposed direction |
|---|---|---|
| P2-OD-26 | Execution output directory | Central run-specific directory resolution |
| P2-OD-27 | Native artifact names | Preserve existing native report and artifact names |
| P2-OD-28 | Discovery output names | discovery.json and discovery.html |
| P2-OD-29 | Execution plan output | execution-plan.json |
| P2-OD-30 | Execution summary implementation | Establish contracts now and complete reporting in Phase 4 |
| P2-OD-31 | Artifact retention | Never remove unrelated execution artifacts |
| P2-OD-32 | Framework error output | Structured errors associated with execution identity |

Total outstanding decisions: 33.

Related decisions should be reviewed and approved together.

Exact error codes, exit-code mapping, interrupted-test
classification, expected-failure handling and report schemas
remain implementation refinements within the relevant groups.

The native VS Code lifecycle integration is a critical
architectural dependency and must be resolved before
committing to an incompatible terminal-only design.

### Superseded approaches

- Separate Athena and Insurance execution engines.
- Legacy PROJECT as the primary hierarchy selector.
- Mandatory higher hierarchy levels before optional lower levels.
- Business data resolution by test-title parsing.
- Exclusive reliance on globalSetup for discovery-dependent data.
- Replacement custom test runner.
- Duplicate reporter configuration.
- Cumulative ZIP delivery.
- Mandatory GitHub release after every phase.
- Repeated routine Git screenshot verification.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->
## Phase 2 — Additional approved decisions

### AD-076 — Configurable channel group selection

- Status: Approved.
- Resolves: P2-OD-33.
- PCW is a configurable channel group containing CTM, CNF, GoCo and MSM.
- PCW is an execution selector, not an actual channel or additional hierarchy level.
- Group selection resolves only valid configured hierarchy combinations.
- Resolved combinations must not contain duplicates.
- Data Layer and Reporting Layer use actual channel values.
- Partnership does not support PCW selection under the current hierarchy.
- Multiple-value input syntax remains subject to P2-OD-02.
- Implementation: Pending Phase 2 execution configuration.

### AD-077 — Cross-platform line-ending consistency

- Status: Approved.
- Classification: Cross-platform foundation correction.
- Identified during Windows foundation verification.
- Git stored source files with LF but Windows checkout converted them to CRLF.
- The existing Prettier configuration requires LF.
- Introduce a root-level .gitattributes file.
- Standard text files use LF.
- Windows .bat and .cmd files use CRLF.
- Existing Prettier configuration remains unchanged.
- Global and system Git configuration remain unchanged.
- Dependency versions remain unchanged.
- Mac implementation and quality verification: Passed.
- Windows synchronization and verification: Pending.
- Phase 1 acceptance and v0.1.0 remain unchanged.

P2-OD-33 is approved through AD-076. The original outstanding
decision register is retained as historical context. Of the original
33 Phase 2 outstanding decisions, 32 remain unresolved.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->
## AD-078 - Preserve framework directories across Git clones

| Attribute | Value |
|---|---|
| Decision ID | AD-078 |
| Date | 2026-12-07 |
| Status | Approved |
| Phase | Phase 2 |
| Category | Repository structure and portability |

### Context

Windows quality verification passed TypeScript, ESLint
and Prettier but failed dependency-cruiser because the
frameworkLayer directory was missing.

Directory inspection confirmed that nine approved empty
directories were absent from the Windows checkout.

Git does not track empty directories.

### Decision

Preserve approved empty framework directories using
empty .gitkeep placeholder files.

Remove placeholders when permanent tracked files are
introduced into their respective directories.

Retain the existing dependency-cruiser configuration
and approved framework architecture.

All permanent framework corrections shall be implemented
and committed from Mac.

### Alternatives not selected

- Manual directory creation on each new checkout.
- Removing missing layers from dependency-cruiser coverage.
- Changing dependency versions or Git configuration.

### Verification status

- Nine placeholders created and verified on Mac.
- All four Mac quality gates passed.
- Windows directory availability verification pending.
- Windows dependency-cruiser verification pending.
- Fresh-clone acceptance verification pending.

### Relationship to previous decisions

AD-078 complements AD-077 and does not supersede
the accepted Phase 1 architecture or release baseline.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->
## AD-077 and AD-078 — Final verification disposition

Date: 7 December 2026.

### AD-077 — Cross-platform line endings

Status: Implemented; verified within the exercised scope.

- Repository-level .gitattributes correction committed.
- LF consistency verified for the five previously affected files.
- macOS quality gates: 4/4 passed.
- Windows quality gates: 4/4 passed.
- Existing Prettier configuration retained.
- Global and system Git settings retained.
- No dependency changes.

The .bat and .cmd CRLF exceptions remain configured but independently untested.
This limitation does not block the verified LF correction.

### AD-078 — Directory preservation

Status: Implemented and verified.

- Nine approved tracked, empty .gitkeep placeholders committed.
- Existing macOS and Windows checkouts contain all 12 approved directories.
- Dependency-cruiser coverage preserved.
- macOS and Windows dependency checks passed.
- Independent GitHub clone matched the existing repository commit.
- Fresh-clone directory verification: 12/12 passed.
- Fresh-clone placeholder verification: 9/9 passed.
- Temporary clone working tree was clean.
- Temporary clone removed successfully.
- Original macOS repository remained clean.

The fresh-clone verification was structural and did not include npm ci
or browser execution.

No additional architectural decisions are introduced by this closure.
AD-077 and AD-078 remain approved decisions.
Phase 1 acceptance and the v0.1.0 tag remain unchanged.
