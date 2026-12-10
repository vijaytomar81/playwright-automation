# Project Instructions

## Development standards

- Use Node.js 24.22.1 and npm 11.19.1.
- Use the exact dependency versions declared in package.json.
- Use npm ci for reproducible dependency installation.
- Do not introduce, upgrade, downgrade or replace dependencies without approval.
- Maintain strict TypeScript compilation.
- Limit implementation source files to 400 lines, including comments and blank lines.
- Test specification files (*.spec.ts) are exempt from the mandatory 400-line limit.
- Maintain readable, cohesive and maintainable test specifications regardless of file length.
- Do not split or compress test specifications solely to satisfy the implementation source-file limit.
- Generated dependency lockfiles are exempt from the line limit.
- Use ESLint, Prettier and Dependency Cruiser.
- Keep generic framework logic independent of business-specific implementations.
- Do not commit credentials, authentication states or generated reports.
- Preserve existing reference repositories.

## Implementation process

- Deliver related components in consolidated implementation batches.
- Define requirements before implementation.
- Verify implementation before committing.
- Automatically accept successful verification checks.
- Review unexpected errors and warnings.
- Obtain approval for architectural changes and phase acceptance.
- Maintain requirements, decisions and implementation tracking.

## Source control

- Maintain one feature branch per delivery phase.
- Create verified intermediate commits.
- Keep main as the accepted project baseline.
- Merge through a reviewed pull request after phase acceptance.
- Prefer VS Code and GitHub UI for Git operations. Git commands may be used when explicitly requested or agreed.

<!-- PHASE1-SECURITY-BASELINE -->

## Phase 1 Security Governance

Approved on 2026-12-06.

- Use Node.js 24.22.1 and npm 11.19.1.
- Maintain exact direct dependency versions.
- Commit the authoritative npm lockfile.
- Use npm ci for reproducible installations.
- Do not manually edit package-lock.json.
- Do not perform unrestricted dependency upgrades.
- Do not use npm audit fix --force.
- Review direct and transitive dependency changes.
- Obtain approval before intentional dependency changes.
- Review full and production dependency audits.
- Zero critical findings are mandatory.
- High findings require remediation or explicit risk acceptance.
- Residual moderate findings require documented acceptance.
- Review deprecation warnings separately from audit findings.
- Do not approve dependency installation scripts automatically.
- Use ExcelJS as the single Excel-processing library.
- Keep projectReview/ excluded from version control.
- Preserve the existing reference repositories.
- Reassess accepted ExcelJS risks during Phases 3 and 4.

The approved Phase 1 baseline contains 24 direct dependencies
and 498 non-root lockfile package entries.

This approved security baseline supersedes earlier dependency
versions and pending security decisions.

<!-- PHASE1-FINAL-DELIVERY -->

## GitHub-Based Delivery Governance

Approved under AD-071.

- GitHub is the authoritative framework repository.
- Maintain one feature branch per implementation phase.
- Preserve the accepted main branch baseline.
- Complete verification before phase acceptance.
- Commit and push through the agreed Git workflow.
- Obtain explicit acceptance before merging a phase.
- Review and merge through a pull request.
- Create the approved version tag after merge.
- Start the next phase from the accepted main baseline.
- Do not generate separate cumulative delivery ZIP files.
- Keep generated reports and local review files excluded.
- Do not commit credentials or machine-specific files.

This decision supersedes all earlier ZIP-based
delivery instructions.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## AD-073 Simplified Versioned Delivery Governance

Approved on 2026-12-06.

AD-073 supersedes the mandatory GitHub release requirement
introduced under AD-071.

- GitHub remains the authoritative source repository.
- Maintain one feature branch per implementation phase.
- Preserve main as the accepted project baseline.
- Deliver related functionality in consolidated batches.
- Verify implementation before committing.
- Automatically accept successful technical checks.
- Investigate failed checks and unexpected warnings.
- Review expected changed files before committing.
- Confirm the correct source and target branches.
- Accept routine Git completion confirmations from the user.
- Do not require screenshots or repeated commit-ID checks
  for routine successful Git operations.
- Investigate conflicts, unexpected changes and Git failures.
- Obtain explicit approval for architecture, requirements,
  dependency changes, security risk acceptance and phase acceptance.
- Merge accepted phases through pull requests.
- Identify accepted baselines using Git version tags.
- Create GitHub releases only when specifically required
  for distribution.
- Do not generate separate cumulative ZIP packages.
- Maintain permanent repository documentation as the
  authoritative project record.
- Use projectReview/ only for temporary local review artifacts.

The existing technical quality and security gates remain
mandatory.

## Phase 2 Development Boundaries

- Resolve outstanding architectural decisions before
  implementing the affected functionality.
- Preserve native Playwright execution and VS Code Test Explorer.
- Do not introduce a replacement test runner.
- Keep generic execution logic independent of Business,
  Brand, Product and Channel-specific implementations.
- Do not introduce unapproved dependencies.
- Preserve the Phase 1 runtime and dependency baseline.
- Use Allianz and Partnership as the approved Business names.
- Preserve existing reference repositories.
- Clearly distinguish approved requirements, proposals,
  implemented functionality and verified functionality.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->

## Cross-platform development rules

Decision reference: AD-077.

- Maintain repository-level line-ending rules in .gitattributes.
- Standard text files use LF.
- Windows .bat and .cmd files use CRLF.
- Do not change global or system Git configuration to resolve
  repository-specific formatting issues.
- Preserve the approved Prettier configuration.
- Activate the approved Node.js runtime before Mac quality checks.
- Windows may use an existing standalone Node.js installation
  when its Node.js and npm versions match the approved baseline.
- Corporate Windows setup must respect applicable software,
  network, repository access and information security policies.
- Do not disable SSL verification or bypass corporate controls.
- Record actual cross-platform verification results separately
  from pending or proposed verification.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->

## Repository portability and cross-platform working practices

### Directory preservation - AD-078

- Preserve approved empty directories using empty .gitkeep files.
- Remove placeholders when permanent tracked files are introduced.
- Do not require manual directory creation after a Git clone.
- Include fresh-clone verification in framework acceptance.
- Preserve approved dependency-cruiser layer coverage.

### Line endings - AD-077

- Follow the repository-level .gitattributes configuration.
- Use LF for applicable text and source files.
- Preserve CRLF exceptions for .bat and .cmd files.
- Do not change system-level or global Git configuration
  as part of framework setup.

### Mac and Windows responsibilities

- Permanent framework development and source changes are
  performed on Mac.
- Framework commits and pushes are performed from Mac.
- Windows is used for installation and compatibility
  verification as well as approved framework execution.
- Local Windows environment corrections must be clearly
  distinguished from permanent framework source changes.
- No Windows framework commits are required for local
  environment corrections.

### Terminal output transfer

The tracked terminal_output.txt file is an intentional
communication mechanism between Windows and Mac.

Windows terminal outcomes may be shared through GitHub
browser commits to the active implementation branch.

Exclude terminal_output.txt from framework implementation
source inventories and technical implementation reviews.

Synchronize local repositories before making new
framework commits.

Only sanitized, authorized terminal output may be shared.
Do not include credentials, customer information or
confidential corporate information.

### Git reference guide

Git_Commands.md is maintained at the repository root
as a shared developer reference for Mac and Windows.

It is a supporting reference document, not a framework
implementation source file.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->

## Verified cross-platform development workflow

Effective 7 December 2026.

- macOS remains the primary framework development environment.
- Windows is a verified development and execution environment.
- Use Node.js 24.22.1 and npm 11.19.1 on both platforms.
- On macOS, activate the repository runtime using nvm use.
- Windows may use the approved standalone Node.js installation.
- Preserve repository-level line-ending rules established by AD-077.
- Do not change global or system Git settings to resolve repository formatting.
- Preserve approved framework directories using AD-078 placeholders.
- Remove a directory placeholder when permanent tracked content makes it
  unnecessary.
- Framework implementation and documentation commits originate from macOS.
- Prefer the agreed VS Code and GitHub interfaces for routine Git operations.
- Windows verification must not introduce unintended framework source changes.
- The intentionally tracked terminal_output.txt is a verification-output
  transfer mechanism, not framework implementation source.
- Synchronize the active branch before making framework commits.
- Do not commit generated reports, credentials, confidential information,
  customer data or unauthorized corporate source material.

Corporate Windows usage remains subject to organizational security,
repository-access and information-handling requirements.

<!-- PHASE2-APPROVED-ARCHITECTURE -->

## Approved Phase 2 implementation principles

- Prefer native Playwright functionality over custom alternatives.
- Introduce custom logic only for unmet framework or business requirements.
- Do not implement a replacement test runner or scheduler.
- Avoid unnecessary wrappers, abstractions and design patterns.
- Keep source readable, modular and independently testable.
- Retain the maximum 400-line implementation source-file rule, excluding *.spec.ts files.
- Preserve all four existing quality gates.
- Do not add or change dependencies without approval.
- Use cross-platform Node.js path and filesystem APIs.
- Avoid embedding Bash or PowerShell in core framework implementation.
- Support macOS, Windows and non-interactive Jenkins execution.
- Preserve native VS Code discovery, Run and Debug functionality.
- Keep resolved configuration immutable and runtime state isolated.
- Never expose credentials or sensitive data in generated artifacts.
- Preserve native execution outcomes and diagnostic artifacts.
- Verify uncertain Playwright mechanisms through focused synthetic tests.
- Finalize detailed source organization after technical proof of concept.

Mac remains the primary implementation and commit environment.
Windows remains a verified development and execution environment.

Actual Jenkins compatibility must be verified during Jenkins integration.
Design compatibility alone is not a verified Jenkins result.

<!-- PHASE2-POC-CLOSURE -->

## External backup and temporary verification governance

Approved: 7 December 2026.

### External backup convention

Maintain phase and milestone backups outside the Git repository.

The standard Mac backup root is:

    ../Framework_Backups/

Use the following directory organization:

    Framework_Backups/
        Phase_NN/
            <milestone>_<purpose>_<YYYY-MM-DD>/

Preserve relevant temporary source files, verification evidence
and execution logs before removing temporary implementation.

Verify backup integrity before deleting original files.

Mac is the central backup location.
A separate Windows backup is not required.

Transfer required Windows verification logs to Mac before
removing temporary Windows verification files.

### Temporary verification cleanup

- Keep projectReview excluded from Git.
- Preserve required evidence before clearing projectReview.
- Remove temporary tracked verification sources after acceptance.
- Deliver tracked source removal through the active feature branch.
- Synchronize Windows through Git pull.
- Do not retain temporary POC code as permanent framework code
  without implementation review.

### VS Code runtime alignment

The VS Code Playwright extension must use the approved Node.js
runtime rather than an unrelated system installation.

On Mac, when runtime alignment is required:

1. Completely quit VS Code.
2. Open the repository in an external terminal.
3. Execute nvm use.
4. Launch VS Code using code .
5. Verify the Playwright server uses the approved Node.js runtime.

Native VS Code discovery, Run and Debug must remain functional.

Global setup execution on every VS Code test run must not be
a mandatory operational dependency.

### Technical verification boundaries

Technical POC acceptance does not constitute permanent
implementation acceptance.

Preserve verified results, limitations and outstanding
acceptance criteria in the authoritative project documentation.

<!-- FRAMEWORK-ENGINEERING-STANDARDS -->

## Framework-wide engineering standards

Approved: 8 December 2026.

Decision reference: AD-089.

These engineering standards apply to all framework layers,
implementation milestones and future delivery phases.

They supplement the existing development, security,
architecture and verification requirements.

### SOLID principles

| ID    | Principle             | Mandatory implementation expectation                                                                            |
| ----- | --------------------- | --------------------------------------------------------------------------------------------------------------- |
| EP-01 | Single Responsibility | Give each component a focused responsibility and a clear reason to change.                                      |
| EP-02 | Open/Closed           | Support configuration-driven extension without unnecessary changes to established generic framework logic.      |
| EP-03 | Liskov Substitution   | Preserve established behavioural contracts when substituting implementations or extending native functionality. |
| EP-04 | Interface Segregation | Use focused contracts containing only the information required by their consumers.                              |
| EP-05 | Dependency Inversion  | Depend on stable contracts rather than unnecessary concrete implementation details.                             |

### Complementary engineering principles

| ID    | Principle                    | Mandatory implementation expectation                                                                                      |
| ----- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| EP-06 | DRY                          | Avoid unnecessary duplication of logic, values, types and contracts.                                                      |
| EP-07 | Single Source of Truth       | Maintain one authoritative definition for each shared configuration value and contract.                                   |
| EP-08 | KISS                         | Prefer the simplest maintainable solution that satisfies approved requirements.                                           |
| EP-09 | YAGNI                        | Do not implement speculative functionality or abstractions before they are required.                                      |
| EP-10 | Separation of Concerns       | Maintain clear boundaries between configuration, execution, data, automation, integration and reporting responsibilities. |
| EP-11 | Composition over Inheritance | Prefer focused functions, modules and component composition over unnecessary class hierarchies.                           |
| EP-12 | Loose Coupling               | Minimize unnecessary dependencies and preserve approved dependency direction.                                             |
| EP-13 | High Cohesion                | Keep closely related functionality together within focused components.                                                    |
| EP-14 | Immutability                 | Protect configuration and resolved execution context from unintended mutation.                                            |
| EP-15 | Native-first                 | Prefer native Playwright functionality and public contracts over custom replacements.                                     |

### Practical implementation rules

- Reuse applicable native Playwright and TypeScript contracts.
- Import or derive shared types rather than independently
  redefining equivalent contracts.
- Define framework-owned finite value collections once and
  derive associated types where practical.
- Keep configurable business and environment values independent
  of generic framework implementation.
- Keep configuration contracts independent of runtime components.
- Avoid hardcoded business-specific branching in generic logic.
- Preserve compile-time and applicable runtime immutability.
- Separate immutable configuration from mutable runtime state.
- Keep interfaces and abstractions proportional to actual needs.
- Do not introduce classes, factories, wrappers, dependency
  injection containers or additional files solely to demonstrate
  compliance with a design principle.
- Preserve approved component responsibilities and dependency
  boundaries, including type-only dependencies.
- Keep components readable, independently testable and
  maintainable.
- Preserve native Playwright execution, resource management,
  discovery, reporting and diagnostic behaviour.

### Engineering compliance review

Review applicable engineering principles during every
implementation batch and before its checkpoint commit.

The review must consider:

- Component responsibility and cohesion.
- Configuration-driven extensibility.
- Shared value and type ownership.
- Unnecessary duplication and abstraction.
- Dependency direction and coupling.
- Contract compatibility and interface size.
- Configuration and context immutability.
- Native functionality reuse.
- Independent testability and maintainability.
- Compliance with the approved 400-line implementation source-file limit, excluding *.spec.ts files.

Automated quality gates support engineering compliance but
do not replace architectural and source-code review.

Record material findings and their resolution in the
applicable implementation verification record.

Do not claim compliance for functionality that has not
been implemented and reviewed.

These standards do not introduce new dependencies, change
approved functional behaviour or expand existing phase scope.

All existing approval, security, source control and
technical verification requirements remain mandatory.

<!-- PHASE2-CORRECTED-IMPLEMENTATION-INSTRUCTIONS -->

## Phase 2 - Corrected implementation instructions

Approval date: 8 December 2026.

Architectural references: AD-093 through AD-097.

These instructions govern the remaining Phase 2
implementation and verification activities.

Where earlier implementation instructions conflict
with these instructions, the approved architectural
corrections govern.

### Native-first implementation

- Prefer supported native Playwright capabilities.
- Do not introduce a custom test runner.
- Do not introduce a custom test discovery engine.
- Do not introduce a custom test scheduler.
- Do not introduce a custom browser resource manager.
- Preserve native browser, context and page ownership.
- Preserve native worker scheduling and retry behavior.
- Preserve native terminal and VS Code compatibility.
- Retain the approved single native execution project.
- Introduce framework components only where required
  by approved framework responsibilities.

### Engineering standards

Continue applying all approved engineering principles:

- EP-01 - Single Responsibility Principle.
- EP-02 - Open/Closed Principle.
- EP-03 - Liskov Substitution Principle.
- EP-04 - Interface Segregation Principle.
- EP-05 - Dependency Inversion Principle.
- EP-06 - Don't Repeat Yourself.
- EP-07 - Single Source of Truth.
- EP-08 - Keep It Simple.
- EP-09 - You Aren't Gonna Need It.
- EP-10 - Separation of Concerns.
- EP-11 - Composition over Inheritance.
- EP-12 - Loose Coupling.
- EP-13 - High Cohesion.
- EP-14 - Immutability.
- EP-15 - Native-first implementation.

Avoid unnecessary wrappers, generic utility frameworks,
speculative abstractions and duplicated configuration.

Retain centralized type ownership and approved
component dependency boundaries.

Retain the mandatory 400-line implementation source-file limit.
Test specification files (*.spec.ts) are exempt.

Do not introduce additional dependencies or path
aliases without explicit approval.

### Business test discovery

- Maintain business test directory associations
  in execution-registry.config.ts.
- Retain hierarchy.config.ts as the authoritative
  source of valid business combinations.
- Validate registry associations against the
  authoritative hierarchy configuration.
- Maintain directory paths only in the registry.
- Do not register individual spec filenames or
  TestCaseIds in the registry.
- Translate resolved business directories into
  native Playwright discovery configuration.
- Use native testDir and testMatch capabilities.
- Support specDriven and dataDriven directories.
- Allow native discovery of newly added spec files.
- Do not hardcode business hierarchy values within
  individual business spec files.
- Retain explicit TestCaseId metadata.
- Preserve composite logical business test identity.
- Preserve independent framework test discovery.

Do not introduce actual business test implementation
or unnecessary empty business directories during
Phase 2.

### Execution context and lifecycle

- Separate discovery-time configuration context
  from execution-specific runtime identity.
- Generate a fresh identity for every independent
  execution.
- Do not reuse configuration-session identity as
  the identity of subsequent independent executions.
- Use the approved business-readable run naming
  convention with a local timestamp.
- Maintain collision protection.
- Preserve immutable run, worker and test contexts.
- Prevent stale execution context propagation.
- Prepare discovery-dependent information before
  native test registration.
- Do not rely exclusively on native global setup
  for per-execution lifecycle ownership.
- Use supported native lifecycle integration points.
- Preserve applicable execution validation before
  test bodies execute.

### Native reporting and artifact preservation

- Preserve native Playwright report generation.
- Preserve native report filenames and contents.
- Allow native reporters to complete generation
  before applicable artifact preservation.
- Preserve completed native execution artifacts
  during PostExecution.
- Use the approved reports/<runId>/ destination.
- Validate applicable artifact source and
  destination paths.
- Prevent stale artifact association.
- Preserve previous execution artifacts.
- Do not perform indiscriminate cleanup.
- Preserve original native execution outcomes.
- Report required framework finalization failures
  separately from native test failures.
- Do not regenerate native Playwright reports.

Discovery-only operations shall not execute test
bodies, perform execution-specific report preservation
or generate execution-specific Excel reports.

Actual Allure integration, Evidence Factory and
Excel reporting remain assigned to Phase 4.

Full simultaneous independent-run isolation
remains assigned to Phase 5.

### Remaining implementation sequence

Complete the following activities in order:

1. Complete authoritative documentation corrections.
2. Complete C02 corrective implementation.
3. Complete C03 implementation.
4. Complete C04 integrated acceptance tests.
5. Perform consolidated engineering review.
6. Perform consolidated technical quality verification.
7. Perform consolidated macOS runtime verification.
8. Perform consolidated Windows runtime verification.
9. Complete requirements traceability.
10. Obtain explicit Phase 2 acceptance.
11. Complete repository delivery and version tagging.
12. Archive relevant review evidence and clean
    projectReview.

Retain the existing Phase 2 feature branch.

Preserve the completed C01 baseline.

### Verification discipline

Do not perform individual verification after every
source file or documentation update.

Perform consolidated documentation verification
after completing all affected documentation updates.

Retain applicable checkpoint-level static checks.

Complete remaining C02, C03 and C04 implementation
before consolidated runtime verification.

Retain all four mandatory technical quality gates:

- TypeScript type checking.
- ESLint verification.
- Prettier formatting verification.
- Dependency Cruiser verification.

Reuse existing verified native compatibility
evidence within its original verified scope.

Do not repeat completed native Playwright
verification without a justified implementation need.

Do not perform additional standalone technical POCs
unless a genuine technical blocker requires them.

Do not treat diagnostic verification as permanent
implementation acceptance.

Do not claim successful verification without
supporting execution evidence.

### Working practices

- Continue one implementation step at a time.
- Request project owner approval only for new
  decisions or scope changes.
- Do not reopen previously approved decisions
  without a justified reason.
- Keep routine verification responses concise.
- Do not assume direct access to the local repository.
- Use cross-platform Node.js APIs for permanent
  framework filesystem and path operations.
- Use shell and Node.js for repository activities.
- Do not introduce Python-based repository tooling.
- Keep temporary review files and diagnostics
  within projectReview.
- Preserve authoritative project documentation.
- Clearly distinguish approved, implemented,
  verified and accepted functionality.
- Disclose known limitations, blockers and
  unapproved implementation assumptions.

Retain projectReview evidence until Phase 2 closure.

Archive relevant evidence outside the repository
and verify the archive before cleaning projectReview.

Do not modify Git ignore policies solely to
accommodate temporary review artifacts.

### Scope preservation

Phase 3 through Phase 8 delivery boundaries
remain unchanged.

The architectural corrections do not authorize
additional functional scope.

Permanent implementation and integrated acceptance
remain outstanding.

## Documentation maintenance policy

Architectural reference: AD-098.

Effective from 8 December 2026.

| Document                | Update trigger                                            |
| ----------------------- | --------------------------------------------------------- |
| PROJECT_INSTRUCTIONS.md | Project-wide instructions or engineering standards change |
| REQUIREMENTS.md         | Functional or non-functional requirements change          |
| ARCHITECTURE.md         | Architectural changes are approved                        |
| DECISION_LOG.md         | Significant decisions are approved or superseded          |
| DELIVERY_PLAN.md        | Scope, milestones or delivery sequence changes            |
| CHANGE_TRACKER.md       | Implementation checkpoint completion, where necessary     |
| VERIFICATION_REPORT.md  | Formal verification completion                            |
| README.md               | Phase completion                                          |
| RELEASE_NOTES.md        | Phase completion before release                           |

During implementation:

- Prioritize permanent source code and automated tests.
- Update only directly affected authoritative documents.
- Retain temporary evidence within projectReview.
- Avoid unnecessary documentation duplication.
- Apply DRY, SSOT and KISS to documentation.
- Perform consolidated documentation review at phase closure.

### Native-first implementation priority

Use supported native Playwright capabilities as
the first implementation choice.

Build framework functionality around native
Playwright rather than replacing its capabilities.

Introduce custom functionality only where an
approved requirement cannot adequately be satisfied
using supported native capabilities.

Retain all approved engineering principles
EP-01 through EP-15.

## AD111 - Generic framework independence

The reusable framework shall be organization- and domain-independent.
Consumer organizations shall configure supported hierarchy levels,
values, discovery locations and reporting destinations without modifying
reusable framework source. Allianz is a consumer, not a framework dependency.

Configuration shall be authoritative. Support zero or more ordered hierarchy
levels, including adding, removing, renaming and reordering levels.
Consumers remain responsible for moving their corresponding automation assets.
Installed software and pinned package versions remain prerequisites.
Apply this principle to future data, schema and reporting implementations
within their approved phase boundaries.

The optional VS Code companion extension shall adapt to the verified generic
framework, not require changes to it. No IDE-specific core code, dependencies,
configuration files or execution contract changes are permitted. Escalate any
integration blocker requiring a core change for owner approval.

### Evidence cleanup clarification

The owner-approved final verification record supersedes earlier mandatory
archive instructions. Retain temporary evidence until applicable formal
verification is recorded, then clean projectReview and generated reporting
artifacts before implementation commits and pushes. No external archive is
required. Do not remove existing historical archives. At implementation
completion projectReview shall be empty. Preserve tracked source and records.
