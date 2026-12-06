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
- Deliver cumulative source packages.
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
| Phase 1.4 | Final delivery and acceptance | Pending |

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
8. Create the approved version tag and GitHub release.
9. Begin the next phase from the accepted main baseline.

No separate cumulative ZIP packages are required.

Phase 1 final repository delivery preparation is
complete subject to review of the generated
verification output and C04.

Final acceptance, merge and release remain pending.
