# Phase 6 Delivery Plan — Business Integration and Test Journeys

| Item | Plan |
| --- | --- |
| Version | v0.6.0 |
| Planned branch | `feature/phase-06-business-integration` |
| Prerequisite | Phase 5 accepted |
| Status | Planned; journeys and endpoint mappings to be confirmed |

## Objective

Implement approved business-level automation journeys on top of the accepted
framework, configuration, Data Layer, reporting, and isolation capabilities.

## Delivery sequence

1. Confirm the consumer businesses, brands, products, channels, environments,
   and journeys included in the approved implementation.
2. Confirm required test data, expected outcomes, and any external integration
   dependencies; obtain approval for dependency changes.
3. Define typed, modular endpoint configuration for `DEV`, `TEST`, `UAT`,
   `DEMO` and `NFT`, organized by named system (for example CustomerPortal,
   AZSupportPortal, SAPSupportPortal, Backdating, AGGTestTool, ActiveMQPortal,
   TestingAPI and BackOfficeApi).
4. Resolve each requested system URL using the selected environment and
   Business/Brand/Product hierarchy. Add channel-level overrides only where a
   system has channel-specific URLs; otherwise use the product target for its
   configured channels. Fail configuration clearly when a target is missing
   or ambiguous; never silently fall back to another environment or hierarchy.
5. Associate credentials with endpoint or credential profiles. Load secret
   values from ignored local environment files or an approved secrets store;
   never commit or log secret values. Provide sanitized templates where useful.
6. Implement journeys in the consumer automation layer using the reusable
   framework, resolved endpoints, credentials and configured hierarchy.
7. Verify applicable data and configuration combinations, expected outcomes,
   and failure diagnostics. Verify native Playwright selection, execution,
   reporting and parallel-run isolation compatibility.
8. Update requirements traceability, verification records, and release notes.
9. Obtain owner acceptance, merge to `main`, and prepare the approved v0.6.0
   release.

## Verification and completion gate

- Each approved journey has clear setup, execution, and expected-result checks.
- Every requested endpoint resolves for its selected environment and hierarchy;
  missing and ambiguous mappings fail before test execution.
- Credential values remain outside Git and generated artifacts; tests receive
  only the credentials required for their selected endpoint/profile.
- Required configuration and data combinations pass.
- Applicable regression, platform, reporting, and isolation checks pass.
- Quality gates and approved functional checks pass; evidence is recorded.
- Owner acceptance is recorded before merge and release.

## Boundaries

Only approved business journeys and integrations are included. Jenkins
pipeline work, including secure injection of endpoint credentials, belongs to
Phase 7; final integrated security and cross-platform validation belongs to
Phase 8.
