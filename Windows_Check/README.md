# Windows Phase 1, Phase 2, and Phase 3 Verification

Run the consolidated Windows verification from the repository root in
PowerShell:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1
```

The script checks the Node.js and npm versions required by `package.json` and
runs `npm ci` followed by the repository quality gates. It then runs the Phase
3 Data Layer functional suite, checks framework discovery, runs the Phase 1
foundation regression on Chromium, Firefox, and WebKit, and runs the complete
framework suite on each of those three browsers. The full suite includes the
Phase 2 execution and discovery checks.

If the Playwright browsers are not installed yet, use:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -InstallBrowsers
```

Use `-SkipInstall` when `node_modules` is already installed from the current
lockfile.

Each run gets its own timestamped folder under `Windows_Check/verification/`.
It contains a transcript, one log per check, npm's debug logs, and a summary
with each check's exit code. Generated Playwright report and test-artifact
directories continue to follow the repository's configured reporting paths.
After all checks finish, the script creates
`windows-check-<timestamp>.zip` in `Windows_Check/verification/`, containing
that run's timestamped log folder. The logs and run ZIP are Git-ignored.

Use the ZIP bundle `windows-check-phase1-phase2-phase3-package.zip` to transfer
the verification instructions and script. Extract it into the repository
root, then run the command above from PowerShell.
