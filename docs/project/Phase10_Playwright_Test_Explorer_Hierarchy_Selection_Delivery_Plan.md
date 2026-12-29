# Phase 10 Delivery Plan — Playwright Test Explorer Hierarchy Selection

| Item | Plan |
| --- | --- |
| Version | v0.9.0 (planned) |
| Planned branch | To be confirmed |
| Prerequisite | Phase 9 accepted |
| Status | Planned; implementation choices to be confirmed at phase start |

## Objective

Make the consumer's configured hierarchy combinations selectable in the VS
Code Playwright Test Explorer while preserving native Playwright execution and
the framework's configuration validation.

## Delivery sequence

1. Confirm supported hierarchy configuration shapes, required levels,
   applicable combinations, and the expected Test Explorer selection flow.
2. Derive Playwright projects or an equivalent native Playwright selection
   mechanism from the authoritative hierarchy configuration. Do not hardcode
   business, brand, product, or channel values in framework or IDE integration
   code.
3. Ensure VS Code test discovery can load the main `playwright.config.ts`
   without requiring an execution selection to already exist. Discovery must
   not start tests or silently choose a business or hierarchy combination.
4. Pass the selected hierarchy values into execution and retain fail-fast
   validation for missing, ambiguous, or unsupported endpoint/configuration
   mappings.
5. Keep command-line runs and custom test-location runs compatible with the
   same hierarchy configuration and selection rules.
6. Document how consumers add or change hierarchy values and how users select
   a configured combination in Test Explorer.
7. Verify project discovery, selection, execution parameter resolution,
   invalid-selection diagnostics, and behavior when the hierarchy
   configuration changes.
8. Update architecture, operational guidance, verification records, and
   release notes; obtain owner acceptance before closing the phase.

## Verification and completion gate

- Test Explorer lists supported hierarchy combinations sourced from the
  authoritative configuration.
- Adding or changing configured hierarchy values updates the selectable
  projects without editing reusable framework or IDE integration logic.
- Opening or refreshing test discovery does not fail because execution
  parameters have not yet been selected, and discovery does not run tests.
- Selecting a project passes its hierarchy values to the run; invalid or
  ambiguous combinations fail with a clear diagnostic before test execution.
- CLI and custom test-location execution continue to resolve hierarchy
  parameters using the documented rules.
- Evidence and owner acceptance are recorded before the next phase.

## Boundaries

This phase covers hierarchy-aware Playwright project discovery and selection.
It does not add business journeys, new hierarchy values, or an IDE-specific
framework dependency. Jenkins credential injection belongs to Phase 11; final
integrated cross-platform and security validation belongs to Phase 12.
