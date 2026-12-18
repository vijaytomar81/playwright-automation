[CmdletBinding()]
param(
    [switch]$SkipInstall,
    [switch]$InstallDependencies,
    [switch]$InstallBrowsers,
    [switch]$ExcelJsOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$verificationRoot = Join-Path $PSScriptRoot "verification"
$runName = Get-Date -Format "yyyyMMdd_HHmmss_fff"
$runDirectory = Join-Path $verificationRoot $runName
$npmLogDirectory = Join-Path $runDirectory "npm-logs"
$archivePath = Join-Path $verificationRoot "windows-check-$runName.zip"

New-Item -ItemType Directory -Path $npmLogDirectory -Force | Out-Null

$script:results = New-Object "System.Collections.Generic.List[string]"
$script:failures = New-Object "System.Collections.Generic.List[string]"
$script:transcriptPath = Join-Path $runDirectory "verification-transcript.log"
$script:transcriptStarted = $false

function Add-Result {
    param(
        [string]$Name,
        [int]$ExitCode,
        [string]$LogPath
    )

    $status = if ($ExitCode -eq 0) { "PASS" } else { "FAIL" }
    $entry = "$status | $Name | exit=$ExitCode | log=$LogPath"
    $script:results.Add($entry)
    if ($ExitCode -ne 0) {
        $script:failures.Add($Name)
    }
    Write-Host $entry
}

function Invoke-LoggedCommand {
    param(
        [string]$Name,
        [string]$FilePath,
        [string[]]$Arguments
    )

    $logPath = Join-Path $runDirectory "$Name.log"
    Write-Host "Running $Name ..."
    $previousErrorActionPreference = $ErrorActionPreference

    try {
        # Windows PowerShell 5.1 surfaces native stderr as ErrorRecords.
        # Keep those records in the log and use the process exit code instead.
        $ErrorActionPreference = "Continue"
        & $FilePath @Arguments *> $logPath
        $exitCode = $LASTEXITCODE
        if ($null -eq $exitCode) {
            $exitCode = 0
        }
    }
    catch {
        $_ | Out-String | Set-Content -Path $logPath -Encoding UTF8
        $exitCode = 1
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }

    Add-Result -Name $Name -ExitCode $exitCode -LogPath $logPath
    return ($exitCode -eq 0)
}

function Write-VerificationSummary {
    param([string]$ArchivePath)

    $summaryPath = Join-Path $runDirectory "summary.txt"
    $overall = if ($script:failures.Count -eq 0) { "PASS" } else { "FAIL" }
    @(
        "Windows regression, Phase 4 reporting, and Phase 5 parallel execution verification: $overall"
        "Started: $runName"
        "Repository: $repositoryRoot"
        "Archive: $ArchivePath"
        ""
        $script:results.ToArray()
    ) | Set-Content -Path $summaryPath -Encoding UTF8
}

Push-Location $repositoryRoot
$previousBrowser = $env:BROWSER
$previousReportingDemo = $env:REPORTING_DEMO
$previousNpmLogsDir = $env:npm_config_logs_dir

try {
    Start-Transcript -Path $script:transcriptPath -Force | Out-Null
    $script:transcriptStarted = $true

    if ($env:OS -ne "Windows_NT") {
        throw "Run this verification script from Windows PowerShell or PowerShell 7."
    }

    $manifest = Get-Content -Path "package.json" -Raw | ConvertFrom-Json
    $expectedNode = "v$($manifest.engines.node)"
    $expectedNpm = ($manifest.packageManager -split "@")[-1]
    $environmentLog = Join-Path $runDirectory "00_environment.log"

    try {
        $nodeOutput = & node.exe --version 2>&1
        $nodeExitCode = $LASTEXITCODE
        $npmOutput = & npm.cmd --version 2>&1
        $npmExitCode = $LASTEXITCODE
    }
    catch {
        $_ | Out-String | Set-Content -Path $environmentLog -Encoding UTF8
        throw
    }

    $nodeVersion = (@($nodeOutput) -join " ").Trim()
    $npmVersion = (@($npmOutput) -join " ").Trim()
    @(
        "OS: $env:OS"
        "PowerShell: $($PSVersionTable.PSVersion)"
        "Node.js: $nodeVersion (expected $expectedNode)"
        "npm: $npmVersion (expected $expectedNpm)"
    ) | Set-Content -Path $environmentLog -Encoding UTF8

    $environmentExitCode = 0
    if ($nodeExitCode -ne 0 -or $nodeVersion -ne $expectedNode) {
        $environmentExitCode = 1
    }
    if ($npmExitCode -ne 0 -or $npmVersion -ne $expectedNpm) {
        $environmentExitCode = 1
    }
    Add-Result -Name "00_environment" -ExitCode $environmentExitCode -LogPath $environmentLog

    if ($environmentExitCode -ne 0) {
        throw "Node.js or npm does not match the repository's pinned runtime. See the environment log."
    }

    $env:npm_config_logs_dir = $npmLogDirectory
    $prerequisitesPassed = $true

    if ($SkipInstall -and $InstallDependencies) {
        throw "Use either -InstallDependencies or -SkipInstall."
    }

    if ($InstallDependencies) {
        $prerequisitesPassed = Invoke-LoggedCommand `
            -Name "01_npm_ci" `
            -FilePath "npm.cmd" `
            -Arguments @("ci")
    }
    else {
        # Reuse the installed dependencies for routine verification.
        if (-not (Test-Path (Join-Path $repositoryRoot "node_modules"))) {
            Add-Result -Name "01_dependencies_present" -ExitCode 1 -LogPath $environmentLog
            $prerequisitesPassed = $false
            Write-Host "Dependencies are missing. Run again with -InstallDependencies."
        }
        else {
            Add-Result -Name "01_dependencies_present" -ExitCode 0 -LogPath $environmentLog
        }
    }

    if ($prerequisitesPassed -and $InstallBrowsers) {
        $prerequisitesPassed = Invoke-LoggedCommand `
            -Name "02_playwright_browser_install" `
            -FilePath "npx.cmd" `
            -Arguments @("playwright", "install", "chromium", "firefox", "webkit")
    }

    if (-not $prerequisitesPassed) {
        throw "A prerequisite failed; remaining checks were skipped. See the recorded logs."
    }

    if (-not $ExcelJsOnly) {
        # The opt-in demo contains an intentional failure. Keep it disabled
        # during the normal regression, even if set in the parent shell.
        Remove-Item Env:REPORTING_DEMO -ErrorAction SilentlyContinue

        Invoke-LoggedCommand -Name "03_quality_check" -FilePath "npm.cmd" `
            -Arguments @("run", "quality:check") | Out-Null

        Invoke-LoggedCommand -Name "04_data_layer" -FilePath "npm.cmd" `
            -Arguments @("run", "test:framework", "--", "frameworkTests/dataLayer/") | Out-Null

        $env:BROWSER = "chromium"
        Invoke-LoggedCommand -Name "05_framework_discovery" -FilePath "npm.cmd" `
            -Arguments @("run", "test:framework:list") | Out-Null

        foreach ($browser in @("chromium", "firefox", "webkit")) {
            $env:BROWSER = $browser
            Invoke-LoggedCommand -Name "06_phase1_foundation_$browser" -FilePath "npm.cmd" `
                -Arguments @("run", "test:foundation") | Out-Null
        }

        foreach ($browser in @("chromium", "firefox", "webkit")) {
            $env:BROWSER = $browser
            Invoke-LoggedCommand -Name "07_framework_$browser" -FilePath "npm.cmd" `
                -Arguments @("run", "test:framework") | Out-Null
        }

        $env:BROWSER = "chromium"
        Invoke-LoggedCommand -Name "11_reporting_workbook" -FilePath "npm.cmd" `
            -Arguments @("run", "test:framework", "--", "frameworkTests/reporting/") | Out-Null

        Invoke-LoggedCommand -Name "12_partial_preparation" -FilePath "npm.cmd" `
            -Arguments @("run", "test:framework", "--", "frameworkTests/execution/integration/partial-preparation.spec.ts") | Out-Null

        Invoke-LoggedCommand -Name "13_phase5_parallel_execution" -FilePath "npm.cmd" `
            -Arguments @("run", "test:framework", "--", "frameworkTests/execution/integration/parallel-execution.spec.ts", "--workers=1") | Out-Null
    }

    Invoke-LoggedCommand -Name "08_audit_full" -FilePath "npm.cmd" `
        -Arguments @("audit", "--audit-level=high") | Out-Null
    Invoke-LoggedCommand -Name "09_audit_production" -FilePath "npm.cmd" `
        -Arguments @("audit", "--omit=dev", "--audit-level=high") | Out-Null
    Invoke-LoggedCommand -Name "10_exceljs_compatibility" -FilePath "node.exe" `
        -Arguments @("Windows_Check/Verify-ExcelJs-Compatibility.cjs") | Out-Null
}
catch {
    $errorLog = Join-Path $runDirectory "verification-error.log"
    $_ | Out-String | Set-Content -Path $errorLog -Encoding UTF8
    $script:failures.Add("verification setup or prerequisite")
    Write-Host "Verification stopped: $($_.Exception.Message)"
    Write-Host "Details: $errorLog"
}
finally {
    if ($null -eq $previousBrowser) {
        Remove-Item Env:BROWSER -ErrorAction SilentlyContinue
    }
    else {
        $env:BROWSER = $previousBrowser
    }

    if ($null -eq $previousReportingDemo) {
        Remove-Item Env:REPORTING_DEMO -ErrorAction SilentlyContinue
    }
    else {
        $env:REPORTING_DEMO = $previousReportingDemo
    }

    if ($null -eq $previousNpmLogsDir) {
        Remove-Item Env:npm_config_logs_dir -ErrorAction SilentlyContinue
    }
    else {
        $env:npm_config_logs_dir = $previousNpmLogsDir
    }

    Write-VerificationSummary -ArchivePath $archivePath

    if ($script:transcriptStarted) {
        Stop-Transcript | Out-Null
    }
    Pop-Location
}

Write-Host "Verification logs: $runDirectory"
try {
    Compress-Archive -Path $runDirectory -DestinationPath $archivePath `
        -CompressionLevel Optimal -Force -ErrorAction Stop
    Write-Host "Verification ZIP: $archivePath"
}
catch {
    $archiveErrorLog = Join-Path $runDirectory "archive-error.log"
    $_ | Out-String | Set-Content -Path $archiveErrorLog -Encoding UTF8
    Add-Result -Name "verification_archive" -ExitCode 1 -LogPath $archiveErrorLog
    Write-VerificationSummary -ArchivePath $archivePath
}

if ($script:failures.Count -gt 0) {
    exit 1
}
exit 0
