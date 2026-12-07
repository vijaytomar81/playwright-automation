param(
    [Parameter(Mandatory = $true)]
    [string]$ReportRoot,

    [switch]$FailureOnly
)

$ErrorActionPreference = 'Stop'

function Assert-Verification {
    param(
        [bool]$Condition,
        [string]$Description
    )

    if (-not $Condition) {
        throw "FAIL: $Description"
    }

    Write-Output "PASS: $Description"
}

$JsonPath = Join-Path $ReportRoot 'json-report/results.json'
$HtmlPath = Join-Path $ReportRoot 'html-report/index.html'
$JUnitPath = Join-Path $ReportRoot 'junit-report/results.xml'
$ResultsPath = Join-Path $ReportRoot 'test-results'

Assert-Verification (Test-Path $JsonPath -PathType Leaf) 'JSON report exists'
Assert-Verification (Test-Path $HtmlPath -PathType Leaf) 'HTML report exists'
Assert-Verification (Test-Path $JUnitPath -PathType Leaf) 'JUnit report exists'
Assert-Verification (Test-Path $ResultsPath -PathType Container) 'Test results directory exists'

$Report = Get-Content -LiteralPath $JsonPath -Raw |
    ConvertFrom-Json

Assert-Verification ($Report.stats.expected -eq 3) 'Three expected passes'
Assert-Verification ($Report.stats.unexpected -eq 1) 'One intentional failure'
Assert-Verification ($Report.stats.skipped -eq 0) 'No skipped tests'
Assert-Verification ($Report.stats.flaky -eq 0) 'No flaky tests'

function Get-ReportSpecs {
    param($Suites)

    foreach ($Suite in $Suites) {
        foreach ($Spec in $Suite.specs) {
            $Spec
        }

        if ($Suite.suites) {
            Get-ReportSpecs $Suite.suites
        }
    }
}

$Specs = @(Get-ReportSpecs $Report.suites)

Assert-Verification ($Specs.Count -eq 4) 'Four logical artifact tests'

$ExpectedBrowsers = @{
    'ARTIFACT-001' = 'chromium'
    'ARTIFACT-002' = 'firefox'
    'ARTIFACT-003' = 'webkit'
    'ARTIFACT-004' = 'chromium'
}

foreach ($Id in $ExpectedBrowsers.Keys | Sort-Object) {
    $Matches = @($Specs | Where-Object title -eq $Id)

    Assert-Verification ($Matches.Count -eq 1) "$Id unique registration"

    $Spec = $Matches[0]
    $Tests = @($Spec.tests)

    Assert-Verification ($Tests.Count -eq 1) "$Id single execution"

    $Test = $Tests[0]
    $Runs = @($Test.results)

    Assert-Verification ($Runs.Count -eq 1) "$Id single result"

    $Result = $Runs[0]

    $ExpectedStatus = if ($Id -eq 'ARTIFACT-004') {
        'failed'
    } else {
        'passed'
    }

    Assert-Verification ($Result.status -eq $ExpectedStatus) "$Id expected status"
    Assert-Verification ($Test.projectName -eq 'execution') "$Id execution project"

    $Attachments = @($Result.attachments)

    $Evidence = @($Attachments |
        Where-Object name -eq 'execution-evidence')

    Assert-Verification ($Evidence.Count -eq 1) "$Id runtime evidence"

    $EvidenceText = [System.Text.Encoding]::UTF8.GetString(
        [Convert]::FromBase64String($Evidence[0].body)
    )

    $Data = $EvidenceText | ConvertFrom-Json

    Assert-Verification ($Data.testId -eq $Id) "$Id evidence identity"
    Assert-Verification ($Data.actualBrowser -eq $ExpectedBrowsers[$Id]) "$Id actual browser"
    Assert-Verification ($Data.expectedBrowser -eq $Data.actualBrowser) "$Id browser precedence"
    Assert-Verification ($Data.project -eq 'execution') "$Id evidence project"
    Assert-Verification ($Data.retry -eq 0) "$Id no retries"

    Write-Output "EVIDENCE: $EvidenceText"

    $ManualScreenshot = @($Attachments |
        Where-Object name -eq 'manual-screenshot')

    Assert-Verification ($ManualScreenshot.Count -eq 1) "$Id manual screenshot retained"

    $ScreenshotBytes = [Convert]::FromBase64String(
        $ManualScreenshot[0].body
    )

    Assert-Verification ($ScreenshotBytes.Length -gt 8) "$Id manual screenshot non-empty"

    $Signature = [BitConverter]::ToString(
        $ScreenshotBytes[0..7]
    )

    Assert-Verification ($Signature -eq '89-50-4E-47-0D-0A-1A-0A') "$Id valid PNG signature"

    $ExpectedNativeCount = if (
        $FailureOnly -and $Id -ne 'ARTIFACT-004'
    ) {
        0
    } else {
        1
    }

    foreach ($Name in @('screenshot', 'video', 'trace')) {
        $Native = @($Attachments |
            Where-Object name -eq $Name)

        Assert-Verification ($Native.Count -eq $ExpectedNativeCount) "$Id $Name retention"

        foreach ($Attachment in $Native) {
            Assert-Verification (Test-Path $Attachment.path -PathType Leaf) "$Id $Name file exists"

            $File = Get-Item -LiteralPath $Attachment.path

            Assert-Verification ($File.Length -gt 0) "$Id $Name non-empty"

            Write-Output "ARTIFACT: $($File.FullName) | $($File.Length) bytes"
        }
    }

    foreach ($Attachment in $Attachments) {
        if ($Attachment.path) {
            Assert-Verification (Test-Path $Attachment.path -PathType Leaf) "$Id attachment reference exists"
        }
    }
}

[xml]$JUnit = Get-Content -LiteralPath $JUnitPath -Raw

Assert-Verification ($JUnit.testsuites.tests -eq '4') 'JUnit total tests'
Assert-Verification ($JUnit.testsuites.failures -eq '1') 'JUnit intentional failure'
Assert-Verification ($JUnit.testsuites.errors -eq '0') 'JUnit no errors'
Assert-Verification ($JUnit.testsuites.skipped -eq '0') 'JUnit no skipped tests'

$Cases = @($JUnit.SelectNodes('//testcase'))

Assert-Verification ($Cases.Count -eq 4) 'JUnit four test cases'

$ExpectedCount = if ($FailureOnly) { 1 } else { 4 }

foreach ($Extension in @('*.png', '*.webm', '*.zip')) {
    $Files = @(Get-ChildItem `
        -LiteralPath $ResultsPath `
        -Recurse `
        -File `
        -Filter $Extension)

    Assert-Verification ($Files.Count -eq $ExpectedCount) "Native $Extension file count"

    foreach ($File in $Files) {
        Assert-Verification ($File.Length -gt 0) "$($File.Name) non-empty"
    }
}

Add-Type -AssemblyName System.IO.Compression.FileSystem

$Traces = @(Get-ChildItem `
    -LiteralPath $ResultsPath `
    -Recurse `
    -File `
    -Filter '*.zip')

foreach ($Trace in $Traces) {
    $Archive = [System.IO.Compression.ZipFile]::OpenRead(
        $Trace.FullName
    )

    try {
        Assert-Verification ($Archive.Entries.Count -gt 0) "$($Trace.Name) readable ZIP archive"
    }
    finally {
        $Archive.Dispose()
    }
}

Write-Output 'ALL REPORT AND ARTIFACT VALIDATION CHECKS: PASS'
