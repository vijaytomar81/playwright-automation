# Framework Requirements

This document records the initial requirements baseline.
Detailed component requirements will be expanded during their delivery phases.

## Foundation

| ID    | Requirement                                                              |
| ----- | ------------------------------------------------------------------------ |
| FN001 | Exact runtime and dependency versions                                    |
| FN002 | Strict TypeScript compilation                                            |
| FN003 | Six centralized TypeScript path aliases                                  |
| FN004 | Native Playwright execution                                              |
| FN005 | Chromium, Firefox and WebKit support                                     |
| FN006 | VS Code and terminal execution                                           |
| FN007 | Native test discovery                                                    |
| FN008 | Configurable workers and retries                                         |
| FN009 | Native HTML, JSON and JUnit reports                                      |
| FN010 | Configurable screenshots, videos and traces                              |
| FN011 | ESLint and Prettier                                                      |
| FN012 | Dependency Cruiser                                                       |
| FN013 | Maximum 400 lines per implementation source file; *.spec.ts files exempt |
| FN014 | Reproducible dependency installation                                     |
| FN015 | Secure repository exclusions                                             |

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
- Each test case has a `Test Info.Channel` value. The case value overrides
  execution `CHANNEL` and must match a channel configured for its Business,
  Brand, and Product.
- Each test case has a `Test Info.Browser` value. Blank means no case-level
  override; nonblank values must match a browser configured in
  `browserConfig`. An explicit browser execution input overrides a valid case
  browser; when the case browser is blank, use the configured default.
- The common `testInfo` product-schema mapping is defined once in
  `dataLayer/schemas/common/groups.ts` and shared by every product schema.
- Schema-driven validation and template generation.
- Generate business-facing Excel templates from the registered product
  schemas, including one worksheet per configured channel.
- Define product schemas in TypeScript with singular groups and repeatable
  groups; use JSON property names as schema keys and canonical workbook paths
  as mapping values.
- Match schema paths from the channel worksheet's Business area and Field to
  complete columns, ignoring case, whitespace and equivalent hierarchy
  separators; do not use the Field Guide for runtime lookup.
- Generate scalar workbook values as strings and repeatable schema groups as
  JSON arrays.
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

### Phase 5 isolation acceptance criteria

- Assign each independent execution one unique RunId before data preparation
  and native reporters begin. Use that identity for its run workspace and
  worker propagation; do not generate a separate invocation ID.
- Generate native Playwright outputs, framework logs, data diagnostics,
  generated execution data and browser artifacts directly under that run's
  unique `reports/<RunId>/` workspace.
- Keep pre-execution refresh and cleanup scoped to the current RunId and
  preserve other active and completed run directories.
- Retain each run's native JSON, JUnit XML, Playwright HTML, raw Allure data,
  generated Allure HTML when available, framework diagnostics, generated
  data and browser artifacts in its RunId directory.
- After finalization, publish `results.json`, `results.xml` and
  `playwright-report/` to project-root destinations. Publish `allure-report/`
  only when its generation succeeds. Serialize publication so the shared
  project-root artifacts remain from one publisher rather than interleaving.
  Interrupted runs retain their RunId reports but do not replace the shared
  project-root report set.
- Ensure terminal output includes
  `npx playwright show-report playwright-report` after root publishing.
- After execution, copy freshly generated and validated test-data files from
  the RunId workspace back to their configured shared output paths. Reused
  files are not republished.
- Retain the RunId workspace on failure, cancellation or finalization errors;
  release only its active marker during normal reporter exit.
- Protect active run directories from retention cleanup.
- Protect the report directory containing the newest completed `.last-run.json`
  from retention cleanup until a newer state replaces it.
- Verify concurrent runs with different and identical hierarchy/parameter
  combinations, including shared-root publication, failure, cancellation
  and cleanup interactions.
- Preserve native Playwright worker scheduling, retries, browser ownership,
  execution outcomes and reporter content.

## Jenkins

- Reuse native Playwright execution and reporting.
- Support parameter validation and discovery-only mode.
- Support PreExecution and PostExecution.
- Publish native reports and EvidenceFactory output.
- Preserve execution status and report retention.
- Prevent stale report publication.

<!-- PHASE1-SECURITY-BASELINE -->

## Phase 1 Dependency Security Requirements

| ID          | Requirement                                                                             |
| ----------- | --------------------------------------------------------------------------------------- |
| SEC-REQ-001 | Maintain an approved exact dependency baseline.                                         |
| SEC-REQ-002 | Maintain a reproducible npm lockfile.                                                   |
| SEC-REQ-003 | Verify clean installation using npm ci.                                                 |
| SEC-REQ-004 | Perform full and production security audits.                                            |
| SEC-REQ-005 | Require zero critical audit findings.                                                   |
| SEC-REQ-006 | Remediate high findings or obtain explicit risk acceptance.                             |
| SEC-REQ-007 | Document and approve residual moderate risks.                                           |
| SEC-REQ-008 | Review deprecated dependencies separately.                                              |
| SEC-REQ-009 | Restrict unapproved dependency installation scripts.                                    |
| SEC-REQ-010 | Verify functional regression after dependency changes.                                  |
| SEC-REQ-011 | Standardize Excel processing on ExcelJS.                                                |
| SEC-REQ-012 | Reassess ExcelJS risks during Phases 3 and 4.                                           |
| SEC-REQ-013 | Verify the revised baseline on Windows and Jenkins in the applicable validation phases. |

Phase 1 mandatory security gate: PASS.

Seven moderate package-level findings remain explicitly
accepted for the Phase 1 baseline.

Risk acceptance does not represent vulnerability remediation
or unrestricted acceptance of future findings.

<!-- PHASE1-FINAL-DELIVERY -->

## Versioned Repository Delivery Requirements

| ID          | Requirement                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| DEL-REQ-001 | GitHub is the authoritative delivery repository.                                                                      |
| DEL-REQ-002 | Each phase uses a dedicated feature branch.                                                                           |
| DEL-REQ-003 | Each phase requires consolidated verification.                                                                        |
| DEL-REQ-004 | Each phase requires explicit user acceptance.                                                                         |
| DEL-REQ-005 | Accepted phases are merged through pull requests.                                                                     |
| DEL-REQ-006 | Accepted phases receive version tags. GitHub releases are required only for specifically approved distribution needs. |
| DEL-REQ-007 | The next phase starts from the accepted main baseline.                                                                |
| DEL-REQ-008 | Generated artifacts and credentials remain excluded.                                                                  |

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
- Retain native video and trace artifacts on failure.
- Retain native JSON attachment references.
- Support Chromium, Firefox and WebKit.
- Introduce no additional dependencies.
- Configure screenshot, video and trace policies in
  `configLayer/playwright.config.ts`.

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

| ID         | Requirement                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| P2-REQ-001 | Maintain a unified Business, Brand, Product and Channel hierarchy.                                   |
| P2-REQ-002 | Define supported hierarchy combinations through configuration.                                       |
| P2-REQ-003 | Use Allianz and Partnership as Business names.                                                       |
| P2-REQ-004 | Classify CTM, CNF, GoCo and MSM as PCW channels.                                                     |
| P2-REQ-005 | Retain DJ, CTM, CNF, GoCo and MSM as actual channel values.                                          |
| P2-REQ-006 | Configure each hierarchy parameter independently as mandatory or optional.                           |
| P2-REQ-007 | Require explicit supply of every mandatory hierarchy parameter.                                      |
| P2-REQ-008 | Apply every supplied optional hierarchy parameter as a filter.                                       |
| P2-REQ-009 | Omitted optional parameters must not restrict the execution scope.                                   |
| P2-REQ-010 | Permit lower-level parameter selection without requiring omitted optional higher levels.             |
| P2-REQ-011 | Reject invalid values and unsupported hierarchy combinations.                                        |
| P2-REQ-012 | Support unrestricted execution when all hierarchy parameters are optional and omitted.               |
| P2-REQ-013 | Maintain centralized execution configuration.                                                        |
| P2-REQ-014 | Maintain authoritative run-specific execution information.                                           |
| P2-REQ-015 | Prepare resources required for discovery before discovery occurs.                                    |
| P2-REQ-016 | Discover actual automation tests using native Playwright capabilities.                               |
| P2-REQ-017 | Produce a structured discovered test inventory.                                                      |
| P2-REQ-018 | Derive execution planning from the discovered inventory.                                             |
| P2-REQ-019 | Execute all eligible tests within the selected scope by default.                                     |
| P2-REQ-020 | Support hierarchy-filtered execution.                                                                |
| P2-REQ-021 | Support individual and multiple test selection.                                                      |
| P2-REQ-022 | Support data-driven test instances.                                                                  |
| P2-REQ-023 | Support discovery-only execution without executing business test bodies.                             |
| P2-REQ-024 | Delegate actual test scheduling and execution to native Playwright.                                  |
| P2-REQ-025 | Preserve native VS Code Test Explorer discovery and individual execution.                            |
| P2-REQ-026 | Support consistent execution semantics through VS Code and terminal.                                 |
| P2-REQ-027 | Preserve compatibility with future Jenkins execution.                                                |
| P2-REQ-028 | Distinguish selected-scope non-executed tests from excluded tests.                                   |
| P2-REQ-029 | Preserve reasons for known selected-scope non-executed instances.                                    |
| P2-REQ-030 | Do not infer business data context from test titles or test case IDs.                                |
| P2-REQ-031 | Permit duplicate business test case IDs across different channels.                                   |
| P2-REQ-032 | Preserve native Playwright JSON as the authoritative technical result source.                        |
| P2-REQ-033 | Support PostExecution after unsuccessful as well as successful runs where lifecycle control permits. |
| P2-REQ-034 | Preserve native execution failure status.                                                            |
| P2-REQ-035 | Provide actionable configuration, parameter and execution errors.                                    |
| P2-REQ-036 | Reject invalid configuration before unnecessary preparation or destructive operations.               |
| P2-REQ-037 | Centralize authoritative artifact path resolution.                                                   |
| P2-REQ-038 | Avoid unsafe shared mutable state across tests and workers.                                          |
| P2-REQ-039 | Preserve compatibility with future simultaneous independent runs.                                    |
| P2-REQ-040 | Preserve existing Phase 1 functionality and quality gates.                                           |

### Supported business combinations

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

### Non-functional requirements

- Strict TypeScript compilation.
- No explicit any.
- Maximum 400 lines per implementation source file, including comments and blank lines.
- Test specification files (*.spec.ts) are exempt from the mandatory line limit.
- Test specifications must remain readable, cohesive and maintainable.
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

- Configurable input workbook discovery at Business, Brand/Product, or Channel
  scope, selected by hierarchy-specific rules.
- Configurable worksheet names that map discovered workbook content back to
  Business, Brand, Product, and Channel.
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

### Approved requirement refinements

All 33 Phase 2 functional architectural decisions are approved.

The additional requirements in the approved architecture section
below define the final parameter, browser, context, discovery,
planning and artifact behaviour.

Technical mechanisms remain subject to proof of concept.

The existing P2-REQ-001 through P2-REQ-048 identifiers are retained.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->

## Phase 2 — Additional approved requirements

| ID         | Requirement                                                                                                                   | Status                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| P2-REQ-041 | Support configurable channel groups as execution selectors.                                                                   | Approved; implementation pending                         |
| P2-REQ-042 | Resolve PCW to CTM, CNF, GoCo and MSM within valid hierarchy combinations.                                                    | Approved; implementation pending                         |
| P2-REQ-043 | Prevent duplicate combinations after channel group expansion.                                                                 | Approved; implementation pending                         |
| P2-REQ-044 | Preserve actual channel values in data and reporting contracts.                                                               | Approved; implementation pending                         |
| P2-REQ-045 | Enforce repository-level LF line endings for standard text files across supported platforms.                                  | Implemented; Windows verification pending                |
| P2-REQ-046 | Preserve CRLF line endings for Windows .bat and .cmd files.                                                                   | Configured; exception behaviour not independently tested |
| P2-REQ-047 | Preserve existing global Git settings, Prettier configuration and approved dependency versions during line-ending correction. | Implemented on Mac                                       |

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

| Requirement | Final verification status                    | Evidence                                                                                            |
| ----------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| P2-REQ-045  | Verified                                     | Repository LF consistency and quality gates passed on macOS and Windows                             |
| P2-REQ-046  | Configured; independent verification pending | CRLF exceptions for .bat and .cmd retained but not exercised                                        |
| P2-REQ-047  | Verified within correction scope             | Existing Git settings, Prettier configuration and dependencies preserved                            |
| P2-REQ-048  | Verified                                     | Independent GitHub clone contained all 12 approved directories and nine tracked, empty placeholders |

The directory-preservation acceptance check did not require dependency
installation or browser execution in the temporary clone.

The existing Windows checkout separately passed all quality gates,
foundation regression and native reporting verification.

This section records verification outcomes and does not introduce new
functional requirements or change previously approved requirement definitions.

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Phase 2 approved architecture requirement additions

The following requirements supplement P2-REQ-001 through P2-REQ-048.
Existing identifiers and historical EX-series references are retained.

| ID         | Requirement                                                                                                                                         | Decision reference                               | Status                             |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------- |
| P2-REQ-049 | Business and Brand are mandatory by default; Product and Channel are optional. All flags remain independently configurable.                         | P2-OD-01                                         | Approved; implementation pending   |
| P2-REQ-050 | Accept only one value per supplied hierarchy parameter; reject multiple-value inputs.                                                               | P2-OD-02                                         | Approved; implementation pending   |
| P2-REQ-051 | Trim inputs and resolve case-insensitively to canonical configured values.                                                                          | P2-OD-03                                         | Approved; implementation pending   |
| P2-REQ-052 | Apply explicit input, environment variables and configuration defaults in precedence order. Defaults cannot satisfy mandatory hierarchy parameters. | P2-OD-04                                         | Approved; implementation pending   |
| P2-REQ-053 | Support centrally extensible DEV, TEST, UAT, DEMO and NFT environments.                                                                             | P2-OD-05                                         | Approved; implementation pending   |
| P2-REQ-054 | Require an explicit environment for business execution and environment-dependent discovery; exempt independent framework operations.                | P2-OD-06                                         | Approved; implementation pending   |
| P2-REQ-055 | Support one execution browser input with configurable Chromium default and chromium, firefox and webkit support.                                    | P2-OD-07                                         | Approved; implementation pending   |
| P2-REQ-056 | Apply browser precedence: test case, explicit execution input, environment variable, configured default.                                            | P2-OD-07                                         | Approved; implementation pending   |
| P2-REQ-057 | Resolve and report the actual browser per test. Prevent unintended browser duplication.                                                             | P2-OD-07, P2-OD-20                               | Approved; implementation pending   |
| P2-REQ-058 | Validate configured parent-child hierarchy relationships and report actual ownership and valid alternatives where applicable.                       | P2-OD-01, P2-OD-02, P2-OD-03                     | Approved; implementation pending   |
| P2-REQ-059 | Maintain explicit Discovery and Execution modes with shared resolution and discovery logic.                                                         | P2-OD-08                                         | Approved; implementation pending   |
| P2-REQ-060 | Prefer native Playwright functionality and minimal maintainable orchestration.                                                                      | P2-OD-09, P2-OD-10                               | Approved; implementation pending   |
| P2-REQ-061 | Maintain typed immutable resolved run, worker and test configuration separately from mutable runtime evidence.                                      | P2-OD-11                                         | Approved; implementation pending   |
| P2-REQ-062 | Propagate serializable run context safely across worker processes without cross-run leakage.                                                        | P2-OD-12                                         | Approved; implementation pending   |
| P2-REQ-063 | Provide explicit typed test metadata before discovery without title or ID parsing.                                                                  | P2-OD-13, P2-OD-18                               | Approved; implementation pending   |
| P2-REQ-064 | Use a unique timestamp-based run ID with a collision-resistant suffix.                                                                              | P2-OD-14                                         | Approved; implementation pending   |
| P2-REQ-065 | Preserve original execution outcomes and perform controlled best-effort finalization.                                                               | P2-OD-15                                         | Approved; implementation pending   |
| P2-REQ-066 | Initialize required context and data before test declarations; verify native VS Code compatibility.                                                 | P2-OD-10, P2-OD-16                               | Approved; implementation pending   |
| P2-REQ-067 | Preserve composite business identity and native Playwright identity; distinguish execution instances and attempts.                                  | P2-OD-19, P2-OD-20                               | Approved; implementation pending   |
| P2-REQ-068 | Treat zero applicable or executable tests as non-success in Execution mode; permit valid empty Discovery inventories with reasons.                  | P2-OD-21                                         | Approved; implementation pending   |
| P2-REQ-069 | Reject unknown, ambiguous and out-of-scope test selections while supporting multiple individual test selections.                                    | P2-OD-22                                         | Approved; implementation pending   |
| P2-REQ-070 | Generate discovery.json and discovery.html from one authoritative inventory.                                                                        | P2-OD-23, P2-OD-28                               | Approved; implementation pending   |
| P2-REQ-071 | Generate execution-plan.json before execution without implementing a custom scheduler.                                                              | P2-OD-24, P2-OD-29                               | Approved; implementation pending   |
| P2-REQ-072 | Preserve selected-scope ineligible and unexecuted tests with reasons, including partial data validation success.                                    | P2-OD-25                                         | Approved; implementation pending   |
| P2-REQ-073 | Resolve all execution artifact paths centrally under a unique run directory and preserve native report names.                                       | P2-OD-26, P2-OD-27                               | Approved; implementation pending   |
| P2-REQ-074 | Establish execution summary contracts and basic outcome handling in Phase 2; complete reporting in Phase 4.                                         | P2-OD-30                                         | Approved; implementation pending   |
| P2-REQ-075 | Preserve previous and unrelated run artifacts and validate artifact paths.                                                                          | P2-OD-31                                         | Approved; implementation pending   |
| P2-REQ-076 | Provide lightweight structured framework errors, console diagnostics and applicable JSON and log artifacts.                                         | P2-OD-32                                         | Approved; implementation pending   |
| P2-REQ-077 | Maintain macOS and Windows compatibility and non-interactive Jenkins readiness using cross-platform implementation APIs.                            | P2-OD-09, P2-OD-10, P2-OD-12                     | Approved; implementation pending   |
| P2-REQ-078 | Verify uncertain native Playwright integration mechanisms before committing to permanent implementation.                                            | P2-OD-07, P2-OD-10, P2-OD-12, P2-OD-16, P2-OD-26 | Verified within approved POC scope |

### Superseded proposals and retained capabilities

- All hierarchy parameters optional by default: superseded.
- Multiple supplied hierarchy values: rejected.
- Comma-separated channel selection: rejected.
- All browsers executing by default: superseded.
- Execution browser overriding test-case browser: rejected.
- Pending PCW approval: superseded by AD-076.
- Fixed shared execution artifact paths: superseded as the Phase 2 target.
- Multiple individual test selection: retained.
- Independently configurable mandatory flags: retained.
- Unrestricted scope when all flags are optional and omitted: retained.
- Native Playwright discovery, execution and reporting: retained.

Existing Phase 1 commands and native artifact paths remain implemented
until the corresponding Phase 2 changes are delivered and verified.

<!-- PHASE2-POC-CLOSURE -->

## Milestone 2.0.2 - Requirement verification disposition

Verification completed: 7 December 2026.

P2-REQ-078 is satisfied within the approved technical POC scope.

The focused technical experiments established the feasibility
of native Playwright browser resolution, discovery, execution,
resource management and reporting mechanisms.

P2-REQ-077 has supporting macOS and Windows POC verification
and non-interactive execution evidence.

Permanent implementation and integrated cross-platform
verification remain pending.

Actual Jenkins integration and execution verification
remain within Phase 10.

Remaining acceptance criteria identified in VERIFICATION_REPORT.md
must be carried forward into their applicable implementation
milestones.

All approved functional and non-functional requirements
remain applicable.

No requirement is removed or relaxed by this closure.
No permanent implementation completion is claimed.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## Framework-wide engineering requirements

Approved: 8 December 2026.

Decision reference: AD-089.

### NFR-ENG-001 - Engineering design and implementation compliance

All framework components must comply with the applicable
engineering standards EP-01 through EP-15 defined in
PROJECT_INSTRUCTIONS.md.

This requirement applies to all framework layers, existing
components affected by implementation changes and future
delivery phases.

### Acceptance criteria

1. Components have focused responsibilities and clear
   separation of concerns.
2. Generic framework functionality supports configuration-driven
   extension without unnecessary implementation changes.
3. Shared configuration values, types and contracts have
   authoritative definitions and are reused where applicable.
4. Component interfaces remain focused and preserve established
   behavioural contracts.
5. Dependencies follow approved architectural direction
   without circular dependencies or unnecessary coupling.
6. Implementation remains simple, cohesive, maintainable
   and independently testable.
7. Configuration and resolved execution context are protected
   from unintended mutation.
8. Native Playwright functionality and public contracts are
   reused wherever they satisfy approved requirements.
9. Unnecessary duplication, abstractions, inheritance and
   speculative functionality are avoided.
10. Applicable engineering compliance is reviewed during
    implementation and before each checkpoint commit.
11. Material compliance findings and their resolution are
    recorded in the applicable verification documentation.
12. All existing technical quality gates and source-file
    limits remain satisfied.

### Verification approach

Engineering compliance requires source-code and architectural
review supported by automated verification.

Passing automated quality gates alone does not establish
complete compliance with SOLID or the complementary
engineering principles.

Compliance is assessed against the applicable requirements
and responsibilities of each implemented component.

### Requirement disposition

Approval status: Approved.

Implementation status: Ongoing across applicable milestones.

Verification status: Component-level verification required.

This requirement supplements the existing non-functional
requirements without replacing or relaxing them.

All existing functional requirements, requirement identifiers,
approved architecture and delivery phase boundaries remain
unchanged.

<!-- PHASE2-C01-REQUIREMENT-VERIFICATION -->

## Milestone 2.1 - C01 requirement verification disposition

Verification date: 8 December 2026.

Implementation checkpoint: C01.

Verification platform: macOS.

This section records permanent implementation and
component-level verification outcomes for execution
configuration and parameter resolution.

Existing requirement definitions and identifiers remain
unchanged.

### Implemented and component-verified requirements

| Requirement | Verified implementation coverage                                              |
| ----------- | ----------------------------------------------------------------------------- |
| P2-REQ-001  | Unified Business, Brand, Product and Channel hierarchy                        |
| P2-REQ-002  | Configuration-driven supported hierarchy combinations                         |
| P2-REQ-003  | Allianz and Partnership business names                                        |
| P2-REQ-004  | PCW channel classification                                                    |
| P2-REQ-005  | Preservation of five actual channel values                                    |
| P2-REQ-006  | Independently configurable mandatory hierarchy parameters                     |
| P2-REQ-007  | Mandatory hierarchy input enforcement without default substitution            |
| P2-REQ-008  | Filtering resolved hierarchy scope using supplied optional parameters         |
| P2-REQ-009  | Unrestricted hierarchy scope for omitted optional parameters without defaults |
| P2-REQ-010  | Lower-level selection without omitted optional higher levels                  |
| P2-REQ-011  | Invalid parameter and unsupported relationship rejection                      |
| P2-REQ-012  | Unrestricted hierarchy scope when all parameters are optional and omitted     |
| P2-REQ-013  | Centralized execution configuration                                           |
| P2-REQ-040  | Existing foundation regression and quality gate preservation                  |
| P2-REQ-041  | Configurable channel group selectors                                          |
| P2-REQ-042  | PCW expansion within valid hierarchy combinations                             |
| P2-REQ-043  | Unique resolved hierarchy combinations within verified configuration          |
| P2-REQ-049  | Approved default mandatory hierarchy policies                                 |
| P2-REQ-050  | Single-value hierarchy parameter validation                                   |
| P2-REQ-051  | Whitespace normalization and canonical case-insensitive resolution            |
| P2-REQ-053  | Centrally extensible supported environment configuration                      |
| P2-REQ-055  | Execution browser input and configurable Chromium default                     |
| P2-REQ-058  | Hierarchy relationship validation, ownership and valid alternatives           |

Total: 23 requirements verified within the C01
component implementation scope.

Requirements involving actual discovery, test selection
or execution remain subject to applicable integrated
verification.

### Partially implemented requirements

| Requirement | C01 implementation                                    | Outstanding verification or implementation                      |
| ----------- | ----------------------------------------------------- | --------------------------------------------------------------- |
| P2-REQ-035  | Structured configuration and parameter diagnostics    | Runtime execution diagnostics                                   |
| P2-REQ-036  | Parameter and selected configuration validation       | Complete configuration validation and lifecycle enforcement     |
| P2-REQ-044  | Actual channels preserved in resolved combinations    | Data and reporting integration                                  |
| P2-REQ-052  | Explicit, environment and default input precedence    | Runtime input collection and environment variable binding       |
| P2-REQ-054  | Required and optional environment resolution policies | Operation-specific discovery and execution enforcement          |
| P2-REQ-056  | Execution-level browser fallback precedence           | Test-case browser override integration                          |
| P2-REQ-059  | Discovery and Execution mode resolution               | Native discovery and execution mode integration                 |
| P2-REQ-060  | Native-first component design                         | Complete native lifecycle integration                           |
| P2-REQ-061  | Typed immutable resolved parameters                   | Immutable run, worker and test contexts                         |
| P2-REQ-076  | Foundational structured framework error contract      | Runtime identity, timestamps, console, JSON and log diagnostics |
| P2-REQ-077  | Cross-platform-compatible component implementation    | Permanent Windows and integrated compatibility verification     |

Total: 11 partially implemented requirements.

These requirements remain open until their remaining
applicable implementation and verification criteria
have been satisfied.

### Approved architectural refinements

AD-090 establishes dedicated browser configuration
ownership without changing approved browser requirements.

AD-091 centralizes shared parameter resolution logic
and completes applicable channel-group diagnostic
alternatives within the C01 scope.

AD-092 establishes focused component verification files
without changing production functionality or requirements.

No additional functional requirement is introduced
by these decisions.

### Engineering and non-functional compliance

| Requirement or control                  | C01 verification result                                      |
| --------------------------------------- | ------------------------------------------------------------ |
| FN002 - Strict TypeScript compilation   | Passed                                                       |
| FN011 - ESLint and Prettier             | Passed                                                       |
| FN012 - Dependency Cruiser              | Passed                                                       |
| FN013 - Maximum 400 lines per code file | All 18 new TypeScript files compliant                        |
| NFR-ENG-001 - Engineering compliance    | Satisfactory within C01 scope                                |
| EP-01 through EP-15                     | Reviewed and accepted within applicable C01 responsibilities |
| Configuration immutability              | Component verified                                           |
| Resolved parameter immutability         | Component verified                                           |
| Architectural dependency direction      | Reviewed within C01 scope                                    |
| Circular and unresolved dependencies    | Automated verification passed                                |
| Approved dependency baseline            | No dependency changes introduced                             |
| Approved path aliases                   | Unchanged                                                    |

The identified duplication and test-file length findings
were resolved through AD-091 and AD-092.

Automated quality verification supplements the engineering
review and does not independently establish complete
engineering compliance.

NFR-ENG-001 remains applicable throughout all subsequent
implementation checkpoints and delivery phases.

### Consolidated verification results

| Verification activity            | Result        |
| -------------------------------- | ------------- |
| Implementation source files      | 12            |
| Component verification files     | 6             |
| Component tests discovered       | 94            |
| Component tests passed           | 94 of 94      |
| Foundation regression            | 9 of 9 passed |
| Total successful test executions | 103 of 103    |
| Failed tests                     | 0             |
| Skipped tests                    | 0             |
| Mandatory quality gates          | 4 of 4 passed |
| New files exceeding 400 lines    | 0             |

Detailed implementation verification evidence and
engineering findings are recorded in VERIFICATION_REPORT.md.

### Requirement status preservation

This section supersedes earlier pending implementation
statuses only for the applicable C01 component coverage.

All other approved requirements retain their existing
implementation and verification disposition.

Previously completed cross-platform foundation and
technical POC verification records remain unchanged.

P2-REQ-078 remains satisfied within the approved
technical POC scope.

The independently unverified .bat and .cmd line-ending
exceptions under P2-REQ-046 remain outstanding.

Actual Jenkins integration and execution verification
remain within Phase 10.

### Acceptance boundaries

C01 component verification does not establish complete
Phase 2 functional or cross-platform acceptance.

Permanent execution context, lifecycle integration,
native browser integration, discovery, execution planning,
artifact management and controlled finalization remain
within the approved subsequent checkpoints.

No requirement has been added, removed, relaxed or
redefined.

All historical EX-series and P2-REQ identifiers remain
unchanged.

The approved Phase 2 delivery sequence and Phase 3
through Phase 8 implementation boundaries remain unchanged.

<!-- PHASE2-ARCHITECTURAL-CORRECTION-REQUIREMENTS -->

## Phase 2 - Architectural correction requirements

Approval date: 8 December 2026.

Architectural references: AD-093 through AD-097.

Status: Approved; permanent implementation and
integrated verification pending.

### Requirement precedence

The following refinements establish the current
approved interpretation of the affected requirements.

Where an earlier requirement statement conflicts
with these refinements, this section governs.

Existing requirement identifiers, historical
verification records and completed C01 acceptance
remain unchanged.

### Execution identity and context

Architectural reference: AD-093.

Applicable requirements:

- P2-REQ-014.
- P2-REQ-038.
- P2-REQ-061.
- P2-REQ-062.
- P2-REQ-064.

Acceptance criteria:

- Distinguish discovery-time configuration context
  from execution-specific runtime identity.
- Generate a fresh identity for every independent
  execution.
- Prevent identity reuse across consecutive executions
  within persistent native Playwright sessions.
- Use the approved business-readable naming convention:

      <Brand>_<Product>_<Channel>_<LocalTimestamp>

- Use a cross-platform-safe local timestamp with
  millisecond precision.
- Maintain collision protection.
- Support omitted optional hierarchy parameters,
  channel groups and independent framework operations.
- Propagate the authoritative execution identity to
  applicable workers and test attempts.
- Preserve immutable context contracts.
- Prevent stale execution context from affecting
  subsequent executions.
- Prevent overwriting previous preserved artifacts.

P2-REQ-064 is refined to require the business-readable
run identity convention instead of the earlier
timestamp-first naming convention.

The existing uniqueness and collision protection
requirements remain applicable.

### Native execution lifecycle

Architectural reference: AD-094.

Applicable requirements:

- P2-REQ-015.
- P2-REQ-024.
- P2-REQ-025.
- P2-REQ-026.
- P2-REQ-033.
- P2-REQ-034.
- P2-REQ-036.
- P2-REQ-057.
- P2-REQ-060.
- P2-REQ-065.
- P2-REQ-066.
- P2-REQ-071.

Acceptance criteria:

- Prepare required discovery context and applicable
  data before native test registration.
- Do not depend exclusively on global setup for
  discovery initialization.
- Do not assume that global setup executes separately
  for every VS Code Run operation.
- Establish execution-specific context before
  applicable test bodies execute.
- Validate required execution parameters before
  applicable business test bodies execute.
- Persist the applicable execution plan before
  test bodies execute.
- Delegate test registration, scheduling, execution,
  retries and browser resource management to
  native Playwright.
- Preserve the approved browser precedence.
- Preserve actual native runtime browser identification.
- Preserve native terminal and VS Code discovery,
  Run and Debug compatibility.
- Perform applicable controlled finalization after
  successful and unsuccessful executions.
- Preserve original native execution outcomes.
- Report required framework finalization failures
  separately from native test failures.
- Do not report unsuccessful required finalization
  as a completely successful framework execution.

### Native artifact generation and preservation

Architectural reference: AD-094.

Applicable requirements:

- P2-REQ-032.
- P2-REQ-033.
- P2-REQ-034.
- P2-REQ-037.
- P2-REQ-039.
- P2-REQ-065.
- P2-REQ-073.
- P2-REQ-074.
- P2-REQ-075.
- P2-REQ-076.

Acceptance criteria:

- Retain native Playwright artifact generation at
  the standard configured native output locations.
- Allow applicable native reporters to complete
  artifact generation before preservation.
- Copy applicable completed native reports and
  execution artifacts during PostExecution.
- Preserve completed execution artifacts under:

      reports/<runId>/

- Preserve native artifact filenames, contents and
  applicable directory structures.
- Preserve native Playwright JSON as the authoritative
  technical execution result source.
- Preserve applicable screenshot, trace, video and
  other native execution artifacts.
- Maintain centralized artifact path resolution.
- Validate artifact sources and destinations.
- Prevent stale native artifacts from previous
  executions from entering the current preserved run.
- Preserve previous run directories and unrelated
  artifacts.
- Do not perform indiscriminate artifact cleanup.
- Report artifact preservation failures through
  the applicable structured framework error mechanism.
- Preserve original native test outcomes when
  artifact preservation fails.

P2-REQ-073 is refined to distinguish native artifact
generation locations from final run-specific
preservation locations.

The earlier requirement for direct native artifact
generation inside the final run directory is superseded.

Sequential execution artifact preservation is required
within Phase 2.

Full simultaneous independent-run isolation remains
assigned to Phase 5.

### Directory-based execution registry

Architectural reference: AD-095.

Applicable requirements:

- P2-REQ-001.
- P2-REQ-002.
- P2-REQ-013.
- P2-REQ-016.
- P2-REQ-017.
- P2-REQ-020.
- P2-REQ-025.
- P2-REQ-030.
- P2-REQ-041.
- P2-REQ-042.
- P2-REQ-043.
- P2-REQ-063.
- P2-REQ-067.

Acceptance criteria:

- Maintain a dedicated execution registry configuration.
- Associate every approved hierarchy combination
  with its applicable business test directory.
- Maintain registry paths relative to automationLayer.
- Retain hierarchy configuration as the authoritative
  source of valid business combinations.
- Validate registry entries against the approved
  hierarchy configuration.
- Cover all twenty approved hierarchy combinations.
- Reject invalid or ambiguous registry associations.
- Resolve applicable registry paths using the
  existing hierarchy parameter resolution mechanism.
- Translate applicable directory paths into native
  Playwright discovery configuration.
- Use native testDir and testMatch capabilities.
- Discover applicable spec files recursively using
  native Playwright.
- Automatically discover newly added applicable
  spec files without individual registry changes.
- Retain the approved single native Playwright project.
- Preserve independent framework test discovery
  and execution without mandatory business parameters.
- Preserve native VS Code discovery and execution.
- Do not introduce a custom file scanner, spec loader
  or test discovery engine.

The execution registry shall contain directory
locations only.

Individual spec filenames, TestCaseIds, test data
filenames and business implementation logic shall
not be maintained in the registry.

Associate business hierarchy through the explicit
registry mapping rather than through test title,
TestCaseId or arbitrary folder-name inference.

Individual business spec files shall not require
hardcoded Business, Brand, Product and Channel values.

Explicit TestCaseId metadata remains mandatory
for business tests.

### Spec-driven and Test Data-driven execution

Architectural reference: AD-096.

Applicable requirements:

- P2-REQ-015.
- P2-REQ-016.
- P2-REQ-017.
- P2-REQ-019.
- P2-REQ-021.
- P2-REQ-022.
- P2-REQ-028.
- P2-REQ-029.
- P2-REQ-031.
- P2-REQ-063.
- P2-REQ-066.
- P2-REQ-067.
- P2-REQ-069.
- P2-REQ-072.

Acceptance criteria:

- Support specDriven and dataDriven subdirectories
  within each registered business test directory.
- Register spec-driven tests using native Playwright
  test declarations.
- Register individual Test Data-driven instances
  using applicable discovery-time data records.
- Make discovery-dependent records available before
  native test registration.
- Use the same execution lifecycle for both
  execution approaches.
- Preserve explicit TestCaseId metadata.
- Preserve composite business test identity.
- Retain native Playwright technical test identity.
- Distinguish logical tests, resolved execution
  instances and retry attempts.
- Prevent unintended duplicate test registration
  and execution.
- Execute all applicable eligible tests by default.
- Support individual and multiple test selection.
- Reject unknown, ambiguous and out-of-scope
  test selections.
- Preserve applicable ineligible and unexecuted
  test instances with meaningful reasons.

The PCW channel group shall resolve to its
configured actual channel members.

No separate PCW business test directory is required.

Actual business test directories and business
implementation remain assigned to Phase 8.

Actual Data Layer integration remains assigned
to Phase 3.

### Discovery-only operation

Architectural references: AD-094, AD-095 and AD-096.

Applicable requirements:

- P2-REQ-016.
- P2-REQ-017.
- P2-REQ-023.
- P2-REQ-059.
- P2-REQ-068.
- P2-REQ-070.

Acceptance criteria:

- Use the same applicable parameter resolution
  and native discovery mechanism for Discovery
  and Execution modes.
- Produce an authoritative discovered test inventory.
- Generate applicable discovery JSON and HTML
  from the same inventory.
- Do not execute business test bodies.
- Do not perform execution-specific native report
  preservation.
- Do not generate execution-specific Excel reports.
- Support valid empty discovery with an explicit reason.
- Treat execution with no applicable executable
  tests as non-success.
- Do not present failed discovery as successful.

### Reporting Layer requirements

Architectural reference: AD-094.

The approved Phase 4 Reporting Layer requirements
remain applicable.

The PostExecution reporting sequence shall:

1. Allow applicable native reporters to complete.
2. Preserve applicable native execution artifacts.
3. Generate schema-driven Excel reports using
   native results and captured business evidence.

Native Playwright and Allure reporting shall retain
their native generation mechanisms. The framework shall
not replace or regenerate native Playwright reports.
After native Allure results are complete, the framework
may invoke the installed Allure CLI to generate HTML
from those results.

Actual Allure integration, Evidence Factory and
Excel generation remain assigned to Phase 4.

Existing Excel schema and report naming requirements
are not changed by the execution run directory
naming convention.

### Engineering and verification requirements

Architectural reference: AD-097.

Applicable requirements:

- NFR-ENG-001.
- DEL-REQ-003.
- DEL-REQ-004.
- P2-REQ-040.
- P2-REQ-077.

Acceptance criteria:

- Preserve the completed C01 baseline.
- Apply engineering principles EP-01 through EP-15.
- Retain the mandatory 400-line implementation source-file limit, excluding *.spec.ts files.
- Retain all four mandatory technical quality gates.
- Preserve existing foundation regression coverage.
- Complete remaining C02, C03 and C04 implementation
  before consolidated runtime verification.
- Retain applicable checkpoint-level static checks.
- Perform consolidated macOS verification.
- Perform consolidated Windows verification.
- Reuse previously verified native compatibility
  evidence within its original verified scope.
- Avoid unnecessary repeated verification and
  standalone technical POCs.
- Complete requirements traceability before
  Phase 2 acceptance.
- Obtain explicit project owner acceptance before
  Phase 2 merge and version publication.

### Requirements status and scope preservation

These refinements do not invalidate completed
C01 component verification.

No new dependency, path alias, replacement runner
or business-specific execution engine is approved.

Existing parameter precedence, mandatory parameter
policies, hierarchy combinations and browser
configuration requirements remain unchanged.

Phase 3 through Phase 8 delivery boundaries
remain unchanged.

All newly refined implementation acceptance criteria
remain subject to permanent implementation and
consolidated verification.

No Phase 2 acceptance is claimed by this
documentation update.

## Phase 2 - Revised browser selection and test identity requirements

Approved decisions: AD-099 and AD-100.

Status: Approved; implementation pending.

### Configurable browser selection

P2-REQ-056 is revised as follows:

- Browser selection priority shall be configurable
  within browser.config.ts.
- Supported selection sources shall be testCase,
  execution and default.
- Each supported source shall appear exactly once
  in the configured priority.
- Unknown, missing or duplicate priority sources
  shall be rejected.
- The initial priority shall be testCase, execution
  and default, in descending order.
- Test-case browser input shall be optional and may
  originate from spec metadata or test data.
- Within the execution source, explicit execution
  input shall take precedence over the BROWSER
  environment variable.
- The default browser shall originate from the
  dedicated browser configuration.
- The first available source according to the
  configured priority shall determine the browser.
- Missing browser values shall permit resolution
  through the next configured source.
- Invalid supplied browser values shall not silently
  fall back during execution.
- Invalid execution browser input shall not prevent
  logical test discovery.
- Each selected logical business test shall execute
  using one resolved browser.
- Native Playwright browser lifecycle management
  and actual runtime browser identification shall
  remain authoritative.

### Optional spec-driven TestCaseId

- TestCaseId shall be optional for spec-driven tests.
- Data-driven tests shall retain an explicit TestCaseId
  originating from test data.
- When TestCaseId is supplied, logical business identity
  shall consist of Business, Brand, Product, Channel
  and TestCaseId.
- When TestCaseId is absent, native Playwright test
  identity shall be used for internal identification
  and correlation.
- Native Playwright identity shall be retained for
  every test.
- Native test titles shall remain available for
  human-readable discovery and reporting.
- Artificial business TestCaseIds shall not be generated.
- TestCaseId shall not be inferred from test titles
  or folder names.
- Missing TestCaseId shall remain absent in applicable
  metadata and reporting artifacts.
- Business hierarchy shall continue to originate from
  the approved execution directory registry.
- Unintended duplicate logical test registration
  shall be prevented.
- Logical tests, resolved execution instances and
  execution attempts shall remain distinguishable.

### Superseded requirements

AD-099 supersedes fixed browser precedence and the
previous rejection of execution-level browser priority
over test-case browser input.

AD-100 supersedes the requirement for mandatory
TestCaseId metadata in every business test.

All unaffected Phase 2 requirements remain applicable.

### Verification

Affected component and integration tests shall be
updated and included in consolidated Phase 2
cross-platform verification.

## Repeat and retry execution requirements - AD101

### Repeat execution

- The selected Data Layer case's `executionCount` shall determine the repeat
  count for both spec-driven and data-driven tests.
- A user-supplied native Playwright `--repeat-each` value shall override the
  case count for every selected test.
- The two values shall never be multiplied.
- Remove the framework-specific `REPEAT` execution parameter.
- Case repeat counts shall be positive integers; blank workbook values map to
  the Data Layer default of 1.
- Repeated executions shall preserve the business TestCaseId,
  when supplied, and the resolved browser.
- Legitimate repeated executions shall not be rejected as
  duplicate business test identities.

### Retry execution

- Retry shall be configured globally through the existing
  Playwright configuration.
- The existing global retry default of 0 shall be retained.
- Retry shall not be exposed as a framework-specific
  execution parameter.
- Test data and spec-level retry overrides shall not be
  supported.
- Native Playwright shall manage retry scheduling, worker
  replacement and retry outcomes.

### Non-functional requirements

- The framework shall not implement a custom repeat or
  retry execution engine.
- Native Playwright shall remain responsible for execution
  scheduling and lifecycle management.
- Repeat and retry information shall be consumed from native
  execution results wherever applicable.
- Implementation shall comply with the approved Native-first,
  KISS, YAGNI and SSOT engineering principles.

### Delivery allocation

- Phase 2: Repeat parameter configuration, resolution,
  validation and native execution integration.
- Phase 3: Data-driven Repeat field and per-case precedence.
- Phase 4: Reporting of repeated executions and native
  retry outcomes.

## Approach selection and native test selection - AD-103

Status: Approved; Phase 2 C03 implementation pending.

### Approach selection requirements

- Execution Mode and Test Approach shall remain independent.
- APPROACH shall support specDriven and dataDriven.
- The centrally configured default shall be specDriven.
- Explicit input shall take precedence over environment
  input, followed by the configured default.
- Approach values shall be trimmed and matched
  case-insensitively against canonical supported values.
- Invalid, empty or multiple supplied values shall be rejected.
- Only one approach shall be selected per business run.
- Discovery and Execution modes shall use the same
  approach resolution rules.
- Native discovery shall include only the selected approach
  within the resolved business hierarchy.

### Native test selection requirements

- Execute all eligible native selected tests by default.
- Support native Playwright individual and multiple test selection.
- Preserve native grep, grep-invert, file and location filtering.
- Preserve native test listing and VS Code test selection.
- Do not introduce a custom TEST_CASE_ID parameter.
- Do not implement a custom test selection engine.
- Preserve structured TestCaseId metadata under AD-100.
- Native selection shall remain restricted to the resolved
  business hierarchy and selected approach.
- Legitimate native multiple-test matches shall be supported.
- Execution planning shall consume native selected tests.
- Zero executable tests shall remain non-successful
  in Execution mode.
- Valid empty Discovery inventories shall remain supported.

### Superseded requirements

AD-103 supersedes provisions permitting simultaneous
specDriven and dataDriven execution within one run.

P2-REQ-069 shall be interpreted according to native
Playwright selection semantics.

Do not reject legitimate multiple-test matches as ambiguous
business selections.

Retain business hierarchy validation, logical identity
validation and applicable eligibility requirements.

AD-100 and AD-101 remain applicable within the selected
test approach.

## Explicit data generation and JSON reuse - AD-104, revised by AD-107 and AD-122

Status: Generation and reuse requirements are governed by AD-107. Execution
behavior for channel-scoped preparation failures is governed by AD-122.

### Data generation requirements

- GENERATE_DATA shall support true and false independently of APPROACH.
- An explicit or environment value of true shall generate fresh JSON from the
  configured workbook.
- An explicit or environment value of false shall reuse existing generated
  JSON only and fail if it is missing or invalid.
- When GENERATE_DATA is omitted, reuse and validate existing JSON; if it is
  missing, generate it.
- An existing invalid JSON file shall fail validation rather than be silently
  replaced.
- Generated data shall be validated for compatibility with
  the requested business hierarchy. Execution Environment is not part of
  generated data context.
- A channel-scoped preparation failure during execution shall mark that
  channel's selected tests skipped with a clear reason and keep those tests
  visible in native Playwright results. Tests from channels with usable fresh
  data shall execute.
- If fresh generation was requested and failed for a channel, older JSON for
  that channel shall not be used.
- Preparation diagnostics for all selected channels shall be preserved and
  included in the existing run report.
- Channel-scoped skips alone shall not make the command fail. Actual test
  failures and fatal global configuration or setup failures shall remain
  nonzero. If no selected channel has usable data, execution shall stop and
  fail without running test bodies.
- Fatal global configuration or setup failures shall prevent execution.
- Silent regeneration of invalid existing data shall not be permitted.
- Silent fallback to previously generated data following
  failed generation shall not be permitted.
- A standalone package command shall expose generation after generator code is
  implemented.
- Approved partial data validation requirements shall
  remain applicable.
- Native Playwright shall remain responsible for test
  registration, discovery, selection and execution.
- Native CLI and VS Code discovery shall be supported.

### Delivery allocation

Phase 2 shall implement approach selection and applicable
native discovery and execution integration.

Phase 3 shall implement data generation parameter resolution,
JSON generation, existing JSON reuse, data validation and
data-driven native test registration.

Applicable functional and cross-platform verification
shall be completed within the responsible delivery phase.

All unaffected approved requirements remain applicable.

## Phase 2 — Execution Scope Isolation (AD-105)

### Business Execution and Discovery

1. The default npm test command must initiate business execution.
2. Business operations must use the configured default APPROACH
   unless an explicit supported approach is supplied.
3. Only one approach, specDriven or dataDriven, may be applicable
   to an individual business operation.
4. Business discovery and execution must include only applicable
   registry-resolved business test directories.
5. Business discovery and execution must exclude all framework
   verification and foundation test cases.
6. Business operations must enforce the applicable mandatory
   hierarchy and environment validation requirements.
7. Missing mandatory business parameters must result in validation
   failure rather than fallback to framework verification.
8. When mandatory hierarchy flags are disabled, applicable omitted
   hierarchy parameters must not restrict business selection.

### Independent Framework Verification

1. The npm run test:framework command must provide independent
   framework verification, including foundation tests.
2. The npm run test:foundation command must provide foundation-only
   verification.
3. Framework and foundation verification must exclude all
   business test cases.
4. Independent verification must not require business hierarchy
   or execution environment parameters.

### Native Playwright Compatibility

1. Execution scope isolation must be enforced during native
   Playwright discovery.
2. Unrelated tests must not be registered and subsequently skipped
   as a mechanism for scope isolation.
3. Native test filtering, file selection, retries, repeat,
   parallel execution and reporting must remain supported.
4. VS Code discovery, execution and debugging must respect
   the applicable operation scope.
5. Business tests must remain able to consume reusable framework
   infrastructure without discovering framework verification tests.

### Acceptance Criteria

- Business specDriven operations discover no dataDriven,
  framework or foundation tests.
- Business dataDriven operations discover no specDriven,
  framework or foundation tests.
- Framework verification discovers no business tests.
- Foundation verification discovers only foundation tests.
- Missing mandatory business parameters produce validation failure.
- Disabled mandatory hierarchy flags permit applicable unrestricted
  business hierarchy selection.
- Native Playwright selection and execution remain authoritative.
- Equivalent behavior is verified on macOS and Windows.

Implementation and verification remain pending under C03 and C04.

### Run Identity Naming Refinement

The execution framework must generate Run Identity prefixes
according to the following requirements:

1. Independent framework verification must use Framework.
2. Business execution must use resolved canonical hierarchy values.
3. Brand must be used as the leading value when available.
4. When Brand is omitted, the resolved Business value must be used
   as the leading value.
5. When both Business and Brand are omitted, Business must be used
   as the generic leading value.
6. Omitted Brand, Product and Channel values must be represented
   by a single ALL marker.
7. Only the first occurrence of ALL must be retained.
8. Explicitly selected Product and Channel values must remain
   in their respective hierarchy order.
9. Operation scope must determine whether the Run Identity
   represents business execution or independent framework
   verification.

The existing timestamp format, collision protection and
artifact destination requirements remain unchanged.

This refinement supersedes the previous Run Identity prefix
requirements under AD-093.

### AD107 — Native artifact preservation clarification

All applicable native execution reports, evidence and
attachments must be preserved in the run-specific artifact
directory.

Playwright's .last-run.json is operational state rather than
mandatory historical execution evidence. Its archival is
not required.

Native --last-failed functionality must remain unaffected.
Keep Playwright responsible for creating, reading and writing
the native state file. For default output paths, the framework
copies the most recently completed run's file into the new
RunId's `test-results/` directory before Playwright filters
tests. Playwright updates that file directly in the run workspace.
Do not parse or modify its contents. Respect explicit
`--last-failed-file` and `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE` overrides.
Parallel runs must not share a writable last-run file.

## AD108 - Reporting requirement refinements

The following refinements supersede conflicting earlier
reporting requirements.

| Requirement | Revised requirement                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| P2-REQ-070  | Use native Playwright discovery and listing without custom discovery reports.                                                  |
| P2-REQ-071  | Use native Playwright selection and scheduling without a persisted custom execution plan.                                      |
| P2-REQ-073  | Centrally resolve only applicable approved artifact paths.                                                                     |
| P2-REQ-074  | Use native Playwright execution results as the authoritative source of test outcomes without custom execution summary reports. |
| P2-REQ-076  | Provide structured framework errors, console diagnostics and conditional framework-errors.json persistence.                    |

P2-REQ-065, P2-REQ-067, P2-REQ-068, P2-REQ-072
and P2-REQ-075 remain applicable.

Required business metadata, eligibility and non-execution
reasons must remain available to applicable reporting
consumers without unnecessary intermediate reports.

Phase 4 Excel reporting shall include applicable framework
error details and distinguish framework failures from
ordinary native test failures.

Excel generation failures must not prevent available
framework error diagnostics from being preserved.

No replacement reporting artifacts shall be introduced
without an established requirement and approval.

### AD109 - Execution directory requirement refinement

The following requirements supersede earlier provisions requiring
a separately maintained execution directory registry.

- Automation directory paths shall be derived from resolved
  canonical business hierarchy combinations.
- The hierarchy configuration shall remain the single authoritative
  source of supported business combinations.
- Automation directories shall follow the canonical Business,
  Brand, Product, Channel and Approach directory convention.
- Directory resolution shall preserve optional hierarchy filtering
  and supported channel group expansion.
- Only the selected execution approach shall be included in
  business test discovery.
- Framework and foundation tests shall remain excluded from
  business execution.
- Directory resolution shall remain cross-platform compatible.
- Native Playwright shall retain ownership of recursive test
  discovery, filtering, selection and execution.
- No separate directory mapping configuration or arbitrary
  directory mapping override shall be required.

Existing requirements unrelated to explicit directory mapping
remain unchanged.

Implementation and verification remain pending.

### AD110 - Native test suite validation requirements

The following refinements supersede earlier requirements for
a separate framework-maintained test inventory.

- Native Playwright test objects shall remain authoritative.
- Framework-specific validation shall operate directly on
  selected native test objects.
- Business metadata and logical identity shall remain available
  through the approved metadata contracts.
- Native test identity and repeat information shall be preserved.
- Duplicate native and logical identities shall be rejected.
- Valid native repetitions shall remain supported.
- Unexpected test source or hierarchy ownership shall cause
  execution preparation failure.
- Native expectedStatus shall determine execution eligibility.
- Execution without eligible tests shall remain unsuccessful.
- Fatal global preparation failures shall prevent business test body
  execution through the approved execution fixtures. Channel-scoped failures
  follow AD-122 and skip only affected tests.
- Run context shall be published only after global setup and the preparation
  decision complete; AD-122 governs partial preparation with usable channels.
- No separate framework test inventory shall be constructed
  or persisted.

Discovery-only operations shall use native Playwright listing
without mandatory suite-wide framework validation.

Applicable registration-time validation remains required.
Full suite-level validation shall occur before execution.

Successful discovery shall not be interpreted as confirmation
that all execution preparation requirements have been satisfied.

Existing unrelated requirements remain unchanged.

Implementation and verification remain pending.

## AD111 - Generic configuration requirements

- Support zero or more hierarchy levels with configurable names, order,
  required flags, nested canonical relationships and applicable value groups.
- Derive parameter names, scope, metadata, identity and discovery paths from
  the configuration rather than fixed domain-specific fields.
- Preserve approved parameter precedence, validation, optional filtering,
  browser resolution and native execution semantics.
- Configure automation and framework discovery roots, approach directories
  and native test matching centrally.
- Configure report root, unspecified identity label and artifact destinations
  centrally. Select identity and fallback levels in the hierarchy definition
  so level changes do not require duplicate references; validate invalid roles
  and conflicting or unsafe destinations.
- Preserve existing consumer configuration behavior by default.
- Support changing hierarchy depth, names, order and required flags without
  changing framework source; corresponding consumer assets may be relocated.
- Test data discovery and schema discovery shall be configuration-driven in
  their approved future implementation phases, not implemented speculatively
  in Phase 2.
- Verify neutral consumer configurations, including reordered, removed,
  additional, renamed, single-level and zero-level hierarchies, and changed
  discovery and reporting paths, using unchanged framework source.

### Optional VS Code companion integration

Provide a separate optional graphical configuration view alongside the
native Playwright view. Derive hierarchy selectors and dependent choices,
browser, environment and approach options from existing configuration.
Hide hierarchy controls when no hierarchy is configured. Retain native
Playwright discovery, Run and Debug, approved browser precedence and one
resolved browser per logical test. Do not multiply tests through projects.

The generic framework shall work unchanged with or without the companion.
CLI and Jenkins shall not depend on it. Local selections shall not cause
unintended tracked Git changes. Integration feasibility must be verified
before companion implementation; a core change requires separate approval.

AD111 generic framework implementation and Mac/Windows verification are
complete on `feature/phase-02-execution`. Windows quality gates and 466/466
framework tests per browser passed on 2026-12-10. The owner accepted Phase 2
and it was merged into `main`; optional companion integration remains a
separate pending activity. Phase 3 scope is defined in DELIVERY_PLAN.md.

## Phase 4 - Reporting and Evidence Factory

The following requirements refine the native-first reporting boundary under
AD-121.

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PH4-01 | Configure unique execution field names and labels with explicit column order. Default labels to readable names such as Test Case Id, write standard values as left-aligned text and render `screenshot` as a relative hyperlink. Use evidence schema order. Omit evidence columns absent from the native Playwright results.json for the execution. Use the selected columns consistently across execution worksheets. |
| PH4-02 | Configure Summary section and field order. Show Browser Details only when executed cases share a browser.                                                                                                                                                                                                                                                                                                              |
| PH4-03 | Generate Summary always for applicable executions, All for two or more statuses, and Passed, Failed and Skipped only when populated.                                                                                                                                                                                                                                                                                   |
| PH4-04 | Report unmapped field name, value, affected tests and occurrence count in Missing Reporting Fields.                                                                                                                                                                                                                                                                                                                    |
| PH4-05 | Include applicable data generation, warning, error and framework diagnostic sheets, including partial preparation results.                                                                                                                                                                                                                                                                                             |
| PH4-06 | Write one workbook directly under the run directory, using the exact Run ID folder name with the .xlsx extension.                                                                                                                                                                                                                                                                                                      |
| PH4-07 | Copy screenshots from all attempts into the run's screenshots directory. Link relatively to the most recent failed attempt's screenshot when available.                                                                                                                                                                                                                                                                |
| PH4-08 | Preserve native Playwright artifacts and use the native Allure reporter. Generate Excel during PostExecution.                                                                                                                                                                                                                                                                                                          |
| PH4-09 | Generate execution workbooks for execution-triggered preparation failures. Exclude standalone generation and discovery-only operations.                                                                                                                                                                                                                                                                                |
| PH4-10 | Refresh project-root `allure-report/` HTML staging after native Allure results complete, then copy successful output into the run directory. If the CLI is unavailable or generation/archive fails, emit a console warning and persist it in `framework-logs.json`; this warning alone does not fail the run.                                                                                                          |
| PH4-11 | For each execution, generate an email-ready HTML body from an editable Reporting Layer `.md` template and store it as `email-body.html` in the RunId archive. This produces the body only; sending email is outside this requirement.                                                                                                                                                                                  |
| PH4-12 | Use one shared execution outcome summary for the Excel workbook and email body. The email consumes the same passed, failed, flaky, skipped, total-passed and pass-rate values instead of maintaining separate outcome-count logic.                                                                                                                                                                                     |
| PH4-13 | Configure email brand, status, link, surface, border and text colors in the Reporting Layer, validate configured colors, and apply them to the generated HTML body.                                                                                                                                                                                                                                                    |
| PH4-14 | Configure failed-scenario and flaky-scenario display limits independently. Each limit accepts a positive maximum count or `all`; when limited, the email shows the displayed count and total count.                                                                                                                                                                                                                    |
| PH4-15 | HTML-escape dynamic run and scenario content. Accept optional report links only with HTTP or HTTPS URLs.                                                                                                                                                                                                                                                                                                               |

AD-124 supersedes the shared project-root Allure HTML staging destination in
PH4-10. Per-run HTML staging and archive behavior remain; CLI and archive
warnings remain nonfatal and are recorded in the run diagnostics.

Implementation and verification status is maintained in the Phase 4 delivery
plan, change tracker and verification report.

The Phase 4 baseline remains closed. PH4-11 through PH4-15 are an owner-
authorized post-closure Reporting Layer extension, tracked separately in the
Phase 4 delivery plan.

## Phase 6 - Environment setup and API integration

Business integration shall support the configured environments `DEV`,
`TEST`, `UAT`, `DEMO` and `NFT`, and a registry of named application and API
endpoints, including CustomerPortal, AZSupportPortal, SAPSupportPortal,
Backdating, AGGTestTool, ActiveMQPortal, TestingAPI and BackOfficeApi.

Resolve each requested endpoint using the selected environment and applicable
Business, Brand and Product hierarchy. Resolve by Channel only when that
endpoint has channel-specific targets; otherwise use the product-level target
for its configured channels. Do not duplicate channel mappings that resolve to
the same product target.

Before tests execute, validate that each requested endpoint resolves to one
target for the selected environment and hierarchy. A missing or ambiguous
mapping shall produce a clear configuration failure. Do not silently fall
back to a different environment or hierarchy.

Associate credentials with the applicable endpoint or credential profile.
Load secret values from ignored local environment files or an approved
secrets store. Never commit credentials or expose them in console output,
framework logs, reports or test artifacts. Provide sanitized examples or
templates without secret values when needed. Phase 7 owns shared fixture
integrations, Phase 8 owns business-level test journeys, Phase 9 owns
BrowserStack integration, Phase 10 owns hierarchy-aware Playwright Test
Explorer selection, Phase 11 owns secure Jenkins credential injection, and
Phase 12 owns integrated security and cross-platform verification.

Each API operation file shall export its stable operation identifier. Each API
integration shall maintain one operation-auth configuration that imports
those identifiers and assigns an authentication pattern and API-key transport
to each operation. Environment endpoint files shall contain hierarchy-scoped
base URLs and credential profile names only. Shared API request code shall
support Basic Auth, Bearer tokens, API keys in headers or query parameters,
and Basic/Bearer plus API-key combinations. BackOffice API and Testing API
shall have separate environment credential profiles even when they share a
gateway base URL. API integrations shall own operation identifiers, routes,
methods, and request construction. Claims request templates and mappings are
implemented from the approved details supplied for Claims. For other write
operations, request plumbing exists where applicable, but body schemas are not
approved merely because a legacy project contains examples. Confirm each
contract with the owner or an authoritative current API source before adding
or changing typed request schemas and builders. Record required/optional
fields, types, allowed values, defaults, and the source of derived values.
Until then, these contracts and their live verification remain open Phase 6
work.

## Phase 7 - Fixture integrations

**PH7-01 — Shared fixture APIs.** Composed native Playwright fixtures shall be
available from `@framework/execution/fixtures` for prepared test data,
application endpoints, browser selection and reporting fields.

**PH7-02 — Data consumption.** Both specDriven and dataDriven tests shall use
the prepared channel data selected by the execution hierarchy. Case browser
and execution count settings shall follow the approved precedence rules.

**PH7-03 — Reporting field helpers.** Specs shall add reporting fields through
`attachReportingField` or `attachInTestReport`. Field names shall be typed from
the evidence schema, and all values shall be converted to strings before
native Playwright attachment.

**PH7-04 — Source checks.** ESLint shall enforce the approved business test
signature and reporting helper usage. `npx tsc --noEmit` shall validate
TypeScript types but does not enforce source-code patterns.

Verification evidence and acceptance criteria are defined in
[Phase 7 Delivery Plan](Phase07_Fixture_Integrations_Delivery_Plan.md).

## Phase 8 - Business-level tests and journeys

**PH8-01 — Owner-approved journey scope.** Each business-level test shall
trace to an owner-approved journey and identify its Business, Brand, Product,
Channel and Environment scope.

**PH8-02 — Test assets and actions.** Each approved UI journey shall identify
its POMs, page actions and test cases. API-only journeys shall identify their
API operations and request data. Implement only assets and actions supported
by supplied or owner-approved source details.

**PH8-03 — Data and expected results.** Each approved test shall define its
required test data or data source and the expected outcome to verify. Do not
invent business rules, test values or success criteria.

**PH8-04 — Integration and execution.** Business tests shall use the Phase 6
environment and API integration capabilities and remain compatible with native
Playwright selection, reporting and Phase 5 parallel-run isolation.

Verification evidence and acceptance criteria are defined in
[Phase 8 Delivery Plan](Phase08_Business_Level_Tests_and_Journeys_Delivery_Plan.md).

## Phase 9 - BrowserStack integration

**PH9-01 — Approved BrowserStack configuration.** Confirm the BrowserStack
project, account, environment and execution requirements before implementing
configuration. Do not invent account values, project names, capabilities or
secret names.

**PH9-02 — Secret handling.** Load BrowserStack credentials only from
approved secret inputs. Do not commit credentials or expose them in logs,
reports or artifacts.

**PH9-03 — Native Playwright integration.** Run approved business journeys on
BrowserStack using its supported Playwright integration while preserving
native Playwright discovery, selection, retries, repeat behavior and reporting.

**PH9-04 — Verification.** Verify BrowserStack sessions and results against
owner-approved journeys and record evidence before acceptance.

Verification evidence and acceptance criteria are defined in
[Phase 9 Delivery Plan](Phase09_BrowserStack_Integration_Delivery_Plan.md).

## Phase 10 - Playwright Test Explorer hierarchy selection

**PH10-01 — Configuration-driven hierarchy projects.** The framework shall
expose configured Business/Brand/Product/Channel combinations as selectable
native Playwright projects in VS Code Playwright Test Explorer. Available
levels and values shall come from the authoritative hierarchy configuration;
reusable framework or IDE integration code shall not hardcode consumer
businesses or hierarchy values. The project set shall adapt when supported
required hierarchy levels or configured combinations change.

**PH10-02 — Discovery without execution inputs.** VS Code test discovery and
refresh shall be able to load the main `playwright.config.ts` before a user
selects an execution project. Discovery shall not require pre-set hierarchy
environment variables, silently select a hierarchy, or start test execution.

**PH10-03 — Selected hierarchy and validation.** Selecting a project shall
provide its hierarchy values to the test run. Existing fail-fast validation
shall reject unsupported, missing, or ambiguous execution configuration before
tests run, without falling back to another environment or hierarchy.

**PH10-04 — Execution compatibility.** Command-line execution and custom test
location execution shall continue to support the same configured hierarchy
values and validation rules. Project discovery and selection shall use native
Playwright capabilities and shall not require an unapproved dependency or
path alias.

Verification evidence and acceptance criteria are defined in
[Phase 10 Delivery Plan](Phase10_Playwright_Test_Explorer_Hierarchy_Selection_Delivery_Plan.md).
