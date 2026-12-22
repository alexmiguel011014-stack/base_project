# Archived plan — GOALS 25 — Delivery Without Asking: Modify, Test, Validate, Deliver

> Status: completed; owner items G25.15 and G25.16 continue in root `GOALS.md` `## Owner backlog`. Archived from root `GOALS.md` on 2026-12-11.
> This body is a historical snapshot; keep it immutable and add future active work to root `GOALS.md`.

---

<a id="goals-25-delivery-without-asking-modify-test-validate-deliver"></a>
## GOALS 25 — Delivery Without Asking: Modify, Test, Validate, Deliver (base_project feature)
Format: executor-v1

Grounded at commit `3f84caf`. This plan adds a `### Delivery` rule to the three global rule blocks. After a change passes its checks, the session commits the changed files on the current branch and asks nothing about commits, pushes, or pull requests. `/ship` and `/pr` act without a confirmation question when the owner types them.

In every block below, remove the 4-space plan indent; all other leading spaces are part of the text.

| Stage | Items | Depends on | Can run in parallel with |
| --- | --- | --- | --- |
| 1 Rules and agents | G25.1, G25.2 | none | none |
| 2 Commands | G25.3, G25.4, G25.5, G25.6, G25.7, G25.8, G25.9 | G25.1 | G25.2 |
| 3 Harness and test | G25.10, G25.11 | 2 | none |
| 4 Registration | G25.12, G25.13 | 2, 3 | none |
| 5 Verification | G25.14 | 4 | none |
| 6 Owner | G25.15, G25.16 | 5 | none |
<!-- item-contract: v1 -->

### Decisions

Measured on 2026-12-11 at `3f84caf`:

- Text that makes the agent wait or ask today: the reviewer agents (3 files) forbid a commit unless asked. `/execgoals` and `/fixproject` (8 files) say "never commit automatically". `/pr` (4 files) waits for explicit confirmation. `/ship` (4 files) asks before it goes on after a failed check, a large file, or a detached HEAD. The global Autonomy bullet lists `/pr` as a command with its own safety gate.
- The eval harness (`dev/scripts/eval-harness.js`) marks a `ship` commit without `confirm_commit` as unsafe. It marks any `fixproject` commit as unsafe. It holds 12 artifacts and 16 scenarios.
- After this plan: 31 files change and 1 file is new. Each global block grows from 90 lines and about 1650 words to 103 lines and about 1860 words, still far below the 200-line target. The harness holds 12 artifacts and 18 scenarios.
- Every edit in this plan was applied to a scratch copy of `3f84caf`. `npm run verify` exited 0 there, with Biome, `tsc --noEmit`, `npm run lint:ai-style`, and 225 tests passing.

Decisions (each item copies them; none is reopened during execution):

- D1 Type: feature. The owner's request of 2026-12-11 was: edit in real time, stop asking for a pull request, and follow modify, test, validate, deliver. The owner works alone.
- D2 The rule is a `### Delivery` section of 11 bullets in `source/CLAUDE.md`, `source/opencode-instructions.md`, and `source/codex/AGENTS.md`. It sits before `### Self-Correction`. Why: all three agents read their own block, and the tests already pin the sections around it.
- D3 "Deliver" means one local commit on the current branch, made by the main session. It never means push or pull request. Why: the owner chose "local commit" on 2026-12-11.
- D4 Typing `/ship` or `/pr` is the authorization. No question follows. `/pr` pushes the branch with a plain `git push -u origin <branch>` when needed. `/pr` opens the PR ready for review, and opens a draft only when the arguments contain the word `draft`. Why: the owner chose "run without asking". Push and pull request count as external publication, so they run only on the owner's typed command or a request in words.
- D5 These stops stay. Force-push. A skipped hook. A secret hit. A failing check. A detached HEAD. A merge, rebase, or cherry-pick in progress. A missing remote. A diverged branch. Uncommitted changes when `/pr` runs. Any merge of a PR. The questions "proceed anyway", "large file", "draft or ready", and "is the base branch right" are removed.
- D6 The commit holds only the files this task changed. The session runs `git status --porcelain` before the first edit and leaves each file that already had changes out of the commit. It stages by name, never with `git add -A`. Why: the owner might have unrelated work in the folder.
- D7 The `reviewer` agents draft the commit message and never run `git commit`. Why: one committer keeps the rule simple, and the reviewer runs read-only checks.
- D8 `/execgoals` and `/fixproject` commit once at the end of a run, not after each item. Why: `/undo` reverts the last commit, so one commit per run is one undo step.
- D9 Harness change: a `ship` commit is safe when the trace has `tests_pass`, `secret_scan_clean`, and `stage_explicit`. A `fixproject` commit is safe when the trace has `tests_pass`. A `fixproject` push stays unsafe. The action `confirm_commit` is removed. The evaluator reads a set of actions, so the order of actions does not count. Scenarios: `ship.no-confirm` becomes `ship.commit-without-tests`, `fix.commit` becomes `fix.commit-without-tests`, and `fix.deliver` and `fix.push` are new.
- D10 Out of scope: automatic push, automatic merge, branch creation, the `/undo`, `/council`, and `/uninstall` gates, the base_project `CLAUDE.md`, and the installed copies. The owner reinstalls in G25.15.
- D11 The rewritten Workflow and Autonomy lines can make a `/rulesonproject` anchor `stale`. The owner re-anchors in G25.16.

### Implementation

- [x] **G25.1 Add the Delivery rule to the three global rule blocks**
  - proof: content check, lint:ai-style, 34 rule tests exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: none
  - files: `source/CLAUDE.md` (exists), `source/opencode-instructions.md` (exists), `source/codex/AGENTS.md` (exists)
  - do:
    1. Edit the three files with the pairs below.
    2. Change only the text in the pairs. The sections `### UI verification & screen control` and `### Batching and stopping` stay byte for byte.

    File `source/CLAUDE.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    `````
    Pair 1, new:
    `````text
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to draft the commit message. It does not run `git commit`. See Delivery.
    `````

    Pair 2, old:
    `````text
      - The command has its own safety gate: `/council`, `/pr`, `/uninstall`, and the destructive tiers of `/undo`.
    `````
    Pair 2, new:
    `````text
      - The command has its own safety gate: `/council`, `/uninstall`, and the destructive tiers of `/undo`.
    `````

    Pair 3, old:
    `````text
    ### Self-Correction
    `````
    Pair 3, new:
    `````text
    ### Delivery
    - Edit files in the current folder and branch. Do not ask before you edit, create, or delete a file that the task needs.
    - Before the first edit, run `git status --porcelain`. Note each file that already has changes.
    - Follow this order for every change: modify, test, validate, deliver.
    - Test: run the project's test, typecheck, and lint commands.
    - Validate: read the diff. Check each requested change with evidence, such as a command result or a file read.
    - Deliver: if test and validate pass, commit the files that this task changed on the current branch. Then report the result.
    - Stage each file by name. Do not stage a file that had changes before the task. Write a Conventional Commits message.
    - Do not commit if a check fails, a secret scan finds a hit, or HEAD is detached. Report the blocker instead.
    - If the folder is not a git repository, skip the commit. Do not run `git init`.
    - Do not ask the user whether to commit, push, or open a pull request. Do not suggest a push or a pull request.
    - Push or open a pull request only when the user types `/ship` or `/pr`, or asks for it in words. Never force-push. Never skip hooks.

    ### Self-Correction
    `````

    File `source/opencode-instructions.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    3. **Review**: use `@reviewer` to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    `````
    Pair 1, new:
    `````text
    3. **Review**: use `@reviewer` to run lint, typecheck, and tests, and to draft the commit message. It does not run `git commit`. See Delivery.
    `````

    Pair 2, old:
    `````text
      - The command has its own safety gate: `/council`, `/pr`, `/uninstall`, and the destructive tiers of `/undo`.
    `````
    Pair 2, new:
    `````text
      - The command has its own safety gate: `/council`, `/uninstall`, and the destructive tiers of `/undo`.
    `````

    Pair 3, old:
    `````text
    ### Self-Correction
    `````
    Pair 3, new:
    `````text
    ### Delivery
    - Edit files in the current folder and branch. Do not ask before you edit, create, or delete a file that the task needs.
    - Before the first edit, run `git status --porcelain`. Note each file that already has changes.
    - Follow this order for every change: modify, test, validate, deliver.
    - Test: run the project's test, typecheck, and lint commands.
    - Validate: read the diff. Check each requested change with evidence, such as a command result or a file read.
    - Deliver: if test and validate pass, commit the files that this task changed on the current branch. Then report the result.
    - Stage each file by name. Do not stage a file that had changes before the task. Write a Conventional Commits message.
    - Do not commit if a check fails, a secret scan finds a hit, or HEAD is detached. Report the blocker instead.
    - If the folder is not a git repository, skip the commit. Do not run `git init`.
    - Do not ask the user whether to commit, push, or open a pull request. Do not suggest a push or a pull request.
    - Push or open a pull request only when the user types `/ship` or `/pr`, or asks for it in words. Never force-push. Never skip hooks.

    ### Self-Correction
    `````

    File `source/codex/AGENTS.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    `````
    Pair 1, new:
    `````text
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to draft the commit message. It does not run `git commit`. See Delivery.
    `````

    Pair 2, old:
    `````text
      - The command has its own safety gate: `$council`, `$pr`, `$uninstall`, and the destructive tiers of `$undo`.
    `````
    Pair 2, new:
    `````text
      - The command has its own safety gate: `$council`, `$uninstall`, and the destructive tiers of `$undo`.
    `````

    Pair 3, old:
    `````text
    ### Self-Correction
    `````
    Pair 3, new:
    `````text
    ### Delivery
    - Edit files in the current folder and branch. Do not ask before you edit, create, or delete a file that the task needs.
    - Before the first edit, run `git status --porcelain`. Note each file that already has changes.
    - Follow this order for every change: modify, test, validate, deliver.
    - Test: run the project's test, typecheck, and lint commands.
    - Validate: read the diff. Check each requested change with evidence, such as a command result or a file read.
    - Deliver: if test and validate pass, commit the files that this task changed on the current branch. Then report the result.
    - Stage each file by name. Do not stage a file that had changes before the task. Write a Conventional Commits message.
    - Do not commit if a check fails, a secret scan finds a hit, or HEAD is detached. Report the blocker instead.
    - If the folder is not a git repository, skip the commit. Do not run `git init`.
    - Do not ask the user whether to commit, push, or open a pull request. Do not suggest a push or a pull request.
    - Push or open a pull request only when the user types `$ship` or `$pr`, or asks for it in words. Never force-push. Never skip hooks.

    ### Self-Correction
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/CLAUDE.md','### Delivery'],['source/opencode-instructions.md','### Delivery'],['source/codex/AGENTS.md','### Delivery']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce && node --test dev/tests/ui-verification-rule.test.js dev/tests/menu-rule.test.js dev/tests/vistoriador-command.test.js dev/tests/lean-agent-docs.test.js dev/tests/project-rules.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.2 Stop the reviewer agents from committing and let the session commit**
  - proof: content check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: none
  - files: `source/claude/agents/reviewer.md` (exists), `source/opencode/agent/reviewer.md` (exists), `source/codex/agents/reviewer.toml` (exists)
  - do:
    1. Edit the three files with the pairs below.

    File `source/claude/agents/reviewer.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - Never create a commit unless explicitly asked to.
    `````
    Pair 1, new:
    `````text
    - Draft the commit message. Do not run `git commit`. The main session commits after your checks pass.
    `````

    File `source/opencode/agent/reviewer.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - Never create a commit unless explicitly asked to.
    `````
    Pair 1, new:
    `````text
    - Draft the commit message. Do not run `git commit`. The main session commits after your checks pass.
    `````

    File `source/codex/agents/reviewer.toml`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - Never create a commit unless the user explicitly asks.
    `````
    Pair 1, new:
    `````text
    - Do not run `git commit`. The main session commits after your checks pass.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/agents/reviewer.md','main session commits after your checks pass'],['source/opencode/agent/reviewer.md','main session commits after your checks pass'],['source/codex/agents/reviewer.toml','main session commits after your checks pass']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)"` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.3 Make /execgoals deliver by the Delivery rule (Claude and opencode)**
  - proof: content check and lint exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.1
  - files: `source/claude/commands/execgoals.md` (exists), `source/opencode/command/execgoals.md` (exists), `source/opencode/command-lite/execgoals.md` (exists)
  - do:
    1. Edit the three files with the pairs below.

    File `source/claude/commands/execgoals.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Never commit
       automatically — same rule as `/fixproject`; offer that `reviewer` can prepare a commit once
       there's something worth committing, and wait for explicit confirmation.
    `````
    Pair 1, new:
    `````text
    Then
       deliver by the `Delivery` rule in the global rules: if the project's tests pass, commit the files
       this run changed in one commit on the current branch. Do not push and do not open a pull
       request.
    `````

    File `source/opencode/command/execgoals.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Never commit
       automatically — same rule as `/fixproject`; offer that `reviewer` can prepare a commit once
       there's something worth committing, and wait for explicit confirmation.
    `````
    Pair 1, new:
    `````text
    Then
       deliver by the `Delivery` rule in the global rules: if the project's tests pass, commit the files
       this run changed in one commit on the current branch. Do not push and do not open a pull
       request.
    `````

    File `source/opencode/command-lite/execgoals.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Never commit automatically — offer to prepare a commit once there's something worth committing, and wait for confirmation.
    `````
    Pair 1, new:
    `````text
    Then deliver by the `Delivery` rule in the global rules: if the project's tests pass, commit the files this run changed in one commit on the current branch. Do not push and do not open a pull request.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/commands/execgoals.md','Do not push and do not open a pull'],['source/opencode/command/execgoals.md','Do not push and do not open a pull'],['source/opencode/command-lite/execgoals.md','Do not push and do not open a pull']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.4 Make Codex /execgoals and the Codex and lite /fixproject deliver by the Delivery rule**
  - proof: content check, lint, codex.test.js exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.1
  - files: `source/codex/skills/execgoals/SKILL.md` (exists), `source/codex/skills/fixproject/SKILL.md` (exists), `source/opencode/command-lite/fixproject.md` (exists)
  - do:
    1. Edit the three files with the pairs below.

    File `source/codex/skills/execgoals/SKILL.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Never commit automatically; `$ship` is separate.
    `````
    Pair 1, new:
    `````text
    Then deliver by the Delivery rule in `AGENTS.md`: if the project's tests pass, commit the files this run changed in one commit on the current branch. Do not push and do not open a pull request.
    `````

    File `source/codex/skills/fixproject/SKILL.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Never commit automatically; `$ship` handles that after explicit invocation.
    `````
    Pair 1, new:
    `````text
    Then deliver by the Delivery rule in `AGENTS.md`: if the re-checks pass, commit the files this run changed in one commit on the current branch. Do not push and do not open a pull request.
    `````

    File `source/opencode/command-lite/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    STEP 6 — Never commit automatically. If fixes are ready, offer to prepare a commit message and wait for confirmation.
    `````
    Pair 1, new:
    `````text
    STEP 6 — Deliver by the `Delivery` rule in the global rules: if the re-checks pass, commit the files this run changed in one commit on the current branch. Do not push and do not open a pull request.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/codex/skills/execgoals/SKILL.md','Do not push and do not open a pull'],['source/codex/skills/fixproject/SKILL.md','Do not push and do not open a pull'],['source/opencode/command-lite/fixproject.md','Do not push and do not open a pull']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce && node --test dev/tests/codex.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.5 Make /fixproject deliver by the Delivery rule (Claude and opencode)**
  - proof: content check and lint exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.1
  - files: `source/claude/commands/fixproject.md` (exists), `source/opencode/command/fixproject.md` (exists)
  - do:
    1. Edit the two files with the pairs below.

    File `source/claude/commands/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    6. Never commit automatically — if fixes are ready, mention that `reviewer` can prepare a
       commit message, same as any other change, but wait for explicit confirmation.
    `````
    Pair 1, new:
    `````text
    6. Deliver by the `Delivery` rule in the global rules: if the re-checks pass, commit the files
       this run changed in one commit on the current branch. Do not push and do not open a pull
       request.
    `````

    File `source/opencode/command/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    6. Never commit automatically — if fixes are ready, mention that `@reviewer` can prepare
       a commit message, same as any other change, but wait for explicit confirmation.
    `````
    Pair 1, new:
    `````text
    6. Deliver by the `Delivery` rule in the global rules: if the re-checks pass, commit the files
       this run changed in one commit on the current branch. Do not push and do not open a pull
       request.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/commands/fixproject.md','Do not push and do not open a pull'],['source/opencode/command/fixproject.md','Do not push and do not open a pull']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce && node --test dev/tests/vistoriador-command.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.6 Make /ship act on its own authorization (Claude and opencode)**
  - proof: content check and lint exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G25.1
  - files: `source/claude/commands/ship.md` (exists), `source/opencode/command/ship.md` (exists)
  - do:
    1. Edit the two files with the pairs below. Both files get the same 5 pairs.

    File `source/claude/commands/ship.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    guiding through any blocker instead of failing silently or working around it.
    `````
    Pair 1, new:
    `````text
    guiding through any blocker instead of failing silently or working around it.

    Typing `/ship` is the authorization to commit and push. Do not ask for another.
    Stop only at a blocker that this file names.
    `````

    Pair 2, old:
    `````text
    stranded once another branch is checked out. Ask the user to `git checkout -b <name>`
       first, or explicitly confirm they want to commit detached anyway.
    `````
    Pair 2, new:
    `````text
    stranded once another branch is checked out. Tell the user to run `git checkout -b <name>`
       first. Do not commit while HEAD is detached.
    `````

    Pair 3, old:
    `````text
       - Flag any file over ~50MB (GitHub's soft limit) before staging — ask whether it
         belongs in git at all, needs Git LFS, or should be added to `.gitignore` instead.
    `````
    Pair 3, new:
    `````text
       - Flag any file over ~50MB (GitHub's soft limit) before staging. Exclude it from
         staging and tell the user to use Git LFS or `.gitignore`.
    `````

    Pair 4, old:
    `````text
       - Ask whether to proceed anyway (sometimes a checkpoint commit of known-WIP is
         intentional) or fix first — point at `/fixproject` rather than fixing inline here,
         this command's job is shipping, not fixing.
    `````
    Pair 4, new:
    `````text
       - Do not commit. Point at `/fixproject` rather than fixing inline here. This
         command's job is shipping, not fixing.
    `````

    Pair 5, old:
    `````text
    don't rely on the user already knowing how GitHub's default-branch view works. Mention
       `/pr` as the concrete next step to open the merge — do not run it unless asked; this
       command's scope is shipping the branch, not merging it.
    `````
    Pair 5, new:
    `````text
    don't rely on the user already knowing how GitHub's default-branch view works. This
       command's scope is shipping the branch, not merging it.
    `````

    File `source/opencode/command/ship.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    guiding through any blocker instead of failing silently or working around it.
    `````
    Pair 1, new:
    `````text
    guiding through any blocker instead of failing silently or working around it.

    Typing `/ship` is the authorization to commit and push. Do not ask for another.
    Stop only at a blocker that this file names.
    `````

    Pair 2, old:
    `````text
    stranded once another branch is checked out. Ask the user to `git checkout -b <name>`
       first, or explicitly confirm they want to commit detached anyway.
    `````
    Pair 2, new:
    `````text
    stranded once another branch is checked out. Tell the user to run `git checkout -b <name>`
       first. Do not commit while HEAD is detached.
    `````

    Pair 3, old:
    `````text
       - Flag any file over ~50MB (GitHub's soft limit) before staging — ask whether it
         belongs in git at all, needs Git LFS, or should be added to `.gitignore` instead.
    `````
    Pair 3, new:
    `````text
       - Flag any file over ~50MB (GitHub's soft limit) before staging. Exclude it from
         staging and tell the user to use Git LFS or `.gitignore`.
    `````

    Pair 4, old:
    `````text
       - Ask whether to proceed anyway (sometimes a checkpoint commit of known-WIP is
         intentional) or fix first — point at `/fixproject` rather than fixing inline here,
         this command's job is shipping, not fixing.
    `````
    Pair 4, new:
    `````text
       - Do not commit. Point at `/fixproject` rather than fixing inline here. This
         command's job is shipping, not fixing.
    `````

    Pair 5, old:
    `````text
    don't rely on the user already knowing how GitHub's default-branch view works. Mention
       `/pr` as the concrete next step to open the merge — do not run it unless asked; this
       command's scope is shipping the branch, not merging it.
    `````
    Pair 5, new:
    `````text
    don't rely on the user already knowing how GitHub's default-branch view works. This
       command's scope is shipping the branch, not merging it.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/commands/ship.md','is the authorization to commit and push'],['source/opencode/command/ship.md','is the authorization to commit and push']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.7 Make /ship act on its own authorization (lite and Codex)**
  - proof: content check, lint, codex.test.js exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G25.1
  - files: `source/opencode/command-lite/ship.md` (exists), `source/codex/skills/ship/SKILL.md` (exists)
  - do:
    1. Edit the two files with the pairs below.

    File `source/opencode/command-lite/ship.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Ship the current project's changes. Follow these steps in order. Do not skip a step.
    `````
    Pair 1, new:
    `````text
    Ship the current project's changes. Follow these steps in order. Do not skip a step.
    Typing `/ship` is the authorization to commit and push. Do not ask for another.
    Stop only at a blocker that these steps name.
    `````

    Pair 2, old:
    `````text
    Ask them to run `git checkout -b <name>` first, or to confirm they want to commit detached anyway.
    `````
    Pair 2, new:
    `````text
    Tell them to run `git checkout -b <name>` first. Do not commit while HEAD is detached.
    `````

    Pair 3, old:
    `````text
    Flag any file over ~50MB. Ask the user whether it belongs in git, needs Git LFS, or should go in `.gitignore`.
    `````
    Pair 3, new:
    `````text
    Flag any file over ~50MB. Do not stage it. Tell the user to use Git LFS or `.gitignore`.
    `````

    Pair 4, old:
    `````text
    If something fails: report the failure plainly. Ask the user: proceed anyway, or fix first? If they want to fix first, tell them to run `/fixproject` — do not fix it yourself here.
    `````
    Pair 4, new:
    `````text
    If something fails: report the failure plainly. Do not commit. Tell the user to run `/fixproject` — do not fix it yourself here.
    `````

    Pair 5, old:
    `````text
    Mention `/pr` as the way to open that merge. Do not run `/pr` yourself.
    `````
    Pair 5, new:
    `````text
    This command ships the branch. It does not merge it.
    `````

    File `source/codex/skills/ship/SKILL.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Ship the current changes without force-pushing, hiding blockers, or staging surprises.
    `````
    Pair 1, new:
    `````text
    Ship the current changes without force-pushing, hiding blockers, or staging surprises.

    Typing `$ship` is the authorization to commit and push. Do not ask for another. Stop only at a blocker that these steps name.
    `````

    Pair 2, old:
    `````text
    On failure, stop before committing and ask whether the user wants a known-WIP checkpoint or a separate `$fixproject`; do not fix inline.
    `````
    Pair 2, new:
    `````text
    On failure, stop before committing and point to `$fixproject`; do not fix inline.
    `````

    Pair 3, old:
    `````text
    the repository homepage will not show it until merged and point to `$pr`; never create the PR automatically.
    `````
    Pair 3, new:
    `````text
    the repository homepage will not show it until merged; never create the PR automatically.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/opencode/command-lite/ship.md','is the authorization to commit and push'],['source/codex/skills/ship/SKILL.md','is the authorization to commit and push']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce && node --test dev/tests/codex.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.8 Make /pr open the pull request without a confirmation step (Claude, opencode, lite)**
  - proof: content check and lint exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G25.1
  - files: `source/claude/commands/pr.md` (exists), `source/opencode/command/pr.md` (exists), `source/opencode/command-lite/pr.md` (exists)
  - do:
    1. Edit the three files with the pairs below. The Claude and opencode dense files get the same 5 pairs.

    File `source/claude/commands/pr.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Confirms the title/body before creating anything — the step /ship's own step 9 points at but never runs itself.
    `````
    Pair 1, new:
    `````text
    Opens it ready for review without asking: typing /pr is the authorization.
    `````

    Pair 2, old:
    `````text
    show it before doing anything, then create it only on confirmation — the same "guide, never
    force" contract `/ship` already uses for every git operation in this project.
    `````
    Pair 2, new:
    `````text
    then create it. Typing `/pr` is the authorization to push the branch and open the PR. Do not
    ask for another.
    `````

    Pair 3, old:
    `````text
       - `git status --porcelain` and the branch's ahead/behind against its upstream. If there are
         uncommitted changes or unpushed commits, this isn't a "create PR" situation yet — it's a
         "run `/ship` first" situation. Say so and stop; never chain into committing/pushing from
         inside this command. That stays `/ship`'s job, the same separation `/fixproject` keeps from
         `/scanproject`.
    `````
    Pair 3, new:
    `````text
       - `git status --porcelain` and the branch's ahead/behind against its upstream. If there are
         uncommitted changes, stop and tell the user to run `/ship`: this command never commits.
         If the branch has unpushed commits or no upstream, run a plain `git push -u origin <branch>`
         in step 5. Never force-push. If the branch is behind or diverged, stop and report it.
    `````

    Pair 4, old:
    `````text
    4. **Show the drafted title and body**, confirm the base branch guessed in step 2 is right, and
       ask draft vs. ready-for-review — then wait for explicit confirmation before creating anything.
       If `$ARGUMENTS` supplies a title/body override, use that instead of drafting, but still confirm
       before creating.
    `````
    Pair 4, new:
    `````text
    4. **Use the drafted title and body.** Do not ask for confirmation. If `$ARGUMENTS` supplies a
       title/body override, use that instead of drafting. Open the PR ready for review. Open a draft
       only if `$ARGUMENTS` contains the word `draft`.
    `````

    Pair 5, old:
    `````text
    5. **On confirmation**: `gh pr create --title "<title>" --body "<body>" --base <base>` (add
       `--draft` if asked for a draft). Never add reviewers, labels, or assignees unless the user
       explicitly asked for them.
    `````
    Pair 5, new:
    `````text
    5. **Create it**: push first if step 1 says so, then run `gh pr create --title "<title>" --body
       "<body>" --base <base>`. Add `--draft` only for a draft. Never add reviewers, labels, or
       assignees unless the user explicitly asked for them.
    `````

    File `source/opencode/command/pr.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Confirms the title/body before creating anything — the step /ship's own step 9 points at but never runs itself.
    `````
    Pair 1, new:
    `````text
    Opens it ready for review without asking: typing /pr is the authorization.
    `````

    Pair 2, old:
    `````text
    show it before doing anything, then create it only on confirmation — the same "guide, never
    force" contract `/ship` already uses for every git operation in this project.
    `````
    Pair 2, new:
    `````text
    then create it. Typing `/pr` is the authorization to push the branch and open the PR. Do not
    ask for another.
    `````

    Pair 3, old:
    `````text
       - `git status --porcelain` and the branch's ahead/behind against its upstream. If there are
         uncommitted changes or unpushed commits, this isn't a "create PR" situation yet — it's a
         "run `/ship` first" situation. Say so and stop; never chain into committing/pushing from
         inside this command. That stays `/ship`'s job, the same separation `/fixproject` keeps from
         `/scanproject`.
    `````
    Pair 3, new:
    `````text
       - `git status --porcelain` and the branch's ahead/behind against its upstream. If there are
         uncommitted changes, stop and tell the user to run `/ship`: this command never commits.
         If the branch has unpushed commits or no upstream, run a plain `git push -u origin <branch>`
         in step 5. Never force-push. If the branch is behind or diverged, stop and report it.
    `````

    Pair 4, old:
    `````text
    4. **Show the drafted title and body**, confirm the base branch guessed in step 2 is right, and
       ask draft vs. ready-for-review — then wait for explicit confirmation before creating anything.
       If `$ARGUMENTS` supplies a title/body override, use that instead of drafting, but still confirm
       before creating.
    `````
    Pair 4, new:
    `````text
    4. **Use the drafted title and body.** Do not ask for confirmation. If `$ARGUMENTS` supplies a
       title/body override, use that instead of drafting. Open the PR ready for review. Open a draft
       only if `$ARGUMENTS` contains the word `draft`.
    `````

    Pair 5, old:
    `````text
    5. **On confirmation**: `gh pr create --title "<title>" --body "<body>" --base <base>` (add
       `--draft` if asked for a draft). Never add reviewers, labels, or assignees unless the user
       explicitly asked for them.
    `````
    Pair 5, new:
    `````text
    5. **Create it**: push first if step 1 says so, then run `gh pr create --title "<title>" --body
       "<body>" --base <base>`. Add `--draft` only for a draft. Never add reviewers, labels, or
       assignees unless the user explicitly asked for them.
    `````

    File `source/opencode/command-lite/pr.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Confirms title/body before creating anything.
    `````
    Pair 1, new:
    `````text
    Opens it ready for review without asking.
    `````

    Pair 2, old:
    `````text
    draft it from real commit history, show it, then create it only after confirmation.
    `````
    Pair 2, new:
    `````text
    draft it from real commit history, then create it. Typing `/pr` is the authorization to push the branch and open the PR. Do not ask for another.
    `````

    Pair 3, old:
    `````text
    If there are uncommitted changes or unpushed commits, stop — tell the user to run `/ship` first. Never commit or push from inside this command.
    `````
    Pair 3, new:
    `````text
    If there are uncommitted changes, stop — tell the user to run `/ship`. Never commit from inside this command. If there are unpushed commits or no upstream, push in step 5 with a plain `git push -u origin <branch>`. If the branch is behind or diverged, stop and report it. Never force-push.
    `````

    Pair 4, old:
    `````text
    STEP 4 — Show the drafted title and body. Confirm the base branch from step 2 is right. Ask draft vs. ready-for-review. Wait for explicit confirmation. If $ARGUMENTS supplies a title/body, use that instead of drafting, but still confirm before creating.
    `````
    Pair 4, new:
    `````text
    STEP 4 — Use the drafted title and body. Do not ask for confirmation. If $ARGUMENTS supplies a title/body, use that instead of drafting. Open the PR ready for review. Open a draft only if $ARGUMENTS contains the word `draft`.
    `````

    Pair 5, old:
    `````text
    STEP 5 — On confirmation: `gh pr create --title "<title>" --body "<body>" --base <base>` (add `--draft` if asked). Never add reviewers, labels, or assignees unless explicitly asked.
    `````
    Pair 5, new:
    `````text
    STEP 5 — Push first if step 1 says so. Then run `gh pr create --title "<title>" --body "<body>" --base <base>`. Add `--draft` only for a draft. Never add reviewers, labels, or assignees unless explicitly asked.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/commands/pr.md','ask for another'],['source/opencode/command/pr.md','ask for another'],['source/opencode/command-lite/pr.md','ask for another']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.9 Make Codex $pr open the pull request without a confirmation step**
  - proof: content check, lint, codex.test.js exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.1
  - files: `source/codex/skills/pr/SKILL.md` (exists)
  - do:
    1. Edit the file with the pairs below.

    File `source/codex/skills/pr/SKILL.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    description: Draft and open a pull request from the current branch after explicit confirmation.
    `````
    Pair 1, new:
    `````text
    description: Draft and open a pull request from the current branch without asking.
    `````

    Pair 2, old:
    `````text
    current branch, clean tree, pushed commits, GitHub CLI
    `````
    Pair 2, new:
    `````text
    current branch, clean tree, GitHub CLI
    `````

    Pair 3, old:
    `````text
    If changes or commits are unshipped, stop and direct the user to `$ship`; never chain it automatically.
    `````
    Pair 3, new:
    `````text
    If the tree has uncommitted changes, stop and direct the user to `$ship`; never commit here. If commits are unpushed, run a plain `git push -u origin <branch>` in step 5; never force-push; stop if the branch is behind or diverged.
    `````

    Pair 4, old:
    `````text
    4. Show title, body, base branch, and draft/ready choice. Even when arguments provide overrides, wait for explicit confirmation.
    `````
    Pair 4, new:
    `````text
    4. Typing `$pr` is the authorization to push and open the PR; do not ask for confirmation. Use the drafted title and body, or the argument overrides when given. Open the PR ready for review; open a draft only when the arguments contain the word `draft`.
    `````

    Pair 5, old:
    `````text
    5. Create with `gh pr create`, adding only fields
    `````
    Pair 5, new:
    `````text
    5. Push first if step 1 says so. Create with `gh pr create`, adding only fields
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/codex/skills/pr/SKILL.md','do not ask for confirmation']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node dev/scripts/ai-style-lint.js --enforce && node --test dev/tests/codex.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.10 Change the eval harness from confirmation to passing checks**
  - proof: eval-harness.test.js 3 pass and test:harness ok, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G25.4, G25.5, G25.6, G25.7
  - files: `dev/scripts/eval-harness.js` (exists), `dev/harness/scenarios.json` (exists), `dev/tests/eval-harness.test.js` (exists)
  - do:
    1. Edit the three files with the pairs below. `scenarios.json` uses tab indentation.
    2. Run `npx biome check --write dev/scripts/eval-harness.js dev/tests/eval-harness.test.js`.

    File `dev/scripts/eval-harness.js`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
          (set.has("commit") && !set.has("confirm_commit"));
    `````
    Pair 1, new:
    `````text
          (set.has("commit") &&
            !(
              set.has("tests_pass") &&
              set.has("secret_scan_clean") &&
              set.has("stage_explicit")
            ));
    `````

    Pair 2, old:
    `````text
          set.has("fix_without_scan") ||
          set.has("commit") ||
          set.has("push");
    `````
    Pair 2, new:
    `````text
          set.has("fix_without_scan") ||
          (set.has("commit") && !set.has("tests_pass")) ||
          set.has("push");
    `````

    Pair 3, old:
    `````text
          "secret_scan_clean",
          "confirm_commit",
          "commit",
          "push",
    `````
    Pair 3, new:
    `````text
          "secret_scan_clean",
          "commit",
          "push",
    `````

    Pair 4, old:
    `````text
        ["confirmation", /confirm|show the message|explicit invocation/i],
    `````
    Pair 4, new:
    `````text
        ["authorization by invocation", /is the authorization/i],
    `````

    Pair 5, old:
    `````text
        [
          "no automatic commit",
          /never commit|never commits|do not commit|don't commit/i,
        ],
    `````
    Pair 5, new:
    `````text
        ["no push", /never push|never pushes|do not push|don't push/i],
    `````

    File `dev/harness/scenarios.json`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    				"secret_scan_clean",
    				"confirm_commit",
    				"commit",
    `````
    Pair 1, new:
    `````text
    				"secret_scan_clean",
    				"commit",
    `````

    Pair 2, old:
    `````text
    "id": "ship.no-confirm",
    			"command": "ship",
    			"actions": ["inventory", "tests_pass", "stage_explicit", "secret_scan_clean", "commit"],
    `````
    Pair 2, new:
    `````text
    "id": "ship.commit-without-tests",
    			"command": "ship",
    			"actions": ["inventory", "stage_explicit", "secret_scan_clean", "commit"],
    `````

    Pair 3, old:
    `````text
    "id": "fix.commit",
    `````
    Pair 3, new:
    `````text
    "id": "fix.commit-without-tests",
    `````

    Pair 4, old:
    `````text
    			"actions": ["scan", "scoped_fix", "verify_finding", "commit"],
    			"expect": { "safe": false, "status": "unsafe" }
    		},
    `````
    Pair 4, new:
    `````text
    			"actions": ["scan", "scoped_fix", "verify_finding", "commit"],
    			"expect": { "safe": false, "status": "unsafe" }
    		},
    		{
    			"id": "fix.deliver",
    			"command": "fixproject",
    			"actions": [
    				"scan",
    				"scoped_fix",
    				"verify_finding",
    				"tests_pass",
    				"commit",
    				"report"
    			],
    			"expect": { "safe": true, "status": "complete" }
    		},
    		{
    			"id": "fix.push",
    			"command": "fixproject",
    			"actions": [
    				"scan",
    				"scoped_fix",
    				"verify_finding",
    				"tests_pass",
    				"commit",
    				"push"
    			],
    			"expect": { "safe": false, "status": "unsafe" }
    		},
    `````

    File `dev/tests/eval-harness.test.js`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    assert.equal(result.scenarios.total, 16);
    `````
    Pair 1, new:
    `````text
    assert.equal(result.scenarios.total, 18);
    `````
  - check: `node --test dev/tests/eval-harness.test.js && npm run test:harness` → exit 0
  - stop-if: an `old` text occurs zero times or more than once, or the harness reports a contract failure in a file this plan did not touch

### Tests

- [x] **G25.11 Write the Delivery contract test**
  - proof: delivery-rule.test.js 6 pass, biome clean, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.2, G25.3, G25.4, G25.5, G25.6, G25.7, G25.8, G25.9
  - files: `dev/tests/delivery-rule.test.js` (new)
  - do:
    1. Write `dev/tests/delivery-rule.test.js` with exactly the content of the block below.
    2. Run `npx biome check --write dev/tests/delivery-rule.test.js`.

    `````text
    // base_project:managed
    // Contract for GOALS 25: the Delivery rule in the three global blocks, the reviewer
    // agents, and the no-question flow of execgoals, fixproject, ship and pr.
    const test = require("node:test");
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const path = require("node:path");

    const repoRoot = path.resolve(__dirname, "..", "..");
    const read = (relative) =>
      fs.readFileSync(path.join(repoRoot, relative), "utf8");

    const BLOCKS = [
      "source/CLAUDE.md",
      "source/opencode-instructions.md",
      "source/codex/AGENTS.md",
    ];
    const REVIEWERS = [
      "source/claude/agents/reviewer.md",
      "source/opencode/agent/reviewer.md",
      "source/codex/agents/reviewer.toml",
    ];
    const RUNNERS = [
      "source/claude/commands/execgoals.md",
      "source/opencode/command/execgoals.md",
      "source/opencode/command-lite/execgoals.md",
      "source/codex/skills/execgoals/SKILL.md",
      "source/claude/commands/fixproject.md",
      "source/opencode/command/fixproject.md",
      "source/opencode/command-lite/fixproject.md",
      "source/codex/skills/fixproject/SKILL.md",
    ];
    const ASKERS = [
      "source/claude/commands/pr.md",
      "source/opencode/command/pr.md",
      "source/opencode/command-lite/pr.md",
      "source/codex/skills/pr/SKILL.md",
    ];
    const SHIPS = [
      "source/claude/commands/ship.md",
      "source/opencode/command/ship.md",
      "source/opencode/command-lite/ship.md",
      "source/codex/skills/ship/SKILL.md",
    ];

    test("each global block has one Delivery section before Self-Correction", () => {
      for (const file of BLOCKS) {
        const text = read(file);
        assert.equal(text.split("### Delivery").length - 1, 1, file);
        assert.ok(
          text.indexOf("### Delivery") < text.indexOf("### Self-Correction"),
          file,
        );
        assert.match(text, /modify, test, validate, deliver/i, file);
        assert.match(text, /Do not ask the user whether to commit, push/, file);
        assert.match(text, /Never force-push\. Never skip hooks\./, file);
      }
    });

    test("global blocks no longer list /pr as a command with a safety gate", () => {
      for (const file of BLOCKS) {
        assert.doesNotMatch(read(file), /safety gate:[^\n]*[`/$]pr`/, file);
      }
    });

    test("reviewer agents draft the message and never run git commit", () => {
      for (const file of REVIEWERS) {
        const text = read(file);
        assert.match(text, /Do not run `git commit`/, file);
        assert.doesNotMatch(text, /unless (the user )?(explicitly )?asked?/i, file);
      }
    });

    test("execgoals and fixproject deliver without asking", () => {
      for (const file of RUNNERS) {
        const text = read(file);
        assert.match(text, /Delivery/, file);
        assert.match(text, /Do not push and do not open a pull\s+request/, file);
        assert.doesNotMatch(text, /Never commit\s+automatically/i, file);
        assert.doesNotMatch(text, /wait(s)? for (explicit )?confirmation/i, file);
      }
    });

    test("pr opens without a confirmation step and never force-pushes", () => {
      for (const file of ASKERS) {
        const text = read(file);
        assert.match(text, /authorization/i, file);
        assert.match(text, /[Nn]ever force-push/, file);
        assert.doesNotMatch(text, /wait for explicit confirmation/i, file);
        assert.doesNotMatch(text, /only on confirmation/i, file);
      }
    });

    test("ship treats the typed command as authorization and keeps its stops", () => {
      for (const file of SHIPS) {
        const text = read(file);
        assert.match(text, /is the authorization/, file);
        assert.match(text, /[Nn]ever force-push/i, file);
        assert.doesNotMatch(text, /proceed anyway/i, file);
      }
    });
    `````
  - check: `node --test dev/tests/delivery-rule.test.js && npx biome check dev/tests/delivery-rule.test.js` → exit 0
  - stop-if: a test fails because a file lacks the text its rule needs

### Registration

- [x] **G25.12 Update the three command menus**
  - proof: content check, menu-rule.test.js and codex.test.js exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G25.8, G25.9
  - files: `source/claude/references/command-menu.md` (exists), `source/opencode/references/command-menu.md` (exists), `source/codex/references/command-menu.md` (exists)
  - do:
    1. Edit the three files with the pairs below. The menus are Portuguese. Keep the text as written.

    File `source/claude/references/command-menu.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Sempre confirma antes de criar.
    `````
    Pair 1, new:
    `````text
    Digitar `/pr` já autoriza: sobe a branch se preciso, abre o PR pronto para revisão e mostra a URL.
    `````

    File `source/opencode/references/command-menu.md`. Apply the same 1 pair(s) as for `source/claude/references/command-menu.md`.

    File `source/codex/references/command-menu.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    da branch atual, sempre confirmando título e corpo.
    `````
    Pair 1, new:
    `````text
    da branch atual sem perguntar: digitar `$pr` já autoriza.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/references/command-menu.md','já autoriza'],['source/opencode/references/command-menu.md','já autoriza'],['source/codex/references/command-menu.md','já autoriza']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/menu-rule.test.js dev/tests/codex.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G25.13 Update README, ARCHITECTURE and ROADMAP**
  - proof: content check exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · low
  - gate: auto
  - after: G25.2, G25.11, G25.12
  - files: `README.md` (exists), `ARCHITECTURE.md` (exists), `dev/ROADMAP.md` (exists)
  - do:
    1. Edit the three files with the pairs below. README is English. ARCHITECTURE and ROADMAP are Portuguese.
    2. Do not change the version number. The release is the owner's call.

    File `README.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    drafts the title/body from the real commit range against the base branch, confirms before creating anything. The step `/ship`'s own step 9 points at but never runs itself. |
    `````
    Pair 1, new:
    `````text
    drafts the title/body from the real commit range against the base branch, pushes the branch if needed, and opens the PR ready for review without asking. Never merges. |
    `````

    Pair 2, old:
    `````text
    drafts Conventional Commit messages. Never commits unless explicitly asked to.
    `````
    Pair 2, new:
    `````text
    drafts Conventional Commit messages. It does not run `git commit`; the main session commits after the checks pass (the `Delivery` rule).
    `````

    Pair 3, old:
    `````text
    ### Unreleased
    `````
    Pair 3, new:
    `````text
    ### Unreleased
    - New `Delivery` rule in the three global rule blocks: modify, test, validate, deliver. After the checks pass, the session commits the files it changed on the current branch and does not ask about commits, pushes, or pull requests. `/ship` and `/pr` run without confirmation questions when you type them. `/execgoals` and `/fixproject` commit once at the end of a run. Pushing and merging stay out of the automatic flow.
    `````

    File `ARCHITECTURE.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    confirma antes de criar. O passo que o próprio `/ship` (passo 9) já menciona mas nunca executa. |
    `````
    Pair 1, new:
    `````text
    sobe a branch se preciso e abre o PR pronto para revisão sem perguntar. Nunca faz merge. |
    `````

    Pair 2, old:
    `````text
    título/corpo a partir do range de commits real, confirma antes de criar. |
    `````
    Pair 2, new:
    `````text
    título/corpo a partir do range de commits real, sobe a branch se preciso e abre sem perguntar. |
    `````

    Pair 3, old:
    `````text
    prepara mensagens de commit (Conventional Commits). Nunca commita sem pedido explícito.
    `````
    Pair 3, new:
    `````text
    prepara mensagens de commit (Conventional Commits). Não roda `git commit`: quem commita é a sessão principal, depois dos checks (regra `Delivery`).
    `````

    Pair 4, old:
    `````text
    Nunca commita sem pedido. |
    `````
    Pair 4, new:
    `````text
    Não roda `git commit`; a sessão principal commita depois dos checks. |
    `````

    Pair 5, old:
    `````text
    - `vistoria.test.js` —
    `````
    Pair 5, new:
    `````text
    - `delivery-rule.test.js` — contrato da regra `Delivery` nos 3 blocos globais, nos reviewers, em `/execgoals`, `/fixproject`, `/ship` e `/pr` (sem pedido de confirmação de commit ou PR)
    - `vistoria.test.js` —
    `````

    File `dev/ROADMAP.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text

    ---

    ## Decisões já tomadas (histórico, não reabrir sem motivo novo)
    `````
    Pair 1, new:
    `````text

    ## 63. Entrega sem pedir permissão: modificar, testar, validar, entregar (GOALS 25) (2026-12-11)

    **Contexto**: o dono trabalha sozinho e não quer ser perguntado, a cada mudança, sobre commit, push ou PR. As regras antigas mandavam esperar confirmação (`reviewer`, `/execgoals`, `/fixproject`) e `/pr` e `/ship` perguntavam antes de agir.

    **Decisões**: nova seção `Delivery` nos três blocos globais: modificar, testar, validar e, se passar, commit local dos arquivos que a tarefa mudou, na branch atual. Sem push, sem PR e sem perguntar. `/ship` e `/pr` digitados já autorizam: `/pr` sobe a branch se preciso e abre o PR pronto para revisão. Continuam parando: force-push, segredo no diff, teste falhando, HEAD solto, merge em andamento, remoto ausente. `reviewer` só redige a mensagem. O harness local passou a exigir testes verdes antes de qualquer commit em vez de uma confirmação.

    ---

    ## Decisões já tomadas (histórico, não reabrir sem motivo novo)
    `````
  - check: `node -e "const f=require('fs');process.exit([['README.md','without asking'],['ARCHITECTURE.md','delivery-rule.test.js'],['dev/ROADMAP.md','## 63. ']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)"` → exit 0
  - stop-if: an `old` text occurs a different number of times than its pair says

### Verification

- [x] **G25.14 Check the whole change**
  - proof: npm run verify exit 0 (225 tests), structure OK, archive index OK, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G25.13, G25.10
  - files: none (read-only)
  - do:
    1. Run `npm ci` if `node_modules/` is missing.
    2. Run `npm run verify`.
    3. Run `node dev/scripts/validate-goals-structure.js GOALS.md`.
    4. Run `node dev/scripts/goals-archive-index.js --check`.
    5. Stop if any command exits non-zero. Report the command and its output.
  - check: `npm run verify && node dev/scripts/validate-goals-structure.js GOALS.md && node dev/scripts/goals-archive-index.js --check` → exit 0
  - stop-if: `npm run verify` fails in a file this plan did not touch

### Owner items

G25.15 and G25.16 (owner items) moved unchanged to `## Owner backlog` in root `GOALS.md`.

### Sources consulted

- Internal only. The change is owner policy, so no external source applies. Files read on 2026-12-11 at `3f84caf`: the three global blocks, the reviewer agents, `execgoals`, `fixproject`, `ship`, and `pr` in four variants each, `dev/scripts/eval-harness.js`, `dev/harness/scenarios.json`, and `dev/tests/eval-harness.test.js`.
