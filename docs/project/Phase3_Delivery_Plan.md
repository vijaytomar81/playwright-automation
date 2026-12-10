# Phase 3 Delivery Plan — Data Layer

| Item | Plan |
| --- | --- |
| Version | v0.3.0 |
| Branch | `feature/phase-03-data-layer` (created and pushed) |
| Prerequisite | Phase 2 accepted and merged into `main` |
| Status | Scope defined; implementation pending |

## Objective

Read configured consumer workbook data, generate or reuse JSON, validate it,
and make applicable data-driven cases available before native Playwright test
registration.

## Delivery sequence

1. Confirm the consumer schema, workbook inputs, hierarchy/environment fields,
   and approved partial-data rules.
2. Reassess ExcelJS compatibility and security before relying on it; obtain
   approval for any dependency change.
3. Implement `GENERATE_DATA` resolution using the established parameter
   precedence. Restrict it to `dataDriven` and default it to `false`.
4. Implement configured workbook processing and fresh JSON generation when
   explicitly requested.
5. Implement reuse of existing JSON by default and validate structure, schema,
   hierarchy, environment, and required records.
6. Expose typed, immutable data snapshots before native data-driven test
   registration. Preserve native Playwright discovery, filtering, selection,
   Repeat, and Retry.
7. Verify failure handling, quality gates, CLI and VS Code compatibility, and
   supported macOS/Windows behavior; record the results.
8. Obtain owner acceptance, merge to `main`, and prepare the approved v0.3.0
   release.

## Verification and completion gate

- Valid existing JSON is reused by default; fresh JSON is created only when
  explicitly requested.
- Missing or invalid JSON, schema errors, hierarchy/environment mismatch, and
  generation failures stop applicable discovery with actionable diagnostics.
- Data is available before data-driven test registration.
- Native selection, Repeat/Retry, CLI and VS Code behavior pass on macOS and
  Windows.
- Approved quality gates and the Phase 3 functional suite pass; evidence is
  recorded before owner acceptance.
- Documentation and release notes are current before merge and release.

## Boundaries

Reporting and Evidence Factory work belongs to Phase 4; concurrent-run
isolation to Phase 5; business journeys to Phase 6; Jenkins to Phase 7; and
final cross-platform/security validation to Phase 8. Do not silently
regenerate data or fall back to older JSON after requested generation fails.

See the [approved Phase 3 scope baseline](DELIVERY_PLAN.md#phase-3---data-layer-scope-baseline-v030)
for the detailed in-scope/out-of-scope list.
