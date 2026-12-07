# Framework Requirements

This document records the initial requirements baseline.
Detailed component requirements will be expanded during their delivery phases.

## Foundation

| ID | Requirement |
| --- | --- |
| FN001 | Exact runtime and dependency versions |
| FN002 | Strict TypeScript compilation |
| FN003 | Six centralized TypeScript path aliases |
| FN004 | Native Playwright execution |
| FN005 | Chromium, Firefox and WebKit support |
| FN006 | VS Code and terminal execution |
| FN007 | Native test discovery |
| FN008 | Configurable workers and retries |
| FN009 | Native HTML, JSON and JUnit reports |
| FN010 | Configurable screenshots, videos and traces |
| FN011 | ESLint and Prettier |
| FN012 | Dependency Cruiser |
| FN013 | Maximum 400 lines per code file |
| FN014 | Reproducible dependency installation |
| FN015 | Secure repository exclusions |

## Execution framework

- Configuration-driven Business, Brand, Product and Channel hierarchy.
- Independently configurable mandatory execution parameters.
- Omitted optional parameters do not restrict discovery.
- Validate supplied parameters and hierarchy combinations.
- Support discovery-only execution.
- Support individual and data-driven tests.
- Support VS Code, terminal and Jenkins execution.

## Data Layer

- Configurable Excel workbook sources.
- One worksheet per channel.
- Schema-driven validation and template generation.
- Support nested and repeatable business groups.
- Generate nested JSON before discovery.
- Support typed data access and IntelliSense.
- Preserve existing generated data when generation fails.
- Execute valid test data and report invalid records separately.

## Reporting

- Use native Playwright JSON as the primary execution result source.
- Generate Excel reports during PostExecution.
- Use the naming convention Brand_Product_run_localTimestamp.xlsx.
- Always include Summary, All, Passed, Failed, Not Executed
  and Missing fields in schema worksheets.
- Use schema-defined columns and ordering.
- Include final-attempt status and captured business values.
- Record actual retry count without mixing attempt data.
- Include reasons for tests not executed within the selected scope.
- Protect sensitive data.
- Preserve native report compatibility.

## Parallel execution

- Support multiple workers within a run.
- Support independent simultaneous runs.
- Isolate execution context, data and artifacts.
- Prevent conflicting shared resource updates.

## Jenkins

- Reuse native Playwright execution and reporting.
- Support parameter validation and discovery-only mode.
- Support PreExecution and PostExecution.
- Publish native reports and EvidenceFactory output.
- Preserve execution status and report retention.
- Prevent stale report publication.

<!-- PHASE1-SECURITY-BASELINE -->
## Phase 1 Dependency Security Requirements

| ID | Requirement |
|---|---|
| SEC-REQ-001 | Maintain an approved exact dependency baseline. |
| SEC-REQ-002 | Maintain a reproducible npm lockfile. |
| SEC-REQ-003 | Verify clean installation using npm ci. |
| SEC-REQ-004 | Perform full and production security audits. |
| SEC-REQ-005 | Require zero critical audit findings. |
| SEC-REQ-006 | Remediate high findings or obtain explicit risk acceptance. |
| SEC-REQ-007 | Document and approve residual moderate risks. |
| SEC-REQ-008 | Review deprecated dependencies separately. |
| SEC-REQ-009 | Restrict unapproved dependency installation scripts. |
| SEC-REQ-010 | Verify functional regression after dependency changes. |
| SEC-REQ-011 | Standardize Excel processing on ExcelJS. |
| SEC-REQ-012 | Reassess ExcelJS risks during Phases 3 and 4. |
| SEC-REQ-013 | Verify the revised baseline on Windows and Jenkins in the applicable validation phases. |

Phase 1 mandatory security gate: PASS.

Seven moderate package-level findings remain explicitly
accepted for the Phase 1 baseline.

Risk acceptance does not represent vulnerability remediation
or unrestricted acceptance of future findings.

<!-- PHASE1-FINAL-DELIVERY -->

## Versioned Repository Delivery Requirements

| ID | Requirement |
|---|---|
| DEL-REQ-001 | GitHub is the authoritative delivery repository. |
| DEL-REQ-002 | Each phase uses a dedicated feature branch. |
| DEL-REQ-003 | Each phase requires consolidated verification. |
| DEL-REQ-004 | Each phase requires explicit user acceptance. |
| DEL-REQ-005 | Accepted phases are merged through pull requests. |
| DEL-REQ-006 | Accepted phases receive version tags. GitHub releases are required only for specifically approved distribution needs. |
| DEL-REQ-007 | The next phase starts from the accepted main baseline. |
| DEL-REQ-008 | Generated artifacts and credentials remain excluded. |

Separate cumulative ZIP generation and verification
requirements are cancelled under AD-071.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

## AD-072 Screenshot Requirement

Automatic failure screenshots must capture the full
scrollable webpage rather than only the viewport.

Acceptance criteria:

- Use native Playwright screenshot configuration.
- Capture screenshots automatically on test failure.
- Enable full-page capture.
- Retain native JSON attachment references.
- Support Chromium, Firefox and WebKit.
- Introduce no additional dependencies.
- Preserve the existing video and trace settings.

Headless verification: PASS on all three browsers.

Headed full-page verification remains outstanding.

This requirement supersedes earlier viewport-only
automatic screenshot behavior.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## Phase 2 Consolidated Execution Requirements

These requirements consolidate the previously agreed
execution framework behavior.

The P2-REQ identifiers are local Phase 2 tracking identifiers.
They do not supersede historical EX-series identifiers.

| ID | Requirement |
|---|---|
| P2-REQ-001 | Maintain a unified Business, Brand, Product and Channel hierarchy. |
| P2-REQ-002 | Define supported hierarchy combinations through configuration. |
| P2-REQ-003 | Use Allianz and Partnership as Business names. |
| P2-REQ-004 | Classify CTM, CNF, GoCo and MSM as PCW channels. |
| P2-REQ-005 | Retain DJ, CTM, CNF, GoCo and MSM as actual channel values. |
| P2-REQ-006 | Configure each hierarchy parameter independently as mandatory or optional. |
| P2-REQ-007 | Require explicit supply of every mandatory hierarchy parameter. |
| P2-REQ-008 | Apply every supplied optional hierarchy parameter as a filter. |
| P2-REQ-009 | Omitted optional parameters must not restrict the execution scope. |
| P2-REQ-010 | Permit lower-level parameter selection without requiring omitted optional higher levels. |
| P2-REQ-011 | Reject invalid values and unsupported hierarchy combinations. |
| P2-REQ-012 | Support unrestricted execution when all hierarchy parameters are optional and omitted. |
| P2-REQ-013 | Maintain centralized execution configuration. |
| P2-REQ-014 | Maintain authoritative run-specific execution information. |
| P2-REQ-015 | Prepare resources required for discovery before discovery occurs. |
| P2-REQ-016 | Discover actual automation tests using native Playwright capabilities. |
| P2-REQ-017 | Produce a structured discovered test inventory. |
| P2-REQ-018 | Derive execution planning from the discovered inventory. |
| P2-REQ-019 | Execute all eligible tests within the selected scope by default. |
| P2-REQ-020 | Support hierarchy-filtered execution. |
| P2-REQ-021 | Support individual and multiple test selection. |
| P2-REQ-022 | Support data-driven test instances. |
| P2-REQ-023 | Support discovery-only execution without executing business test bodies. |
| P2-REQ-024 | Delegate actual test scheduling and execution to native Playwright. |
| P2-REQ-025 | Preserve native VS Code Test Explorer discovery and individual execution. |
| P2-REQ-026 | Support consistent execution semantics through VS Code and terminal. |
| P2-REQ-027 | Preserve compatibility with future Jenkins execution. |
| P2-REQ-028 | Distinguish selected-scope non-executed tests from excluded tests. |
| P2-REQ-029 | Preserve reasons for known selected-scope non-executed instances. |
| P2-REQ-030 | Do not infer business data context from test titles or test case IDs. |
| P2-REQ-031 | Permit duplicate business test case IDs across different channels. |
| P2-REQ-032 | Preserve native Playwright JSON as the authoritative technical result source. |
| P2-REQ-033 | Support PostExecution after unsuccessful as well as successful runs where lifecycle control permits. |
| P2-REQ-034 | Preserve native execution failure status. |
| P2-REQ-035 | Provide actionable configuration, parameter and execution errors. |
| P2-REQ-036 | Reject invalid configuration before unnecessary preparation or destructive operations. |
| P2-REQ-037 | Centralize authoritative artifact path resolution. |
| P2-REQ-038 | Avoid unsafe shared mutable state across tests and workers. |
| P2-REQ-039 | Preserve compatibility with future simultaneous independent runs. |
| P2-REQ-040 | Preserve existing Phase 1 functionality and quality gates. |

### Supported business combinations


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


### Non-functional requirements

- Strict TypeScript compilation.
- No explicit any.
- Maximum 400 lines per source file.
- ESLint, Prettier and Dependency Cruiser compliance.
- No circular or unresolved dependencies.
- Generic framework logic independent of business implementations.
- Configuration-driven extensibility.
- Independently testable framework components.
- No unapproved dependency changes.
- No credentials or sensitive information in source or logs.
- Cross-platform-compatible architecture.
- Permanent project documentation maintained.

### Future-phase compatibility requirements

- One configured workbook source per Brand/Product combination.
- One worksheet per actual Channel.
- Nested JSON available before data-driven discovery.
- Typed product-specific data access.
- Partial data validation success supported.
- Failed required data generation must not silently use stale data.
- Immutable execution data snapshots supported by the architecture.
- Discovery HTML and JSON reports.
- Execution summary HTML and JSON reports.
- Native Playwright HTML, JSON and JUnit reporting.
- Optional Allure integration.
- Structured framework and data validation errors.
- Evidence Factory Excel reporting during PostExecution.
- Independent worker and simultaneous-run isolation.

Detailed implementation ownership remains assigned to
the appropriate delivery phases.

### Pending requirement refinements

The default mandatory parameter policy, external parameter
format, normalization, precedence, environments, execution
mode interface, context propagation, test identity, artifact
paths and PCW group selection remain pending.

See the Phase 2 outstanding decision register in DECISION_LOG.md.

No pending proposal is approved merely by being documented.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->
## Phase 2 — Additional approved requirements

| ID | Requirement | Status |
| --- | --- | --- |
| P2-REQ-041 | Support configurable channel groups as execution selectors. | Approved; implementation pending |
| P2-REQ-042 | Resolve PCW to CTM, CNF, GoCo and MSM within valid hierarchy combinations. | Approved; implementation pending |
| P2-REQ-043 | Prevent duplicate combinations after channel group expansion. | Approved; implementation pending |
| P2-REQ-044 | Preserve actual channel values in data and reporting contracts. | Approved; implementation pending |
| P2-REQ-045 | Enforce repository-level LF line endings for standard text files across supported platforms. | Implemented; Windows verification pending |
| P2-REQ-046 | Preserve CRLF line endings for Windows .bat and .cmd files. | Configured; exception behaviour not independently tested |
| P2-REQ-047 | Preserve existing global Git settings, Prettier configuration and approved dependency versions during line-ending correction. | Implemented on Mac |

Decision references: AD-076 and AD-077.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->
## Phase 2 - Additional portability requirement

### P2-REQ-048 - Fresh-clone directory availability

All approved framework directories must be available
after a fresh Git clone without requiring manual
directory creation.

Acceptance criteria:

1. All twelve approved directories exist.
2. Empty approved directories contain tracked placeholders.
3. All nine initial .gitkeep files are empty.
4. Existing dependency-cruiser coverage is preserved.
5. TypeScript, ESLint, Prettier and dependency-cruiser pass.
6. No dependency or Git configuration changes are required.
7. Fresh-clone verification is included in framework acceptance.

Decision reference: AD-078.

Implementation status: Implemented locally on Mac.

Verification status: Mac passed; Windows and fresh-clone
verification pending.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->
## Phase 2 cross-platform requirements — verification closure

Verification date: 7 December 2026.

| Requirement | Final verification status | Evidence |
|---|---|---|
| P2-REQ-045 | Verified | Repository LF consistency and quality gates passed on macOS and Windows |
| P2-REQ-046 | Configured; independent verification pending | CRLF exceptions for .bat and .cmd retained but not exercised |
| P2-REQ-047 | Verified within correction scope | Existing Git settings, Prettier configuration and dependencies preserved |
| P2-REQ-048 | Verified | Independent GitHub clone contained all 12 approved directories and nine tracked, empty placeholders |

The directory-preservation acceptance check did not require dependency
installation or browser execution in the temporary clone.

The existing Windows checkout separately passed all quality gates,
foundation regression and native reporting verification.

This section records verification outcomes and does not introduce new
functional requirements or change previously approved requirement definitions.
