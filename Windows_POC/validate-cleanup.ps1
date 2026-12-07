param(
    [Parameter(Mandatory = $true)]
    [string]$ExecutionText,

    [switch]$FailureRecovery
)

$ErrorActionPreference = 'Stop'

$Connections = [regex]::Matches(
    $ExecutionText,
    'BROWSER CONNECTED worker: (\d+) pid: (\d+) browser: (\w+)'
)

if ($Connections.Count -eq 0) {
    throw 'No browser connection records found.'
}

$ExpectedWorkers = if ($FailureRecovery) { 2 } else { 1 }

if ($Connections.Count -ne $ExpectedWorkers) {
    throw "Expected $ExpectedWorkers browser connections."
}

$WorkerIds = @()
$WorkerProcessIds = @()

foreach ($Connection in $Connections) {
    $Worker = $Connection.Groups[1].Value
    $ProcessId = [int]$Connection.Groups[2].Value
    $Browser = $Connection.Groups[3].Value

    $WorkerIds += $Worker
    $WorkerProcessIds += $ProcessId

    Write-Output "WORKER: $Worker | PID: $ProcessId | BROWSER: $Browser"

    foreach ($Event in @(
        'BROWSER FIXTURE RELEASED',
        'BROWSER DISCONNECTED'
    )) {
        $Pattern = "$Event worker: $Worker pid: $ProcessId\b"

        if ($ExecutionText -notmatch $Pattern) {
            throw "Missing lifecycle event: $Pattern"
        }

        Write-Output "PASS: $Event | Worker $Worker"
    }

    $Process = Get-Process -Id $ProcessId `
        -ErrorAction SilentlyContinue

    if ($null -ne $Process) {
        throw "Worker PID $ProcessId still exists."
    }

    Write-Output "PASS: Worker PID $ProcessId terminated"
}

if ($FailureRecovery) {
    if ($WorkerIds[0] -eq $WorkerIds[1]) {
        throw 'Worker was not replaced after failure.'
    }

    if ($WorkerProcessIds[0] -eq $WorkerProcessIds[1]) {
        throw 'Worker process was not replaced after failure.'
    }

    Write-Output 'PASS: Worker replacement after failure'
}

foreach ($Event in @(
    'CONTEXT CREATED',
    'CONTEXT CLOSED',
    'PAGE CREATED',
    'PAGE CLOSED'
)) {
    $Count = [regex]::Matches(
        $ExecutionText,
        [regex]::Escape($Event)
    ).Count

    if ($Count -ne 2) {
        throw "Expected two occurrences of $Event; found $Count."
    }

    Write-Output "PASS: $Event | Count: $Count"
}

Write-Output 'ALL RESOURCE CLEANUP CHECKS: PASS'
