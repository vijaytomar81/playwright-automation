# Phase 6 Delivery Plan — Environment Setup and API Integration

| Item           | Plan                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Version        | v0.6.0                                                                     |
| Planned branch | `feature/phase-06-environment-api-integration`                             |
| Prerequisite   | Phase 5 accepted                                                           |
| Status         | Partially closed; environment setup and reusable integration foundations are implemented; owner-confirmed API contracts, environment details and verification remain open |

## Objective

Complete typed environment configuration, secret-profile loading, and reusable
API integrations on top of the accepted framework, Data Layer, reporting, and
isolation capabilities. Business-level UI and API test journeys are assigned
to Phase 7.

## Milestone tracking

| Milestone                    | Scope                                                                                                                                                                                                                                                                                                                             | Status                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1. Environment configuration | Typed environment and application endpoint configuration for `DEV`, `TEST`, `UAT`, `DEMO`, `NFT` and `LOCALHOST`; hierarchy resolution, pre-execution loading and validation, optional sanitized detail logging, endpoint placeholders, and local secret-file loading from a shared template.                                     | Completed                                                                                   |
| 2. Email and API integration | Gmail OAuth message matching and six-digit verification-code extraction; Claims Create/Update and Full Policy Lookup; modular Allianz/Sapiens Support Portal operations; and Testing API operations. Operation IDs come from operation files; per-integration auth configs assign their schemes; environment hierarchy mappings provide base URLs and credential profiles. | Partially closed: integration foundations are implemented. Owner-confirmed request contracts for applicable operations, remaining environment and credential details, and live verification remain open |

Business journeys, POMs, test cases, business test data and expected outcomes
are outside Phase 6 and are planned for Phase 7.

## Open integration questions

| Area                 | Current implementation                                                                                                                                                                                                                                           | Open item                                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication       | Shared auth mechanisms support Basic Auth, Bearer tokens, API keys in headers or query parameters, and Basic/Bearer plus API-key combinations. Claims, BackOffice API and Testing API each have an `operation-auth.config.ts` keyed by operation IDs exported from operation files. Environment mappings provide secret profile names. | BackOffice API and Testing API currently select Basic Auth plus query API key from the supplied URL examples. Confirm whether usernames/passwords authenticate each request or obtain a Bearer token. |
| Endpoint URLs        | Every environment has BackOffice API and Testing API mappings. Known TEST gateways are configured; unconfirmed environment or hierarchy targets are explicit placeholders copied from known configuration, with no runtime environment fallback. Claims uses separate write and common gateway roots. | Confirm DEV, UAT, DEMO, NFT and LOCALHOST URLs and any Business/Brand/Product scope differences. Validate endpoint accuracy against each target gateway. |
| API key transport    | Central operation auth configs set query or header placement and the parameter/header name. Claims uses the `apikey` query parameter; BackOffice API and Testing API use `apiKey` based on supplied examples. | Confirm key name and transport against each target gateway when credentials are exercised. |
| Request-body schemas | Claims builds Motor and Home Create/Update bodies from templates and validated mappings. BackOffice party search and Testing API backdating/payment-day operations have request plumbing, but the owner has not confirmed their API body contracts. Legacy-project source is available but is not yet confirmed as authoritative for this implementation. | Obtain an authoritative sanitized request example or API contract for each applicable BackOffice and Testing API write operation. Confirm required/optional fields, types, allowed values, defaults, and which values are derived by helpers versus supplied by tests. Confirm whether the legacy Testing API builders and shapes still match the target API. Do not treat legacy examples as approved contracts or infer missing schemas. |
| Gmail OAuth         | Gmail integration supports matching by recipient, current date, subject patterns and optional body text, plus verification-code extraction with polling. | Provision OAuth credentials locally for each selected account and verify the accepted personal-account reauthorization cycle. The current external-app testing setup requires reauthorization after the refresh token's seven-day lifetime. |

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

## Partial closure disposition

Phase 6 is partially closed at the current checkpoint. The environment and
integration architecture, operation exports, authentication mechanisms,
credential-profile wiring, and the documented Claims and Gmail capabilities
are implemented. This checkpoint does not represent final Phase 6 acceptance
or release readiness.

The following work remains before Phase 6 can be fully closed:

1. Obtain owner-approved request contracts for BackOffice API operations that
   send a body and Testing API write operations, especially Send Backdate
   Request and Change Payment Day. Preview Backdating currently sends an empty
   body in the legacy reference; confirm that contract before treating it as
   authoritative.
2. For each confirmed body, record required and optional fields, types,
   allowed values, defaults, and whether values come from the test, a template,
   or a helper/API lookup. Add or refine typed request builders only after
   those details are supplied.
3. Confirm remaining non-TEST environment URLs and hierarchy scopes, credential
   provisioning, and per-operation authentication/key transport against the
   target services.
4. Verify approved configurations and operations against accessible target
   environments and record the results. Final integrated cross-platform and
   security validation remains in Phase 11.

The legacy project file is a reference only. Its request shapes and helper
behavior are not considered approved for this repository until the owner
confirms they match the current services.

Quality checks run for the current integration refactor: TypeScript typecheck,
ESLint, Prettier, dependency-cruiser and `git diff --check` all pass. Live API
calls and business-journey acceptance checks have not been completed.

## Delivery sequence

1. Confirm the environment, hierarchy scope and named systems that Phase 6
   must configure and support.
2. Confirm endpoint URLs, credential-profile names, auth/key transport and
   API request details needed by each integration. Keep unconfirmed values
   explicit and do not infer them.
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
6. Implement and maintain reusable environment and API integration code for
   approved systems. Current integrations include Gmail message matching and
   verification-code extraction, Claims operations, BackOffice API operations,
   Testing API operations, and ActiveMQ destination configuration.
7. Verify endpoint resolution, credential-profile selection, auth handling,
   sanitized diagnostics and integration compatibility with native Playwright
   execution and Phase 5 parallel-run isolation.
8. Update requirements traceability, verification records, and release notes.
9. Obtain owner acceptance, merge to `main`, and prepare the approved v0.6.0
   release. Fixture integrations are delivered under Phase 7; business-level
   test journeys are delivered under Phase 8.

## Verification and completion gate

- Every requested endpoint resolves for its selected environment and hierarchy;
  missing and ambiguous mappings fail before test execution.
- Credential values remain outside Git and generated artifacts; tests receive
  only the credentials required for their selected endpoint/profile.
- Required environment and integration configuration combinations pass.
- Applicable regression, platform, reporting, and isolation checks pass.
- Quality gates and approved functional checks pass; evidence is recorded.
- Owner acceptance is recorded before merge and release.

## Boundaries

Phase 6 owns environment setup and reusable API integrations. Phase 7 owns
fixture integrations, Phase 8 owns business-level test journeys, Phase 9 owns
BrowserStack integration, Phase 10 owns Playwright Test Explorer hierarchy
selection, Phase 11 owns Jenkins credential injection, and Phase 12 owns final
integrated security and cross-platform validation.
