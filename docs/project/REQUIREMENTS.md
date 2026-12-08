# Framework Requirements

This document records the initial requirements baseline.
Detailed component requirements will be expanded during their delivery phases.

## Foundation

| ID    | Requirement                                 |
| ----- | ------------------------------------------- |
| FN001 | Exact runtime and dependency versions       |
| FN002 | Strict TypeScript compilation               |
| FN003 | Six centralized TypeScript path aliases     |
| FN004 | Native Playwright execution                 |
| FN005 | Chromium, Firefox and WebKit support        |
| FN006 | VS Code and terminal execution              |
| FN007 | Native test discovery                       |
| FN008 | Configurable workers and retries            |
| FN009 | Native HTML, JSON and JUnit reports         |
| FN010 | Configurable screenshots, videos and traces |
| FN011 | ESLint and Prettier                         |
| FN012 | Dependency Cruiser                          |
| FN013 | Maximum 400 lines per code file             |
| FN014 | Reproducible dependency installation        |
| FN015 | Secure repository exclusions                |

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
remain within Phase 7.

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
remain within Phase 7.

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
implementation remain assigned to Phase 6.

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
their native generation mechanisms.

The framework shall not replace or regenerate
native Playwright or Allure reports.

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
- Retain the mandatory 400-line source-file limit.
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
