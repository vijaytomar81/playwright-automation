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
| DEL-REQ-006 | Accepted phases receive version tags and releases. |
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
