<!-- PHASE1-FINAL-DELIVERY -->

# Release Notes

## Version 0.1.0 - Framework Foundation

Release status: Formally accepted and tagged on 2026-12-06.

### Delivered capabilities

- Exact Node.js and npm runtime baseline.
- Reproducible dependency installation.
- Strict TypeScript configuration.
- Six framework layer path aliases.
- Playwright Chromium, Firefox and WebKit projects.
- Native HTML, JSON and JUnit reporting.
- Full-page failure screenshots and retained failure traces.
- ESLint, Prettier and Dependency Cruiser.
- Shared VS Code configuration.
- Framework foundation regression tests.
- Project architecture and governance documentation.

### Security remediation

- Removed xlsx 0.18.5.
- Updated mailparser to 3.15.2.
- Updated typescript-eslint to 8.74.0.
- Updated eslint to 10.16.0.
- Applied approved scoped transitive overrides.
- Reduced lockfile package entries from 540 to 498.
- Reduced full audit findings from 28 to 7.
- Eliminated all reported critical and high findings.

### Verification

| Check                        | Result   |
| ---------------------------- | -------- |
| Clean npm installation       | PASS     |
| Approved dependency baseline | PASS     |
| TypeScript compilation       | PASS     |
| ESLint                       | PASS     |
| Prettier                     | PASS     |
| Dependency Cruiser           | PASS     |
| Source file line limit       | PASS     |
| Foundation tests             | 9/9 PASS |
| Native reports               | PASS     |
| Mandatory security gate      | PASS     |

Final regression duration: 3.75 seconds.

Execution workers: 2.

Verification timestamp: 2026-12-06T18:07:28.366Z.

### Known limitations

- Seven moderate ExcelJS-related findings are accepted
  temporarily under AD-068.
- Deprecated transitive dependencies remain documented.
- Windows and Jenkins validation remain pending.
- Full business-level email and Google APIs integration
  remains pending.
- Execution architecture, Data Layer, Reporting Layer,
  independent parallel runs and business integration
  are assigned to subsequent phases.

### Delivery

The accepted baseline is identified by Git tag v0.1.0
following final acceptance and merge into main.

GitHub is the authoritative delivery mechanism.
No separate ZIP delivery is required.

<!-- AD-072-FULL-PAGE-SCREENSHOTS -->

### Final evidence capture enhancement

AD-072 is implemented and verified.

- Native full-page screenshots on test failure.
- Screenshot attachments available in Playwright JSON.
- Verified on Chromium, Firefox and WebKit.
- Failure trace configuration remains unchanged.
- No additional dependencies.

Latest foundation regression:

- Passed: 9.
- Failed: 0.
- Flaky: 0.
- Skipped: 0.
- Workers: 2.
- Duration: 3.113 seconds.

All four configured quality checks passed.

This verification supersedes the earlier regression
duration recorded in this release note.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

### Final Phase 1 acceptance and delivery

Phase 1 was formally accepted on 2026-12-06.

- Accepted version: v0.1.0.
- Accepted baseline commit: a9fc271.
- PH1-015: Approved.
- C01, C02, C03 and C04: Completed and pushed.
- Pull request #1: Merged into main.
- Version tag v0.1.0: Published.
- Remote Phase 1 feature branch: Deleted.
- Local Phase 1 feature branch: Deleted.
- Local main synchronization: Confirmed.
- Temporary Phase 1 review artifacts: Removed.
- Separate ZIP delivery: Cancelled under AD-071.
- Mandatory GitHub release: Superseded under AD-073.

Phase 1 closure is complete.

Previously accepted residual security risks and deferred
integration verification remain applicable.

## Version 0.2.0 - Execution Architecture

Status: Planned / in development.

Baseline: v0.1.0.

Development branch: feature/phase-02-execution.

Planned capabilities:

- Centralized execution configuration.
- Business hierarchy and parameter validation.
- Execution context and lifecycle management.
- Native Playwright discovery and execution planning.
- Structured discovery inventory.
- Individual, filtered and data-driven execution.
- Discovery-only execution.
- VS Code and terminal compatibility.

Approved Business naming changes:

- LV becomes Allianz.
- FERRY becomes Partnership.

No Phase 2 functionality is claimed as implemented or
verified by this documentation update.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->

## Phase 2 — Cross-platform foundation corrections

Verification completed: 7 December 2026.

Target release: v0.2.0 (not yet released).

### Corrected

- AD-077: Repository-level line-ending consistency through .gitattributes.
- AD-078: Preservation of approved empty framework directories through
  tracked, empty .gitkeep placeholders.

### Verified

- macOS and Windows quality gates: 4/4 passed on each platform.
- Windows foundation regression: 9/9 passed using two workers.
- Windows VS Code Test Explorer: 9/9 passed across all three browser projects.
- Windows native HTML, JSON and JUnit reporting validated.
- Independent fresh clone: 12/12 directories and 9/9 placeholders verified.
- Repository integrity checks passed.
- No dependency or package-lock changes introduced by these corrections.

### Verification scope

The fresh-clone check covered directory preservation and repository integrity.
It did not include dependency installation or browser execution.

The .bat and .cmd CRLF exceptions have not been independently exercised.

The accepted v0.1.0 release remains unchanged.

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Phase 2 — Approved execution architecture

Approval date: 7 December 2026.

All 33 functional architectural decisions are approved.

Approved scope:

- Single-value hierarchy inputs and configurable mandatory flags.
- Parent-child hierarchy validation and actionable errors.
- Configurable PCW channel group resolution.
- DEV, TEST, UAT, DEMO and NFT environment support.
- Explicit business environment selection.
- Configurable Chromium default and test-case browser overrides.
- Typed run, worker and test contexts.
- Native discovery, execution planning and test selection.
- Discovery-only and Execution modes.
- Run-specific artifacts and structured framework errors.
- Controlled finalization preserving native execution outcomes.
- Playwright-first, maintainable and cross-platform implementation.

Status: Approved design; implementation and technical verification pending.

This is not a v0.2.0 release or Phase 2 acceptance record.
Phase 1 acceptance and completed cross-platform corrections remain intact.

<!-- PHASE2-POC-CLOSURE -->

## Phase 2 - Unreleased development milestone

Date: 7 December 2026.

### Milestone 2.0.2 - Technical POC closure

- Completed all 12 technical POC activity groups.
- Passed all 25 consolidated Windows verification checks.
- Verified native Playwright browser selection and execution.
- Verified mixed-browser parallel execution.
- Verified native resource lifecycle and context isolation.
- Verified native VS Code discovery, Run and Debug.
- Verified native reporting and artifact compatibility.
- Documented verification limitations and remaining acceptance criteria.
- Preserved temporary POC sources and required verification evidence
  in the external Mac backup.

### Implementation status

Permanent Phase 2 execution architecture implementation remains pending.

Actual Jenkins execution remains within Phase 7.
Full simultaneous-run isolation remains within Phase 5.

No dependency changes are introduced.

This is an unreleased development milestone, not a v0.2.0 release.

The accepted v0.1.0 release remains unchanged.

<!-- PHASE2-SOURCE-ORGANIZATION-RELEASE-NOTES -->

## Phase 2 - Milestone 2.0.3 - Final source organization

Architecture approval date: 8 December 2026.

Target framework version: 0.2.0.

Status: Architecture approved; individual documentation updates verified.

Milestone closure requires successful consolidated verification
and the documentation checkpoint commit.

### Completed architectural activities

- Reviewed the authoritative project documentation.
- Reviewed the existing framework foundation source.
- Reviewed the consolidated technical POC source.
- Defined the permanent execution source organization.
- Defined component responsibilities and type ownership.
- Reviewed layer and internal component dependency boundaries.
- Defined permanent automated verification organization.
- Allocated permanent source and verification files across C01-C04.
- Obtained explicit project owner architectural approval.

### Approved architectural decisions

| Decision | Description                                                   |
| -------- | ------------------------------------------------------------- |
| AD-079   | Final source directory and file organization                  |
| AD-080   | Separation of configuration and runtime type ownership        |
| AD-081   | Dedicated native Playwright fixture components                |
| AD-082   | Dedicated native reporter integration components              |
| AD-083   | Discovery-time initialization separate from global setup      |
| AD-084   | Separation of lifecycle coordination and reporter integration |
| AD-085   | Preservation of three-browser foundation verification         |
| AD-086   | Internal execution component dependency boundaries            |
| AD-087   | Component-oriented automated verification organization        |
| AD-088   | Permanent source allocation across C01-C04                    |

All ten architectural decisions were explicitly approved.

The approved source organization supersedes the earlier
proposed Phase 2 source organization.

### Native execution architecture

The approved permanent architecture retains the verified
technical POC integration principles:

- Single native Playwright execution project.
- One native registration per logical business test.
- Native browser-specific test types.
- Configurable browser fallback and test-case browser overrides.
- Native browser, context and page lifecycle management.
- Native mixed-browser parallel execution.
- Native HTML, JSON and JUnit reporting.
- Native screenshot, trace, video and attachment compatibility.
- Explicit runtime browser metadata.

The existing nine foundation test executions will be preserved
during the transition to the permanent execution architecture.

### Permanent implementation checkpoints

| Checkpoint | Milestone | Scope                                  | Status  |
| ---------- | --------- | -------------------------------------- | ------- |
| C01        | 2.1       | Configuration and parameter resolution | Pending |
| C02        | 2.2       | Execution context and lifecycle        | Pending |
| C03        | 2.3       | Discovery and execution planning       | Pending |
| C04        | 2.4       | Integrated verification and acceptance | Pending |

The approved delivery sequence remains unchanged.

### Compatibility and scope

- No permanent framework source implementation introduced.
- No functional requirements added, removed or changed.
- No dependency additions or upgrades.
- No runtime version changes.
- No TypeScript path alias changes.
- No quality gate changes.
- No package version change.
- No new release or version tag.
- No changes to Phase 3 through Phase 8 delivery boundaries.

### Outstanding activities

- Final consolidated documentation verification.
- Milestone 2.0.3 documentation checkpoint commit.
- Windows synchronization confirmation.
- Temporary Windows POC cleanup confirmation.
- Permanent Phase 2 implementation and verification.
- Explicit Phase 2 acceptance.

Architectural approval does not constitute permanent
implementation acceptance.

The framework remains at its existing accepted version until
the approved Phase 2 delivery and release workflow is completed.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## Phase 2 - Unreleased engineering governance refinement

Approval date: 8 December 2026.

Target framework version: 0.2.0.

Decision reference: AD-089.
Requirement reference: NFR-ENG-001.

### Approved engineering improvements

- Formally adopted SOLID as framework-wide engineering
  principles.
- Established complementary engineering standards covering
  shared ownership, simplicity, composition, coupling,
  cohesion, immutability and native-first implementation.
- Established engineering compliance review within
  existing implementation checkpoints.
- Established explicit engineering verification criteria.
- Identified configuration contract refinement before
  continuing centralized execution configuration.

### Compatibility and scope

- No functional behaviour changes.
- No dependency or runtime version changes.
- No approved source organization changes.
- No additional mandatory quality tools.
- No package version change.
- No new release or version tag.
- No changes to future-phase delivery boundaries.

### Current delivery status

Milestone 2.0.3 is complete.

Milestone 2.1, checkpoint C01, is in progress.

Engineering standards documentation adoption is complete and verified.

Permanent implementation compliance and Phase 2
acceptance remain pending.

This is an unreleased development governance refinement,
not a new accepted framework release.

<!-- PHASE2-C01-RELEASE-NOTES -->

## v0.2.0 - Phase 2 execution framework

Release status: Unreleased.

### C01 - Configuration and parameter resolution

Implementation and component verification completed:
8 December 2026.

Repository delivery closure remains in progress.

### Added

- Centralized execution configuration contracts.
- Configuration-driven Business, Brand, Product and
  Channel hierarchy.
- Twenty supported business hierarchy combinations.
- Independently configurable mandatory hierarchy policies.
- Configurable PCW channel-group resolution.
- Dedicated environment configuration.
- Dedicated browser configuration.
- Configurable execution mode.
- Typed raw and resolved execution parameter contracts.
- Hierarchy parameter resolution and validation.
- Environment parameter resolution and validation.
- Execution browser fallback resolution and validation.
- Consolidated execution parameter resolution.
- Shared parameter resolution utilities.
- Foundational structured framework error contract.
- Ninety-four automated component tests.

### Improved

- Centralized parameter input precedence.
- Consistent whitespace normalization.
- Case-insensitive canonical parameter resolution.
- Parameter source attribution.
- Hierarchy relationship diagnostics.
- Configured hierarchy ownership diagnostics.
- Applicable channel-group diagnostic alternatives.
- Configuration and resolved parameter immutability.
- Component responsibility separation.
- Shared configuration and type ownership.
- Focused automated verification organization.

### Engineering refinements

The following approved architectural decisions were
implemented and verified:

- AD-090 - Dedicated browser configuration.
- AD-091 - Shared parameter resolution utilities and
  applicable channel-group diagnostics.
- AD-092 - Focused component test organization.

Duplicated parameter resolution logic was consolidated.

Two component test files exceeding the mandatory
400-line limit were reorganized into focused test files.

All existing verification scenarios were preserved.

### Repository changes

- Twelve new implementation source files.
- Six new component verification files.
- Eighteen new TypeScript files in total.
- Removed frameworkLayer/.gitkeep because permanent
  framework source files now preserve the directory.
- Updated authoritative project documentation.

### Verification

| Verification activity                      | Result                        |
| ------------------------------------------ | ----------------------------- |
| Component tests                            | 94 of 94 passed               |
| Chromium foundation regression             | 3 of 3 passed                 |
| Firefox foundation regression              | 3 of 3 passed                 |
| WebKit foundation regression               | 3 of 3 passed                 |
| Total successful test executions           | 103 of 103                    |
| Failed tests                               | 0                             |
| Skipped tests                              | 0                             |
| TypeScript type checking                   | Passed                        |
| ESLint                                     | Passed                        |
| Prettier                                   | Passed                        |
| Dependency Cruiser                         | Passed                        |
| Mandatory 400-line file limit              | 18 of 18 compliant            |
| Engineering principles EP-01 through EP-15 | Satisfactory within C01 scope |
| Requirements traceability                  | Completed                     |

Permanent C01 implementation verification was performed
on macOS.

Detailed verification evidence, intermediate findings
and corrective actions are recorded in
docs/project/VERIFICATION_REPORT.md.

### Compatibility

The following remain unchanged:

- Approved Node.js and npm versions.
- Approved direct and transitive dependency baseline.
- Existing TypeScript path aliases.
- Existing native Playwright execution commands.
- Existing three-browser Playwright project configuration.
- Existing foundation regression coverage.
- Existing native reporting and artifact configuration.
- Existing accepted dependency security disposition.

No additional dependencies have been introduced.

### Known limitations

C01 establishes configuration and parameter resolution
components rather than a complete execution framework.

The following remain outstanding:

- Runtime parameter collection and environment variable binding.
- Complete runtime configuration validation.
- Operation-specific mandatory parameter enforcement.
- Discovery-time initialization.
- Immutable run, worker and test contexts.
- Native browser fixtures and test-case browser overrides.
- Actual runtime browser identification.
- Run-specific artifact management.
- Structured runtime error reporting.
- Discovery-only operation.
- Test inventory, selection and execution planning.
- Controlled finalization.
- Permanent Windows verification.
- Integrated Phase 2 acceptance.

### Remaining Phase 2 checkpoints

- C02 - Execution context, lifecycle and native fixture integration.
- C03 - Discovery, selection, planning and reporter integration.
- C04 - Integrated verification and Phase 2 acceptance.

### Release disposition

C01 component implementation and verification are complete.

Final documentation verification and checkpoint
repository delivery remain pending.

The v0.2.0 release remains unreleased.

Phase 2 acceptance, pull request integration and version
tagging remain subject to the approved delivery process.

Phase 3 through Phase 8 implementation boundaries
remain unchanged.

<!-- PHASE2-C01-CROSS-PLATFORM-RELEASE-STATUS -->

## Phase 2 - C01 final verification update

Date: 2026-12-08.

Target release: v0.2.0 (unreleased).

### Implementation acceptance

The execution configuration and parameter resolution
checkpoint has successfully completed technical
implementation and cross-platform verification.

The accepted implementation includes:

- Centralized execution configuration and type contracts.
- Configurable business hierarchy and channel groups.
- Environment and browser configuration.
- Execution parameter normalization and precedence.
- Mandatory and optional parameter policies.
- Hierarchy relationship validation and diagnostics.
- Shared parameter resolution utilities.
- Immutable resolved parameter contracts.
- Foundational structured framework error contracts.
- Automated component verification.

Approved architectural refinements AD-090, AD-091
and AD-092 are implemented and verified.

### Cross-platform verification

| Verification            | macOS   | Windows |
| ----------------------- | ------- | ------- |
| Component tests         | 94/94   | 94/94   |
| Foundation regression   | 9/9     | 9/9     |
| Total test executions   | 103/103 | 103/103 |
| Mandatory quality gates | 4/4     | 4/4     |
| File-length compliance  | 18/18   | 18/18   |

Combined successful test executions: 206/206.

Failed tests: zero.

Skipped tests: zero.

All 18 new TypeScript files were verified to use
LF line endings on Windows.

Existing Chromium, Firefox and WebKit foundation
coverage remains operational on both platforms.

### Implementation inventory

- New permanent implementation files: 12.
- New component test files: 6.
- Total new TypeScript files: 18.
- Dependency changes: none.
- Path alias changes: none.
- Platform-specific source corrections: none.

### Repository traceability

- Permanent implementation commit: `58f1130`.
- Windows verification baseline: `9ab07d1`.
- Implementation continuity baseline: `a34dfd8`.
- Branch: `feature/phase-02-execution`.

### Known limitations and remaining work

The accepted configuration and parameter resolution
components are not yet fully integrated into the
native Playwright execution lifecycle.

Execution context propagation, lifecycle coordination,
native fixture integration, discovery orchestration,
execution planning and integrated Phase 2 verification
remain within subsequent approved checkpoints.

No outstanding C01 implementation or verification
blockers were identified.

### Release status

C01 technical implementation and cross-platform
verification are accepted.

Formal checkpoint delivery closure requires successful
verification and publication of the final documentation.

The next checkpoint is C02 - Execution context,
lifecycle and native fixture integration.

Phase 2 remains under development.

Release v0.2.0 remains unreleased.

<!-- PHASE2-ARCHITECTURAL-CORRECTION-RELEASE-NOTES -->

## Phase 2 - Approved execution architecture corrections

Date: 8 December 2026.

Target version: v0.2.0.

Status: Unreleased; implementation in progress.

Architectural references: AD-093 through AD-097.

### Completed baseline

- Phase 1 remains accepted at v0.1.0.
- Original Phase 2 native compatibility verification
  remains completed.
- Milestone 2.0.3 source organization remains closed,
  subject to the approved architectural refinements.
- C01 configuration and parameter resolution
  implementation remains completed.
- C01 macOS and Windows verification remains completed.
- All 206 C01 component and foundation test
  executions passed.

### Approved architectural refinements

#### AD-093 - Execution identity

- Separate discovery-time configuration context
  from execution-specific runtime identity.
- Generate an independent identity for every execution.
- Prevent stale execution context reuse.
- Introduce business-readable execution directory naming:

      <Brand>_<Product>_<Channel>_<LocalTimestamp>

- Maintain collision protection and preserve
  previous execution artifacts.

#### AD-094 - Native lifecycle and artifact preservation

- Retain native Playwright execution ownership.
- Preserve native browser and worker management.
- Retain native report generation.
- Separate native artifact generation locations
  from final run-specific preservation destinations.
- Preserve applicable completed native artifacts
  during PostExecution under reports/<runId>/.
- Preserve original native execution outcomes.
- Retain structured framework error reporting.
- Avoid unnecessary custom lifecycle abstractions.

#### AD-095 - Business execution registry

- Introduce execution-registry.config.ts.
- Associate all twenty approved hierarchy combinations
  with applicable business test directories.
- Maintain directory paths rather than individual
  spec filenames or TestCaseIds.
- Retain hierarchy configuration as the authoritative
  source of valid business combinations.
- Use native Playwright testDir and testMatch
  capabilities for applicable discovery scope.
- Associate business hierarchy through the explicit
  registry mapping.

#### AD-096 - Execution approach organization

- Support specDriven and dataDriven directories.
- Retain native Playwright test registration.
- Support discovery-time Test Data-driven registration.
- Retain explicit TestCaseId metadata.
- Preserve composite logical business test identity.
- Avoid hardcoded business hierarchy values within
  individual business spec files.
- Use a common execution lifecycle for both approaches.

#### AD-097 - Revised delivery sequence

- Complete remaining C02, C03 and C04 implementation
  before consolidated runtime verification.
- Retain applicable checkpoint-level static checks.
- Perform consolidated macOS verification.
- Perform consolidated Windows verification.
- Reuse previously verified native compatibility
  evidence within its original verified scope.
- Avoid unnecessary repeated standalone POCs.
- Retain explicit Phase 2 acceptance requirements.

### Engineering review and diagnostic verification

Initial C02 implementation and component tests
have been created.

Initial static quality verification passed before
subsequent engineering corrections.

Engineering review identified nine findings
requiring correction or reassessment.

Targeted native lifecycle diagnostics demonstrated
the feasibility of:

- Independent execution identity ownership.
- Execution-specific worker context propagation.
- Repeated VS Code Run operation isolation.
- Native artifact preservation after reporter completion.
- Preservation of previous execution artifacts.
- Preservation of successful and unsuccessful
  native execution outcomes.

Diagnostic verification does not establish
permanent framework implementation acceptance.

All applicable engineering findings remain subject
to final implementation review and verification.

### Superseded architectural behavior

The following earlier architectural approaches
are superseded where applicable:

- Timestamp-first execution directory naming.
- Configuration-session identity as the identity
  of independent executions.
- Direct native artifact generation into the
  final run-specific preservation directory.
- Exclusive reliance on native global setup
  for per-execution lifecycle ownership.
- Separate runtime acceptance after every remaining
  implementation checkpoint.

Existing functional requirements, engineering
standards and completed verification history
remain applicable unless explicitly refined
by AD-093 through AD-097.

### Current implementation status

| Checkpoint                        | Status                                |
| --------------------------------- | ------------------------------------- |
| C01                               | Completed and cross-platform verified |
| C02                               | Corrective implementation in progress |
| C03                               | Pending                               |
| C04                               | Pending                               |
| Consolidated macOS verification   | Pending                               |
| Consolidated Windows verification | Pending                               |
| Phase 2 acceptance                | Pending                               |
| v0.2.0 delivery                   | Pending                               |

### Unchanged scope boundaries

- No additional dependencies.
- No additional path aliases.
- No replacement Playwright runner.
- No custom test discovery engine.
- No custom browser resource manager.
- Data Layer integration remains in Phase 3.
- Allure, Evidence Factory and Excel reporting
  remain in Phase 4.
- Simultaneous independent-run isolation remains
  in Phase 5.
- Actual business automation remains in Phase 6.
- Jenkins integration remains in Phase 7.
- Final integrated validation remains in Phase 8.

### Release disposition

The architectural corrections are approved.

Permanent corrective implementation, consolidated
engineering verification, cross-platform runtime
verification and formal acceptance remain outstanding.

The accepted released version remains v0.1.0.

Version v0.2.0 has not been released.

<!-- PHASE2-AD111-GENERIC-FRAMEWORK -->

## v0.2.0 - AD111 generic framework implementation

Status: Phase 2 accepted and merged into `main` on 2026-12-10. The v0.2.0
version tag and release have not been created.

### Added and changed

- Configurable ordered hierarchy levels, required flags, nested canonical
  values and level-specific groups; hierarchy combinations are derived.
- Generic parameter resolution, context validation, test metadata and logical
  identity, hierarchy-based automation paths and configurable run naming.
- Centralized automation/framework discovery roots, approach directories,
  matching patterns, report roots and native artifact destinations.
- Hierarchy configuration owns run identity inclusion, fallback roles and
  per-level omitted-value labels; the default run identity includes Business
  and uses `AllBusinesses`, `AllBrands`, `AllProducts` and `AllChannels` for
  omitted levels. All hierarchy levels are optional by default.
- Reporting configuration contains no duplicated hierarchy-level names.
- Playwright retry, worker, timeout, screenshot, video and trace settings are
  centralized in `configLayer/playwright.config.ts`; videos are retained on
  failure, with full-page screenshots and traces also retained on failure.
- Generic compatibility scenarios for varied hierarchy structures and
  configured discovery/report paths.
- Internal operation scope label is `automation` for consumer tests.

### Verification and status

- Static quality gates: 4/4 passed.
- Framework suite: 466/466 passed across Chromium, Firefox and WebKit.
- Windows verification on 2026-12-10: all four quality gates passed; 466/466
  framework tests passed separately on Chromium, Firefox and WebKit.
- The Windows run covered the optional-hierarchy, per-level Run ID placeholders,
  and centralized screenshot/video/trace settings.
- Dependency changes: none.
- Optional VS Code companion compatibility is a separate pending activity.
- v0.2.0 tagging/release remains pending.

Test data/schema discovery and Allure/Excel reporting remain assigned to their
approved future phases. No VS Code companion implementation is included.

## v0.3.0 — Data Layer

Status: Phase 3 accepted on 2026-12-15. Version tagging and release remain
pending.

- Schema-driven workbook discovery and generation of channel-specific JSON.
- Form-based and PCW Tool payload data modes with shared validation.
- Validated JSON reuse and fresh generation before native Playwright discovery.
- Workbook-scoped, severity-aware diagnostics and structured preparation reports.
- Windows quality and functional verification passed across Chromium, Firefox
  and WebKit.

## v0.4.0 — Reporting and Evidence Factory

Status: Phase 4 accepted and closed on 2026-12-16. Merge and version tag remain
pending the reviewed pull-request and release process.

- Schema-driven execution evidence and ordered Summary sections.
- Run-scoped Excel workbooks with conditional status sheets, diagnostics,
  formatting, hyperlinks and screenshot evidence.
- Native Playwright and Allure artifact preservation with post-execution
  report generation.
- macOS verification passed. Windows reporting verification passed, with
  Allure CLI/HTML generation deferred because Java is unavailable on the
  corporate machine.
