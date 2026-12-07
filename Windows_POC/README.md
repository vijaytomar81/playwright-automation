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

## Activity B.5 - Windows browser availability and native test discovery

Open PowerShell in the repository root.

### Execution commands

    Write-Host "`n--- Installed Playwright browsers ---"
    npx.cmd --no-install playwright install --list

    Write-Host "`n--- Native test discovery ---"
    npx.cmd --no-install playwright test --config=Windows_POC/playwright.config.ts --list

    Write-Host "`n--- Repository status ---"
    git status --short --branch

### Expected results

- Chromium, Firefox and WebKit browser installations listed.
- Exactly four logical POC tests discovered.
- All tests belong to the execution project.
- No duplicate test registrations.
- Repository working tree remains clean.

Share the complete terminal output before proceeding.

## Activity B.6 - Windows default browser and mixed-browser parallel execution

Open PowerShell in the repository root.

### Execution commands

    Remove-Item Env:BROWSER -ErrorAction SilentlyContinue
    Remove-Item Env:POC_SKIP_GLOBAL_SETUP -ErrorAction SilentlyContinue

    Write-Host "`n--- Default browser execution ---"
    npx.cmd --no-install playwright test --config=Windows_POC/playwright.config.ts --workers=2 --output=projectReview/windows-poc/test-results

    Write-Host "`n--- Execution exit code ---"
    Write-Host $LASTEXITCODE

    Write-Host "`n--- Repository status ---"
    git status --short --branch

### Expected results

| Test | Expected browser |
|---|---|
| POC-001 | chromium |
| POC-002 | firefox |
| POC-003 | webkit |
| POC-004 | chromium |

- Global setup validation passes.
- Worker-level browser validation passes.
- All four tests pass using two parallel workers.
- Native browser, context and page assertions pass.
- Execution exit code is 0.
- Repository working tree remains clean.

Share the complete terminal output before proceeding.

## Activity C - Consolidated Windows verification

Activities B.4 and B.5 have already passed.

The consolidated runner supersedes individual execution
instructions from Activity B.6 onward.

### Windows execution

Open PowerShell in the repository root after Git pull.

    $SyntaxErrors = @(
        Get-ChildItem Windows_POC -Filter *.ps1 | ForEach-Object {
            $Tokens = $null
            $Errors = $null
            $null = [System.Management.Automation.Language.Parser]::ParseFile(
                $_.FullName, [ref]$Tokens, [ref]$Errors
            )
            $Errors
        }
    )

    if ($SyntaxErrors.Count -gt 0) {
        $SyntaxErrors | Format-List
    } else {
        powershell.exe -NoProfile -NonInteractive -File Windows_POC/run-verification.ps1
        Write-Host "Runner exit code: $LASTEXITCODE"
    }

### Expected results

- Total verification checks: 25
- Passed: 25
- Failed: 0
- Runner exit code: 0
- Intentional negative tests are expected.
- Repository working tree remains clean.

### Generated output

Complete execution log:

    projectReview\terminal_output.txt

Generated artifacts and reports:

    projectReview\windows-poc\

Previous native reporting output folders are removed
before execution to prevent stale artifact validation.

### Output transfer

After execution, transfer the complete log using the
existing terminal_output.txt workflow.

Do not modify verification source files on Windows.
Do not install or update dependencies without approval.

### Verification limitations

Non-interactive execution does not constitute actual
Jenkins integration verification.

Browser disconnection and worker termination are checked.
Independent browser subprocess monitoring is not included.
