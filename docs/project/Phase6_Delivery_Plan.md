# Phase 6 Delivery Plan — Business Integration and Test Journeys

| Item           | Plan                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Version        | v0.6.0                                                                     |
| Planned branch | `feature/phase-06-business-integration`                                    |
| Prerequisite   | Phase 5 accepted                                                           |
| Status         | In progress; Milestone 1 completed, Milestone 2 integration foundations implemented; business journeys and owner verification remain open |

## Objective

Implement approved business-level automation journeys on top of the accepted
framework, configuration, Data Layer, reporting, and isolation capabilities.

## Milestone tracking

| Milestone                    | Scope                                                                                                                                                                                                                                                                                                                             | Status                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1. Environment configuration | Typed environment and application endpoint configuration for `DEV`, `TEST`, `UAT`, `DEMO`, `NFT` and `LOCALHOST`; hierarchy resolution, pre-execution loading and validation, optional sanitized detail logging, endpoint placeholders, and local secret-file loading from a shared template.                                     | Completed                                                                                   |
| 2. Email and API integration | Gmail OAuth message matching and six-digit verification-code extraction; Claims Create/Update and Full Policy Lookup; modular Allianz/Sapiens Support Portal operations; and Testing API operations. Operation IDs come from operation files; per-integration auth configs assign their schemes; environment hierarchy mappings provide base URLs and credential profiles. | Integration code foundations implemented and static checks pass. Journey scope, confirmed non-TEST URLs, credential provisioning, API auth details and request schemas remain open |

Business journeys, expected outcomes, and integration test coverage remain in
Phase 6 scope and will be defined with the consumer teams before implementation.

## Open integration questions

| Area                 | Current implementation                                                                                                                                                                                                                                           | Open item                                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication       | Shared auth mechanisms support Basic Auth, Bearer tokens, API keys in headers or query parameters, and Basic/Bearer plus API-key combinations. Claims, BackOffice API and Testing API each have an `operation-auth.config.ts` keyed by operation IDs exported from operation files. Environment mappings provide secret profile names. | BackOffice API and Testing API currently select Basic Auth plus query API key from the supplied URL examples. Confirm whether usernames/passwords authenticate each request or obtain a Bearer token. |
| Endpoint URLs        | Every environment has BackOffice API and Testing API mappings. Known TEST gateways are configured; unconfirmed environment or hierarchy targets are explicit placeholders copied from known configuration, with no runtime environment fallback. Claims uses separate write and common gateway roots. | Confirm DEV, UAT, DEMO, NFT and LOCALHOST URLs and any Business/Brand/Product scope differences. Validate endpoint accuracy against each target gateway. |
| API key transport    | Central operation auth configs set query or header placement and the parameter/header name. Claims uses the `apikey` query parameter; BackOffice API and Testing API use `apiKey` based on supplied examples. | Confirm key name and transport against each target gateway when credentials are exercised. |
| Request-body schemas | Claims builds Motor and Home Create/Update bodies from templates and validated mappings. BackOffice party search and Testing API backdating/payment-day operations accept caller-supplied JSON bodies. | Confirm BackOffice search and Testing API body fields and types for approved consumer journeys. |
| Gmail OAuth         | Gmail integration supports matching by recipient, current date, subject patterns and optional body text, plus verification-code extraction with polling. | Provision OAuth credentials locally for each selected account and verify the accepted personal-account reauthorization cycle. The current external-app testing setup requires reauthorization after the refresh token's seven-day lifetime. |
| Journey scope/data  | Integration operations are available for the API areas listed below; Claims has example tests for Motor/Home Create, Update and Full Policy Lookup. | Confirm included businesses, brands, products, channels, environments, journeys, test data, expected outcomes and external dependencies before implementing business journeys. |

## Implemented integration areas

- **Claims API:** Motor and Home Create Claim and Update Claim; POST and PATCH
  update support; Full Policy Lookup; product templates and loss-code mappings.
- **Gmail API:** OAuth message reading, message criteria matching and
  verification-code extraction.
- **BackOffice API:** Get Interaction, Search Party, Get Party Invoices, Get
  Policy Delinquency History and Get External Claims.
- **Testing API:** Send Backdate Request, Preview Backdating and Change Payment
  Day. The payment-day operation is kept separate from the Backdating operation
  folder; all use the Testing API Backdating Tool route.
- **ActiveMQ Portal:** Environment base URL configuration and centralized JMS
  destination definitions.

Quality checks run for the current integration refactor: TypeScript typecheck,
ESLint, Prettier, dependency-cruiser and `git diff --check` all pass. Live API
calls and business-journey acceptance checks have not been completed.

## Delivery sequence

1. Confirm the consumer businesses, brands, products, channels, environments,
   and journeys included in the approved implementation.
2. Confirm required test data, expected outcomes, and any external integration
   dependencies; obtain approval for dependency changes.
3. Define typed, modular endpoint configuration for `DEV`, `TEST`, `UAT`,
   `DEMO`, `NFT` and `LOCALHOST`, organized by the approved systems:
   CustomerPortal, SAPIENS_SUPPORT_PORTAL, ALLIANZ_SUPPORT_PORTAL,
   BackdatingTool, AGGTestTool, BackOfficeApi, TestingAPI, ActiveMQPortal,
   CTMAgg, CNFAgg, MSMAgg, GoCoAgg, GmailAPI and Claims.
4. Resolve each requested system URL using the selected environment and
   Business/Brand/Product hierarchy. Add channel-level overrides only where a
   system has channel-specific URLs; otherwise use the product target for its
   configured channels. Fail configuration clearly when a target is missing
   or ambiguous; never silently fall back to another environment or hierarchy.
5. Associate an authentication type and credential profiles with each API
   operation. Load secret values from ignored per-environment local files or
   an approved secrets store; never commit or log secret values. Provide one
   sanitized shared template.
6. Implement approved journeys and integrations in the consumer automation
   layer using the reusable framework, resolved endpoints, credentials and
   configured hierarchy. Current Milestone 2 integrations include Gmail
   message matching/verification-code extraction, Claims operations, Support
   Portal API operations, and Testing API Backdating operations. Motor and Home
   Claims payload construction is product-specific and shared across currently
   configured business/brand combinations; future business or brand schema
   variants can add their own templates and builders. API request-body schemas
   and real environment URLs remain subject to owner confirmation.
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
