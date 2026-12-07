# Activity C.6 — Execute consolidated Windows verification

## Prerequisites

- Windows repository synchronized with the remote branch.
- PowerShell opened in the repository root.
- Activities B.4 and B.5 completed successfully.

## Execution

Execute the following in Windows PowerShell:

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

## Expected final summary

    TOTAL: 25
    PASSED: 25
    FAILED: 0
    Runner exit code: 0

## Execution log

    projectReview\terminal_output.txt

## Generated artifacts and reports

    projectReview\windows-poc\

## Instructions

- Allow the consolidated runner to complete.
- Intentional negative test failures are expected.
- Transfer the complete execution log regardless of the results.
- Do not modify source files on Windows.
- Do not install or update dependencies without approval.

## Verification limitations

- PowerShell runtime compatibility remains pending until execution.
- Independent browser subprocess monitoring is not included.
- Actual Jenkins execution remains pending.
