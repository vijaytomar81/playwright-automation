# Project Instructions

## Development standards

- Use Node.js 24.22.1 and npm 11.19.1.
- Use the exact dependency versions declared in package.json.
- Use npm ci for reproducible dependency installation.
- Do not introduce, upgrade, downgrade or replace dependencies without approval.
- Maintain strict TypeScript compilation.
- Limit every code file to 400 lines, including comments and blank lines.
- Generated dependency lockfiles are exempt from the line limit.
- Use ESLint, Prettier and Dependency Cruiser.
- Keep generic framework logic independent of business-specific implementations.
- Do not commit credentials, authentication states or generated reports.
- Preserve existing reference repositories.

## Implementation process

- Deliver related components in consolidated implementation batches.
- Define requirements before implementation.
- Verify implementation before committing.
- Automatically accept successful verification checks.
- Review unexpected errors and warnings.
- Obtain approval for architectural changes and phase acceptance.
- Maintain requirements, decisions and implementation tracking.

## Source control

- Maintain one feature branch per delivery phase.
- Create verified intermediate commits.
- Keep main as the accepted project baseline.
- Merge through a reviewed pull request after phase acceptance.
- Use VS Code and GitHub UI for Git operations.

<!-- PHASE1-SECURITY-BASELINE -->
## Phase 1 Security Governance

Approved on 2026-12-06.

- Use Node.js 24.22.1 and npm 11.19.1.
- Maintain exact direct dependency versions.
- Commit the authoritative npm lockfile.
- Use npm ci for reproducible installations.
- Do not manually edit package-lock.json.
- Do not perform unrestricted dependency upgrades.
- Do not use npm audit fix --force.
- Review direct and transitive dependency changes.
- Obtain approval before intentional dependency changes.
- Review full and production dependency audits.
- Zero critical findings are mandatory.
- High findings require remediation or explicit risk acceptance.
- Residual moderate findings require documented acceptance.
- Review deprecation warnings separately from audit findings.
- Do not approve dependency installation scripts automatically.
- Use ExcelJS as the single Excel-processing library.
- Keep projectReview/ excluded from version control.
- Preserve the existing reference repositories.
- Reassess accepted ExcelJS risks during Phases 3 and 4.

The approved Phase 1 baseline contains 24 direct dependencies
and 498 non-root lockfile package entries.

This approved security baseline supersedes earlier dependency
versions and pending security decisions.

<!-- PHASE1-FINAL-DELIVERY -->

## GitHub-Based Delivery Governance

Approved under AD-071.

- GitHub is the authoritative framework repository.
- Maintain one feature branch per implementation phase.
- Preserve the accepted main branch baseline.
- Complete verification before phase acceptance.
- Commit and push through the agreed VS Code workflow.
- Obtain explicit acceptance before merging a phase.
- Review and merge through a pull request.
- Create a version tag and GitHub release after merge.
- Start the next phase from the accepted main baseline.
- Do not generate separate cumulative delivery ZIP files.
- Keep generated reports and local review files excluded.
- Do not commit credentials or machine-specific files.

This decision supersedes all earlier ZIP-based
delivery instructions.
