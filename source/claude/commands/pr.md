---
# base_project:managed
description: Draft and open a pull request for the current branch, from the real commit range against its base branch. Opens it ready for review without asking: typing /pr is the authorization.
---

Open a pull request for the current branch: draft the title/body from the real commit history,
then create it. Typing `/pr` is the authorization to push the branch and open the PR. Do not
ask for another.

1. **Read-only inventory first** — build the full picture before touching anything:
   - `git rev-parse --is-inside-work-tree` to confirm this is a git repo.
   - `git branch --show-current` — the current branch. If it's the repo's default branch (see
     step 2), stop: a PR needs a branch distinct from the base. Suggest `git checkout -b <name>`
     first.
   - `gh --version` and `gh auth status` — if `gh` isn't installed or not authenticated, stop and
     guide (install from https://cli.github.com, then `gh auth login`) rather than trying to open
     a PR through the GitHub web UI on the user's behalf.
   - `git status --porcelain` and the branch's ahead/behind against its upstream. If there are
     uncommitted changes, stop and tell the user to run `/ship`: this command never commits.
     If the branch has unpushed commits or no upstream, run a plain `git push -u origin <branch>`
     in step 5. Never force-push. If the branch is behind or diverged, stop and report it.
   - `gh pr view --json url,state` for the current branch — if a PR already exists (open or
     merged), report its URL and state and stop. Never open a second PR for the same branch.

2. **Determine the base branch** from the repo itself, not assumed to be `main`: `gh repo view
   --json defaultBranchRef`, or `git remote show origin` if `gh` doesn't resolve it.

3. **Draft the PR from the real commit range**, not from conversation memory:
   - `git log <base>..HEAD --oneline` for the commit list.
   - `git diff <base>...HEAD --stat` for the file-level shape of the change.
   - Title: if there's exactly one commit, use its subject line (same Conventional Commits
     convention `/ship` already drafts with). If there are several, summarize the overall change
     in one line rather than arbitrarily picking one commit's subject.
   - Body: a short "## Summary" (1-3 bullets, what changed and why, drawn from the actual
     commits/diff) and a "## Test plan" section only if there's something concrete to check —
     omit it rather than inventing filler.

4. **Use the drafted title and body.** Do not ask for confirmation. If `$ARGUMENTS` supplies a
   title/body override, use that instead of drafting. Open the PR ready for review. Open a draft
   only if `$ARGUMENTS` contains the word `draft`.

5. **Create it**: push first if step 1 says so, then run `gh pr create --title "<title>" --body
   "<body>" --base <base>`. Add `--draft` only for a draft. Never add reviewers, labels, or
   assignees unless the user explicitly asked for them.

6. **Report**: the PR URL, its state (draft/ready), and the base it targets. Never merge it —
   that's a separate, explicit action outside this command's scope, the same boundary `/ship`
   already draws around running `gh pr create` itself.

$ARGUMENTS
