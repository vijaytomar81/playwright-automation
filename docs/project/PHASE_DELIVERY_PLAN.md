# Phase-wise Delivery Plan

This document describes the planned delivery order and completion gates for
each project phase. It complements the [Phase Scope Overview](PHASE_SCOPE.md),
which summarizes what each phase delivers, and the detailed
[Delivery Plan](DELIVERY_PLAN.md), which retains approved requirements,
decisions, and implementation details.

## Delivery approach

Each phase extends the last accepted baseline. At the start of a phase, confirm
its scope and requirements, create or use its feature branch, and break the
work into reviewable checkpoints. Before acceptance, complete implementation,
the applicable quality and functional checks, cross-platform checks where
required, and the documentation updates. Obtain explicit owner acceptance
before merging the phase to `main`; create its version tag only as part of the
approved release.

| Phase | Delivery branch | Depends on | Completion gate |
| --- | --- | --- | --- |
| 1 — Foundation | `feature/phase-01-foundation` | Initial project baseline | Foundation checks pass, owner accepts v0.1.0, merge and tag |
| 2 — Execution Architecture | `feature/phase-02-execution` | Accepted Phase 1 | macOS and Windows checks pass, owner accepts, merge; v0.2.0 tag pending |
| 3 — Data Layer | `feature/phase-03-data-layer` | Phase 2 merged to `main` | Data generation/reuse and native discovery checks pass, owner accepts, merge and approved v0.3.0 tag |
| 4 — Reporting and Evidence | `feature/phase-04-reporting` | Phase 3 accepted | Reporting and evidence checks pass, owner accepts, merge and approved v0.4.0 tag |
| 5 — Parallel Execution | `feature/phase-05-parallel-execution` | Phase 4 accepted | Concurrent-run isolation checks pass, owner accepts, merge and approved v0.5.0 tag |
| 6 — Business Integration | `feature/phase-06-business-integration` | Phase 5 accepted | Approved business journeys pass, owner accepts, merge and approved v0.6.0 tag |
| 7 — Jenkins Integration | `feature/phase-07-jenkins` | Phase 6 accepted | Jenkins workflow checks pass, owner accepts, merge and approved v0.7.0 tag |
| 8 — Final Validation | `feature/phase-08-final-validation` | Phase 7 accepted | Integrated cross-platform/security checks pass, owner accepts v1.0.0, merge and tag |

Branch names for future phases are planning names and may be adjusted to match
repository conventions when those phases begin. Phase 2 is accepted and merged;
its v0.2.0 tag/release remains pending. Phase 3's branch exists and its scope
is defined; implementation completion is pending.

## Phase delivery sequences

### Phase 1 — Framework foundation

1. Establish the repository, supported runtime, TypeScript, and Playwright.
2. Add code quality and repository standards.
3. Document the foundation and verify the initial baseline.
4. Complete final acceptance and release v0.1.0.

**Status:** completed and released.

### Phase 2 — Execution architecture

1. Define generic configuration and parameter resolution.
2. Implement execution context, lifecycle, and native Playwright integration.
3. Integrate discovery, selection, planning, and reporting responsibilities.
4. Run integrated macOS and Windows verification and update project records.
5. Obtain owner acceptance and merge into `main`.

**Status:** accepted and merged. The v0.2.0 tag/release is pending.

### Phase 3 — Data Layer

1. Confirm the approved schema, workbook inputs, and ExcelJS compatibility.
2. Implement `GENERATE_DATA` resolution and configured workbook processing.
3. Implement existing JSON reuse and explicit fresh generation.
4. Validate generated/reused data and expose immutable data before native
   Playwright test registration.
5. Verify failure handling, native selection/Repeat/Retry, CLI and VS Code
   compatibility, quality gates, and macOS/Windows behavior.
6. Record evidence, obtain owner acceptance, merge, and prepare the approved
   v0.3.0 release.

**Status:** scope defined; branch created; implementation pending. See the
[Phase 3 scope baseline](DELIVERY_PLAN.md#phase-3---data-layer-scope-baseline-v030)
for the detailed in-scope/out-of-scope list and acceptance checks.

### Phase 4 — Reporting and Evidence Factory

1. Confirm reporting requirements, evidence inventory, and approved outputs.
2. Implement the reporting and evidence integrations within the approved
   framework boundaries.
3. Verify report contents, artifact destinations, failure cases, and supported
   platform behavior.
4. Document results, obtain owner acceptance, merge, and prepare the approved
   v0.4.0 release.

### Phase 5 — Parallel execution and resource isolation

1. Define isolation requirements for simultaneous independent runs.
2. Implement isolation for run resources and outputs.
3. Verify overlapping runs do not interfere and that failure/cleanup behavior
   remains correct.
4. Document results, obtain owner acceptance, merge, and prepare the approved
   v0.5.0 release.

### Phase 6 — Business integration and test journeys

1. Confirm the approved consumer business journeys and integration needs.
2. Implement journeys using the accepted framework and Data Layer.
3. Verify journey behavior and applicable data/configuration combinations.
4. Document results, obtain owner acceptance, merge, and prepare the approved
   v0.6.0 release.

### Phase 7 — Jenkins integration

1. Confirm the target Jenkins environment and pipeline requirements.
2. Implement the approved Jenkins execution workflow.
3. Verify pipeline execution, results, and required output handling.
4. Document results, obtain owner acceptance, merge, and prepare the approved
   v0.7.0 release.

### Phase 8 — Final validation and delivery

1. Run integrated regression across the accepted phases.
2. Complete supported-platform, dependency/security, and release-readiness
   checks.
3. Resolve approved release blockers and update the final project records.
4. Obtain final owner acceptance, merge, and deliver v1.0.0.

## Change control

If implementation reveals a material scope, dependency, architecture, or
acceptance change, record and approve that change before expanding the phase.
Do not pull work forward from a later phase unless the owner approves the
boundary change.
