$ErrorActionPreference = 'Stop'

$Status = @(git status --porcelain)

if ($LASTEXITCODE -ne 0) {
    throw 'Git status command failed.'
}

if ($Status.Count -gt 0) {
    $Status | Write-Output
    throw 'Repository working tree is not clean.'
}

Write-Output 'PASS: Repository working tree clean'

$Branch = git branch --show-current

if ($Branch -ne 'feature/phase-02-execution') {
    throw "Unexpected branch: $Branch"
}

Write-Output "PASS: Expected branch $Branch"

foreach ($Path in @(
    'projectReview/terminal_output.txt',
    'projectReview/windows-poc/test-results'
)) {
    git check-ignore $Path | Out-Null

    if ($LASTEXITCODE -ne 0) {
        throw "Output path is not ignored: $Path"
    }

    Write-Output "PASS: Git-ignored output path $Path"
}

Write-Output 'ALL REPOSITORY INTEGRITY CHECKS: PASS'
