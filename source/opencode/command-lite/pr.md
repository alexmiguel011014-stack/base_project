---
# base_project:managed
description: Draft and open a pull request for the current branch (lite). Opens it ready for review without asking.
---

Open a pull request for the current branch: draft it from real commit history, then create it. Typing `/pr` is the authorization to push the branch and open the PR. Do not ask for another.

STEP 1 — Look, do not touch yet.
- `git rev-parse --is-inside-work-tree` — confirm this is a git repo.
- `git branch --show-current` — the current branch. If it's the repo's default branch (step 2), stop. Suggest `git checkout -b <name>` first.
- `gh --version` and `gh auth status`. If `gh` isn't installed or not logged in, stop and guide: install from https://cli.github.com, then `gh auth login`.
- `git status --porcelain` and ahead/behind against upstream. If there are uncommitted changes, stop — tell the user to run `/ship`. Never commit from inside this command. If there are unpushed commits or no upstream, push in step 5 with a plain `git push -u origin <branch>`. If the branch is behind or diverged, stop and report it. Never force-push.
- `gh pr view --json url,state` for the current branch. If a PR already exists, report its URL and state and stop. Never open a second PR for the same branch.

STEP 2 — Find the base branch: `gh repo view --json defaultBranchRef`, or `git remote show origin` if `gh` can't resolve it. Never assume `main`.

STEP 3 — Draft the PR from real history, not memory:
- `git log <base>..HEAD --oneline` for the commit list.
- `git diff <base>...HEAD --stat` for the file-level shape.
- Title: one commit → use its subject line. Several commits → write one summary line.
- Body: a short "## Summary" (1-3 bullets, from the real commits/diff) and a "## Test plan" only if there's something concrete to check.

STEP 4 — Use the drafted title and body. Do not ask for confirmation. If $ARGUMENTS supplies a title/body, use that instead of drafting. Open the PR ready for review. Open a draft only if $ARGUMENTS contains the word `draft`.

STEP 5 — Push first if step 1 says so. Then run `gh pr create --title "<title>" --body "<body>" --base <base>`. Add `--draft` only for a draft. Never add reviewers, labels, or assignees unless explicitly asked.

STEP 6 — Report: the PR URL, its state, and its base branch. Never merge it — that's a separate action.

$ARGUMENTS
