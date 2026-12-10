# Windows Phase 2 Verification

Run the consolidated Windows verification from the repository root in
PowerShell:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1
```

The script checks the Node.js and npm versions required by `package.json`, runs
`npm ci`, the quality gates, framework discovery, and the complete framework
suite once for each browser: Chromium, Firefox, and WebKit.

If the Playwright browsers are not installed yet, use:

```powershell
.\Windows_Check\Run-Windows-Verification.ps1 -InstallBrowsers
```

Use `-SkipInstall` when `node_modules` is already installed from the current
lockfile.

Each run gets its own timestamped folder under `Windows_Check/verification/`.
It contains a transcript, one log per command, npm's debug logs, and a summary
with each command's exit code. Generated Playwright report and test-artifact
directories continue to follow the repository's configured reporting paths.
After the run, the script creates `windows-check-<timestamp>.zip` in
`Windows_Check/verification/`, containing the timestamped log folder. Both logs
and ZIP archives are Git-ignored.
