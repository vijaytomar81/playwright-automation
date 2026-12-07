# Windows Native Playwright Compatibility POC

## Activity B.4 - Windows synchronization and environment verification

Open PowerShell in the repository root.

### Execution commands

    git status --short --branch
    git pull --ff-only

    Write-Host "`n--- Latest commit ---"
    git log -1 --oneline

    Write-Host "`n--- Windows POC source files ---"
    Get-ChildItem Windows_POC -Filter *.ts -File | Select-Object Name

    Write-Host "`n--- Node.js version ---"
    node --version

    Write-Host "`n--- npm version ---"
    npm.cmd --version

    Write-Host "`n--- Playwright version ---"
    npx.cmd --no-install playwright --version

    Write-Host "`n--- Repository status ---"
    git status --short --branch

### Expected results

| Component | Expected |
|---|---|
| Branch | feature/phase-02-execution |
| POC TypeScript files | 5 |
| Node.js | 24.22.1 |
| npm | 11.19.1 |
| Playwright | 1.62.1 |

### Instructions

- Share the complete terminal output.
- Do not modify source files on Windows.
- Do not install or update dependencies without approval.
- Wait for the next verification activity.
- All source changes must originate from macOS.
- Windows receives source changes through Git pull.
