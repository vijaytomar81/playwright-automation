# Phase Delivery Plans

Each phase has its own delivery-plan document so its sequence, prerequisites,
verification, and completion gate can be reviewed independently.

## Delivery plans

- [Phase 3 — Data Layer](Phase03_Data_Layer_Delivery_Plan.md)
- [Phase 4 — Reporting and Evidence Factory](Phase04_Reporting_and_Evidence_Factory_Delivery_Plan.md)
- [Phase 5 — Parallel Execution and Resource Isolation](Phase05_Parallel_Execution_and_Resource_Isolation_Delivery_Plan.md)
- [Phase 6 — Environment Setup and API Integration](Phase06_Environment_Setup_and_API_Integration_Delivery_Plan.md)
- [Phase 7 — Fixture Integrations](Phase07_Fixture_Integrations_Delivery_Plan.md)
- [Phase 8 — Business-Level Tests and Journeys](Phase08_Business_Level_Tests_and_Journeys_Delivery_Plan.md)
- [Phase 9 — BrowserStack Integration](Phase09_BrowserStack_Integration_Delivery_Plan.md)
- [Phase 10 — Playwright Test Explorer Hierarchy Selection](Phase10_Playwright_Test_Explorer_Hierarchy_Selection_Delivery_Plan.md)
- [Phase 11 — Jenkins Integration](Phase11_Jenkins_Integration_Delivery_Plan.md)
- [Phase 12 — Final Validation and Delivery](Phase12_Final_Validation_and_Delivery_Plan.md)

Phases 1 and 2 have already been delivered. Their records are available in the
[Phase Scope Overview](PHASE_SCOPE.md), the detailed [Delivery Plan](DELIVERY_PLAN.md),
and the [Verification Report](VERIFICATION_REPORT.md).

## Common delivery controls

Each phase extends the last accepted baseline. Confirm the phase requirements
and scope before implementation, use a phase-specific feature branch, and keep
work reviewable in checkpoints. Complete applicable quality and functional
verification, update project records, and obtain explicit owner acceptance
before merging to `main`. Create the version tag only as part of the approved
release.

Future branch names and detailed phase requirements are planning baselines;
confirm them at the start of the corresponding phase. Record and approve any
material scope, dependency, architecture, or acceptance change before
expanding a phase.
