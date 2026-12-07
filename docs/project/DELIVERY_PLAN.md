# Delivery Plan

| Phase | Version | Scope |
| --- | --- | --- |
| 1 | v0.1.0 | Foundation setup |
| 2 | v0.2.0 | Configuration and execution framework |
| 3 | v0.3.0 | Data Layer |
| 4 | v0.4.0 | Reporting and EvidenceFactory |
| 5 | v0.5.0 | Parallel execution |
| 6 | v0.6.0 | Business integration |
| 7 | v0.7.0 | Jenkins integration |
| 8 | v1.0.0 | Final validation and delivery |

## Phase 1 delivery batches

- Phase 1.1: Runtime, TypeScript and Playwright.
- Phase 1.2: Code quality and repository standards.
- Phase 1.3: Documentation and foundation validation.
- Phase 1.4: Final delivery and acceptance.

## Delivery standards

- Each phase extends the accepted previous baseline.
- Deliver accepted baselines through GitHub version tags.
- Verify requirements before phase acceptance.
- Obtain explicit approval before merging the phase into main.

<!-- PHASE1-SECURITY-BASELINE -->
## Phase 1 Security Milestone

The approved eight-phase delivery roadmap remains unchanged.

| Batch | Scope | Status |
|---|---|---|
| Phase 1.1 | Playwright and TypeScript foundation | Completed |
| Phase 1.2 | Code quality and repository standards | Completed |
| Phase 1.3 | Documentation and foundation verification | Completed |
| Phase 1.SEC | Dependency security remediation | Accepted |
| Phase 1.4 | Final delivery and acceptance | Completed |

### Phase 1.SEC completion evidence

- Both remediation batches completed.
- All nine foundation tests passed.
- Mandatory security gate passed.
- Seven residual moderate findings explicitly accepted.
- Revised dependency baseline approved.

### Future security checkpoints

| Phase | Required activity |
|---|---|
| Phase 3 | Reassess ExcelJS and validate Data Layer compatibility. |
| Phase 4 | Reassess ExcelJS and validate Evidence Factory compatibility. |
| Phase 6 | Verify business-level integration dependencies. |
| Phase 7 | Verify Jenkins installation and execution. |
| Phase 8 | Complete final cross-platform and security validation. |

Dependency changes remain subject to explicit approval.

No progression to Phase 2 before Phase 1 final acceptance.

<!-- PHASE1-FINAL-DELIVERY -->

## Approved GitHub Delivery Roadmap

AD-071 supersedes the earlier cumulative ZIP delivery
mechanism.

| Phase | Scope | Version tag |
|---|---|---|
| 1 | Foundation | v0.1.0 |
| 2 | Execution Architecture | v0.2.0 |
| 3 | Data Layer | v0.3.0 |
| 4 | Reporting Layer | v0.4.0 |
| 5 | Parallel Execution | v0.5.0 |
| 6 | Business Integration | v0.6.0 |
| 7 | Jenkins Integration | v0.7.0 |
| 8 | Final Validation | v1.0.0 |

### Standard delivery workflow

1. Create the phase-specific feature branch.
2. Complete approved implementation.
3. Execute consolidated verification.
4. Update project documentation and release notes.
5. Commit and push the verified changes.
6. Obtain explicit phase acceptance.
7. Review and merge the pull request into main.
8. Create the approved version tag. Create a GitHub release only when specifically required.
9. Begin the next phase from the accepted main baseline.

No separate cumulative ZIP packages are required.

Phase 1 final repository delivery preparation is
complete subject to review of the generated
verification output and C04.

Final acceptance, merge and version tagging completed on 2026-12-06.

<!-- PHASE2-DOCUMENTATION-BASELINE -->

## AD-073 Delivery Refinement

Git tags identify accepted baselines.

Intermediate GitHub releases and separate cumulative ZIP
packages are not required.

Routine Git operations use user confirmation.
Technical verification and explicit phase acceptance
remain mandatory.

## Phase 2 Delivery Plan

Baseline: v0.1.0.

Target: v0.2.0.

Branch: feature/phase-02-execution.

### Proposed consolidated implementation batches

| Batch | Scope | Status |
|---|---|---|
| Phase 2.0 | Branch creation, documentation alignment and architectural decisions | In progress |
| Phase 2.1 | Configuration and parameter resolution | Proposed |
| Phase 2.2 | Execution context and lifecycle | Proposed |
| Phase 2.3 | Discovery and execution planning | Proposed |
| Phase 2.4 | Integrated verification and acceptance | Proposed |

### Phase 2.1

- Configured business hierarchy.
- Mandatory parameter policies.
- Parameter resolution and validation.
- Effective execution settings.
- Positive and negative parameter tests.

### Phase 2.2

- Execution identity and context.
- Lifecycle integration.
- PreExecution and PostExecution boundaries.
- Artifact path contracts.
- Controlled failure handling.
- Native VS Code and terminal compatibility verification.

### Phase 2.3

- Native discovery integration.
- Explicit test metadata and identity.
- Structured test inventory.
- Execution planning.
- Individual and multiple test selection.
- Discovery-only execution.
- Synthetic data-driven verification.

### Phase 2.4

- Complete Phase 2 regression.
- Phase 1 regression preservation.
- Quality and dependency integrity checks.
- Permanent documentation alignment.
- Explicit Phase 2 acceptance.
- Pull request merge and v0.2.0 tag.

### Phase boundaries

Phase 3: Full Data Layer implementation.

Phase 4: Evidence Factory and complete reporting.

Phase 5: Independent simultaneous execution and
worker resource isolation.

Phase 6: Business automation integration.

Phase 7: Jenkins integration.

Phase 8: Final validation.

The proposed implementation batches require approval.

The existing eight-phase roadmap remains unchanged.

<!-- PHASE2-CROSS-PLATFORM-CORRECTION -->
## Phase 2 — Additional foundation correction commit

Windows foundation verification identified a repository-level
line-ending configuration gap.

An additional correction commit is required before the planned
Phase 2 execution implementation commits.

Commit message:

    fix: enforce cross-platform line endings

Scope:

- Root .gitattributes configuration.
- Previously prepared Phase 2 documentation baseline.
- AD-076 and AD-077 documentation.
- Actual Windows setup and diagnostic results.
- Successful Mac correction verification.

The planned Phase 2 execution implementation commits remain
unchanged.

The correction must be synchronized to Windows before repeating
quality verification and continuing the foundation regression.

No additional release or tag is required.
Phase 1 acceptance remains unchanged.

---

<!-- PHASE2-DIRECTORY-PRESERVATION-CORRECTION -->
## Phase 2 - Directory preservation corrective delivery

An additional corrective commit is required to preserve
the approved directory structure across Git clones.

Branch: feature/phase-02-execution

Proposed commit message:

    fix: preserve framework directory structure across Git clones

Commit scope:

- Nine empty .gitkeep placeholder files.
- Permanent project documentation alignment.
- AD-078 and P2-REQ-048 traceability.
- AD-077 Windows verification update.

Delivery sequence:

1. Create placeholders on Mac - completed.
2. Verify Mac quality gates - completed.
3. Update permanent documentation - in progress.
4. Commit and push from Mac - pending.
5. Synchronize Windows - pending.
6. Verify directory availability - pending.
7. Repeat Windows quality gates - pending.
8. Complete Windows foundation regression - pending.
9. Record final cross-platform verification - pending.

Fresh-clone verification shall be included in future
framework acceptance.

The planned Phase 2 implementation commits C01-C04
remain unchanged.

The accepted Phase 1 release tag remains unchanged.

<!-- PHASE2-CROSS-PLATFORM-VERIFICATION-CLOSURE -->
## Phase 2 cross-platform verification milestone — completed

Completion date: 7 December 2026.

Completed activities:

- macOS development environment verification.
- Windows development environment setup and verification.
- AD-077 cross-platform line-ending correction.
- AD-078 approved directory-preservation correction.
- Quality gates on both platforms.
- Native Playwright terminal and VS Code execution.
- Native HTML, JSON and JUnit report verification.
- Repository integrity verification.
- Independent fresh-clone directory and placeholder verification.
- Temporary verification clone cleanup.

The cross-platform foundation is ready for subsequent Phase 2 work.

The next planned activity is resolution of the remaining Phase 2
architectural decisions before implementation of execution configuration,
parameter resolution, execution context, lifecycle, discovery and planning.

P2-OD-33 is approved through AD-076.
The remaining 32 Phase 2 open decisions are not resolved by this milestone.

The existing Phase 2 delivery scope and acceptance criteria remain unchanged.
