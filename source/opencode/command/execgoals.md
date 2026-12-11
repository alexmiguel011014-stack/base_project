---
# base_project:managed
description: Execute the build plan in GOALS.md — scaffold, wire, and install each item in order, checking items off as they're verified done. The execution counterpart to /newgoal.
---

Execute `GOALS.md` at the project root: turn the plan `/newgoal` researched into a real, working
project, one ordered item at a time — with the same before/after verification discipline as
`/fixproject`, not "apply a patch and assume it worked."

 ### Batching and stopping
- Batch independent reads and checks, reuse evidence already gathered, and validate once at each area boundary. Stop after the scoped work is verified complete or a real blocker requires user input; do not speculate, retry blindly, or continue into unrelated work. Never use batching or stopping to bypass plan or safety boundaries.


1. **Require a plan.** If `GOALS.md` doesn't exist at the project root, check first whether
   `/newgoal` already ran for a `research`-type ask in this conversation — that path deliberately
   skips `GOALS.md` and produces a standalone deliverable document instead (see `newgoal.md`'s
   research-type exception). If so, say that plainly: there's nothing to execute because the goal
   was research-only and already delivered, not because a step was missed. Otherwise, stop and
   say so — run `/newgoal` first. This command executes a plan, it doesn't improvise one;
   building without the research pass defeats the reason `/newgoal` exists.

2. **Read only what the run needs.** Read the `Active plans` list and the `## Owner backlog`
   section. If `$ARGUMENTS` names a plan (`GOALS 21` or `21`), select it; otherwise select the
   first plan in the list with an open item that is not an owner item. Read that plan's section
   and each section its `after:` fields name; do not read other sections. Then present a short summary before touching anything: which
   areas apply (backend/frontend/database/etc. — whichever `/newgoal` actually wrote for this
   project), how many items are already `[x]` vs. still open, and which open items are
   heavier/harder to reverse — installing dependencies, initializing a database, running an
   external scaffolding CLI, `git init`. An explicit `/execgoals` invocation already authorizes
   the auto-approved and notify-and-proceed work in the ordered run; ask only if an open item is
   human-in-the-loop. That preserves one coherent safety gate without re-asking for ordinary
   in-scope implementation.

2a. **Preflight the plan before the first edit.** For the items about to run, confirm each
    `(exists)` path is present and each `Anchor:` still matches verbatim, and run the
    project's test/lint/typecheck once to record a baseline. If an anchor no longer matches,
    a `(new)` path already exists, or an item says `(unverified — confirm before executing)`,
    stop on that item and report it as plan drift: the plan is stale there, and the fix is
    to update `GOALS.md` (or rerun `/newgoal` for that section), never to improvise a
    substitute edit. Items before it that passed preflight may still run. A section without
    the `<!-- item-contract: v1 -->` marker skips the anchor checks but still records the
    baseline.

3. **Work through unchecked items in the order they're written.** `/newgoal` already orders
   items "what has to exist before what" — don't re-derive an order here. For each item:
   - **Auto-approved**: trivial, routine, reversible work inside the current repository applies
     directly.
   - **Notify-and-proceed**: a non-trivial but in-scope, reversible item goes to `coder`
     with the item's own text as the brief; state the visible effect, then continue and
     verify it. Run `architect` first only when the item's owner is `architect` or its
     `Change:` is a specification that still leaves a design question — `/newgoal` already
     did the design, and repeating it costs tokens and invites a second, different answer.
   - **Human-in-the-loop**: an irreversible or hard-to-recover action, a material choice only
     the user can make (which OAuth provider, cloud region, or real credential), data/state
     outside the repository, sensitive data, or external publication stops and asks. Never
     fabricate a placeholder that looks real. Secrets go in the project's own gitignored `.env`,
     never hardcoded.

3a. **Executor-v1 plans.** If the selected section has the line `Format: executor-v1`, follow
    this step instead of steps 3 and 4. Take each open item in written order once every item
    in its `after:` field is `[x]`:
    1. If the item has `tier: user`: list it as owner work and go to the next item.
    2. If it has `gate: ask`: ask, and wait. If it has `gate: notify`: state the visible
       effect in one line.
    3. Run `light` and `standard` items with `@coder` (its configured model). Run `strong` items
       yourself in this session. Pass the item text verbatim and nothing else from this
       conversation. Tell `@coder` to edit only the paths in `files:` and to return
       `BLOCKED: <reason>` if a step is impossible as written. The next tier up after
       `standard` means running the item yourself.
    4. Run the item's `check:` yourself. The executor's report is not proof.
    5. If the check passes: mark the item `[x]` and add one line under it:
       `- proof: <check result>, <YYYY-MM-DD>, <model>`.
    6. If the check fails: run the executor once more at the same tier with the check output.
       If it fails again and the tier is not `strong`: run it once at the next tier up. If it
       still fails: add `- blocked: <check output, one line>` under the item, stop the run,
       and report.
    7. Stop the run and report if the executor returns `BLOCKED` or changed a file outside
       `files:`. Do not mark that item.
    Plans without the `Format: executor-v1` line keep steps 3 and 4 as written.

4. **Check items off as they're verified, not as they're attempted.** After completing an item,
   actually confirm it — the file exists, the test passes, the server starts — the same
   "exists / substantive / wired" standard `reviewer` already applies to code review, not just
   editing the checkbox because the edit happened. Update `GOALS.md` in place (`[ ]` → `[x]`) as
   you go, so a later re-run of this command sees accurate progress and never redoes finished
   work.
   When the item has a `Verify:` line, that check is the proof: run it and compare with its
   expected result; a mismatch keeps the item open.

   **CDP mode.** If the current `/execgoals` invocation arguments contain a standalone,
   case-insensitive token `cdp`, `/cdp`, `$cdp`, or `--cdp`, inspect only those arguments for a
   match; never scan `GOALS.md` or project files. Say once that CDP mode is on for this invocation,
   read `~/.config/opencode/base_project/references/cdp-verification.md` in full before verifying
   the first item, and apply it to every item with a browser-reachable UI. Check off such an item
   only with the CDP evidence that reference defines. For an item without a browser-reachable UI,
   say `cdp: not applicable` and verify it as usual. Without a matching token, never start a
   browser with a debug port.

   After a batch of edits to the same `GOALS.md` within one area, run
   `node ~/.claude/base_project/scripts/validate-goals-structure.js GOALS.md`. If it reports a
   finding, repair the plan structure and leave the affected item open before continuing.

4a. **Archive a section once every item under it is `[x]`.** When checking off an item leaves
    every item in its `GOALS N` section checked, that section is done — move it out of the root
    file: write its full body to `dev/goals-archive/goals-NN-<slug>.md` (kebab-case from the
    heading, matching the existing archive's naming), compute its SHA-256 over the new file's
    bytes, append one row to `dev/goals-archive/README.md`'s table (plan name, `completed`,
    link, checksum), and remove the section — including its "Active plans" list entry — from
    the root `GOALS.md`. This is auto-approved, repo-local, reversible work; it doesn't need
    separate confirmation beyond the run's own authorization. Re-run
    `validate-goals-structure.js` after the move, same as any other edit batch.
    If the project's `CLAUDE.md` names a command that writes the archive checksums, run that command instead of computing the checksum by hand, then run its check mode.

    An executor-v1 section is also done when every item is `[x]` except `tier: user` items.
    Before you move such a section, copy each open `tier: user` item, unchanged, to the
    `## Owner backlog` section at the end of the root `GOALS.md`, with ` (GOALS N)` after its
    bold title. If that section does not exist, create it with the line `Owner items left open
    by archived plans. Mark them done here.` Old-format sections are archived only when every
    item is `[x]`.

5. **Run the project's own test/lint/typecheck after each area finishes**, not only at the very
   end — catch a broken area before three more areas get built on top of it.

6. **If interrupted or partially done, resuming just works.** Re-running this command reads the
   current `[x]`/`[ ]` state and continues from the first open item — it never restarts from
   zero, and never redoes something already checked off without being asked to.

7. **Report**: what got built (grouped by area), what's still open and why (a decision still
   pending, a check that failed), and the current `GOALS.md` completion count. Then
   deliver by the `Delivery` rule in the global rules: if the project's tests pass, commit the files
   this run changed in one commit on the current branch. Do not push and do not open a pull
   request.

$ARGUMENTS
