# Architecture Decision Log

This is the initial consolidated decision baseline.
Detailed decisions will be expanded as each component is implemented.

| Decision                                             | Status      |
| ---------------------------------------------------- | ----------- |
| Unified greenfield framework                         | Approved    |
| Preserve existing reference repositories             | Approved    |
| Native Playwright runner                             | Approved    |
| Exact dependency versions                            | Approved    |
| Maximum 400 lines per code file                      | Approved    |
| Node.js 24.22.1 and npm 11.19.1                      | Approved    |
| NVM and repository-level .nvmrc                      | Approved    |
| NodeNext module and module resolution                | Approved    |
| ES2022 target and strict TypeScript                  | Approved    |
| CommonJS package type                                | Approved    |
| Six centralized TypeScript aliases                   | Approved    |
| tsconfig-paths 4.2.0 for ts-node aliases             | Approved    |
| Three standard Playwright browser engines            | Implemented |
| Native HTML, JSON and JUnit locations                | Approved    |
| Zero retries as initial foundation default           | Implemented |
| Configuration-driven execution hierarchy             | Approved    |
| Independently configurable mandatory parameters      | Approved    |
| Nested JSON and typed test data access               | Approved    |
| Excel reporting during PostExecution                 | Approved    |
| Native JSON as primary reporting source              | Approved    |
| Reuse and adapt EvidenceFactory                      | Approved    |
| Six mandatory Excel worksheets                       | Approved    |
| Final-attempt business values and actual retry count | Approved    |
| Multi-worker and simultaneous execution support      | Approved    |
| One feature branch per phase                         | Approved    |
| Intermediate verified commits                        | Approved    |

Detailed implementation decisions must be recorded before introducing
new architectural behavior.

<!-- PHASE1-SECURITY-BASELINE -->

## Approved Dependency Security Decisions

| ID     | Decision                                                                                | Status                   |
| ------ | --------------------------------------------------------------------------------------- | ------------------------ |
| AD-062 | Include security remediation in Phase 1.                                                | Approved                 |
| AD-063 | Standardize Excel processing on ExcelJS subject to compatibility verification.          | Approved                 |
| AD-064 | Remove xlsx after compatibility verification.                                           | Approved and implemented |
| AD-065 | Require zero critical findings and remediation or explicit acceptance of high findings. | Approved                 |
| AD-066 | Accept the revised baseline of 24 direct dependencies.                                  | Approved                 |
| AD-067 | Retain ExcelJS 3.10.0 for Phase 1.                                                      | Approved                 |
| AD-068 | Temporarily accept seven moderate package-level findings.                               | Approved                 |
| AD-069 | Reassess ExcelJS security during Phases 3 and 4.                                        | Approved                 |
| AD-070 | Retain dependency installation-script restrictions.                                     | Approved                 |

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

| ID     | Decision                                                                                                 | Status   |
| ------ | -------------------------------------------------------------------------------------------------------- | -------- |
| AD-071 | Replace cumulative ZIP delivery with GitHub-based versioned repository delivery across all eight phases. | Approved |

GitHub is the authoritative source.

Accepted commits, pull requests, version tags and
GitHub releases replace separate cumulative ZIP files.

The eight-phase implementation roadmap and explicit
phase acceptance requirements remain unchanged.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

## Full-Page Screenshot Decision

| ID     | Decision                                             | Status                             |
| ------ | ---------------------------------------------------- | ---------------------------------- |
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

| ID     | Decision                                                                                                                                                             | Status   |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| AD-073 | Use Git tags for accepted baselines without mandatory intermediate GitHub releases. Simplify routine Git verification and retain permanent repository documentation. | Approved |
| AD-074 | Replace LV with Allianz as the Business name in the unified framework.                                                                                               | Approved |
| AD-075 | Replace FERRY with Partnership as the Business name in the unified framework.                                                                                        | Approved |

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

### Phase 2 approved decision register

Approval date: 2026-12-07.

All 33 functional architectural decisions are approved.
Implementation and technical verification remain pending.
No approval of an unverified technical mechanism is implied.

#### Group A - Configuration and parameters

| ID       | Decision                     | Approved direction                                                                                                                                                                                                                                                                                                                               | Status   |
| -------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| P2-OD-01 | Default mandatory parameters | Independent Boolean flags: Business and Brand true; Product and Channel false. Standalone framework tests are exempt from business parameter requirements.                                                                                                                                                                                       | Approved |
| P2-OD-02 | Single parameter values      | One value per supplied hierarchy parameter. Reject comma-separated or multiple values. Multiple individual test selection remains supported.                                                                                                                                                                                                     | Approved |
| P2-OD-03 | Parameter normalization      | Trim whitespace, match case-insensitively and return canonical configured values.                                                                                                                                                                                                                                                                | Approved |
| P2-OD-04 | Parameter precedence         | Explicit execution input, environment variables, configuration defaults. Defaults must not satisfy mandatory hierarchy inputs.                                                                                                                                                                                                                   | Approved |
| P2-OD-05 | Environment configuration    | Central extensible environment configuration: DEV, TEST, UAT, DEMO and NFT. Adding environments must not require core framework branching.                                                                                                                                                                                                       | Approved |
| P2-OD-06 | Environment selection        | Explicit environment required for business execution and environment-dependent discovery. No default business environment. Environment-independent discovery and framework tests are exempt.                                                                                                                                                     | Approved |
| P2-OD-07 | Browser selection            | Single BROWSER input. Test-case browser override takes priority over explicit execution browser, BROWSER environment variable and configurable default Chromium. Support chromium, firefox and webkit. Resolve one browser per logical business test; preserve native Playwright execution. Exact VS Code integration requires proof of concept. | Approved |
| P2-OD-08 | Execution mode               | Explicit Discovery and Execution modes sharing parameter resolution, preparation and discovery logic.                                                                                                                                                                                                                                            | Approved |
| P2-OD-33 | PCW channel group            | Approved under AD-076. PCW expands to CTM, CNF, GoCo and MSM within the valid hierarchy. Preserve actual channels and prevent duplicate combinations.                                                                                                                                                                                            | Approved |

#### Group B - Lifecycle and context

| ID       | Decision                              | Approved direction                                                                                                                                                  | Status   |
| -------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| P2-OD-09 | Execution orchestration               | Minimal lifecycle coordination using native Playwright scheduling, execution, browser management, retries, fixtures and reporting.                                  | Approved |
| P2-OD-10 | VS Code lifecycle integration         | Preserve native discovery, individual execution, file execution and debugging. Verify supported integration mechanisms before permanent implementation.             | Approved |
| P2-OD-11 | Context representation                | Strongly typed immutable resolved run, worker and test configuration. Keep mutable runtime evidence and results separate.                                           | Approved |
| P2-OD-12 | Worker context propagation            | Serializable run context with explicit supported propagation to isolated Playwright worker processes. Avoid cross-run leakage and unnecessary secret serialization. | Approved |
| P2-OD-13 | Test hierarchy association            | Explicit typed business metadata or registration. No inference from test titles or business test ID naming conventions.                                             | Approved |
| P2-OD-14 | Run identifier                        | Readable timestamp with milliseconds and a collision-resistant suffix. One identity across execution and artifact contracts.                                        | Approved |
| P2-OD-15 | Lifecycle failure handling            | Controlled finalization after successful and unsuccessful runs. Preserve original execution outcomes. Interrupted execution receives best-effort finalization.      | Approved |
| P2-OD-16 | Context availability during discovery | Required context and discovery-dependent data must exist before business test declarations. Do not rely exclusively on globalSetup, hooks or fixtures.              | Approved |

#### Group C - Discovery and planning

| ID       | Decision                              | Approved direction                                                                                                                                                                    | Status   |
| -------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| P2-OD-17 | Discovery mechanism                   | Native Playwright discovery is authoritative. Avoid custom test scanners and parsing human-readable output where supported structured interfaces exist.                               | Approved |
| P2-OD-18 | Discovery inventory                   | Typed inventory containing business identity, native test identity, source information, resolved browser, eligibility and applicable reasons.                                         | Approved |
| P2-OD-19 | Stable test identity                  | Business, Brand, Product, Channel and TestCaseId form the logical identity. Retain native Playwright identity for technical reconciliation.                                           | Approved |
| P2-OD-20 | Logical tests and execution instances | Distinguish logical tests, resolved browser instances and retry attempts. Execute each selected logical business test on its resolved browser without unintended duplication.         | Approved |
| P2-OD-21 | Zero discovered tests                 | Execution with zero applicable or executable tests is non-success. Valid discovery-only operations may produce an empty inventory with an explicit reason.                            | Approved |
| P2-OD-22 | Test selection                        | Execute all eligible tests by default or explicitly selected individual or multiple tests. Reject unknown, ambiguous and out-of-scope selections. Prefer native Playwright selection. | Approved |
| P2-OD-23 | Discovery reports                     | Structured JSON and simple readable HTML generated from one authoritative inventory without additional dependencies.                                                                  | Approved |
| P2-OD-24 | Execution plan persistence            | Lightweight JSON execution plan derived from discovery and selection. Do not implement a custom scheduler.                                                                            | Approved |
| P2-OD-25 | Disabled and invalid tests            | Preserve selected-scope disabled, invalid and unexecuted tests with meaningful reasons. Exclude out-of-scope and unselected tests. Preserve partial data validation success.          | Approved |

#### Group D - Artifacts and error handling

| ID       | Decision                     | Approved direction                                                                                                                                                                                                                 | Status   |
| -------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| P2-OD-26 | Execution artifact directory | Central configurable reports root with unique run-specific directories. Establish path contracts in Phase 2 and complete simultaneous-run isolation in Phase 5.                                                                    | Approved |
| P2-OD-27 | Native artifact names        | Preserve results.json, results.xml, playwright-report, test-results and approved Allure and evidence artifact names under the current run directory.                                                                               | Approved |
| P2-OD-28 | Discovery artifact names     | Generate discovery.json and discovery.html for valid discovery and execution operations. Do not present failed discovery as successful.                                                                                            | Approved |
| P2-OD-29 | Execution plan artifact      | Generate execution-plan.json before execution with selected identities and resolved browsers. Reference discovery rather than duplicate its complete inventory.                                                                    | Approved |
| P2-OD-30 | Execution summary            | Establish execution-summary.json and execution-summary.html contracts and basic outcome handling in Phase 2. Complete reporting and reconciliation in Phase 4.                                                                     | Approved |
| P2-OD-31 | Artifact preservation        | Preserve previous and independent-run artifacts. Validate artifact paths. No indiscriminate cleanup. Retention policy is deferred.                                                                                                 | Approved |
| P2-OD-32 | Framework error handling     | Lightweight structured errors with run identity, timestamp, category, code, message and safe details. Console, framework-errors.json and framework-errors.log. Preserve native assertion failures and original execution outcomes. | Approved |

Total approved decisions: 33.
Outstanding functional decisions: 0.

Exact error codes, exit-code mapping, interrupted-test
classification, expected-failure handling and detailed report
schemas remain implementation refinements.

Native VS Code lifecycle integration, initialization before
test declarations, browser overrides, worker context propagation
and run-specific reporting require technical proof of concept.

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
- P2-OD-02 permits only one external channel selector.
- PCW expansion remains an internal multi-channel resolution.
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

P2-OD-33 is approved through AD-076. All 33 Phase 2 functional
architectural decisions are now approved in the consolidated
decision register above.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->

## AD-078 - Preserve framework directories across Git clones

| Attribute   | Value                                |
| ----------- | ------------------------------------ |
| Decision ID | AD-078                               |
| Date        | 2026-12-07                           |
| Status      | Approved                             |
| Phase       | Phase 2                              |
| Category    | Repository structure and portability |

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

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Phase 2 architecture approval disposition

Approval date: 7 December 2026.

- Group A: 9/9 approved.
- Group B: 8/8 approved.
- Group C: 9/9 approved.
- Group D: 7/7 approved.
- Total functional decisions: 33/33 approved.
- Outstanding functional decisions: 0.

The P2-OD identifiers remain the authoritative Phase 2 decision references.
No new AD identifiers are allocated by this documentation consolidation.

The original pending decision register has been replaced by the
approved register. Earlier historical records remain preserved.

Superseded proposals include all-optional default hierarchy parameters,
multiple hierarchy input values, all-browser default execution and
unresolved PCW approval.

Parent-child validation, test-case browser precedence, Playwright-first
implementation, simplicity and cross-platform compatibility are approved.

Exact Playwright integration mechanisms remain unverified.

This approval is not implementation completion, technical verification
or formal Phase 2 acceptance.

<!-- PHASE2-POC-CLOSURE -->

## Milestone 2.0.2 - Technical decision verification

Closure approved: 7 December 2026.

The focused technical POC supports the previously approved
Playwright-first execution architecture.

### Verified technical approach

- Preserve native Playwright discovery, execution and debugging.
- Use one execution project with one registration per logical test.
- Resolve browser selection through native fixture options.
- Preserve test-case browser override precedence.
- Keep discovery independent of execution browser selection.
- Reject invalid browser input during execution.
- Preserve native browser, context and page resource ownership.
- Preserve native reporting and artifact generation.

### Superseded technical approaches

The following experimental approaches are not retained as the
preferred implementation architecture:

- Custom browser, context and page creation replacing native
  Playwright resource ownership.
- Browser-specific project filtering that hides logical tests
  or prevents explicit test-case browser overrides.

### Closure disposition

All 12 technical verification activity groups passed.
All 25 consolidated Windows verification checks passed.

The existing 33 approved functional architectural decisions
remain unchanged.

Remaining technical acceptance criteria are carried forward
into the applicable implementation milestones.

No new AD or P2-OD identifiers are allocated by this closure.

Permanent implementation and Phase 2 acceptance remain pending.

<!-- PHASE2-SOURCE-ORGANIZATION-DECISIONS -->

## Milestone 2.0.3 - Final source organization decisions

Approval date: 8 December 2026.

All ten decisions were explicitly approved by the project owner
following the foundation review, technical POC source review,
dependency boundary review and implementation checkpoint mapping.

These decisions refine the approved Phase 2 architecture without
changing functional requirements, dependencies or delivery scope.

### AD-079 - Final source directory and file organization

Status: Approved; implementation pending.

Decision:

Adopt the permanent source organization documented in
ARCHITECTURE.md under Milestone 2.0.3.

Organize execution components by their individual responsibilities
within configLayer/execution and frameworkLayer/execution.

Rationale:

Maintain modular, independently verifiable components with clear
responsibilities and compliance with the approved source file
length limit.

The approved inventory is a planning baseline rather than a
mandatory file count.

Supersedes the earlier proposed Phase 2 source organization.

### AD-080 - Separation of configuration and runtime type ownership

Status: Approved; implementation pending.

Decision:

Maintain separate type ownership for configuration, parameters,
execution context, discovery and execution planning.

Configuration contracts must remain independent of runtime
implementation components.

Shared types must be imported rather than independently redefined.

Rationale:

Prevent duplicated contracts, reverse dependencies and unnecessary
coupling between execution components.

### AD-081 - Dedicated native Playwright fixture components

Status: Approved; implementation pending.

Decision:

Introduce frameworkLayer/execution/fixtures for reusable native
Playwright fixture extensions.

Use native browserName fixture options and applicable automatic
worker-level validation.

Preserve native browser, context and page lifecycle management.

Rationale:

Separate native fixture integration from configuration resolution,
execution context and lifecycle coordination.

Do not introduce custom browser, context or page managers.

### AD-082 - Dedicated native reporter integration components

Status: Approved; implementation pending.

Decision:

Introduce frameworkLayer/execution/reporters for native Playwright
reporter integration.

The execution reporter must remain a lightweight adapter that
delegates processing to responsible execution components.

Preserve native HTML, JSON and JUnit reporting.

Rationale:

Separate native reporter integration from discovery, planning,
execution outcome processing and finalization responsibilities.

Complete EvidenceFactory reporting remains within Phase 4.

### AD-083 - Discovery-time initialization separate from global setup

Status: Approved; implementation pending.

Decision:

Introduce a dedicated initialize-execution component for
discovery-time initialization.

Do not rely exclusively on native global setup for configuration,
context or resources required before test declarations.

Retain applicable native global setup and automatic worker-level
validation for execution.

Rationale:

Support native terminal and VS Code discovery and execution
without introducing a replacement runner or scheduler.

Exact initialization and process propagation mechanisms remain
subject to permanent implementation verification.

### AD-084 - Separation of lifecycle coordination and reporter integration

Status: Approved; implementation pending.

Decision:

Maintain lifecycle coordination independently of native reporter
implementation details.

Native reporter callbacks may delegate applicable discovery,
planning, outcome processing and finalization activities.

Reporter callbacks alone must not be assumed to enforce test
selection or pre-execution planning requirements.

Rationale:

Preserve clear component ownership and native execution outcomes.

Invalid selections must prevent execution, and the complete
applicable execution plan must be persisted before test bodies
execute.

Exact native integration mechanisms remain subject to permanent
implementation verification.

### AD-085 - Preservation of three-browser foundation verification

Status: Approved; implementation pending.

Decision:

Preserve the existing three foundation scenarios across Chromium,
Firefox and WebKit during the transition to a single native
Playwright execution project.

Explicitly register the foundation verification scenarios using
reusable native browser-specific test types.

Preserve all nine foundation test executions.

Rationale:

Maintain existing cross-browser regression coverage without
duplicating logical business test registrations.

Standalone framework verification remains exempt from mandatory
business hierarchy and environment requirements.

### AD-086 - Internal execution component dependency boundaries

Status: Approved; implementation pending.

Decision:

Adopt the layer and internal execution component dependency
boundaries documented in ARCHITECTURE.md.

Lower-level components must not depend on lifecycle coordination
or reporter adapters.

Keep configuration independent of runtime implementation and
generic framework components independent of business tests.

Prevent circular dependencies, including type-only dependencies.

Rationale:

Maintain clear architectural direction, modularity and independent
component verification.

The existing dependency verification gate remains mandatory.
Detailed boundary compliance must be reviewed during implementation.

### AD-087 - Component-oriented automated verification organization

Status: Approved; implementation pending.

Decision:

Organize permanent Phase 2 automated verification under
frameworkTests/execution according to component responsibility.

Preserve existing foundation verification.

Introduce supporting verification configurations and files only
where necessary.

Intentional failure verification scenarios must not cause routine
framework verification to fail.

Rationale:

Maintain traceable component-level regression coverage and
integrated native execution verification.

Preserve all four approved quality gates.

### AD-088 - Permanent source allocation across C01-C04

Status: Approved; implementation pending.

Decision:

Allocate permanent implementation and automated verification
according to the approved checkpoint mapping in ARCHITECTURE.md.

- C01: Execution configuration and parameter resolution.
- C02: Execution context, lifecycle and native fixture integration.
- C03: Discovery, selection, planning and reporter integration.
- C04: Integrated verification and Phase 2 acceptance.

Each checkpoint must be implemented and verified before its
corresponding commit and progression to the next checkpoint.

Rationale:

Maintain incremental, independently verifiable implementation
without changing the approved delivery sequence.

C02 establishes the lifecycle foundation. Complete discovery and
planning coordination is introduced in C03.

### Approval boundaries

AD-079 through AD-088 are architectural approvals, not permanent
implementation acceptance.

No new functional requirements, dependencies, dependency upgrades,
path aliases or future-phase scope changes are introduced.

The existing approved Phase 2 functional decisions and verified
native integration principles remain applicable.

Phase 3 through Phase 8 delivery boundaries remain unchanged.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## AD-089 - Framework-wide engineering standards

Decision date: 8 December 2026.

Status: Approved.

### Context

The existing framework architecture incorporates several
engineering principles through configuration-driven design,
component responsibilities, dependency boundaries,
immutability and native Playwright integration.

During C01 configuration implementation, the need for
consistent application of SOLID and complementary
engineering principles across all framework layers
was identified.

The existing configuration type definitions also
identified an opportunity to improve shared contract
ownership and avoid unnecessary duplication.

### Approved decision

Formally adopt SOLID and complementary engineering
principles as mandatory framework-wide implementation
standards.

The authoritative engineering standards EP-01 through
EP-15 are maintained in PROJECT_INSTRUCTIONS.md.

The corresponding non-functional requirement is
NFR-ENG-001 in REQUIREMENTS.md.

Their architectural application is defined in
ARCHITECTURE.md.

These standards apply to all current and future
implementation milestones and framework layers.

### Decision rationale

- Improve maintainability, extensibility and reusability.
- Establish consistent component responsibilities.
- Prevent unnecessary duplication of values and contracts.
- Preserve clear dependency boundaries.
- Reduce unnecessary coupling and implementation complexity.
- Maintain configuration-driven generic framework behaviour.
- Preserve native Playwright functionality.
- Support independent component verification.
- Prevent unnecessary abstractions and speculative design.

### Implementation implications

- Review existing configuration type definitions before
  continuing C01 configuration implementation.
- Reuse applicable native Playwright and TypeScript contracts.
- Establish authoritative ownership of shared values and types.
- Apply the engineering standards during all subsequent
  implementation batches.
- Review applicable compliance before checkpoint commits.
- Record material findings and their resolution.
- Retain all existing technical quality gates.

### Architectural boundaries

This decision supplements AD-080 and AD-086.

It does not supersede the approved source organization
or implementation checkpoint allocations.

No additional dependencies, framework layers, mandatory
design patterns, replacement execution mechanisms or
functional scope changes are approved by this decision.

Existing phase acceptance and approval requirements
remain unchanged.

### Verification disposition

Engineering standards: Approved.

Documentation adoption: Completed and verified.

Implementation compliance: Requires component-level review.

Automated quality gates support but do not replace
engineering and architectural compliance review.

No implementation compliance is claimed solely through
approval of this decision.

<!-- PHASE2-C01-ARCHITECTURAL-REFINEMENTS -->

## AD-090 - Dedicated browser configuration

Approval date: 8 December 2026.

Status: Approved, implemented and component verified.

Implementation checkpoint: C01.

### Context

Browser-related configuration requires a focused ownership
boundary independent of general execution policies.

Future browser-related settings must not unnecessarily
increase the responsibilities of execution.config.ts.

### Decision

Introduce:

    configLayer/execution/browser.config.ts

Maintain supported browsers and the configurable default
browser within this dedicated configuration component.

Keep hierarchy, environment, browser and execution
configuration independently maintained.

Compose applicable configuration components within
the consuming parameter resolver rather than aggregating
them within execution.config.ts.

Reuse the applicable native Playwright browser-name type.

Derive supported browser values from the authoritative
browser configuration.

### Engineering alignment

- EP-01 - Single Responsibility Principle.
- EP-02 - Open/Closed Principle.
- EP-07 - Single Source of Truth.
- EP-10 - Separation of Concerns.
- EP-13 - High Cohesion.
- EP-15 - Native-first integration.

### Implementation and verification

The dedicated browser configuration and browser resolver
have been implemented.

All 22 browser resolver tests passed.

The consolidated parameter resolver consumes the
independently maintained configuration components.

### Scope boundaries

Browser version pinning, distribution channels and
additional browser launch policies are not introduced.

Test-case browser overrides and actual runtime browser
identification remain within subsequent native execution
integration.

No new dependency or functional requirement is introduced.

---

## AD-091 - Shared parameter resolution utilities

Approval date: 8 December 2026.

Status: Approved, implemented and component verified.

Implementation checkpoint: C01.

### Context

The C01 engineering review identified duplicated input
precedence, parameter source attribution, normalization
and canonical value resolution across parameter resolvers.

The review also identified incomplete channel-group
alternatives in hierarchy relationship diagnostics.

### Decision

Introduce:

    frameworkLayer/execution/parameters/parameter-utils.ts

Centralize common parameter input precedence and canonical
value resolution in focused reusable functions.

Preserve explicit input, environment input and configured
fallback precedence.

Preserve supplied empty and whitespace-only inputs so
domain-specific validation can reject invalid values.

Keep mandatory parameter policies and domain-specific
validation within their responsible resolver components.

Include applicable configured channel groups in hierarchy
relationship diagnostics.

A channel group is an applicable alternative when at least
one configured group member belongs to the current
hierarchy scope.

Exclude groups without applicable members from scoped
diagnostic alternatives.

Reject groups without any configured actual channel members.

### Engineering alignment

- EP-01 - Single Responsibility Principle.
- EP-06 - Don't Repeat Yourself.
- EP-07 - Single Source of Truth.
- EP-08 - Keep It Simple.
- EP-10 - Separation of Concerns.
- EP-13 - High Cohesion.
- EP-14 - Immutability.

### Implementation and verification

The shared utilities are consumed by the hierarchy,
environment, browser and consolidated parameter resolvers.

Six focused shared utility tests and three additional
channel-group diagnostic tests were introduced.

All nine additional tests passed.

The original 85 component tests continue to pass.

The identified engineering findings are resolved
within the C01 implementation scope.

### Scope boundaries

No generic utility framework, additional dependency
or speculative parameter abstraction is introduced.

The approved parameter precedence and hierarchy
resolution requirements remain unchanged.

---

## AD-092 - Focused component test organization

Approval date: 8 December 2026.

Status: Approved, implemented and component verified.

Implementation checkpoint: C01.

### Context

The additional AD-091 verification scenarios increased
two existing component test files beyond the mandatory
400-line source-file limit.

The affected files were:

- hierarchy-resolver.spec.ts: 435 lines.
- parameter-resolver.spec.ts: 431 lines.

Compressing otherwise readable tests solely to satisfy
the line limit would reduce maintainability.

### Decision

Introduce two focused component verification files:

    frameworkTests/execution/parameters/
        hierarchy-diagnostics.spec.ts
        parameter-utils.spec.ts

Move the three additional channel-group diagnostic tests
into hierarchy-diagnostics.spec.ts.

Move the six shared parameter utility tests into
parameter-utils.spec.ts.

Preserve existing test scenarios, assertions and
component verification coverage.

Retain small local test setup where appropriate rather
than introducing unnecessary shared test infrastructure.

### Engineering alignment

- EP-01 - Single Responsibility Principle.
- EP-08 - Keep It Simple.
- EP-09 - You Aren't Gonna Need It.
- EP-10 - Separation of Concerns.
- EP-12 - Loose Coupling.
- EP-13 - High Cohesion.

### Final C01 component verification inventory

| Test file                     | Logical tests |
| ----------------------------- | ------------: |
| browser-resolver.spec.ts      |            22 |
| environment-resolver.spec.ts  |            20 |
| hierarchy-resolver.spec.ts    |            21 |
| hierarchy-diagnostics.spec.ts |             3 |
| parameter-resolver.spec.ts    |            22 |
| parameter-utils.spec.ts       |             6 |
| Total                         |            94 |

### Implementation and verification

Both test extractions have been completed.

All six component test files comply with the
mandatory 400-line limit.

All 94 component tests passed.

All nine existing foundation test executions passed.

All four mandatory quality gates passed.

No production functionality was changed by this decision.

---

## C01 architectural decision consolidation

AD-090, AD-091 and AD-092 supplement AD-079, AD-080,
AD-086, AD-087, AD-088 and AD-089 where applicable.

The final C01 implementation inventory contains:

- Twelve implementation source files.
- Six component verification files.
- Eighteen new TypeScript files in total.
- Ninety-four logical component tests.

The consolidated macOS verification completed successfully
on 8 December 2026.

Total successful test executions: 103 of 103.

All applicable engineering principles EP-01 through EP-15
were reviewed and accepted within the C01 scope.

No functional requirements, approved dependencies,
path aliases or delivery checkpoint allocations are changed.

The C02, C03 and C04 implementation boundaries remain
unchanged.

Phase 3 through Phase 8 delivery boundaries remain unchanged.

Permanent Windows verification and integrated Phase 2
acceptance remain outstanding.

<!-- PHASE2-ARCHITECTURAL-CORRECTIONS -->

## AD-093 - Execution identity and run directory naming

Approval date: 8 December 2026.

Status: Approved; implementation and verification pending.

Implementation checkpoint: C02.

### Context

Configuration loading and actual test execution have
different lifecycle boundaries.

A persistent native Playwright session may initiate
multiple independent executions.

A configuration-session identity must not be reused
as the identity of subsequent independent executions.

### Decision

Maintain a clear distinction between discovery-time
configuration context and execution-specific identity.

Generate a fresh execution identity for each independent
execution, including repeated VS Code Run operations.

Use the following business-readable run naming convention:

    <Brand>_<Product>_<Channel>_<LocalTimestamp>

Use a cross-platform-safe local timestamp with
millisecond precision.

Maintain collision protection and prevent overwriting
previous execution artifacts.

Support omitted optional hierarchy parameters,
channel groups and independent framework operations.

Use one authoritative execution identity across
runtime context, diagnostics and preserved artifacts.

Keep run, worker and test context contracts typed
and immutable.

### Supersession

Refines P2-OD-14 and P2-REQ-064.

The previous timestamp-first naming convention is
superseded by the business-readable naming convention.

The existing uniqueness, collision protection and
context isolation requirements remain applicable.

### Implementation boundaries

The precise timestamp representation, optional parameter
labels and collision handling mechanism shall be finalized
during implementation.

No additional dependency or custom execution runner
is introduced.

---

## AD-094 - Simplified native execution lifecycle and artifact preservation

Approval date: 8 December 2026.

Status: Approved; implementation and verification pending.

Implementation checkpoints: C02, C03 and C04.

### Context

The initial C02 implementation attempted to establish
run-specific native artifact destinations during
configuration initialization.

Native lifecycle review identified differences between
terminal execution and persistent VS Code sessions.

Native reporter construction, output directory cleanup,
global setup and individual execution boundaries do not
occur identically across these entry points.

Targeted diagnostic verification demonstrated the
feasibility of preserving completed native artifacts
during reporter-based finalization.

### Decision

Retain native Playwright ownership of:

- Test discovery and registration.
- Test execution and worker scheduling.
- Browser, context and page lifecycle.
- Retry and failure handling.
- Native reporting and evidence generation.

Prepare discovery-dependent configuration and data
before native test registration.

Do not depend exclusively on native global setup
for discovery or per-execution identity ownership.

Use supported native lifecycle integration points
for framework execution coordination.

Establish the execution-specific context before
applicable test bodies execute.

Preserve native report generation at the standard
configured native artifact locations.

During PostExecution, copy applicable completed native
reports and execution artifacts into:

    reports/<runId>/

Preserve native artifact names, contents and applicable
directory structures.

Do not regenerate native Playwright reports.

Perform preservation after applicable native reporters
have completed artifact generation.

Retain previous preserved runs and unrelated artifacts.

Prevent stale artifacts from previous executions from
being incorrectly associated with the current execution.

Preserve original native test outcomes when framework
finalization encounters an error.

Required finalization failures must remain visible
and must not produce a misleading successful result.

Discovery-only operations shall not execute test bodies
or perform execution-specific report preservation
and Excel generation.

Applicable discovery reports and diagnostics remain
supported during discovery-only operations.

### Reporting Layer boundary

Phase 4 shall integrate native Allure reporting and
schema-driven Excel generation during PostExecution.

Native Playwright JSON results remain authoritative
for native execution outcomes.

Excel generation shall consume applicable native
results and captured business evidence.

Do not introduce a replacement reporting engine for
native Playwright or Allure reports.

### Supersession

Refines P2-OD-14, P2-OD-15, P2-OD-26, P2-OD-27,
P2-OD-31 and their corresponding requirements.

Refines AD-082, AD-083 and AD-084 where applicable.

The requirement to generate native artifacts directly
inside the final run-specific preservation directory
is superseded by native generation followed by
PostExecution preservation.

Existing discovery, execution planning, artifact
integrity and structured error requirements remain
applicable.

### Implementation boundaries

Phase 2 establishes sequential execution preservation
and the applicable native lifecycle integration.

Full simultaneous independent-run isolation remains
assigned to Phase 5.

Permanent implementation and integrated acceptance
remain outstanding.

---

## AD-095 - Directory-based business execution registry

Approval date: 8 December 2026.

Status: Approved; implementation and verification pending.

Implementation checkpoint: C03.

### Decision

Introduce the following dedicated configuration file:

    configLayer/execution/execution-registry.config.ts

The execution registry shall associate each approved
Business, Brand, Product and Channel combination with
its applicable business test directory.

Registry paths shall be relative to automationLayer.

The registry shall contain directory paths only.

Do not maintain individual spec filenames, TestCaseIds,
test data filenames or business implementation logic
within the execution registry.

Retain hierarchy.config.ts as the authoritative source
of valid business hierarchy combinations.

Validate execution registry entries against the
authoritative hierarchy configuration.

Support all twenty approved hierarchy combinations:

- Allianz / AZO / Motor: DJ, CTM, CNF, GoCo, MSM.
- Allianz / AZO / Home: DJ, CTM, CNF, GoCo, MSM.
- Allianz / BRI / Motor: DJ, CTM, CNF, GoCo, MSM.
- Partnership / AUDI / Motor / DJ.
- Partnership / CUPRA / Motor / DJ.
- Partnership / SEAT / Motor / DJ.
- Partnership / SKODA / Motor / DJ.
- Partnership / VW / Motor / DJ.

Use the existing hierarchy resolver to determine
applicable combinations.

Resolve the corresponding registry directory paths.

Translate the resolved paths into native Playwright
testDir and testMatch configuration.

Native Playwright shall recursively discover applicable
spec files and their registered individual tests.

Adding a spec file within an applicable registered
directory shall not require a registry modification.

Retain the approved single native Playwright project.

Do not introduce a custom file scanner, spec loader,
test discovery engine or replacement runner.

Preserve independent framework test discovery and
execution without mandatory business parameters.

Retain native terminal and VS Code compatibility.

### Test identity

Associate business hierarchy through the explicit
execution registry mapping.

Do not infer business hierarchy from test titles,
TestCaseId naming conventions or arbitrary folder names.

Do not require hardcoded business hierarchy values
within individual business spec files.

Retain explicit TestCaseId metadata and the approved
composite logical business test identity.

Reject ambiguous business identity associations.

### Supersession

Supplements P2-OD-13, P2-OD-17, P2-OD-18,
P2-OD-19 and P2-OD-22.

Extends AD-079, AD-080 and AD-088 to include
execution registry configuration and integration.

The approved hierarchy combinations and parameter
resolution rules remain unchanged.

### Implementation boundaries

Actual business test directories and business
implementation remain assigned to Phase 6.

Do not create unnecessary empty directory structures
solely to represent the complete registry.

Registered but unimplemented business locations
must not produce misleading successful executions.

---

## AD-096 - Spec-driven and Test Data-driven execution organization

Approval date: 8 December 2026.

Status: Approved; implementation and verification pending.

Implementation checkpoint: C03.

### Decision

Organize each registered business test directory
using the following standard subdirectories:

    automationLayer/
        <Business>/
            <Brand>/
                <Product>/
                    <Channel>/
                        specDriven/
                        dataDriven/

The execution registry shall reference the parent
business test directory.

Spec-driven tests shall contain explicit native
Playwright test declarations.

Test Data-driven tests shall register individual
native Playwright tests using applicable data records.

Discovery-dependent records shall be available
before native test registration.

Both execution approaches shall use the same
framework execution context, discovery inventory,
selection, planning and reporting lifecycle.

Use native Playwright discovery configuration to
include applicable execution approach directories.

Retain explicit logical test identity and prevent
unintended duplicate registrations or executions.

Preserve individual and multiple test selection.

Reject unknown, ambiguous and out-of-scope selections.

Retain meaningful reasons for applicable ineligible
and unexecuted tests.

### Scope boundaries

Phase 2 establishes execution organization,
discovery integration and synthetic verification.

Phase 3 implements actual Data Layer integration.

Phase 4 implements Evidence Factory and Excel reporting.

Phase 6 implements actual business specs and journeys.

The PCW channel group resolves to its configured
actual channel members.

No separate PCW business test directory is introduced.

No additional custom execution engine is introduced.

---

## AD-097 - Consolidated Phase 2 implementation and verification sequence

Approval date: 8 December 2026.

Status: Approved; implementation pending.

Applicable checkpoints: C02, C03 and C04.

### Decision

Retain the completed and verified C01 baseline.

Complete the approved architectural documentation
corrections before resuming permanent implementation.

Proceed through the remaining implementation
checkpoints in the following sequence:

1. Complete C02 corrective implementation.
2. Complete C03 discovery, planning and reporting implementation.
3. Complete C04 integrated acceptance test implementation.
4. Perform consolidated engineering and technical quality review.
5. Perform consolidated macOS runtime verification.
6. Perform consolidated Windows runtime verification.
7. Complete requirements traceability and Phase 2 acceptance.
8. Complete repository delivery and version tagging.
9. Archive relevant review evidence and clean projectReview.

Retain applicable checkpoint-level static quality gates.

Do not require repeated runtime verification after
each individual source file or implementation activity.

Do not repeat completed native Playwright compatibility
verification without a justified implementation need.

Do not perform additional standalone technical POCs
unless a genuine technical blocker requires investigation.

Reuse existing verified native compatibility evidence
within its original verified scope.

Do not interpret diagnostic verification as permanent
implementation acceptance.

Preserve the approved framework engineering standards
EP-01 through EP-15.

Prefer simple native-first implementation over
unnecessary wrappers and abstractions.

Retain the mandatory source-file length limit and
all four approved technical quality gates.

Retain the Phase 2 feature branch throughout
the remaining implementation.

### Supersession

Refines AD-088 and the previous checkpoint-level
runtime verification sequence.

The C02, C03 and C04 responsibility boundaries remain
applicable, subject to AD-093 through AD-096.

C01 closure and previous verified compatibility
results remain unchanged.

Phase 3 through Phase 8 delivery boundaries remain
unchanged.

### Acceptance boundaries

No permanent implementation or integrated verification
success is claimed through this architectural approval.

Explicit project owner Phase 2 acceptance remains
mandatory before merging and publishing v0.2.0.

---

## Phase 2 architectural correction consolidation

AD-093 through AD-097 establish the current approved
direction for the remaining Phase 2 implementation.

Where earlier architectural statements conflict with
these decisions, the applicable newer decision governs.

Historical decisions and completed verification records
are retained for traceability.

No additional dependencies, path aliases, replacement
Playwright runner or business-specific execution engine
are introduced.

Permanent corrective implementation and consolidated
cross-platform verification remain outstanding.

---

## AD-098 - Simplified documentation maintenance policy

Approval date: 8 December 2026.

Status: Approved; effective immediately.

### Decision

Maintain authoritative documentation according to
its purpose and applicable delivery milestone.

Update only documents directly affected by approved
requirements, architectural or delivery decisions.

Prioritize implementation and automated testing
during active development.

Perform consolidated documentation updates at
phase closure.

Avoid unnecessary duplication, repeated documentation
updates and administrative overhead.

### Applicability

This policy applies to Phase 2 and all subsequent
phases.

Existing functional requirements, architectural
decisions, engineering standards and acceptance
criteria remain unchanged.

Playwright Native First remains mandatory.

This decision supersedes any earlier requirement
for routine synchronization of all nine authoritative
documents after individual implementation activities.

## AD-099 - Configurable browser selection priority

Status: Approved; implementation pending.

### Decision

Extend browser.config.ts to centrally define browser
selection priority through the following supported sources:

- testCase
- execution
- default

The initial priority order, highest first, is:

    testCase
    execution
    default

The testCase source may originate from explicit spec
metadata or test data. It remains optional.

Within the execution source, explicit execution input
takes precedence over the BROWSER environment variable.

The default source originates from browser.config.ts.

### Resolution and validation

- Select the first available source according to the
  configured priority.
- Require every supported source exactly once.
- Reject unknown or duplicate priority sources.
- Continue to the next source when a value is absent.
- Reject invalid supplied browser values during execution.
- Preserve discovery when execution browser input is invalid.
- Permit the configured default to have higher priority
  when intentionally configured.
- Resolve one browser per selected logical business test.
- Preserve native Playwright browser lifecycle management.
- Preserve actual runtime browser identification.

Use one authoritative browser resolution mechanism for
spec-driven and data-driven tests.

### Superseded provisions

Supersedes the fixed browser precedence defined in
P2-OD-07, P2-REQ-056 and subsequent architectural
provisions requiring unconditional test-case precedence.

Extends AD-090 without changing dedicated browser
configuration ownership.

Previously approved native execution, browser isolation,
discovery compatibility and runtime identification
requirements remain applicable.

### Implementation impact

Targeted changes to C01 browser configuration and resolution,
C02 native browser fixtures and C03 test metadata,
discovery and planning.

Affected component tests shall be updated and included
in consolidated Phase 2 verification.

No new dependency or configuration file is required.

## AD-100 - Optional spec-driven TestCaseId and native identity fallback

Status: Approved; implementation pending.

### Decision

TestCaseId is optional for spec-driven business tests.

When TestCaseId is supplied, retain the logical identity:

    Business
    Brand
    Product
    Channel
    TestCaseId

When TestCaseId is absent, use native Playwright test
identity for internal identification and correlation.

Retain the native test title for human-readable discovery
and reporting.

Do not generate artificial business TestCaseIds.

Data-driven tests retain their explicit TestCaseId
requirement, with the identifier originating from test data.

Business hierarchy ownership remains derived from the
approved execution directory registry.

### Identity requirements

- Preserve native Playwright identity for every test.
- Distinguish logical tests, resolved execution instances
  and individual execution attempts.
- Prevent unintended duplicate logical test registration.
- Do not infer TestCaseId from test titles or folder names.
- Preserve missing TestCaseId as absent in metadata
  and applicable reporting artifacts.
- Apply the same discovery and execution lifecycle to
  spec-driven and data-driven tests.

### Superseded provisions

Partially supersedes P2-OD-19 and subsequent provisions
requiring explicit TestCaseId metadata for every
business test.

The existing five-field logical business identity remains
applicable whenever TestCaseId is supplied.

### Implementation impact

Update C03 metadata contracts, validation, logical identity,
native metadata integration, discovery inventory, test
selection, execution planning and applicable reporting.

Update affected component tests and include them in
consolidated Phase 2 verification.

## AD101 - Repeat and retry execution policy

**Status:** Approved

### Decision

Repeat and retry are independent execution concepts.

Repeat determines the number of scheduled executions of a
logical test case. Retry determines whether a failed execution
is attempted again by native Playwright.

### Repeat policy

Repeat resolution follows the fixed precedence below:

1. Test data value, applicable to data-driven test cases.
2. Execution parameter value.
3. Global default value of 1.

The following rules apply:

- Repeat must be a positive integer.
- An omitted value falls back to the next precedence level.
- Invalid supplied values must be rejected.
- Test data repeat values override execution parameter values.
- Repeat values from different sources must not be multiplied.
- Spec-level repeat overrides are not supported.
- Repetition must preserve the business TestCaseId, when supplied.
- Repetition must preserve the resolved browser.
- Native Playwright remains responsible for execution scheduling.

### Retry policy

- Retry is defined globally in the Playwright configuration.
- The existing global default of 0 is retained.
- No framework-specific retry execution parameter is introduced.
- Test data and spec-level retry overrides are not supported.
- Native Playwright manages retries, worker replacement and
  retry outcomes.
- The framework must not implement custom retry logic.

### Implementation allocation

- Phase 2: Repeat execution parameter, default configuration,
  validation, resolution and native execution integration.
- Phase 3: Data-driven Repeat field, per-case precedence and
  native registration integration.
- Phase 4: Reporting of repeated executions and native retry
  outcomes.

### Architectural constraints

- Preserve native Playwright execution behaviour.
- Do not introduce a custom repeat or retry execution engine.
- Do not introduce unnecessary native execution instance contracts.
- Consume native repeat and retry information where required.
- Do not incorrectly classify legitimate repetitions as duplicate
  business test identities.
- Prevent multiplication of execution-level and data-driven
  repeat values.

### Rationale

This decision preserves Native-first, KISS, YAGNI and separation
of concerns while supporting business-specific execution frequency.

## AD-102 - Test specification file length exemption

Status: Approved

Date: 2026-12-09

### Context

The original engineering policy imposed a maximum
400-line limit on all code files.

During C03 implementation, additional Repeat parameter
verification increased the size of existing component
test specifications.

Splitting related verification scenarios solely to
satisfy a fixed line limit introduces unnecessary
file fragmentation.

### Decision

Retain the mandatory 400-line limit for implementation
source files, including comments and blank lines.

Test specification files (*.spec.ts) are exempt from
the mandatory 400-line limit.

Test specifications must continue to follow the
approved engineering principles EP-01 through EP-15,
including readability, maintainability, high cohesion
and separation of concerns.

Organize test specifications according to functional
responsibility and verification scope rather than
an arbitrary file length.

### Superseded provisions

This decision revises the original engineering
source-file length policy and requirement FN013.

The mandatory test specification length restriction
associated with AD-092 is superseded.

Previously implemented focused test organization
under AD-092 remains valid.

Historical implementation and verification records
remain unchanged.

### Implementation implications

- Retain the 400-line limit for implementation source files.
- Exclude *.spec.ts files from mandatory line-count checks.
- Retain the existing generated lockfile exemption.
- Preserve all four mandatory technical quality gates.
- Do not reorganize existing tests solely because of
  this policy revision.
- Do not introduce unnecessary test files solely to
  satisfy implementation source-file length restrictions.

### Verification

Apply the revised file-length policy to subsequent
engineering reviews and consolidated verification.

This decision applies across all framework phases.

## AD-103 - Single test approach and native Playwright selection

Status: Approved; implementation pending.

Date: 2026-12-09

### Approach selection

Execution Mode and Test Approach are independent concepts.

Introduce APPROACH as the execution parameter for selecting
the applicable business test approach.

Supported canonical values:

- specDriven
- dataDriven

The centrally configured default shall be specDriven.

Apply the existing parameter precedence:

1. Explicit execution input.
2. Environment variable.
3. Configured default.

Apply whitespace normalization and case-insensitive
matching against the supported canonical values.

Reject invalid, empty or multiple supplied approach values.

Only one approach shall be selected per business execution.

Apply the same approach resolution to Discovery mode.

The execution registry shall continue to reference parent
business directories.

Native Playwright discovery configuration shall include
only the selected approach directory within each applicable
registered business directory.

Both approaches shall retain the common execution lifecycle,
context, planning and reporting architecture.

### Native Playwright test selection

Native Playwright shall remain authoritative for individual
and multiple test selection.

Preserve applicable native capabilities, including:

- Test title and tag filtering through --grep.
- Test exclusion through --grep-invert.
- Native spec file and location selection.
- Native test listing through --list.
- Native VS Code individual test selection and debugging.

Do not introduce a custom TEST_CASE_ID execution parameter.

Do not implement a custom test selection engine or duplicate
native Playwright filtering functionality.

Native selection shall operate within the resolved business
hierarchy and selected approach.

Native regular expression matching may legitimately select
multiple tests.

Retain structured TestCaseId metadata in accordance with
AD-100, independently of native selection.

Business identity validation shall remain separate from
native test selection.

Execution with no applicable executable tests shall remain
non-successful.

Valid empty discovery shall remain supported.

Execution planning shall consume native selected tests
without implementing an alternative scheduler.

### Superseded provisions

Supersede provisions permitting simultaneous specDriven
and dataDriven execution within the same run.

Supersede framework-specific selection validation where
it would duplicate native Playwright filtering or reject
legitimate native multiple-test matches.

Retain business hierarchy validation, approach validation,
logical identity validation and eligibility handling.

AD-101 Repeat and Retry policies remain applicable within
the selected approach.

### Implementation impact

Update Phase 2 C03 configuration, parameter resolution,
context propagation, directory resolution, native discovery,
execution planning and applicable automated verification.

No new dependency or custom execution engine is required.

## AD-104 - Explicit data generation and generated JSON reuse

Status: Superseded in part by AD-107.

Date: 2026-12-09

### Decision

Separate test data generation from data-driven test execution.

Introduce GENERATE_DATA as the data generation parameter.

Supported values:

- false: reuse existing generated JSON data.
- true: generate fresh JSON data before native test discovery.

The centrally configured default shall be false.

GENERATE_DATA shall apply to the dataDriven approach.

### Existing generated data

When GENERATE_DATA is false:

- Use existing generated JSON data.
- Validate the required data structure and compatibility.
- Reject missing or invalid required JSON data.
- Reject incompatible hierarchy or environment data.
- Do not silently regenerate data.

### Fresh data generation

When GENERATE_DATA is true:

- Generate fresh JSON data for the applicable scope.
- Validate generated data before native test registration.
- Make discovery-dependent data available before discovery.
- Prevent execution when required generation fails.
- Do not silently fall back to previously generated data.

Reject GENERATE_DATA=true when the selected approach
is specDriven.

Retain the approved partial data validation policy where
applicable.

## AD-107 - Approach-independent data preparation policy

Status: Approved for generation and reuse policy; its execution fail-fast rule
is superseded by AD-122. It supersedes the GENERATE_DATA default and approach
restriction in AD-104.

Date: 2026-12-11

### Decision

Data preparation is independent of the selected test approach. GENERATE_DATA
may be used with specDriven or dataDriven execution and may also be invoked as
a standalone package command once the generator is implemented.

Apply the established parameter precedence: explicit execution input, then
the GENERATE_DATA environment variable, then the configured default policy.
Explicit and environment values accept only true or false.

- GENERATE_DATA=true means generate fresh JSON from the configured workbook.
- GENERATE_DATA=false means reuse an existing JSON file only and fail when it
  is missing or invalid.
- When GENERATE_DATA is omitted, reuse and validate the applicable JSON when
  present; generate it only when it is missing.

An existing but invalid JSON file shall fail validation and shall not be
silently replaced. If generation is requested or required because the JSON is
missing, a generation failure shall never fall back to older JSON. During
execution, channel-scoped failures follow AD-122; global failures and
standalone generation retain fail-fast behavior.

Expose standalone generation through a package command as part of generator
delivery. Do not add a command until it points to implemented generator code.

### Native Playwright integration

Generated JSON data shall supply applicable data-driven
test records.

Native Playwright shall remain responsible for test
registration, discovery, filtering, scheduling, execution,
Repeat, Retry and native outcomes.

Do not introduce a custom data-driven execution engine.

Data preparation must support native CLI and VS Code
discovery requirements.

### Implementation allocation

Phase 2 shall establish approach selection and the
applicable native discovery and execution architecture.

Phase 3 shall implement:

- GENERATE_DATA configuration and parameter resolution.
- JSON data generation.
- Existing generated JSON reuse.
- Data compatibility and schema validation.
- Discovery-time data availability.
- Data-driven native test registration.
- Applicable automated and cross-platform verification.

Phase 4 shall consume applicable execution data and
native outcomes for evidence reporting.

Phase 5 shall address simultaneous execution and
worker-specific resource isolation.

Phase 6 shall implement actual business test journeys.

No Phase 3 data generation implementation is required
during Phase 2.

## AD-105 — Business and Framework Execution Scope Isolation

- Date: 2026-12-09
- Status: Approved
- Phase: Phase 2 — Execution Layer
- Checkpoint: C03

### Context

Business execution and independent framework verification serve
different purposes and require different discovery scopes and
parameter validation policies.

The absence of business hierarchy parameters must not implicitly
convert a business execution into framework verification.

### Approved Decision

1. The default npm test command is reserved for business execution.
2. Business execution uses the selected APPROACH, with specDriven
   remaining the configured default.
3. Only one business approach is applicable to an individual
   business discovery or execution operation.
4. Business discovery and execution must exclude all framework
   verification and foundation test cases.
5. The dedicated npm run test:framework command provides independent
   framework verification, including foundation tests.
6. The existing npm run test:foundation command remains available
   for foundation-only verification.
7. Framework and foundation verification must exclude all business
   test cases.
8. Business operations enforce the applicable mandatory hierarchy
   and environment validation requirements.
9. Independent framework and foundation verification do not require
   business hierarchy or execution environment parameters.
10. Disabling mandatory hierarchy flags must permit unrestricted
    business hierarchy selection where applicable, without changing
    the operation into framework verification.
11. Isolation must be established through native Playwright
    discovery configuration rather than registering unrelated
    tests and subsequently skipping them.
12. Native Playwright test selection, scheduling, retries, repeat,
    parallel execution, reporting and VS Code compatibility
    must remain supported.
13. Business tests may consume reusable framework infrastructure
    without including framework verification test cases.

### Approved Command Responsibilities

- npm test: business execution using the configured default approach.
- APPROACH=specDriven npm test: spec-driven business execution.
- APPROACH=dataDriven npm test: data-driven business execution.
- npm run test:framework: independent framework verification,
  including foundation tests.
- npm run test:foundation: foundation-only verification.

Business commands remain subject to applicable parameter validation.

### Architectural Constraints

- Native Playwright remains the discovery and execution authority.
- No replacement test runner or custom test selection engine.
- No duplication of authoritative configuration settings.
- No inference of operation scope solely from the presence or
  absence of business hierarchy parameters.
- Existing execution registry and centralized parameter resolution
  remain authoritative.

### Implementation Status

Approved; implementation and verification pending.

The precise native configuration mechanism, including VS Code
integration, will be established during C03 implementation.

Consolidated cross-platform runtime verification remains scheduled
after completion of the remaining Phase 2 implementation.

### Approved Implementation Structure

The following native configuration entry points and shared
configuration component are approved:

- playwright.config.ts:
  Business discovery and execution entry point.

- playwright.framework.config.ts:
  Independent framework verification entry point.

- frameworkLayer/execution/lifecycle/create-playwright-config.ts:
  Shared native Playwright configuration construction.

The existing configLayer/playwright.config.ts remains the
authoritative owner of Playwright configuration settings.

The shared configuration builder belongs to frameworkLayer
because it consumes runtime initialization, parameter resolution
and execution registry components.

An internal OperationScope contract distinguishes business
and framework operations.

OperationScope is not a user-facing execution parameter or
an additional environment variable.

Foundation verification remains a native file-filtered subset
of independent framework verification.

The two additional source files extend the approved
Milestone 2.0.3 source organization.

No additional dependencies, path aliases, custom runner or
duplicated authoritative configuration settings are introduced.

### Approved Run Identity Refinement

The Run Identity prefix derivation approved under AD-093
is refined to support explicit operation scope and optional
hierarchy parameters.

The following rules apply:

1. Independent framework verification uses the Framework prefix.
2. Business execution uses resolved canonical hierarchy values.
3. When Brand is available, the prefix starts with Brand.
4. When Brand is omitted, the prefix starts with the resolved
   Business value.
5. When both Business and Brand are omitted, the prefix starts
   with the generic Business label.
6. Omitted Brand, Product and Channel values are represented
   by ALL, which must appear only once in the hierarchy prefix.
7. Explicitly selected Product and Channel values remain present
   in their respective hierarchy order.
8. The first occurrence of ALL is retained and subsequent
   occurrences are omitted.

Approved prefix examples:

- AZO_Motor_DJ
- AZO_Motor_PCW
- AZO_Motor_ALL
- AZO_ALL
- AZO_ALL_DJ
- Allianz_ALL_Motor_DJ
- Allianz_ALL_Motor
- Allianz_ALL_DJ
- Allianz_ALL
- Partnership_ALL
- Business_ALL
- Framework

The existing local timestamp format YYYYMMDD_HHmmss_SSS,
atomic directory reservation, collision suffix handling and
artifact destination structure remain unchanged.

Operation scope, rather than the presence or absence of
hierarchy parameters, determines whether an operation is
business execution or independent framework verification.

This refinement supersedes the previous Run Identity prefix
derivation under AD-093 without changing the remaining
approved execution identity requirements.

### Approved Phase 2 context validation separation

- Status: Approved
- Date: 2026-12-09
- Context: Consolidated Phase 2 static verification identified
  context-propagation.ts exceeding the approved AD102 source
  length limit.
- Decision: Separate context validation responsibilities into
  frameworkLayer/execution/context/context-validation.ts.
- Existing context-propagation.ts remains responsible for
  serialization, deserialization, environment propagation,
  retrieval and cleanup.
- Existing consumer imports remain unchanged.
- Internal context environment variable names remain private.
- Configuration context cleanup is exposed through
  clearConfigurationContext(), complementing clearRunContext().
- Validation rules, functional requirements and native
  Playwright execution behavior remain unchanged.
- This decision extends the approved Phase 2 source inventory
  by one implementation source file.
- Verification: Pending consolidated static and runtime
  verification.

### AD107 — Native execution evidence and operational state separation

- Status: Approved
- Date: 2026-12-09
- Preserve all applicable native execution reports, evidence
  and attachments in the run-specific artifact directory.
- Playwright's .last-run.json is native operational state
  supporting the --last-failed functionality.
- Preservation of .last-run.json in historical run directories
  is not mandatory.
- Exclude .last-run.json from mandatory archived artifact
  integrity comparisons.
- Retain native ownership of the operational state file.
- The framework must not recreate, modify or manage this file.
- Retain mandatory native artifact preservation within onEnd()
  to support native execution status override when mandatory
  finalization fails.
- Historical failed-test rerun management is outside the
  currently approved scope.
- No production source changes or additional dependencies
  are required.

## AD108 - Native-first reporting simplification

Status: Approved
Date: 2026-12-09

### Decision

Remove the following redundant framework-generated artifacts:

- discovery.json
- discovery.html
- execution-plan.json
- execution-summary.json
- execution-summary.html
- framework-errors.log

Retain framework-errors.json only when framework errors
occur and persistence is possible.

Native Playwright remains authoritative for test discovery,
selection, scheduling, retries, execution outcomes and
native execution reporting.

Remove redundant reporting and planning implementations,
contracts, utilities and associated tests.

Retain only internal discovery and validation functionality
required to satisfy approved business requirements.

Preserve business identity, eligibility, non-execution
reasons, original native outcomes and framework failure
diagnostics.

Phase 4 Excel reporting shall include applicable framework
error details. Ordinary test failures shall be obtained
from native Playwright results without duplication.

Fatal global preparation failures must prevent business test
execution. Channel-scoped failures follow AD-122. Required
finalization failures must produce an unsuccessful overall command status.

Successful discovery-only operations shall not generate
custom reports or unnecessary run directories.

This decision supersedes the custom reporting portions
of P2-OD-28, P2-OD-29, P2-OD-30 and P2-OD-32.

All other applicable approved requirements remain valid.

The projectReview directory shall be empty at phase closure
after relevant verification evidence has been archived
externally and the backup verified.

### AD109 - Hierarchy-derived execution directories

**Status:** Approved
**Date:** 2026-12-09
**Phase:** Phase 2 - Execution Layer

**Decision**

Automation directory paths shall be derived directly from
canonical business hierarchy combinations and the resolved
execution approach.

The hierarchy configuration remains the single authoritative
source of supported business combinations.

The standard directory convention is:

automationLayer/<Business>/<Brand>/<Product>/<Channel>/<Approach>/

The separate explicit execution registry configuration is
no longer required.

**Rationale**

- Eliminate duplicated hierarchy information.
- Eliminate registry-to-hierarchy synchronization.
- Reduce configuration and validation complexity.
- Improve maintainability and extensibility.
- Reinforce DRY, SSOT, KISS and YAGNI principles.
- Preserve native Playwright discovery and execution.

**Implementation constraints**

- Use canonical resolved hierarchy values.
- Preserve all supported business combinations.
- Preserve optional hierarchy filtering and channel group expansion.
- Preserve specDriven and dataDriven separation.
- Preserve framework and business execution separation.
- Preserve cross-platform directory compatibility.
- Retain native Playwright recursive discovery and selection.
- Do not introduce a custom directory scanner or test runner.
- Do not introduce arbitrary directory mapping overrides.
- Do not introduce additional dependencies.

**Supersession**

This decision supersedes the explicit directory registry
configuration and mapping requirements introduced under AD097
and subsequent decisions, only where they require separately
maintained directory mappings.

All unrelated approved requirements remain unchanged.

**Implementation status:** Implemented on the previous Phase 2 baseline.
**Verification status:** Mac acceptance passed on the previous baseline;
Windows phase acceptance remains pending.

### AD110 - Native test suite validation

**Status:** Approved
**Date:** 2026-12-09
**Phase:** Phase 2 - Execution Layer

**Decision**

Native Playwright test objects and suites shall remain the
authoritative source of discovered and selected tests.

The framework shall validate native test objects directly,
without constructing or maintaining a separate test inventory.

**Rationale**

- Eliminate unnecessary intermediate representations.
- Avoid duplication of native Playwright information.
- Reduce implementation and maintenance complexity.
- Reinforce native-first, SSOT, DRY, KISS and YAGNI principles.
- Preserve essential framework-specific validation.

**Implementation constraints**

- Preserve native test identity, source and repeat information.
- Preserve explicit business metadata and logical identity.
- Preserve hierarchy ownership validation.
- Preserve browser registration validation.
- Preserve duplicate native and logical identity detection.
- Distinguish native repetitions from duplicate declarations.
- Use native expectedStatus for execution eligibility.
- Reject unexpected source ownership during preparation.
- Do not silently exclude unexpected native tests.
- Publish run context only after successful preparation.
- Preserve critical preparation failure protection.
- Do not introduce a custom inventory, execution plan or runner.

Temporary lookup maps and sets may be used exclusively for
validation without becoming persistent inventory structures.

**Discovery-only refinement**

Native discovery and listing shall not require suite-wide
framework validation.

Applicable registration-time validation remains required.

Full suite-level framework validation shall be performed
before execution of the selected native tests.

Successful discovery does not imply successful execution
preparation or complete business identity validation.

**Supersession**

This decision supersedes earlier requirements and architectural
decisions mandating a separate framework test inventory or
mandatory suite-wide validation during discovery-only operations.

All unrelated approved requirements remain unchanged.

**Implementation status:** Implemented on the previous Phase 2 baseline.
**Verification status:** Mac acceptance passed on the previous baseline;
Windows phase acceptance remains pending.

### AD111 - Generic configuration-driven framework and independent IDE integration

**Status:** Approved direction; implementation pending.
**Date:** 2026-12-10
**Phase:** Phase 2 - Execution Layer

**Decision**

Make the reusable framework domain-independent and hierarchy-agnostic.
Consumer configuration shall define zero or more ordered hierarchy levels,
nested relationships, required flags and groups. Discovery roots, approach
paths, test matching, report identity and artifact destinations shall be
centrally configurable. No separately maintained combination registry.
Allianz remains the initial consumer configuration. Preserve existing native
execution contracts and approved software prerequisites. Future data and
schema discovery shall follow the same principle within their approved phases.

**IDE integration**

Approve the direction of an optional generic VS Code companion extension
with dynamic hierarchy, browser, environment and approach selectors alongside
the official Playwright view. First verify the existing playwright.env
integration. The companion must adapt to the independently verified generic
framework without requiring changes to core source, dependencies, configuration
contracts or execution semantics. Retain native Run and Debug and avoid test
multiplication. Exact integration and persistence design remain pending
verification. Escalate any required core change or scope change for approval.

**Supersession and acceptance**

Supersede fixed hierarchy assumptions in earlier decisions, not unrelated
native execution requirements. Verify multiple neutral configurations with
unchanged reusable source, including no hierarchy. Previous AD109 and AD110
implementation and Mac acceptance are recorded in VERIFICATION_REPORT.md.
Windows acceptance passed on 2026-12-10. Earlier mandatory evidence archiving
is superseded by the owner's approved formal-record-and-cleanup policy.

**Implementation status:** Generic framework implementation is committed and
merged to `main`.
**Verification status:** Mac and Windows static/runtime verification passed.
Optional companion compatibility remains a separate pending activity.

## Phase 2 formal acceptance and Phase 3 scope baseline

**Date:** 2026-12-10

**Status:** Phase 2 accepted by the owner; Phase 3 scope defined.

Phase 2 is accepted following completion of macOS and Windows verification.
The Windows run passed all four quality gates and 466/466 framework tests on
each of Chromium, Firefox and WebKit. The Phase 2 branch is merged into `main`.
The v0.2.0 tag/release was not part of this closure request and remains
uncreated.

Phase 3 starts from `feature/phase-03-data-layer`. Its approved scope is
recorded in DELIVERY_PLAN.md and implements the approved AD-103/AD-104 Data
Layer responsibilities: configured workbook processing, `GENERATE_DATA`,
existing JSON reuse or explicit fresh generation, schema/hierarchy
validation, discovery-time data availability and native data-driven test
registration. Phase 4 reporting, Phase 5 resource isolation, Phase 6 business
journeys, Phase 7 Test Explorer hierarchy selection, Phase 8 Jenkins and
Phase 9 final validation remain outside Phase 3.

## Phase 3 and Phase 4 ExcelJS security exception

**Date:** 2026-12-10

**Status:** Approved by the project owner.

The project shall continue with the already-pinned ExcelJS 3.10.0 for Phase 3
configured workbook processing and Phase 4 Excel reporting. No dependency
change is authorized by this exception.

This is an explicit acceptance of the unresolved security risk reported by
current GitHub Advisory Database entries for ExcelJS through 4.4.0, including
CVE-2026-128340, CVE-2026-128346 and CVE-2026-128347. Those entries currently
report affected and patched versions as unknown. The installed 3.10.0 version
is within the described version ceiling, but exact package applicability has
not been established by the advisories. The local `npm audit --omit=dev`
attempt could not reach the npm registry, so it did not provide an independent
audit result.

The exception permits use of the current dependency; it does not represent
vulnerability remediation or evidence that the advisories are inapplicable.
Reassess if the dependency version changes or material new security findings
are identified.

## AD-106 - Per-case Channel precedence and validation

**Date:** 2026-12-10

**Status:** Approved by the project owner; Phase 3 implementation pending.

Each data-driven case includes a `Test Info.Channel` value. The workbook
channel worksheet supplies its initial value. The per-case value is the
effective channel and takes precedence over the execution `CHANNEL` parameter.

During data generation, validate the effective channel against the configured
hierarchy values applicable to the resolved Business, Brand, and Product.
Reject unsupported channel values with an actionable diagnostic. The workbook
drop-down list is an entry aid; runtime configuration remains authoritative.

## AD-108 - TypeScript product-schema pattern

**Date:** 2026-12-11

**Status:** Implemented; metadata conventions are documented for owner review.

Define product data schemas in TypeScript using `groups` and
`repeatedGroups`. A field mapping's property names define generated JSON keys;
its string values identify canonical workbook source paths. Repeated groups
declare their section, count field and field mappings, with nested repeated
groups where needed. `templateCount` declares how many indexed entries the
Excel template starts with; `countField` identifies the workbook value that
controls the number of records generated to JSON. Singular groups become JSON
objects and repeatable groups become arrays. Scalar workbook values are
generated as strings. Product schemas may define `templateOrder` to interleave
group and repeated-group rows in the intended business sequence. A repeated
group may define its own order to place its child collections between control
fields, such as claims controls, and subsequent fields, such as convictions
controls.

Schema keys use camelCase without spaces (for example,
`testInfo.scenarioName`). Workbook labels remain business-facing and are
matched from the Business area and Field to complete columns, ignoring case,
whitespace and equivalent hierarchy separators. The case ID remains the
worksheet column heading. The Field Guide is not a runtime field lookup source.

This decision approves the schema representation and workbook-to-schema
matching convention. At the time of approval, it did not settle the generated
JSON destination, hierarchy/environment context ownership, or
required/partial-data validation policy. AD-109 later resolves the destination
and confirms Environment is not part of generated data context.

## AD-109 - Hierarchy-based standalone data generation paths

**Date:** 2026-12-12

**Status:** Superseded by AD-119 for configuration placement; discovery behavior implemented.

The standalone `data:generate` command uses hierarchy levels and valid values
from `hierarchy.config.ts`. Environment is not part of generated data context.
Data input/output roots, workbook scopes, relative paths, worksheet names,
output file names and data-mode policy are configured together in
`configLayer/execution/data.config.ts`; root lists must have equal length and
are paired by list position. `discovery.config.ts` remains responsible for
native Playwright discovery. Rules may expect one workbook per Business,
Brand/Product, or Channel.

## AD-110 - Required Business and partial hierarchy data generation

**Date:** 2026-12-12

**Status:** Approved by the project owner; Phase 3 implementation in progress.

Business is a mandatory hierarchy level. The standalone data generation
command shall reject a request missing any configured mandatory hierarchy
level, validate supplied hierarchy values and relationships against the
configured tree, and expand omitted optional levels to every matching
configured combination. When only `business=Allianz` is supplied, generate
separate channel JSON files for every configured descendant Brand/Product
combination. When no Channel is supplied, include every configured channel in
each matching combination.

## AD-111 - Partial workbook discovery and output archiving

**Date:** 2026-12-12

**Status:** Approved by the project owner; Phase 3 implementation in progress.

Process each paired input/output root in order. When one expected workbook or
channel worksheet is missing, report a warning and skip only that
Business/Brand/Product or channel combination; leave its existing output
untouched. Continue processing other discovered combinations. Fail with an
error only when no input workbooks are discovered for the selected hierarchy.
Before writing a successfully generated JSON file, move its existing version
to an `archive/` subfolder beside it and add a local timestamp to the archived
file name. Unexpected workbooks are warned about and ignored.

## AD-112 - Generated per-case workbook source metadata

**Date:** 2026-12-12

**Status:** Implemented; metadata conventions are documented for owner review.

Generated test cases include a `testMetaData` object that is not sourced from
the input workbook fields. It records project-relative `workbookPath`,
`worksheetName`, `columnLetter`, and source `CaseId` from the workbook column
heading. The workbook filename is not duplicated. `CaseId` remains the source
ID while `testCaseId` carries the channel prefix. Apply the same metadata
structure validation to generated and reused JSON.

## AD-113 - Effective-channel output files and case totals

**Date:** 2026-12-12

**Status:** Implemented; approved through the Phase 3 implementation request.

Each generated channel JSON includes `totalTestCase`, equal to the number of
case records in its `testCases` array. Existing JSON must provide the same
consistent value to pass validation. A case's effective channel determines
its output JSON even when the workbook has no worksheet for that channel; the
generator searches every available configured channel worksheet for cases
assigned to the target channel. A missing worksheet remains a warning.

## AD-114 - Hierarchy-aware input workbook discovery

**Date:** 2026-12-12

**Status:** Implemented; approved through the Phase 3 implementation request.

Data workbook discovery rules live in the Data Layer and are referenced by the
main discovery config, which retains the configured input and output roots.
Rules match hierarchy values and define workbook scope (Business,
Brand/Product, or Channel), relative workbook path, and worksheet naming.
Expected workbook counts are derived from the matched hierarchy scope. The
current example config uses one AZO workbook per Brand/Product, one BRI
workbook per Product/Channel, and one Partnership workbook for the Business.

## AD-115 - Brand-named worksheets for single-channel Partnership brands

**Date:** 2026-12-12

**Status:** Implemented; approved through the Phase 3 implementation request.

The Partnership business workbook uses one worksheet named for each Brand.
This is valid while each Brand resolves to a single Product/Channel. Before
processing, discovery checks all configured hierarchy combinations that share
each workbook and rejects worksheet names that collide without regard to case.

## AD-116 - Shared Test Info browser selection

**Date:** 2026-12-13

**Status:** Approved by the project owner; implementation in progress.

Define the common `testInfo` mapping once and compose it into each product
schema. It is currently maintained in `dataLayer/schemas/common/groups.ts`.
Include `browser` as a string field in the Test Info section of generated
workbooks and JSON. Blank is valid and means no case-level browser override.
Any nonblank case browser must match a key configured by `browserConfig`,
ignoring case and surrounding whitespace. Unsupported values warn and exclude
the case from generated or reused data. Valid values normalize to their
configured key.

At test registration, browser precedence is case value, explicit execution
parameter, `BROWSER` environment input, then configured default. The existing
native Playwright browser registration and execution mechanisms remain the
authority for browser selection and execution.

## AD-117 - Form based and tool based data modes

**Date:** 2026-12-14

**Status:** Approved by the project owner; implementation in progress.

The Data Layer shall support `formBasedData` and `toolBasedData` compositions
for each product schema. Both modes include the schema's `commonGroup` and
select their own `policyGroup`; these composition labels do not add wrapper
objects to generated JSON. The default mode is `formBasedData` and is shared
between standalone data generation and framework execution.

`configLayer/execution/data.config.ts` globally assigns hierarchy channel
groups to the tool-based representation without copying their channel names
or scoping the assignment to Business, Brand or Product. When the requested
mode is `toolBasedData`, channels in the configured groups use that mode and
remaining valid channels in the selected hierarchy scope use `formBasedData`.
A `formBasedData` request uses every valid channel in scope. A selected mode
that fails discovery or validation must not silently retry in another mode.
The execution mode is independent of `APPROACH`.

Input workbooks and generated JSON are placed below their respective roots in
mode-specific folders, before the hierarchy folders. Each generated file
remains channel-specific. Existing business-facing workbooks are located under
`testData/templates/formBasedData/`.

## AD-118 - Non-empty PCW Tool payload

**Date:** 2026-12-14

**Status:** Implemented; macOS quality and Data Layer checks pass; Windows
verification pending.

Every `toolBasedData` case must contain a non-empty `pcwMessage.payload`. The
registered `DATA_TOOL_PAYLOAD_EMPTY` rule reports a warning and excludes the
case. If every case in a channel JSON is excluded because its payload is
empty, the registered `DATA_TOOL_NO_PAYLOAD_CASES` rule reports an error and
the channel JSON is not created or accepted. A channel JSON is written only
when at least one case with a payload also passes common-group validation;
other channels continue independently. Apply these rules to workbook
conversion and existing JSON validation. The `commonGroup` schema fields and
validation rules remain in effect in both data modes; only the policy group is
replaced by the PCW payload for tool-based data.

## AD-119 - Central Data Layer configuration

**Date:** 2026-12-14

**Status:** Approved by the project owner; implementation in progress.

Keep Data Layer runtime configuration in one file under `configLayer`:
`configLayer/execution/data.config.ts`. It owns paired input/output roots,
workbook discovery rules, output filename pattern, the supported `DATA_MODES`
values, default data mode and hierarchy channel-group assignment for
tool-based data. `discovery.config.ts` continues to own native Playwright
roots, approach directories and matching patterns. `hierarchy.config.ts`
remains the authoritative source of hierarchy values and channel-group
membership; product schemas remain in `dataLayer`.

## AD-120 - Phase 4 ExcelJS dependency remediation

**Date:** 2026-12-15

**Status:** Approved by the project owner.

Retain ExcelJS 3.10.0 and override its `unzipper` dependency to 0.12.5 and
`uuid` to 11.1.1. Scope both overrides to ExcelJS. The versions are outside
ExcelJS's declared ranges, so compatibility verification remains necessary.

The owner accepts the residual moderate `glob` advisory and its dependent
audit entries. The separate cell-note prototype pollution advisory remains
unresolved and is accepted with usage restrictions. Framework reporting shall
avoid cell notes and streaming workbook APIs, use validated plain cell values
and explicitly constructed hyperlinks, and restrict workbook input to trusted
configured sources. Reassess the exception when the dependency version or
material security findings change.

The approved overrides remove the npm-reported high findings. The npm audit
does not cover the separate critical cell-note advisory. Record actual
verification results in VERIFICATION_REPORT.md.

## AD-121 - Phase 4 reporting layout and evidence

**Date:** 2026-12-15

**Status:** Approved by the project owner.

Use shared ordered field definitions for schema-driven execution worksheets.
Native results determine which evidence fields are included in schema order.
Reject duplicate field IDs and labels. Summary sections and their fields use
array order with configurable labels and ownership.

The evidence schema defines a `field`, an independently editable `label` and
an `order` for each column. Field keys use camelCase and default labels use readable
capitalized words, such as Test Case Id and Test Name. The execution schema
and Summary schemas live under `reportingLayer/schema/`. Standard execution values are
written as left-aligned text.
`screenshot` uses a relative hyperlink. The screenshot entry declares its hyperlink type and link text. Summary labels
remain independently configurable.

Write one workbook directly under the run directory, named with selected
hierarchy values separated by hyphens and the local run timestamp. Copy
screenshots from all attempts into the run's `screenshots/` directory using
conflict-safe names. The Excel link points to the most recent failed attempt's
screenshot when available. Preserve native artifacts.

Generate All for two or more statuses, and status worksheets only when they
contain records. Include unmapped reporting fields and applicable data and
framework diagnostics. Generate native Allure results with the installed
reporter. Generate Allure HTML separately using an approved CLI when available.

Execution-triggered preparation failures receive a Summary and available
diagnostic sheets. Standalone generation and discovery do not produce an
execution workbook. Excel generation belongs to PostExecution.

### Phase 4 - Run ID workbook naming

The workbook filename matches the Run ID folder name with the `.xlsx`
extension. This supersedes the earlier hierarchy and timestamp filename
format recorded under AD-121.

## AD-122 - Partial execution after channel-scoped preparation failures

**Date:** 2026-12-16

**Status:** Approved by the project owner.

During execution, data preparation remains before native Playwright test
discovery. A channel-scoped preparation failure shall be retained as a
channel-specific skip reason. Playwright shall still discover and report the
selected tests for that channel as skipped, while tests for channels with
usable fresh data run normally. Requested fresh generation must never fall
back to an older JSON file.

Channel skips alone do not make the overall command fail. Actual test failures
and fatal global configuration or setup failures remain nonzero. When no
selected channel has usable data, no test body may run and the command fails.
Preparation diagnostics for all channels remain included in the existing run
report.

This decision revises the Phase 3 fail-fast execution policy in the scope
baseline and requirements, and supersedes the corresponding execution-failure
behavior implied by AD-107. Preparation policy for reuse, fresh generation,
validation, and no-stale-fallback remains unchanged. Phase 4 is closed and
merged; this follow-up uses Phase 4 reporting without reopening its delivery
scope. Parallel execution and resource isolation remain Phase 5 work.

## AD-123 - Allure HTML staging and generation warnings

**Date:** 2026-12-17

**Status:** Approved by the project owner.

After the native Allure reporter finishes writing raw results, PostExecution
shall refresh the configured project-root `allure-report/` destination and
generate HTML there with the installed Allure CLI. Successful HTML output is
copied into the current run directory as an archive; the native raw-results
stage remains preserved. The run directory is not used as the HTML generation
target.

If the CLI is unavailable, HTML generation fails, or the generated output
cannot be archived, the framework shall print a warning and persist a warning
record in `framework-logs.json`. This warning alone does not change the test
command's exit status. Actual test failures and fatal global failures retain
their existing exit behavior.

## AD-124 - Per-invocation staging isolation

**Date:** 2026-12-18

**Status:** Approved by the project owner for Phase 5 implementation.

Each independent execution receives a unique invocation ID before native
reporters and execution data preparation begin. Native Playwright output,
framework and data diagnostics, Allure output, and generated execution data
shall use a temporary staging root scoped to that invocation. Startup refresh
and cleanup shall not touch another invocation's staging paths.

After native reporters finish, applicable artifacts and generated data are
preserved under the unique `reports/<RunId>/` directory. Remove the temporary
staging root only after preservation succeeds. If finalization fails or the
process is interrupted before preservation, retain the staging directory for
recovery. Retention cleanup shall skip active run directories.

AD-124 supersedes AD-123's project-root `allure-report/` staging destination.
Allure HTML generation remains enabled when the CLI is available, but its
staging directory is invocation-specific and successful output is archived
under that run's report directory. Allure generation warnings remain
nonfatal and are persisted in the run diagnostics.

## AD-125 - Isolated native last-failed state

**Date:** 2026-12-18

**Status:** Approved by the project owner for Phase 5 implementation.

Playwright's `.last-run.json` remains native operational state. For its default
output path, each invocation is seeded with a byte-for-byte copy from the most
recent completed run before Playwright applies `--last-failed`. Playwright
continues to read and write the file. The updated state is archived under that
run's `test-results/` directory after Playwright's internal LastRunReporter
finishes, using the framework reporter's `onExit` callback. The invocation
staging directory is removed only after this handoff succeeds.
Retention cleanup preserves the report directory containing the newest
completed state until a newer state is archived. This may retain that run's
other artifacts beyond the normal retention period.

Each concurrent invocation reads its own private copy and never shares a
writable state file. Invocations starting while another run is still active
use the latest completed state available at their own startup. Explicit
`--last-failed-file` and `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE` overrides remain
caller-managed and are not seeded or archived by this mechanism.

AD-125 refines AD107: last-run state remains operational rather than mandatory
historical evidence, but default-path handoff is required to preserve native
`--last-failed` behavior with invocation-specific output directories.

## AD-126 - RunId workspace and default report publication

**Date:** 2026-12-18

**Status:** Approved by the project owner for Phase 5 implementation.

Use the reserved `reports/<RunId>/` directory as each independent execution's
working workspace and retained archive. Generate native results, browser
artifacts, framework diagnostics, generated data, raw Allure results and
Allure HTML there. Do not generate a separate invocation ID or use
`playwright-run-staging/`.

After finalization, publish the run's `results.json` and `results.xml` directly
to the project root, and publish its Playwright HTML to project-root
`playwright-report/`. Publish project-root `allure-report/` only when the
current run generates valid Allure HTML successfully. Serialize these shared
root updates so parallel completions cannot interleave outputs. The run that
publishes last supplies the shared project-root report set; each run's own
archive remains available under its RunId. Print
`npx playwright show-report playwright-report` after successful publication.

Keep freshly generated, validated test data's configured copy-back behavior.
Keep `.last-run.json` private to each run's `test-results/` directory and
seed it from the newest completed run before Playwright filters
`--last-failed`. Remove the unused `evidence-reports/` destination and its
active code/configuration references.

AD-126 supersedes AD-124's temporary invocation staging and the associated
Allure staging portion of AD-123. It updates AD-125's default last-run
handoff from invocation-private output to the RunId workspace while
preserving Playwright's ownership of the state file.

## AD-127 - Email-ready execution report body

**Date:** 2026-12-18

**Status:** Approved by the project owner for Reporting Layer implementation.

Generate a ready-to-use HTML email body for each execution and retain it as
`email-body.html` in the run's `reports/<RunId>/` archive. Maintain the source
template as an editable `.md` file in the Reporting Layer. Use a single shared
execution outcome summary for the Excel workbook and email body. Configure
email colors and independent failed/flaky scenario limits in Reporting
Layer configuration; each limit accepts a positive maximum or `all`. Escape
dynamic HTML content and accept only HTTP or HTTPS report links.

This adds a report body only. Email transport, Jenkins wiring and
business-specific link resolution remain outside the approved scope. Phase 4
remains closed; this is a separately tracked post-closure reporting extension.

## AD-128 - Central reporting configuration

**Date:** 2026-12-21

**Status:** Approved by the project owner; implemented on the Phase 5 branch.

Keep report destinations and reporting behavior defaults together in
`configLayer/execution/reporting.config.ts`. This includes duration display,
overall status, workbook diagnostic sheets, and email palette and scenario
limits. Expose finite choices such as duration format and pass basis through
typed object properties for editor completion. Validate the complete settings
before execution. Keep validation logic in the Reporting Layer rather than
placing validation behavior in the configuration file.

## AD-129 - Phase 5 completion with accepted Windows Allure exception

**Date:** 2026-12-21

**Status:** Phase 5 closed by the project owner with the Windows Allure HTML
environment exception accepted.

The macOS full cross-browser framework suite and quality gates passed. The
Windows quality and Phase 5 parallel execution checks passed, including the
overlapping-run test. Windows Allure HTML could not be generated because Java
is unavailable. This caused the same Allure-dependent lifecycle assertion to
fail in each full browser run and in the reporting-only run; the generated
HTML itself is excepted on this machine. Windows audit commands exited
successfully but reported 9 moderate findings in the full audit and 8 in the
production audit. Those findings remain explicitly recorded and are not
represented as clean audit results.

Phase 5 isolation acceptance is complete. Future Windows verification should
continue to report the Allure limitation and audit findings accurately.

## AD-130 - Phase 7 hierarchy selection and phase renumbering

**Date:** 2026-12-24

**Status:** Approved by the project owner for Phase 7 planning.

Add configuration-driven hierarchy selection in the VS Code Playwright Test
Explorer as Phase 7 scope. Selectable Playwright projects shall come from the
authoritative hierarchy configuration and pass the selected values into
execution, while allowing test discovery before execution inputs are selected.
Keep normal validation and CLI/custom-location compatibility. Move the
existing Jenkins integration plan to Phase 8 and final integrated validation
to Phase 9. This supersedes earlier eight-phase roadmap statements for future
planning; historical delivery records remain historical.

## AD-131 - Phase 6 scope and future phase renumbering

**Date:** 2026-12-24

**Status:** Approved by the project owner; reflected in current phase plans.

Phase 6 owns environment setup and reusable API integrations. Business-level
tests and journeys, including POMs and UI actions where applicable, test cases,
test data and expected outcomes, move to Phase 7. Shift the former Phase 7
Playwright Test Explorer hierarchy selection to Phase 8, Jenkins integration
from Phase 8 to Phase 9, and final integrated cross-platform and security
validation from Phase 9 to Phase 10. This decision supersedes AD-130's future
phase assignments. Historical delivery and verification records remain
historical.

## AD-132 - Automation test root under automationLayer/tests

**Date:** 2026-12-28

**Status:** Approved by the project owner for Phase 7 delivery.

Place business test directories under `automationLayer/tests/` while
preserving the AD109 hierarchy-first ordering:

```text
automationLayer/tests/<Business>/<Brand>/<Product>/<Channel>/<Approach>/
```

This supersedes only AD109's root location. Hierarchy values remain derived
from the authoritative hierarchy configuration, and the selected approach
remains the final directory. POMs remain under `automationLayer/pages/`.

## AD-133 - Business test Data Layer case consumption

**Date:** 2026-12-28

**Status:** Approved by the project owner for Phase 7 implementation.

Both `specDriven` and `dataDriven` business tests consume the same prepared
channel JSON selected by Business, Brand, Product, Channel and data mode.
Reuse the preparation handoff's resolved paths and run-specific copies; do
not rebuild paths or repeat Data Layer validation in fixtures.

- A spec-driven test selects exactly one case using the case ID set in its
  `test.use()` scope. Missing and unknown IDs are clear errors.
- Data-driven discovery registers one native Playwright test per case, using
  `testCaseId` to connect each test and its data.
- `executionFlag` defaults to true. Cases with either flag value are
  registered; the data fixture visibly skips a selected false case for both
  approaches.
- For both approaches, case `executionCount` controls repetition unless the
  user supplies native Playwright `--repeat-each`, which overrides the case
  count. Never multiply the counts. Remove the framework `REPEAT` parameter.
- For both approaches, an explicit browser execution input overrides case
  `testInfo.browser`; if the case has no browser value, use `browserConfig`'s
  configured default.
- Expose product data with schema-backed TypeScript properties and completion
  so field-name mistakes are caught at compile time. Runtime validation
  remains in the Data Layer.
- Export composed native Playwright fixtures through the existing
  `frameworkLayer/execution/fixtures/index.ts`. Use the shared execution error
  layer for framework diagnostics and retain Data Layer diagnostics in the
  Data Layer.

Business specs use native `test.describe()`, `test.use()`, and `test()` calls
without source-level annotations. The composed fixture receives `testCaseId`
through a typed Playwright option. ESLint enforces the approved structure in
all `automationLayer/tests/**/*.spec.ts` files.

Add `frameworkLayer/execution/discovery/data-case-registration.ts` and
`frameworkLayer/execution/fixtures/data-case.fixture.ts`. Specs load cases
with `getTestData(sourceFile, testCaseId?)`, then use native
`test.describe()`, `test.use({ testCaseId, browserName })`, and `test()`.
The data fixture exposes the full ID-keyed channel data as `testData`.
An ESLint rule enforces this structure for every `automationLayer/tests/`
spec. Do not introduce a custom test runner or a duplicate data path resolver.

Execution-control fields are optional because product schemas are user
defined. Missing values normalize to `executionFlag: true`,
`executionCount: 1`, and the configured default browser. Explicit execution
browser input overrides the case browser.

## AD-134 - Spec-facing reporting field helpers

**Date:** 2026-12-28

**Status:** Approved by the project owner for Phase 7 implementation.

Expose `attachReportingField(testInfo, field, value)` and
`attachInTestReport(testInfo, values)` from
`frameworkLayer/execution/fixtures/index.ts`. Field names are constrained by
the reporting evidence schema. Helpers convert all values to strings before
creating native Playwright attachments; dates use ISO text and object or array
values use JSON text. Keep report ingestion and report generation in the
Reporting Layer.

ESLint rejects direct Playwright `attach()` calls across TypeScript source,
except inside the helper and low-level reporting reader tests that deliberately
construct raw native attachments. ESLint also enforces business test structure;
`npx tsc --noEmit` checks TypeScript types but does not enforce source patterns.

## AD-135 - Phase 7 fixture integrations and roadmap renumbering

**Date:** 2026-12-28

**Status:** Approved by the project owner.

Phase 7 is Fixture Integrations and uses branch
`feature/phase-07-fixture-integrations`. It covers the shared test data,
application endpoint, browser and reporting fixture APIs and their source
checks. Move Business-Level Tests and Journeys to Phase 8 and branch
`feature/phase-08-business-test-journeys`. Move Playwright Test Explorer
Hierarchy Selection to Phase 9, Jenkins Integration to Phase 10, and Final
Validation and Delivery to Phase 11. This supersedes future phase assignments
in AD-131 and updates the active roadmap. Historical records remain historical.

## AD-136 - BrowserStack integration as Phase 9

**Date:** 2026-12-28

**Status:** Approved by the project owner for roadmap planning.

Add BrowserStack integration as Phase 9, with planned branch
`feature/phase-09-browserstack-integration`. Phase 9 shall use the supported
Playwright integration for approved business journeys and shall source secrets
from approved secret inputs. Move Playwright Test Explorer hierarchy selection
to Phase 10, Jenkins integration to Phase 11, and final integrated validation
to Phase 12. Do not create the Phase 9 branch until its implementation starts.
