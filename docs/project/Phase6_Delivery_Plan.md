# Phase 6 Delivery Plan — Business Integration and Test Journeys

| Item           | Plan                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Version        | v0.6.0                                                                     |
| Planned branch | `feature/phase-06-business-integration`                                    |
| Prerequisite   | Phase 5 accepted                                                           |
| Status         | In progress; Milestone 1 completed, Milestone 2 implementation in progress |

## Objective

Implement approved business-level automation journeys on top of the accepted
framework, configuration, Data Layer, reporting, and isolation capabilities.

## Milestone tracking

| Milestone                    | Scope                                                                                                                                                                                                                                                                                                                                                               | Status                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1. Environment configuration | Typed environment and application endpoint configuration for `DEV`, `TEST`, `UAT`, `DEMO`, `NFT` and `LOCALHOST`; hierarchy resolution, pre-execution loading and validation, optional sanitized detail logging, endpoint placeholders, and local secret-file loading from a shared template.                                                                       | Completed                                     |
| 2. Email and API integration | Gmail OAuth message matching and six-digit verification-code extraction; Claims Create Claim (`POST`) and Full Policy Lookup (`GET`) request/response support using selected environment and hierarchy configuration. Product-specific Motor and Home request templates use test-supplied customer and policy data. Further integrations remain pending discussion. | Initial implementation ready for owner review |

Business journeys, expected outcomes, and integration test coverage remain in
Phase 6 scope and will be defined with the consumer teams before implementation.

## Delivery sequence

1. Confirm the consumer businesses, brands, products, channels, environments,
   and journeys included in the approved implementation.
2. Confirm required test data, expected outcomes, and any external integration
   dependencies; obtain approval for dependency changes.
3. Define typed, modular endpoint configuration for `DEV`, `TEST`, `UAT`,
   `DEMO`, `NFT` and `LOCALHOST`, organized by the approved systems:
   CustomerPortal, SAPIENS_SUPPORT_PORTAL, ALLIANZ_SUPPORT_PORTAL,
   BackdatingTool, AGGTestTool, BackOfficeApi, ActiveMQPortal, CTMAgg,
   CNFAgg, MSMAgg, GoCoAgg, GmailAPI and Claims.
4. Resolve each requested system URL using the selected environment and
   Business/Brand/Product hierarchy. Add channel-level overrides only where a
   system has channel-specific URLs; otherwise use the product target for its
   configured channels. Fail configuration clearly when a target is missing
   or ambiguous; never silently fall back to another environment or hierarchy.
5. Associate credentials with endpoint or credential profiles. Load secret
   values from ignored local environment files or an approved secrets store;
   never commit or log secret values. Provide sanitized templates where useful.
6. Implement approved journeys and integrations in the consumer automation
   layer using the reusable framework, resolved endpoints, credentials and
   configured hierarchy. Current Milestone 2 work is limited to Gmail message
   matching/verification-code extraction and the two approved Claims operations.
   Motor and Home payload construction is product-specific and shared across
   currently configured business/brand combinations; future business or brand
   schema variants can add their own templates and builders.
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
Phase 8; final integrated security and cross-platform validation belongs to
Phase 9. Playwright Test Explorer hierarchy selection is planned for Phase 7.
