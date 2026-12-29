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
| 5 | v0.5.0 | Parallel execution and resource isolation | Completed and owner accepted with documented Windows Allure exception |
| 6 | v0.6.0 | Environment setup and API integration | Partially closed; API contracts and verification remain open |
| 7 | v0.7.0 | Business-level tests and journeys | Planned |
| 8 | v0.8.0 | Playwright Test Explorer hierarchy selection | Planned |
| 9 | v0.9.0 | Jenkins integration | Planned |
| 10 | v1.0.0 | Final validation and delivery | Planned |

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

## Phase 6 — Environment setup and API integration

Complete environment and service endpoint configuration, secrets profiles,
and reusable API integrations, including Gmail API, Claims API, BackOffice API,
Testing API, and ActiveMQ. Business-level UI and API test journeys are assigned
to Phase 8.

## Phase 7 — Fixture integrations

Complete shared Playwright fixture integrations for prepared test data,
application endpoints, browser selection and reporting fields. Provide the
spec-facing APIs through the fixture barrel, and enforce their use with
TypeScript and ESLint checks.

## Phase 8 — Business-level tests and journeys

Implement owner-approved business tests using the integrations and framework
from earlier phases. Define journey actions, POMs where UI automation applies,
test cases, test data, dependencies and expected outcomes before implementing
each journey. API-only journeys use API operations and do not require POMs
unless a UI interaction is part of the approved flow.

## Phase 9 — BrowserStack integration

Integrate approved business journeys with BrowserStack using its supported
Playwright integration. Confirm project, account, environment and execution
requirements before adding settings; source secrets from approved secret inputs
and keep them out of Git and artifacts.

## Phase 10 — Playwright Test Explorer hierarchy selection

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

## Phase 11 — Jenkins integration

Integrate framework execution into Jenkins and verify the configured pipeline
workflow.

## Phase 12 — Final validation and delivery

Run final integrated validation across supported platforms, complete the
security and regression checks, and prepare the v1.0.0 delivery and acceptance.

## Phase boundaries

- Phase 3 owns data preparation and data-driven registration; reporting belongs
  to Phase 4.
- Phase 5 owns simultaneous-run and resource isolation. Phase 6 owns
  environment setup and API integration. Phase 7 owns shared fixture
  integrations, and Phase 8 owns business-level tests and journeys.
- Phase 9 owns BrowserStack integration; Phase 10 owns Playwright Test Explorer
  hierarchy selection; Phase 11 owns Jenkins integration; final cross-platform
  and security validation belongs to Phase 12.
- Later phase work does not change the native Playwright execution ownership
  established in Phase 2.

For detailed requirements and decisions, see the
[Delivery Plan](DELIVERY_PLAN.md), [Requirements](REQUIREMENTS.md),
[Architecture](ARCHITECTURE.md), and [Decision Log](DECISION_LOG.md).

For the planned work sequence and completion gates, see the
[Phase-wise Delivery Plan](PHASE_DELIVERY_PLAN.md).
