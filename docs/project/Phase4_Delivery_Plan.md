# Phase 4 Delivery Plan — Reporting and Evidence Factory

| Item           | Plan                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Version        | v0.4.0                                                                                                                    |
| Planned branch | `feature/phase-04-reporting`                                                                                              |
| Prerequisite   | Phase 3 accepted                                                                                                          |
| Status         | Phase 4 baseline remains closed; post-closure email body extension is implemented and Mac-verified; Windows check pending |

## Objective

Deliver the approved reporting and evidence capabilities for framework runs,
including the Reporting Layer, Allure, and Evidence Factory responsibilities.

## Delivery sequence

1. Confirm reporting requirements, evidence inventory, consumers, and approved
   destinations.
2. Reassess dependency and platform compatibility for the selected reporting
   approach; obtain approval before adding dependencies.
3. Implement reporting and evidence integrations within the existing native
   Playwright execution lifecycle.
4. Verify report contents, artifact destinations, failure cases, and cleanup
   behavior.
5. Verify the supported platform and execution workflows defined by the
   approved requirements.
6. Update architecture, requirements traceability, verification records, and
   release notes.
7. Obtain owner acceptance, merge to `main`, and prepare the approved v0.4.0
   release.

## Implementation milestones

| Milestone                            | Scope                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M01 - Reporting configuration        | Implemented and macOS verified. Define ordered execution fields and Summary sections, validate uniqueness and references, and test combined schemas.                                                                                                                                                                  |
| M02 - Execution data and diagnostics | Implemented and macOS verified. Read native results and execution preparation and framework diagnostics.                                                                                                                                                                                                              |
| M03 - Evidence collection            | Screenshot collection implemented and macOS focused checks passed. Preserve native artifacts, copy screenshots with conflict-safe names, and resolve relative links to the last failed attempt.                                                                                                                       |
| M04 - Excel reports                  | Workbook writer implemented and macOS focused checks passed. Generate the configured Summary, conditional execution and diagnostic worksheets directly in the run folder. Include only evidence schema fields represented in the native Playwright results.json for the execution, retaining schema order and labels. |
| M05 - Allure and lifecycle           | Implemented and macOS verified. Register native Allure and connect report generation to PostExecution with independent failure diagnostics.                                                                                                                                                                           |
| M05.1 - Configurable Excel styling   | Configure workbook, section, field, worksheet and status styles. Validate references and style values and verify saved workbook formatting.                                                                                                                                                                           |
| M06 - Platform verification          | macOS verification passed. Windows verification passed; Windows Allure HTML generation was deferred because Java is unavailable on the corporate machine.                                                                                                                                                             |
| M07 - Closure                        | Traceability and verification records updated; owner authorized Phase 4 closure on 2026-12-16.                                                                                                                                                                                                                        |

Each implementation milestone includes focused tests, the four quality gates
and a review of unexpected warnings. Windows verification is recorded only
after the corresponding checks run on Windows.

## Closure — 2026-12-16

Phase 4 is accepted and closed. The Windows verification archive was reviewed;
the reporting checks passed apart from the Allure CLI/HTML check, which could
not run because Java is unavailable on the corporate Windows machine. The
owner agreed to defer that check. Native Allure integration and macOS Allure
verification remain complete. The Windows Allure HTML check can be revisited
when an approved Java runtime is available.

Channel-level partial-preparation behavior was approved as a Phase 3 execution
policy follow-up (AD-122) after Phase 4 closed and merged. The follow-up uses
the existing Phase 4 run report to retain diagnostics for successful and
failed channels; it does not reopen Phase 4 delivery scope.

Phase closure does not merge the branch or create the v0.4.0 tag. Those remain
subject to the repository's reviewed pull-request and release process.

## Post-closure reporting extension — 2026-12-18

The Phase 4 baseline remains closed. The project owner authorized this separate
Reporting Layer extension without reopening the accepted Phase 4 baseline.

- Generate an email-ready HTML body for each execution and retain it as
  `email-body.html` in that run's `reports/<RunId>/` archive.
- Keep an editable `.md` source template in `reportingLayer/email/templates/`.
- Reuse one execution outcome summary for the Excel workbook and email body,
  including passed, failed, flaky, skipped and pass-rate values.
- Make brand/status colors configurable in Reporting Layer configuration.
- Make failed and flaky scenario list limits independently configurable as a
  maximum count or `all`; show the visible and total counts when limited.
- Keep report destinations and behavior defaults together in
  `configLayer/execution/reporting.config.ts`; validate settings before
  execution.
- Leave email delivery, Jenkins integration and business-specific endpoint
  links outside this extension. Optional report links are supplied by callers.

The extension's focused Mac verification passed: repository quality gates
passed and 87 reporting, artifact-path, reporter and parallel-execution tests
passed. Windows verification is pending. This does not reopen Phase 4 baseline
acceptance or implement email transport.

### M04 evidence column selection

- Use the native Playwright `results.json` as the source for determining which
  evidence fields are present in the execution.
- Use the evidence schema and include only configured fields represented in
  the native results. Match
  attached reporting keys exactly and map native Playwright metadata to its
  schema field where applicable.
- Omit schema fields absent from the entire execution. Use the same selected
  columns for All, Passed, Failed and Skipped worksheets, in schema order and
  with their configured labels.
- Field presence determines inclusion even when a value is empty, zero or
  false. Report unmapped native reporting fields in Missing Reporting Fields.
- Verify absent fields, fields present on only some tests, product-specific
  fields and screenshot attachments against the native results.

### M02 ingestion boundary

The native reader resolves Playwright outcomes and attempts, schema field
presence, unmapped reporting values and native screenshot attachments.
Reporting attachments can be named for a configured field, use
`evidence:<field>`, or contain a JSON object named `evidence`. File-backed
reporting attachments are read only within an explicitly supplied artifact
directory. Preparation reports are read from the execution preparation error's
diagnostic path. Standalone generation reports are excluded.

M05 connects these readers to PostExecution. Execution preparation runs before
native test registration. An execution preparation failure is retained until
the reporter reserves the run directory and writes the diagnostic workbook.

### M04 workbook boundary

The workbook writer accepts the ingested execution, collected screenshot links,
and execution-scoped diagnostics. It writes one workbook directly under the
reserved run directory and rejects an existing destination. Summary section
and field order follow the Summary schema. Browser Details is shown when all
executed cases have the same browser recorded.

M05 connects the writer to PostExecution and supplies runtime browser metadata,
resolved execution context, and execution-triggered preparation diagnostics.
Native Playwright results alone may lack actual browser version and channel.
Automation execution uses the stable path configured by
`reportingConfig.destinations.dataGenerationLogs`
(`playwright-artifacts/data-generation-logs.json` by default), overwrites it for each
run, and copies it into that run's directory during finalization. Standalone
`npm run data:generate` also overwrites this staging file and does not create an
additional timestamped report. Framework diagnostics follow the same staging
pattern using `playwright-artifacts/framework-logs.json`. Existing timestamped JSON
cleanup under `reports/data-preparation` remains separate.

### M05 lifecycle boundary

The native Allure reporter writes to a unique staging directory. PostExecution
copies its results into the run directory, removes the previous project-root
`allure-report/` staging output, and generates fresh HTML there when an Allure
CLI is available. Successful HTML output is copied into the current run's
`allure-report/` archive. The unique raw-results stage remains available.
Unavailable CLI, generation failure, or archive-copy failure produces a
console warning and a warning record in `framework-logs.json`; it does not by
itself fail execution or finalization. Other finalization operations continue
independently. Execution-triggered data-generation diagnostics are copied into
the run directory during PostExecution. Discovery and standalone data
generation do not produce execution workbooks.

### M05.1 styling

Edit `reportingLayer/style/reporting.style.ts` to configure workbook colors, font name,
font size, bold, italic and underline. Colors use six-digit hexadecimal values.
Summary sections and fields, evidence columns and diagnostic worksheets
support overrides. Properties are inherited individually. Worksheet column
overrides take precedence over evidence field overrides. Status colors apply
to status cells and the Summary overall status. Invalid values and unknown
schema references are rejected during configuration validation.

Edit `reportingLayer/style/email.style.ts` to configure the generated HTML
email color palette.

## Verification and completion gate

- Required reports and evidence are produced for the approved execution
  outcomes.
- Destinations and naming follow consumer configuration and do not conflict
  with other runs.
- Failure and cleanup paths are verified.
- Quality gates and approved functional/platform checks pass, and evidence is
  recorded.
- Owner acceptance is recorded before merge and release.

## Boundaries

This phase adds reporting and evidence; it does not introduce a custom test
runner or replace native Playwright discovery and execution. Simultaneous-run
resource isolation is Phase 5.

### Duration display configuration

Set `duration.format` in `configLayer/execution/reporting.config.ts` to choose
the elapsed duration display in Summary and execution worksheets. Supported
choices use editor-completable values such as `duration.mm.ss.SSS`.

| Format         | Example for 3,661,123 ms |
| -------------- | ------------------------ |
| `hh:mm:ss.SSS` | `01:01:01.123`           |
| `hh:mm:ss`     | `01:01:01`               |
| `mm:ss.SSS`    | `61:01.123`              |
| `mm:ss`        | `61:01`                  |
| `hh:mm`        | `01:01`                  |
| `ss.SSS`       | `3661.123`               |
| `ss`           | `3661`                   |

The largest displayed unit includes the full elapsed time in that unit.
Smaller units omitted by the format are truncated.
