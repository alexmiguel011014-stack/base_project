---
# base_project:managed
name: pr
description: Draft and open a pull request from the current branch without asking. Use for $pr or a direct request to create a PR; never merge it.
---

1. Confirm a git repository, current branch, clean tree, GitHub CLI availability/authentication, and whether a PR already exists. If the tree has uncommitted changes, stop and direct the user to `$ship`; never commit here. If commits are unpushed, run a plain `git push -u origin <branch>` in step 5; never force-push; stop if the branch is behind or diverged.
2. Determine the real default/base branch from `gh repo view --json defaultBranchRef` or remote metadata. A PR cannot originate from that same branch.
3. Draft from `git log <base>..HEAD` and `git diff <base>...HEAD --stat`, not conversation memory. Use one commit's subject when appropriate; otherwise summarize the series. Include a short Summary and only a concrete Test plan.
4. Typing `$pr` is the authorization to push and open the PR; do not ask for confirmation. Use the drafted title and body, or the argument overrides when given. Open the PR ready for review; open a draft only when the arguments contain the word `draft`.
5. Push first if step 1 says so. Create with `gh pr create`, adding only fields the user requested. Never add reviewers, labels, or assignees by assumption.
6. Report URL, draft/ready state, and base. Never merge under this skill.

