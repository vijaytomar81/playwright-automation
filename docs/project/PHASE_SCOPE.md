# Phase Scope Overview

This document gives a high-level view of the project phases. Detailed
requirements, architecture decisions, and verification criteria remain in the
linked project documents.

## Phase at a glance

| Phase | Version | Scope | Status |
| --- | --- | --- | --- |
| 1 | v0.1.0 | Framework foundation | Completed and released |
| 2 | v0.2.0 | Execution architecture | Accepted and merged; release tag pending |
| 3 | v0.3.0 | Data Layer | Accepted; completed |
| 4 | v0.4.0 | Reporting and Evidence Factory | Ready for implementation |
| 5 | v0.5.0 | Parallel execution and resource isolation | Planned |
| 6 | v0.6.0 | Business integration and test journeys | Planned |
| 7 | v0.7.0 | Playwright Test Explorer hierarchy selection | Planned |
| 8 | v0.8.0 | Jenkins integration | Planned |
| 9 | v1.0.0 | Final validation and delivery | Planned |

## Phase 1 — Framework foundation

Establish the repository, supported runtime, TypeScript and Playwright setup,
code quality standards, project documentation, and the initial verified
baseline.

**Outcome:** reusable framework foundation delivered as v0.1.0.

## Phase 2 — Execution architecture

Build the generic execution foundation: consumer configuration and parameter
resolution, execution context and lifecycle, native Playwright discovery and
selection, browser execution, and execution artifacts. Verify the framework on
macOS and Windows.

**Outcome:** Phase 2 accepted and merged into `main`. The v0.2.0 release tag is
still pending. See the [delivery plan](DELIVERY_PLAN.md) and
[verification report](VERIFICATION_REPORT.md).

## Phase 3 — Data Layer

Read configured consumer workbooks, generate or reuse JSON data, validate it
against the configured schema and execution context, and make data-driven cases
available to native Playwright discovery.

**Outcome:** validated data is ready before test registration, while native
Playwright selection and execution behavior is preserved. The detailed scope
and acceptance checks are in [Delivery Plan — Phase 3](DELIVERY_PLAN.md#phase-3---data-layer-scope-baseline-v030).

## Phase 4 — Reporting and Evidence Factory

Provide reporting and evidence collection for framework executions, including
the approved reporting integration and the required execution artifacts.

**Boundary:** this phase owns reporting and evidence features; it does not
replace native Playwright execution.

## Phase 5 — Parallel execution and resource isolation

Support independent simultaneous runs and isolate their execution resources
and outputs so concurrent work does not interfere across runs.

## Phase 6 — Business integration and test journeys

Implement business-level automation journeys using the reusable framework,
consumer configuration, and data capabilities delivered by earlier phases.

## Phase 7 — Playwright Test Explorer hierarchy selection

Make configured Business/Brand/Product/Channel hierarchy combinations
available as selectable Playwright projects in the VS Code Playwright Test
Explorer. Generate the selectable projects from the authoritative hierarchy
configuration and its required levels; do not hardcode business or hierarchy
values in the reusable framework. Loading the main Playwright configuration
for discovery must not fail merely because execution parameters have not yet
been selected. A selected project must provide its hierarchy parameters to
normal execution and retain the existing early validation for missing,
ambiguous or unsupported combinations. Keep CLI selection and custom test
location execution compatible.

## Phase 8 — Jenkins integration

Integrate framework execution into Jenkins and verify the configured pipeline
workflow.

## Phase 9 — Final validation and delivery

Run final integrated validation across supported platforms, complete the
security and regression checks, and prepare the v1.0.0 delivery and acceptance.

## Phase boundaries

- Phase 3 owns data preparation and data-driven registration; reporting belongs
  to Phase 4.
- Phase 5 owns simultaneous-run and resource isolation; business journeys
  belong to Phase 6.
- Phase 7 owns Playwright Test Explorer hierarchy selection; Phase 8 owns
  Jenkins integration; final cross-platform and security validation belongs
  to Phase 9.
- Later phase work does not change the native Playwright execution ownership
  established in Phase 2.

For detailed requirements and decisions, see the
[Delivery Plan](DELIVERY_PLAN.md), [Requirements](REQUIREMENTS.md),
[Architecture](ARCHITECTURE.md), and [Decision Log](DECISION_LOG.md).

For the planned work sequence and completion gates, see the
[Phase-wise Delivery Plan](PHASE_DELIVERY_PLAN.md).
