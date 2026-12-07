# Git commands --- Playwright Automation Framework

Quick reference for Mac (VS Code / zsh) and Windows (PowerShell / GitHub browser).

Current working branch: `feature/phase-02-execution`. Replace this name when moving to another phase. Commands are examples, not a script to run all at once.

## 1. Everyday commands

  --------------------------------------------------------------------------------------------------------
  Command                             Purpose
  ----------------------------------- --------------------------------------------------------------------
  `git status -sb`                    Current branch, changes and ahead/behind status

  `git status`                        Detailed working tree and staging status

  `git branch --show-current`         Current branch name

  `git branch -a`                     Local and remote-tracking branches

  `git remote -v`                     Fetch and push repository URLs

  `git fetch origin`                  Refresh remote-tracking information without changing working files

  `git pull --ff-only`                Synchronize current branch without creating a merge commit

  `git log -5 --oneline`              Latest five commits

  `git diff`                          Unstaged tracked changes

  `git diff --staged`                 Changes staged for the next commit

  `git diff --check`                  Check unstaged changes for whitespace errors

  `git show --stat HEAD`              Files changed in the latest commit
  --------------------------------------------------------------------------------------------------------

## 2. Synchronize before working

Run `git status -sb`, then `git fetch origin`, then `git status -sb` again. Confirm the correct branch and a clean working tree before pulling.

``` bash
git pull --ff-only origin feature/phase-02-execution
```

-   `ahead 1`: one local commit has not been pushed to the tracked remote.
-   `behind 10`: ten remote-tracking commits are not in the local branch.
-   `ahead 1, behind 2`: branches have diverged; investigate before reconciling.
-   No ahead/behind indicator: aligned with the locally known upstream, not necessarily the live server until fetched.

## 3. Mac --- Commit through VS Code

1.  Synchronize before editing framework files.
2.  Open Source Control and review changed files and diffs.
3.  Stage only intended files using the plus icon.
4.  Enter a meaningful commit message and select Commit.
5.  Fetch/check status before pushing; if diverged, investigate using section 6.
6.  Push through VS Code or use the command below.

``` bash
git push origin feature/phase-02-execution
```

CLI alternatives (example for the line-ending correction):

``` bash
git add -- .gitattributes
git diff --staged
git commit -m "fix: enforce cross-platform line endings"
git push origin feature/phase-02-execution
```

Review all staged files before committing. `git commit` includes all staged changes, not just the last file added. Avoid staging everything blindly.

## 4. Windows --- Share terminal outcomes through GitHub browser

1.  Run the requested verification command on Windows.
2.  Copy the output and remove confidential information, credentials and customer data.
3.  In the GitHub browser, select `feature/phase-02-execution`.
4.  Open `terminal_output.txt`, click Edit (pencil), and replace the old content.
5.  Commit directly to that branch, e.g. `chore: update terminal output`.
6.  On Mac, ensure the working tree is clean, then run:

``` bash
git pull --ff-only origin feature/phase-02-execution
```

7.  Open `terminal_output.txt` in VS Code and share the output with ChatGPT.

Keep this file tracked as agreed. Exclude it from framework implementation inventories. Browser commits make both local clones potentially behind; synchronize before the next work session. Avoid browser updates while a Mac framework commit is awaiting push. Only transfer information authorized by your employer. Deleting a file later does not erase its Git history.

## 5. Branches and releases

  ----------------------------------------------------------------------------------------------------------------------
  Command                                            Purpose
  -------------------------------------------------- -------------------------------------------------------------------
  `git switch main`                                  Switch to main

  `git switch feature/phase-02-execution`            Switch to existing phase branch

  `git switch -c feature/phase-03-data-layer`        Create next phase branch (only when approved, from updated main)

  `git push -u origin feature/phase-03-data-layer`   Publish new branch and set upstream

  `git tag --list`                                   List local tags

  `git show v0.1.0`                                  Inspect accepted Phase 1 tag

  `git branch -d feature/phase-02-execution`         Delete local branch after approved merge, while on another branch
  ----------------------------------------------------------------------------------------------------------------------

Use GitHub pull requests to merge accepted phases into main. Create release tags only after approved acceptance and merge. Example, on verified updated main, after Phase 2 acceptance:

``` bash
git tag -a v0.2.0 -m "Phase 2 execution architecture"
git push origin v0.2.0
```

These are future examples, not instructions to close Phase 2 now.

## 6. Diagnose branch divergence

Read-only checks after fetching:

``` bash
git status -sb
git log --left-right --graph --oneline HEAD...origin/feature/phase-02-execution
git show --stat HEAD
git diff --name-status HEAD...origin/feature/phase-02-execution
git diff --name-status origin/feature/phase-02-execution...HEAD
```

`<` indicates local-only commits and `>` remote-only commits in this log. The two three-dot diffs show remote-side and local-side changes from their common ancestor.

If the working tree is clean, local commits are unpublished, and the changes have been reviewed, an approved rebase can replay local work on the remote branch:

``` bash
git rebase origin/feature/phase-02-execution
```

If conflicts occur, stop and inspect `git status`. To abandon an in-progress rebase, use `git rebase --abort`. To continue an approved conflict resolution, edit the conflicting files, stage those files and use `git rebase --continue`. After successful rebase, verify the result and push normally. Rebase changes local commit IDs. Do not force push.

## 7. Cross-platform line endings

``` bash
git ls-files --eol -- .dependency-cruiser.cjs configLayer/playwright.config.ts eslint.config.mjs frameworkTests/foundation/playwright.spec.ts playwright.config.ts
git config --show-origin --get core.autocrlf
```

Expected for these five files: `i/lf w/lf attr/text=auto eol=lf`. `w/crlf` indicates CRLF in the working tree. Approved repository rules enforce LF for text and CRLF for `.bat` and `.cmd` files.

If existing Windows files remain CRLF after pulling, inspect status first. Only with a clean working tree, correct attributes and approval, refresh the five affected files from the index:

``` bash
git checkout-index -f -- .dependency-cruiser.cjs configLayer/playwright.config.ts eslint.config.mjs frameworkTests/foundation/playwright.spec.ts playwright.config.ts
```

This overwrites those working files. Recheck line endings and run `npm run quality:check` with the approved Node runtime. Do not change global Git settings to fix this repository-specific issue.

## 8. Safety rules

-   Prefer read-only diagnostics before any corrective action.
-   Do not use `git reset --hard`, `git clean -fd`, `git push --force` or history rewriting without explicit review and approval.
-   To unstage a file without deleting working changes: `git restore --staged -- filename` (replace filename).
-   Do not discard working changes with `git restore -- filename` unless intentionally approved.
-   Never commit secrets, authentication state or confidential corporate output. `.gitignore` does not untrack already tracked files.
-   Do not change dependencies, tags or phase acceptance status as part of routine synchronization.
