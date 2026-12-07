$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

$ReviewRoot = Join-Path $RepoRoot 'projectReview'
$OutputRoot = Join-Path $ReviewRoot 'windows-poc'
$LogFile = Join-Path $ReviewRoot 'terminal_output.txt'

New-Item -ItemType Directory -Force -Path $OutputRoot | Out-Null

$Results = [System.Collections.Generic.List[object]]::new()

$OriginalBrowser = $env:BROWSER
$OriginalSkipSetup = $env:POC_SKIP_GLOBAL_SETUP
$OriginalCI = $env:CI
$OriginalForceColor = $env:FORCE_COLOR

function Write-Log {
    param([string]$Message)

    Write-Host $Message
    Add-Content -LiteralPath $LogFile -Value $Message -Encoding UTF8
}

function Add-Result {
    param(
        [string]$Id,
        [string]$Name,
        [bool]$Passed,
        [string]$Details
    )

    $Status = if ($Passed) { 'PASS' } else { 'FAIL' }

    $Results.Add([PSCustomObject]@{
        Id = $Id
        Verification = $Name
        Status = $Status
        Details = $Details
    })

    Write-Log "RESULT: $Id | $Status | $Details"
}

function Invoke-Verification {
    param(
        [string]$Id,
        [string]$Name,
        [string[]]$Arguments,
        [int]$ExpectedExit = 0,
        [string[]]$RequiredPatterns = @()
    )

    Write-Log ''
    Write-Log "=================================================="
    Write-Log "$Id - $Name"
    Write-Log "=================================================="
    Write-Log "BROWSER=$env:BROWSER"
    Write-Log "POC_SKIP_GLOBAL_SETUP=$env:POC_SKIP_GLOBAL_SETUP"
    Write-Log "CI=$env:CI"
    Write-Log "COMMAND: npx.cmd $($Arguments -join ' ')"

    try {
        $PreviousPreference = $ErrorActionPreference

        try {
            $ErrorActionPreference = 'Continue'
            $Output = @(& npx.cmd @Arguments 2>&1)
            $ExitCode = $LASTEXITCODE
        }
        finally {
            $ErrorActionPreference = $PreviousPreference
        }

        $Text = ($Output | ForEach-Object { "$_" }) -join "`n"
        Write-Log $Text

        Write-Log "ACTUAL EXIT CODE: $ExitCode"
        Write-Log "EXPECTED EXIT CODE: $ExpectedExit"

        $Passed = $ExitCode -eq $ExpectedExit

        foreach ($Pattern in $RequiredPatterns) {
            if ($Text -match $Pattern) {
                Write-Log "PATTERN PASS: $Pattern"
            }
            else {
                Write-Log "PATTERN FAIL: $Pattern"
                $Passed = $false
            }
        }

        Add-Result $Id $Name $Passed "Exit code: $ExitCode"

        return $Text
    }
    catch {
        Write-Log "ERROR: $_"
        Add-Result $Id $Name $false "$_"
        return ''
    }
}

function Invoke-Validator {
    param([string]$Id, [string]$Name, [scriptblock]$Action)

    try {
        & $Action | ForEach-Object { Write-Log "$_" }
        Add-Result $Id $Name $true 'Validation completed'
    }
    catch {
        Write-Log "VALIDATION ERROR: $_"
        Add-Result $Id $Name $false "$_"
    }
}

function Set-Browser {
    param([string]$Browser)

    if ($Browser -eq '') {
        Remove-Item Env:BROWSER -ErrorAction SilentlyContinue
    }
    else {
        $env:BROWSER = $Browser
    }
}

function Invoke-NativeBrowserCheck {
    param(
        [string]$Id,
        [string]$Name,
        [string]$Browser,
        [string]$ExpectedBrowser
    )

    Set-Browser $Browser

    $Arguments = @(
        '--no-install', 'playwright', 'test',
        '--config=Windows_POC/playwright.config.ts',
        'native-browser.spec.ts',
        '--workers=2',
        "--output=$OutputRoot/$Id"
    )

    $Patterns = @(
        '4 passed',
        'using 2 workers',
        "GLOBAL VALIDATION: PASS $ExpectedBrowser",
        "WORKER VALIDATION: PASS $ExpectedBrowser",
        "POC-001 browser: $ExpectedBrowser",
        'POC-002 browser: firefox',
        'POC-003 browser: webkit',
        "POC-004 browser: $ExpectedBrowser"
    )

    $null = Invoke-Verification `
        -Id $Id `
        -Name $Name `
        -Arguments $Arguments `
        -RequiredPatterns $Patterns
}

Set-Content -LiteralPath $LogFile -Value '' -Encoding UTF8

try {
    foreach ($Folder in @('native-reporting', 'native-reporting-failure-only')) {
        $Path = Join-Path $OutputRoot $Folder
        if (Test-Path -LiteralPath $Path) {
            Remove-Item -LiteralPath $Path -Recurse -Force
        }
    }

    $env:CI = 'true'
    $env:FORCE_COLOR = '0'

    Remove-Item Env:POC_SKIP_GLOBAL_SETUP `
        -ErrorAction SilentlyContinue

    Write-Log 'WINDOWS NATIVE PLAYWRIGHT VERIFICATION'
    Write-Log "START: $(Get-Date -Format o)"
    Write-Log "REPOSITORY: $RepoRoot"
    Write-Log "COMMIT: $(git rev-parse HEAD)"
    Write-Log "NODE: $(node --version)"
    Write-Log "NPM: $(npm.cmd --version)"

    Invoke-NativeBrowserCheck `
        'W01' 'Default Chromium and parallel execution' `
        '' 'chromium'

    Invoke-NativeBrowserCheck `
        'W02' 'Explicit Firefox and override precedence' `
        'firefox' 'firefox'

    Invoke-NativeBrowserCheck `
        'W03' 'Explicit WebKit and override precedence' `
        'webkit' 'webkit'

    Invoke-NativeBrowserCheck `
        'W04' 'Whitespace and case normalization' `
        ' FIREFOX ' 'firefox'

    Set-Browser ' invalid '

    $NativeArguments = @(
        '--no-install', 'playwright', 'test',
        '--config=Windows_POC/playwright.config.ts',
        'native-browser.spec.ts',
        '--workers=2'
    )

    $null = Invoke-Verification `
        -Id 'W05' `
        -Name 'Invalid browser discovery independence' `
        -Arguments ($NativeArguments + '--list') `
        -RequiredPatterns @('Total: 4 tests in 1 file')

    $null = Invoke-Verification `
        -Id 'W06' `
        -Name 'Invalid browser global setup rejection' `
        -Arguments ($NativeArguments + "--output=$OutputRoot/W06") `
        -ExpectedExit 1 `
        -RequiredPatterns @(
            'GLOBAL VALIDATION: START',
            'INVALID_EXECUTION_BROWSER'
        )

    $env:POC_SKIP_GLOBAL_SETUP = 'true'

    $null = Invoke-Verification `
        -Id 'W07' `
        -Name 'Invalid browser worker-level rejection' `
        -Arguments ($NativeArguments + "--output=$OutputRoot/W07") `
        -ExpectedExit 1 `
        -RequiredPatterns @(
            'INVALID_EXECUTION_BROWSER',
            '4 failed'
        )

    Remove-Item Env:POC_SKIP_GLOBAL_SETUP `
        -ErrorAction SilentlyContinue

    foreach ($Browser in @('chromium', 'firefox', 'webkit')) {
        Set-Browser $Browser

        $Id = "W08-$Browser"

        $ExecutionText = Invoke-Verification `
            -Id $Id `
            -Name "Browser reuse and context isolation - $Browser" `
            -Arguments @(
                '--no-install', 'playwright', 'test',
                '--config=Windows_POC/playwright.config.ts',
                'context-isolation.spec.ts',
                '--workers=1',
                "--output=$OutputRoot/$Id"
            ) `
            -RequiredPatterns @(
                '2 passed',
                'BROWSER REUSE: PASS',
                'CONTEXT AND PAGE IDENTITY: PASS',
                'PREVIOUS CONTEXT AND PAGE CLEANUP: PASS',
                'COOKIE ISOLATION: PASS',
                'LOCAL STORAGE ISOLATION: PASS',
                'SESSION STORAGE ISOLATION: PASS',
                'ACTIVE CONTEXT COUNT: PASS',
                'BROWSER FIXTURE RELEASED',
                'BROWSER DISCONNECTED',
                'CONTEXT CLOSED',
                'PAGE CLOSED'
            )

        Invoke-Validator "$Id-cleanup" 'Native resource cleanup' {
            & "$PSScriptRoot/validate-cleanup.ps1" -ExecutionText $ExecutionText
        }

        $Id = "W09-$Browser"

        $ExecutionText = Invoke-Verification `
            -Id $Id `
            -Name "Assertion failure and worker recovery - $Browser" `
            -Arguments @(
                '--no-install', 'playwright', 'test',
                '--config=Windows_POC/playwright.config.ts',
                'failure-cleanup.spec.ts',
                '--workers=1',
                "--output=$OutputRoot/$Id"
            ) `
            -ExpectedExit 1 `
            -RequiredPatterns @(
                '1 failed',
                '1 passed',
                'POC_INTENTIONAL_ASSERTION_FAILURE',
                'FAILURE RECOVERY: PASS',
                'POST-FAILURE CONTEXT ISOLATION: PASS',
                'BROWSER DISCONNECTED',
                'CONTEXT CLOSED',
                'PAGE CLOSED'
            )
        Invoke-Validator "$Id-cleanup" 'Failure resource cleanup' {
            & "$PSScriptRoot/validate-cleanup.ps1" -ExecutionText $ExecutionText -FailureRecovery
        }
    }

    Set-Browser 'chromium'

    $null = Invoke-Verification `
        -Id 'W10' `
        -Name 'Full native artifacts and reporting' `
        -Arguments @(
            '--no-install', 'playwright', 'test',
            '--config=Windows_POC/native-artifacts.config.ts',
            '--workers=2'
        ) `
        -ExpectedExit 1 `
        -RequiredPatterns @(
            '3 passed',
            '1 failed',
            'POC_INTENTIONAL_ARTIFACT_FAILURE'
        )

    Invoke-Validator 'W10-report' 'Full artifact and report validation' {
        & "$PSScriptRoot/validate-reports.ps1" -ReportRoot (Join-Path $OutputRoot 'native-reporting')
    }

    $null = Invoke-Verification `
        -Id 'W11' `
        -Name 'Failure-only artifact retention' `
        -Arguments @(
            '--no-install', 'playwright', 'test',
            '--config=Windows_POC/native-artifacts-retention.config.ts',
            '--workers=2'
        ) `
        -ExpectedExit 1 `
        -RequiredPatterns @(
            '3 passed',
            '1 failed',
            'POC_INTENTIONAL_ARTIFACT_FAILURE'
        )

    Invoke-Validator 'W11-report' 'Failure-only artifact validation' {
        & "$PSScriptRoot/validate-reports.ps1" -ReportRoot (Join-Path $OutputRoot 'native-reporting-failure-only') -FailureOnly
    }

    $null = Invoke-Verification `
        -Id 'W12' `
        -Name 'Recovery and non-interactive execution' `
        -Arguments ($NativeArguments + "--output=$OutputRoot/W12") `
        -RequiredPatterns @(
            '4 passed',
            'GLOBAL VALIDATION: PASS chromium'
        )
    Invoke-Validator 'W13' 'Repository integrity' {
        & "$PSScriptRoot/validate-repository.ps1"
    }
}
catch {
    Write-Log "UNEXPECTED RUNNER ERROR: $_"
    Add-Result 'RUNNER' 'Runner execution' $false "$_"
}
finally {
    $env:BROWSER = $OriginalBrowser
    $env:POC_SKIP_GLOBAL_SETUP = $OriginalSkipSetup
    $env:CI = $OriginalCI
    $env:FORCE_COLOR = $OriginalForceColor

    Write-Log ''
    Write-Log 'FINAL VERIFICATION SUMMARY'

    Write-Log ($Results |
        Format-Table -AutoSize |
        Out-String -Width 200)

    $Passed = @($Results | Where-Object Status -eq 'PASS').Count
    $Failed = @($Results | Where-Object Status -eq 'FAIL').Count

    Write-Log "TOTAL: $($Results.Count)"
    Write-Log "PASSED: $Passed"
    Write-Log "FAILED: $Failed"

    Write-Log "END: $(Get-Date -Format o)"
    Write-Log "LOG FILE: $LogFile"
}

if ($Failed -gt 0 -or $Results.Count -ne 25) {
    exit 1
}

exit 0
