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
