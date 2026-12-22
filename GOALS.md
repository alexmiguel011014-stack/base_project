# GOALS.md — base_project
This is the active execution context for `/execgoals`. Completed plan bodies live in `dev/goals-archive/` so a planning or execution pass reads current work first, without losing the evidence behind prior decisions.

## Active plans
1. [**Trim the Command Catalog to What the Usage Ledger Shows**](#goals-27-trim-the-command-catalog-to-what-the-usage-ledger-shows-base_project-process) — retire `/audit` and `/designreview` in all four runtimes, drop the script only `/designreview` used, add no new command.
1. [**Lean Agent Docs: Executor-Ready Plans & Tiered Execution**](#goals-21-lean-agent-docs-executor-ready-plans-and-tiered-execution) — `/newgoal` plans in an AI-only executor contract with a runnable `check:` per item, `/execgoals` dispatches each item to a cheaper model and escalates on failure, model-executed text follows an STE-derived standard, chat output goes BLUF.
1. [**CDP Verification Modifier**](#goals-18-cdp-verification-modifier-for-execgoals-and-fixproject) — a `cdp` word added to `/execgoals` or `/fixproject` makes the run prove UI items in an isolated real browser over the Chrome DevTools Protocol; no new command, no always-on debug port.
2. [**Audit Remediation: CI, Hooks, Installer Safety**](#goals-17-audit-remediation-ci-hooks-installer-safety) — fix the decision-free findings of `dev/auditoria-2026-09-24.md` in severity order; owner decisions stay open as `manual` items.
3. [**Screen-Control Last Resort & App-Driven UI Verification**](#goals-16-screen-control-last-resort-and-app-driven-ui-verification) — make Claude Code, Codex, and opencode test UIs through DOM-driven app tooling, treat desktop screen control as an approval-gated last resort, and ask the user for screenshots instead of capturing the desktop.
4. [**Dependency and Tool Update Report Command**](#goals-15-dependency-and-tool-update-report-command) — add a read-only `$updates`/`/updates` workflow for the base_project-managed dependency and CLI surfaces.
5. [**Usage Efficiency & Quality Loop**](#goals-12-usage-efficiency--quality-loop-base_project-process) — measure real usage first, then reduce waste without trading away correctness.

## Completed plans
The completed bodies for GOALS 1–11, 13, 19, 20, 22, 23, 24, 25 and 26 (and the superseded GOALS 14) are preserved in the [archive index](dev/goals-archive/README.md). Consult an individual archived plan only when its historic scope or evidence is relevant.

`dev/ROADMAP.md` remains the chronological decision log; this file contains only work that `/execgoals` can still execute.

---

<a id="goals-21-lean-agent-docs-executor-ready-plans-and-tiered-execution"></a>
## GOALS 21 — Lean Agent Docs: Executor-Ready Plans, AI-Facing Style, Tiered Execution (base_project feature)

The owner does not read `GOALS.md`; agents do. The owner wants the expensive model to think once
and a cheap model to execute. This goal turns `/newgoal` into a planner that writes AI-only items a
cheap executor can run with no design choice, each with a runnable `check:`; turns `/execgoals` into
a dispatcher that sends each item to the `coder` subagent at the item's tier, runs the check itself
and escalates on failure; adds one AI-facing writing standard derived from ASD-STE100 for text that
agents follow and one BLUF rule for text the user reads; and, for new plans only, archives a plan
once only owner items remain open. Existing plans (GOALS 12–18) are not changed in content, format or
archive state. A paired pilot on the next new plan decides whether tiered routing stays.

```mermaid
flowchart TD
    Decide[Decisions D1-D10] --> Ref[AI writing standard reference]
    Ref --> Plan["newgoal writes executor-v1 (4 variants)"]
    Ref --> Exec["execgoals dispatches by tier (4 variants)"]
    Ref --> Types[goal-types done-when line]
    Ref --> Bluf[BLUF bullet in 3 global rule blocks]
    Plan --> Guard[Validator v1 + style lint]
    Exec --> Guard
    Guard --> Tests[Contract tests]
    Types --> Tests
    Bluf --> Tests
    Tests --> Reg[Menus, README, ARCHITECTURE, ROADMAP]
    Reg --> Verify[Full verification]
    Verify --> Pilot[Paired pilot on the next new plan - manual]
    Pilot --> Choice[Keep or advisory routing; rollout plan - manual]
```

Suggested: sonnet · high — mostly text contracts with exact content given, but eight command variants, a validator change and a lint script must stay consistent across three runtimes. Each item below also carries its own `tier:` line in the format it introduces, so the pilot can reuse it.

### Decisions

Suggested: opus · high — settled by this plan's research; an `architect` re-check is optional, not a step.

Measured on 2026-10-21 in this repository (token figures scale the harness count for `GOALS.md`,
41,991 tokens, at 0.376 tokens per character; treat them as estimates):

- Root `GOALS.md` ≈ 42.0K tokens; `/execgoals` step 2 reads all of it. 71 of 97 items are `[x]`.
  GOALS 14–17 (≈ 27K tokens) stay in the root only because 5 `manual` items are open (M14.8, U15.12,
  S16.15, R17.22b, R17.27). GOALS 12 V.4 measured 52.79 tool calls per execution prompt, so a
  42K-token read is carried on every later turn of the run as cache reads. By owner decision
  (2026-10-21) these plans stay where they are; the leaner read comes from L21.5 step 1 (read only
  the selected plan), not from moving old plans.
- Loaded in every session: `source/CLAUDE.md` ≈ 4.4K; the 21 command descriptions ≈ 1.4K. Per
  invocation: `newgoal.md` ≈ 3.7K, `execgoals.md` ≈ 2.0K. All model-executed command files:
  Claude ≈ 41.8K, opencode dense ≈ 38.3K, opencode lite ≈ 24.4K, Codex ≈ 15.8K.
- Ambiguity signals in the Claude commands plus `source/CLAUDE.md`: 389 em dashes, 54 "confirm"
  (used both for "check a fact" and "the user approves"), 13 "should", 11 "may".
- Prices per 1M tokens (claude-api reference, cached 2026-10-06): Opus 5.5 $4 in / $20 out / $0.20
  cache read; Sonnet 5.5 $2 / $10 / $0.20; Haiku 5.5 $0.10 / $0.50 (prompts ≤ 100K). One output
  token costs as much as 50–100 cache-read tokens; a Haiku 5.5 executor is 20× cheaper per token
  than Sonnet 5.5 and 40× cheaper than Opus 5.5 — worth it only if it does not add retries.

Decisions (each item below copies them; none is reopened during execution):

- D1 **Executor contract v1.** A plan section starts with `Format: executor-v1`, a scope of three
  sentences or fewer, and `### Decisions` (one line per decision). Each item has the fields `tier`,
  `gate`, `after`, `files`, `do`, `check`, optional `stop-if`; the exact shape is the fenced block in
  L21.3. Tiers are runtime-neutral (`light`, `standard`, `strong`, or `user`) because one plan can be
  executed by Claude Code, opencode or Codex, whose model names differ. One item is one executor run:
  5 files or fewer, 10 steps or fewer. No Mermaid and no `Suggested:` line in a v1 section: `after:`
  is the graph and `tier:` is the routing.
- D2 **Tier mapping.** Claude Code: `light` → `haiku`, `standard` → `sonnet`, `strong` → `opus`,
  passed as the Agent tool's per-invocation `model` and `effort` (documented to override the
  subagent's frontmatter; `effort` per invocation needs Claude Code ≥ 2.1.292, this machine runs
  2.1.304). opencode: `light` and `standard` go to `@coder` with its configured model; `strong` runs
  in the main session. Codex: same split as opencode with the `coder` agent; per-agent `model` /
  `model_reasoning_effort` exist in agent TOML, but inheritance bugs are reported, so the tier stays
  advisory there in this goal.
- D3 **Verification belongs to the dispatcher.** `/execgoals` runs each item's `check:` itself; the
  executor's report is never proof. Why: a cheap executor's claim is not evidence; pass/fail checks
  per item are the one idea worth taking from `craigm26/founder-skills`.
- D4 **Escalation ladder.** Check fails → one more run at the same tier with the failing output →
  one run at the next tier up → `blocked:` line, stop, report. At most 3 executor runs per item.
  Why: bounded retries; cost is judged per completed item, not per request.
- D5 **Owner backlog, executor-v1 plans only.** A v1 section is archived when every item is `[x]`
  except `tier: user` items; each open owner item is copied unchanged to `## Owner backlog` at the
  end of the root file, tagged with its plan number. The archived body stays as it was. Old-format
  plans keep today's rule (archive only when every item is `[x]`). Why: ≈ 27K of 42K root tokens are
  finished bodies kept alive by 5 owner items; the owner decided (2026-10-21) that existing plans are
  not changed, so the rule only stops this from happening again.
- D6 **Pilot keep rule.** Keep tiered routing when the tiered run has no more blocked items than the
  flat run, `npm run verify` passes on both branches, and the tiered run costs less. Otherwise make
  routing advisory: keep the `tier:` field, run every item at `standard`. Why: GOALS 12 forbids a
  cheaper default without a paired comparison; its V.10 harness (`usage-baseline.js --compare`)
  already exists and still lacks a real sample.
- D7 **Writing standard.** The reference in L21.1 paraphrases ASD-STE100 (12 writing rules, a
  9-term glossary, 6 output rules). It copies no STE dictionary text. Text agents follow: English,
  Part A + glossary. Text the user reads: the user's language, Part C (BLUF, about 15-word
  sentences, active voice, status words done / blocked / next — AR 25-50 Army writing style).
- D8 **Rejected: a special "AI-only" notation.** No compressed language, emoji shorthand,
  JSON/YAML plans or LLMLingua-style compression. Why: Markdown is already ≈ 15% smaller than JSON;
  YAML saves only 1–6% over JSON; compact notations such as TOON did not keep accuracy in
  independent tests; LLMLingua's up-to-20× results are on QA and reasoning benchmarks, not
  multi-step instruction following; compressed text cannot be edited by the next planner. The
  savings come from what is loaded and how much is generated, not from the notation.
- D9 **Not now: rewriting all ≈ 84 model-executed files.** L21.10's lint report gives the baseline
  count; the pilot decides; L21.16 opens the rollout plan. Human docs (README, ARCHITECTURE,
  CONTRIBUTING, command menus, diaries) stay human — the repository is public and the menus are
  printed verbatim to the user.
- D10 **Existing plans stay untouched** (owner, 2026-10-21). No item edits, rewrites, format
  conversion or archiving of GOALS 12–18. GOALS 18 keeps its format and runs on the old path (steps
  3 and 4 of `/execgoals` stay valid for it); L21.6 keeps its `cdp` paragraph if it already landed.
  The pilot uses the next new plan written by the new `/newgoal`. Why: avoid merge and content
  conflicts with plans already in flight.

### Implementation

Suggested: sonnet · high — two port items adapt exact text to three file styles; the rest copy given content.

- [x] **L21.1 Write the AI writing standard reference** (`coder`)
  - tier: light · low
  - gate: auto
  - after: none
  - files: `source/claude/references/ai-writing-standard.md` (new),
    `source/opencode/references/ai-writing-standard.md` (new)
  - do:
    1. Write `source/claude/references/ai-writing-standard.md` with exactly the content of the
       fenced block below (without the fence lines).
    2. Copy that file byte for byte to `source/opencode/references/ai-writing-standard.md`.
    3. Change no installer: both installers copy each references directory whole, and
       `install-codex.js` `syncReferences()` walks `source/claude/references`.

    ```markdown
    # base_project:managed

    AI-facing writing standard, paraphrased from ASD-STE100 (Simplified Technical English).
    Read it before you write or edit text that an agent follows: commands, skills, agents, global
    rule blocks, references, and executor-v1 plans in `GOALS.md`.
    It does not apply to text a person reads: README, ARCHITECTURE, command menus, diaries, chat replies.

    ## A. Text an agent follows (English)

    1. Write one instruction per sentence. Start the sentence with its verb: Run, Read, Write, Ask, Stop.
    2. Keep a step sentence at 20 words or fewer. Keep a description sentence at 25 words or fewer.
    3. Write each condition on its own line: `If <condition>: <action>.` Write the other case on its own line.
    4. Use the terms in the glossary. Do not use their synonyms.
    5. Use `must` and `do not` for rules. Do not use `should`, `may`, or `try to` in a step.
    6. Do not put an aside in dashes or parentheses inside a step. Write a new sentence.
    7. Name exact things: file paths, commands, IDs, numbers. Do not write "the file" or "as above".
    8. Write each stop condition as `Stop if <condition>.` Then say what to report.
    9. Keep the reason out of the step. If the reason changes what the agent does, add one `Why:` line.
    10. Do not repeat a rule that a global rule block already states. Name its section instead.
    11. Write an example only when the step fails without it. Start it with `Example:`.
    12. Use numbered steps for an order. Use bullets for items without an order.

    ## B. Glossary: one word, one meaning

    | Use | Meaning | Do not use for this meaning |
    | --- | --- | --- |
    | check | test a fact with evidence: a command result or a file read | verify, ensure, make sure, double-check, confirm |
    | ask | request a decision from the user, then wait | prompt the user, check with the user |
    | confirm | the user approves; only the user confirms | the agent confirms |
    | stop | end the current command and report | abort, halt, bail out |
    | run | start a command or a script | execute, invoke |
    | item | one checkbox in `GOALS.md` | task, todo, ticket |
    | plan | one `GOALS N` section | goal, roadmap |
    | executor | the subagent that runs one item | worker, helper |
    | blocked | cannot continue without a decision or an input | stuck |

    ## C. Text the user reads (the user's language)

    1. Put the answer, the decision, or the result in the first sentence. Then give the evidence.
    2. Use short sentences of about 15 words. Use active voice. Give one fact per sentence.
    3. Report work status with three words: done, blocked (with the reason), next.
    4. Do not hedge. Do not restate the question. Do not narrate tool calls.
    5. Give more depth when the user asks for it or the task needs it.
    6. Never shorten code, numbers, file paths, or negations.

    Answer the user in the user's language, even though this file is English.
    ```
  - check: `node -e "const f=require('fs');const a=f.readFileSync('source/claude/references/ai-writing-standard.md','utf8');const b=f.readFileSync('source/opencode/references/ai-writing-standard.md','utf8');process.exit(a===b&&a.startsWith('# base_project:managed')&&a.includes('## B. Glossary')&&!a.includes('—')?0:1)"` → exit 0
  - proof: check exit 0; both copies byte-identical, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.3 Make `/newgoal` write executor-v1 plans (Claude variant)** (`coder`)
  - tier: standard · medium
  - gate: auto
  - after: L21.1
  - files: `source/claude/commands/newgoal.md` (edit)
  - do:
    1. Replace step 5 and step 5a (from the line that starts with `5. **Write \`GOALS.md\` in
       English**` through the line that ends with `dialed down for the modules that don't need
       it.`) with the fenced block below, without the outer fence lines.
    2. In step 4a, replace `Record the President's verdict as the item` with `Record the
       President's verdict as a \`### Decisions\` line`.
    3. In step 6, after the sentence that ends with `so completed detail does not become default
       planning context.`, add: `Read the \`## Owner backlog\` section of the root \`GOALS.md\` if
       it exists; do not repeat its items in a new plan.`
    4. Replace step 7 (from `7. Report:` through `adjust the plan first.`) with:
       `7. **Report in the user's language, answer first, in five lines or fewer:** the file path
       (or, for a standalone research deliverable, that file's path); the number of items per tier;
       the items with \`gate: ask\` or \`tier: user\`; and the session model for \`/execgoals\`. The
       \`/execgoals\` session only dispatches, runs checks and escalates, so recommend \`sonnet ·
       medium\` unless an \`ask\` item needs more. This is a recommendation only; it switches nothing.
       Do not describe the items: the user asks for status when they want it. Then ask whether to
       run \`/execgoals\` or adjust the plan.`

    ````markdown
    5. **Write `GOALS.md` in English as an executor-v1 plan.** Read
       `~/.claude/base_project/references/ai-writing-standard.md` first. Follow its Part A and its
       glossary. The user does not read this file; `/execgoals` and its executors do. Write for an
       executor that cannot ask questions and makes no design choice.
       - Under the `## GOALS N — <title> (<project> <type>)` heading, write the line
         `Format: executor-v1`. Then write a scope of three sentences or fewer.
       - Write `### Decisions` next, one line per decision:
         `- D<n> <decision>. Why: <one clause>. Source: <URL or file>.` Settle every choice there.
         An item never holds an open choice.
       - Group the items by the goal type's areas, in the type's order. Write each item in this
         shape:
         ```
         - [ ] **<ID> <imperative title>**
           - tier: <light|standard|strong> · <low|medium|high|xhigh>
           - gate: <auto|notify|ask>
           - after: <item IDs, or none>
           - files: `<path>` (new|edit), ...
           - do:
             1. <one instruction>
           - check: `<command run from the project root>` → <expected exit code or output>
           - stop-if: <condition>
         ```
         `stop-if:` is optional. Every other field is required.
       - One item is one executor run: 5 files or fewer and 10 steps or fewer. Split a larger item.
       - Give the executor everything it needs: the exact text to write, the exact anchor line,
         exact names and values. Put long text in a fenced block inside the step.
       - `check:` must be a command whose exit code or output proves the item. The executor's own
         report is never proof.
       - For work only the user can do, write `tier: user`, `gate: ask`, and
         `check: manual — <what the user observes>`.
       - Choose the tier from the work: `light` when the step gives the exact content to write;
         `standard` for code from a clear spec; `strong` for logic across files, open debugging, or
         security. Use effort `xhigh` only for irreversible, security, or migration work.
       - Choose the gate with the Tiered autonomy rule: `auto` for reversible work inside the
         repository; `notify` when the effect is visible; `ask` for irreversible or external work,
         credentials, or a material choice.
       - Do not write a Mermaid diagram or a `Suggested:` line. `after:` is the dependency order;
         `tier:` is the routing.
    ````
  - check: `node -e "const t=require('fs').readFileSync('source/claude/commands/newgoal.md','utf8');const s=t.slice(t.indexOf('5. **Write'));process.exit(['Format: executor-v1','ai-writing-standard.md','tier: user','Owner backlog','sonnet · medium','### Decisions\` line'].every(x=>t.includes(x))&&!/Suggested: <|Mermaid \`flowchart\`/.test(s)?0:1)"` → exit 0
  - proof: check exit 0 (the plan's own check was fixed first: the prohibition sentence names `Suggested:`, so the check now forbids `Suggested: <`), 2026-10-21, executed in this session (old-format plan)
- [x] **L21.4 Port the `/newgoal` change to opencode dense, opencode lite and Codex** (`coder`)
  - tier: strong · high
  - gate: auto
  - after: L21.3
  - files: `source/opencode/command/newgoal.md` (edit), `source/opencode/command-lite/newgoal.md`
    (edit), `source/codex/skills/newgoal/SKILL.md` (edit), `dev/tests/codex.test.js` (edit)
  - do:
    1. Apply the four edits of L21.3 to each file, in that file's own style. The lite file uses flat
       `STEP` lines: turn its `STEP 7` and `STEP 7a` into one `STEP 7` that holds the same rules as
       short lines.
    2. Use each runtime's reference path: opencode dense and lite
       `~/.config/opencode/base_project/references/ai-writing-standard.md`; Codex
       `~/.codex/base_project/references/ai-writing-standard.md`.
    3. In the Codex skill, keep the section `### Codex-specific model mapping` but rewrite it for
       tiers: `light` → `gpt-5.6-luna`, `standard` → `gpt-5.6-terra`, `strong` → `gpt-5.6-sol`,
       `strong · xhigh` → `gpt-6-astra`, with the existing fallback order. The step-7
       recommendation names `gpt-5.6-terra · medium` instead of `sonnet · medium`.
    4. In opencode dense and lite, the step-7 recommendation names no model: write "a mid-tier
       model at medium effort".
    5. In `dev/tests/codex.test.js`, replace the assertion on line 227
       (`only a \`Suggested:\` line inside \`GOALS\.md\``) with an assertion that the Codex skill
       contains `Format: executor-v1` and `gpt-5.6-terra · medium`.
  - check: `node --test dev/tests/codex.test.js && node -e "const f=require('fs');const p={'source/opencode/command/newgoal.md':'.config/opencode','source/opencode/command-lite/newgoal.md':'.config/opencode','source/codex/skills/newgoal/SKILL.md':'.codex'};process.exit(Object.entries(p).every(([k,v])=>{const t=f.readFileSync(k,'utf8');return t.includes('Format: executor-v1')&&t.includes(v+'/base_project/references/ai-writing-standard.md')&&t.includes('tier: user')&&t.includes('Owner backlog')&&!t.includes('Suggested: <')})?0:1)"` → exit 0
  - proof: check exit 0; `codex.test.js` 6/6 (the lines 174–178 asserts also moved to tier vocabulary), 2026-10-21, executed in this session (old-format plan)
- [x] **L21.5 Make `/execgoals` dispatch executor-v1 items by tier (Claude variant)** (`coder`)
  - tier: standard · medium
  - gate: auto
  - after: L21.1
  - files: `source/claude/commands/execgoals.md` (edit)
  - do:
    1. In step 2, replace `**Read the whole file first**, then present` with: `**Read only what
       the run needs.** Read the \`Active plans\` list and the \`## Owner backlog\` section. If
       \`$ARGUMENTS\` names a plan (\`GOALS 21\` or \`19\`), select it; otherwise select the first
       plan in the list with an open item that is not an owner item. Read that plan's section and
       each section its \`after:\` fields name; do not read other sections. Then present`.
    2. Insert the fenced block below, without the fence lines, as a new step directly after
       step 3 and before step 4.
    3. At the end of step 4a, after its last sentence, add this paragraph:
       `An executor-v1 section is also done when every item is \`[x]\` except \`tier: user\` items.
       Before you move such a section, copy each open \`tier: user\` item, unchanged, to the
       \`## Owner backlog\` section at the end of the root \`GOALS.md\`, with \` (GOALS N)\` after its
       bold title. If that section does not exist, create it with the line \`Owner items left open by
       archived plans. Mark them done here.\` Old-format sections are archived only when every item
       is \`[x]\`.`

    ```markdown
    3a. **Executor-v1 plans.** If the selected section has the line `Format: executor-v1`, follow
        this step instead of steps 3 and 4. Take each open item in written order once every item
        in its `after:` field is `[x]`:
        1. If the item has `tier: user`: list it as owner work and go to the next item.
        2. If it has `gate: ask`: ask, and wait. If it has `gate: notify`: state the visible
           effect in one line.
        3. Start the `coder` subagent with `model` from the tier (`light` → `haiku`, `standard` →
           `sonnet`, `strong` → `opus`) and `effort` from the item. If the runtime rejects
           `effort`, omit it. Pass the item text verbatim and nothing else from this
           conversation. Tell it to edit only the paths in `files:` and to return
           `BLOCKED: <reason>` if a step is impossible as written.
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
    ```
  - check: `node -e "const t=require('fs').readFileSync('source/claude/commands/execgoals.md','utf8');process.exit(['3a. **Executor-v1 plans.**','\`light\` → \`haiku\`','- proof:','BLOCKED: <reason>','## Owner backlog','Read only what the run needs'].every(x=>t.includes(x))&&!t.includes('Read the whole file first')?0:1)"` → exit 0
  - proof: check exit 0, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.6 Port the `/execgoals` change to opencode dense, opencode lite and Codex** (`coder`)
  - tier: strong · high
  - gate: auto
  - after: L21.5
  - files: `source/opencode/command/execgoals.md` (edit), `source/opencode/command-lite/execgoals.md`
    (edit), `source/codex/skills/execgoals/SKILL.md` (edit)
  - do:
    1. Apply the three edits of L21.5 to each file, in that file's own style; the lite file gets
       flat `STEP` lines.
    2. Replace sub-step 3 of the new step with the runtime's own mapping. opencode dense and lite:
       `Run \`light\` and \`standard\` items with \`@coder\` (its configured model). Run \`strong\`
       items yourself in this session.` Codex: `Spawn the \`coder\` agent for \`light\` and
       \`standard\` items. Run \`strong\` items yourself. The tier is advisory in Codex.` In both,
       "the next tier up" after `standard` means running the item yourself.
    3. Keep any `cdp` paragraph from GOALS 18 if it is already present; change nothing else.
  - check: `node --test dev/tests/codex.test.js && node -e "const f=require('fs');const fs=['source/opencode/command/execgoals.md','source/opencode/command-lite/execgoals.md','source/codex/skills/execgoals/SKILL.md'];process.exit(fs.every(k=>{const t=f.readFileSync(k,'utf8');return t.includes('Format: executor-v1')&&t.includes('- proof:')&&t.includes('BLOCKED')&&t.includes('Owner backlog')&&t.includes('coder')})?0:1)"` → exit 0
  - proof: check exit 0; `codex.test.js` 6/6, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.7 Add the `check:` line to the goal-type modules (Claude copies)** (`coder`)
  - tier: light · low
  - gate: auto
  - after: L21.3
  - files: `source/claude/references/goal-types/build.md`, `.../feature.md`, `.../fix.md`,
    `.../process.md`, `.../research.md` (edit)
  - do:
    1. In each file, add this paragraph as the last paragraph of `## Done-when convention`:
       `In an executor-v1 plan, write this as the item's \`check:\` field: a command whose exit
       code or output proves it, or \`manual — <what the user observes>\` for owner work.`
  - check: `node -e "const f=require('fs');process.exit(['build','feature','fix','process','research'].every(n=>f.readFileSync('source/claude/references/goal-types/'+n+'.md','utf8').includes('In an executor-v1 plan, write this as the item'))?0:1)"` → exit 0
  - proof: check exit 0, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.7b Copy the goal-type modules to the opencode references** (`coder`)
  - tier: light · low
  - gate: auto
  - after: L21.7
  - files: `source/opencode/references/goal-types/build.md`, `.../feature.md`, `.../fix.md`,
    `.../process.md`, `.../research.md` (edit)
  - do:
    1. Copy each of the five files from `source/claude/references/goal-types/` byte for byte over
       its namesake in `source/opencode/references/goal-types/`. The two trees were identical on
       2026-10-21.
  - check: `diff -r source/claude/references/goal-types source/opencode/references/goal-types` → no output, exit 0
  - proof: `diff -r` empty, exit 0, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.8 Add the BLUF bullet to the three global rule blocks** (`coder`)
  - tier: light · low
  - gate: auto
  - after: L21.1
  - files: `source/CLAUDE.md` (edit), `source/opencode-instructions.md` (edit),
    `source/codex/AGENTS.md` (edit)
  - do:
    1. Use this bullet, as one unwrapped line, identical in all three files:
       `- Put the answer, the decision, or the result in the first sentence; give the evidence after it. Use short sentences of about 15 words, active voice, and one fact per sentence. Report work status as done, blocked (with the reason), or next.`
    2. In `source/CLAUDE.md` and `source/opencode-instructions.md`, insert it as a new line
       directly after the line `  is a default, not a hard ceiling.`
    3. In `source/codex/AGENTS.md`, insert it directly after the line that starts with
       `- Be concise by default without weakening exact paths`.
  - check: `node -e "const f=require('fs');const b='- Put the answer, the decision, or the result in the first sentence; give the evidence after it.';process.exit(['source/CLAUDE.md','source/opencode-instructions.md','source/codex/AGENTS.md'].every(k=>f.readFileSync(k,'utf8').split(b).length===2)?0:1)" && node --test dev/tests/usage-envelope.test.js dev/tests/ui-verification-rule.test.js` → exit 0
  - proof: check exit 0; usage-envelope + ui-verification tests 21/21, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.9 Teach the GOALS validator the executor-v1 rules** (`coder`)
  - tier: standard · high
  - gate: auto
  - after: L21.3
  - files: `dev/scripts/validate-goals-structure.js` (edit)
  - do:
    1. Split the file into sections at lines that start with `## `. A section is v1 when it holds
       a line exactly `Format: executor-v1`. Apply steps 2–5 only to v1 sections; keep every
       existing check for all sections.
    2. For each item definition (the existing `ITEM_DEFINITION` match) in a v1 section, collect
       its sub-bullets up to the next item definition or heading. Report `v1_missing_field` when
       `tier:`, `gate:`, `after:`, `files:`, `do:` or `check:` is absent.
    3. Report `v1_bad_tier` unless `tier:` matches `^(light|standard|strong) · (low|medium|high|xhigh)$`
       or is exactly `user`. Report `v1_bad_gate` unless `gate:` is `auto`, `notify` or `ask`.
    4. Report `v1_unknown_after` for an `after:` ID that no item in the file defines (`none` is
       valid), and `v1_cycle` when the `after:` links form a cycle.
    5. Report `v1_forbidden_block` for a ```` ```mermaid ```` fence or a line starting with
       `Suggested:` inside a v1 section.
    6. Keep the export `{ check }` and the CLI output format unchanged.
  - check: `node -e "const {check}=require('./dev/scripts/validate-goals-structure.js');const fs=require('fs'),os=require('os'),p=require('path');const f=p.join(os.tmpdir(),'v1-fixture.md');fs.writeFileSync(f,'## GOALS 1 — T (x feature)\nFormat: executor-v1\n\n- [ ] **T1.1 Do it**\n  - tier: light · low\n');const r=check(f);process.exit(r.findings.some(x=>x.code==='v1_missing_field')?0:1)" && node dev/scripts/validate-goals-structure.js GOALS.md && node --test dev/tests/validate-goals-structure.test.js` → exit 0
  - proof: fixture reports `v1_missing_field`; GOALS.md structure OK; validator tests pass, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.10 Add the AI-style lint** (`coder`)
  - tier: standard · medium
  - gate: auto
  - after: L21.1
  - files: `dev/scripts/ai-style-lint.js` (new), `package.json` (edit)
  - do:
    1. Write `dev/scripts/ai-style-lint.js`: Node built-ins only, `// base_project:managed` on
       line 2, export `{ lintText }` for tests, CLI modes `--report` and `--enforce`.
    2. Skip fenced code blocks, table rows (lines that start with `|`), headings, and inline code
       spans. Lint every other line.
    3. Rules: `banned-term` for the whole words `verify`, `verified`, `verifying`, `ensure`,
       `ensures`, `execute`, `executes`, `executed`, `executing`, `abort`, `halt`, `stuck` and the
       phrases `make sure`, `double-check`, `bail out`, `prompt the user`, `check with the user`
       (case-insensitive); `long-sentence` for a sentence over 25 words; `modal` for the words
       `should`, `may`, `try to`; `dash-aside` for the character `—`.
    4. `--enforce` lints only the files in the constant `ENFORCED`
       (`source/claude/references/ai-writing-standard.md` and its opencode copy), prints
       `file:line rule text`, and exits 1 on any finding.
    5. `--report` lints all model-executed files: `source/claude/commands/*.md`,
       `source/opencode/command/*.md`, `source/opencode/command-lite/*.md`,
       `source/codex/skills/*/SKILL.md`, `source/claude/agents/*.md`, `source/opencode/agent/*.md`,
       `source/CLAUDE.md`, `source/opencode-instructions.md`, `source/codex/AGENTS.md`, and
       `source/claude/references/**/*.md` except `command-menu.md`. It prints one count per rule
       and a last line `findings: <n> in <m> files`, and exits 0.
    6. In `package.json`, add the scripts `"lint:ai-style": "node dev/scripts/ai-style-lint.js --enforce"`
       and `"report:ai-style": "node dev/scripts/ai-style-lint.js --report"`; append
       `&& npm run lint:ai-style` to `verify` after `npm run lint`. CI already runs `npm run verify`
       in the `validate` job, so `.github/workflows/ci.yml` does not change.
  - check: `npm run lint:ai-style && npm run report:ai-style && npm run lint` → exit 0, and the report's last line starts with `findings:`
  - proof: `lint:ai-style` exit 0; report `findings: 1718 in 91 files`; Biome clean on explicit paths (`biome check .` processes no file inside `.claude/worktrees` because of biome.json's `!!**/.claude/worktrees`), 2026-10-21, executed in this session (old-format plan)
- [x] **L21.11 Add the contract tests** (`coder`)
  - tier: standard · high
  - gate: auto
  - after: L21.4, L21.6, L21.7b, L21.8, L21.9, L21.10
  - files: `dev/tests/lean-agent-docs.test.js` (new), `dev/tests/validate-goals-structure.test.js`
    (edit), `dev/tests/codex.test.js` (edit)
  - do:
    1. In `lean-agent-docs.test.js` (`node:test`), assert: (a) the two reference copies are
       byte-identical, start with the managed marker, hold sections A, B and C and the
       user's-language footer; (b) each `newgoal` variant (Claude, opencode dense, opencode lite,
       Codex) holds `Format: executor-v1`, its own runtime's reference path, `tier: user` and
       `Owner backlog`, and no `Suggested: <` instruction; (c) each `execgoals` variant holds
       `Format: executor-v1`, `- proof:`, `BLOCKED`, `Owner backlog`, and its own runtime mapping
       (`\`light\` → \`haiku\`` in Claude, `@coder` in opencode, `advisory` in Codex); (d) the
       BLUF bullet occurs exactly once in each global rule file; (e) every goal-type module in both
       trees holds the executor-v1 `check:` paragraph and the two trees are identical; (f)
       `lintText` flags each rule on a one-line fixture and passes a clean line; (g)
       `npm run lint:ai-style` exits 0.
    2. In `validate-goals-structure.test.js`, add fixtures: a valid v1 section passes; each of
       `v1_missing_field`, `v1_bad_tier`, `v1_bad_gate`, `v1_unknown_after`, `v1_cycle`,
       `v1_forbidden_block` is reported; an old-format section with Mermaid and `Suggested:` still
       passes.
    3. In `codex.test.js`, in the installer test, assert
       `<codex>/base_project/references/ai-writing-standard.md` exists after `install-codex.js`.
  - check: `node --test dev/tests/lean-agent-docs.test.js dev/tests/validate-goals-structure.test.js dev/tests/codex.test.js && npm test` → exit 0
  - stop-if: a test passes against a mutated copy that drops the rule it guards (check with one mutation per assertion group, as in GOALS 17)
  - proof: lean-agent-docs + validator + codex tests 26/26; `npm test` 202 pass, 0 fail, 1 skipped; 8/8 mutations killed, 2026-10-21, executed in this session (old-format plan)

### Registration

Suggested: haiku · low — text edits with exact wording; the menus are user-facing Portuguese guarded by tests.

- [x] **L21.12 Update the command menus** (`coder`)
  - tier: light · low
  - gate: auto
  - after: L21.11
  - files: `source/claude/references/command-menu.md`, `source/opencode/references/command-menu.md`,
    `source/codex/references/command-menu.md` (edit)
  - do:
    1. On the `/newgoal` line (`$newgoal` in Codex), append before the final period:
       ` — num formato feito para a IA executar; você não precisa ler, peça o status quando quiser`.
    2. On the `/execgoals` line (`$execgoals` in Codex), append before the final period:
       ` — cada item vai para um modelo mais barato e só é marcado quando o \`check\` dele passa; se falhar, sobe de modelo ou para e avisa`.
  - check: `node --test dev/tests/menu-rule.test.js dev/tests/codex.test.js && node -e "const f=require('fs');process.exit(['claude','opencode','codex'].every(r=>{const t=f.readFileSync('source/'+r+'/references/command-menu.md','utf8');return t.includes('peça o status quando quiser')&&t.includes('sobe de modelo ou para e avisa')})?0:1)"` → exit 0
  - proof: check exit 0; menu-rule + codex tests 11/11, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.13 Record the change in README, ARCHITECTURE and ROADMAP** (`coder`)
  - tier: standard · medium
  - gate: auto
  - after: L21.12
  - files: `README.md`, `ARCHITECTURE.md`, `dev/ROADMAP.md` (edit)
  - do:
    1. README: update the `/newgoal` and `/execgoals` rows to match the menus; add one changelog
       line under `### Unreleased` (no version bump).
    2. ARCHITECTURE: add `ai-writing-standard.md` to the references list, `ai-style-lint.js` to the
       scripts map, `lean-agent-docs.test.js` to the tests list, `lint:ai-style` inside `npm run verify`, and a
       short subsection "Executor-v1 plans" stating D1–D5 in one sentence each.
    3. ROADMAP: add the next free numbered item with D1–D10 in one line each and the pilot as an
       open follow-up; add under "Decisões já tomadas": `plano executor-v1 + despacho por tier; sem
       notação comprimida`.
  - check: `node -e "const f=require('fs');process.exit(['README.md','ARCHITECTURE.md','dev/ROADMAP.md'].every(k=>f.readFileSync(k,'utf8').includes('executor-v1'))&&f.readFileSync('ARCHITECTURE.md','utf8').includes('ai-writing-standard.md')?0:1)"` → exit 0
  - proof: check exit 0; ROADMAP item 57, 2026-10-21, executed in this session (old-format plan)
- [x] **L21.14 Verify the whole change** (`reviewer`)
  - tier: standard · medium
  - gate: auto
  - after: L21.13
  - files: none
  - do:
    1. Run `npm run verify`, `npm run test:harness`, `node dev/scripts/goals-archive-index.js --check`
       and `node dev/scripts/validate-goals-structure.js GOALS.md`.
    2. Run `npm run report:ai-style` and copy its last line into this item's proof. It is the
       baseline for the rollout plan (L21.16).
    3. When a PR exists, read its CI result on the merge head; do not assume it.
  - check: `npm run verify && npm run test:harness && node dev/scripts/goals-archive-index.js --check` → exit 0
  - proof: typecheck, validate:plugins, check:unused-deps, `npm test` (202/0, 1 skipped), audit:prod (exit 0; one moderate fast-uri advisory, below the high threshold), test:harness, archive index 12 OK, GOALS structure OK; baseline `findings: 1718 in 91 files` (banned-term 117, dash-aside 1090, long-sentence 445, modal 66); no PR yet, so no CI result, 2026-10-21, executed in this session (old-format plan)

### Owner pilot and decisions (manual — stay open until done)

- [ ] **L21.15 Run the paired pilot on the next new plan** (`manual`)
  - tier: user
  - gate: ask
  - after: L21.14
  - files: none
  - do:
    1. Re-run the installer (`dev\scripts\install.ps1`) so the installed commands match `source/`.
    2. Write the next new plan with the new `/newgoal` (session `opus · high`). Use a real need
       with 6 to 12 executable items. Do not convert an existing plan (D10).
    3. Create `pilot/a-flat` and `pilot/b-tiered` from the same commit.
    4. Run A on `pilot/a-flat`: start Claude Code with `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` and
       `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (no per-item model, every executor on sonnet), session
       `sonnet · medium`, then `/execgoals <N>`.
    5. Run B on `pilot/b-tiered`: no variables, same session model, then `/execgoals <N>`.
    6. Record per run: items passed on the first check, retries, escalations, blocked items,
       `npm run verify`, and the `/usage` report (tokens, cost, API time, wall time). Compare
       them with `usage-baseline.js --compare` (the GOALS 12 V.10 harness). Record the result
       here only; GOALS 12 is not edited (D10).
    7. Apply D6. Keep the winning branch's work; delete the other branch.
  - check: manual — two result rows (A and B) and the D6 outcome are written under this item
- [ ] **L21.16 Decide routing and the rollout** (`manual`)
  - tier: user
  - gate: ask
  - after: L21.15
  - files: none
  - do:
    1. Confirm the D6 outcome: tiered routing kept, or advisory.
    2. Decide whether to open the rollout plan: rewrite the model-executed files to Part A, in the
       order of the lint report's per-file counts, with `report:ai-style` as the progress metric
       and each converted file added to `ENFORCED`.
    3. Decide whether opencode lite merges into dense once dense is lint-clean, and whether this
       repository's own `CLAUDE.md` moves to AI-facing English.
  - check: manual — the three answers are written under this item and in `dev/ROADMAP.md`

### Explicitly out of scope

- Rewriting the ≈ 84 model-executed files to Part A (L21.16 decides the rollout).
- Any compressed or invented notation for plans or commands (D8).
- Changing human docs (README prose, ARCHITECTURE prose, CONTRIBUTING, menus beyond L21.12,
  diaries) to the AI style.
- Rewriting archived GOALS bodies; switching the session model automatically; per-item model
  routing in opencode and Codex beyond D2.
- Any change to existing plans GOALS 12–18: item text, format, archive state or proof lines (D10).
  New plans use the new format; old plans finish in theirs.

### Sources consulted

- [ASD-STE100 — About](https://asd-ste100.org/about_STE.html), [Wikipedia — Simplified Technical English](https://en.wikipedia.org/wiki/Simplified_Technical_English),
  [TechScribe — ASD-STE100](https://techscribe.co.uk/techw/asd-simplified-technical-english.htm) — dictionary + writing
  rules, one word per meaning, Issue 9 (January 2025).
- [The Menon Lab — Prompting in STE](https://themenonlab.blog/blog/asd-ste100-simplified-technical-english-prompting) —
  20-word procedural sentences, one instruction per sentence; use STE for procedures, not nuance.
- [AminBlg/SimpleEnglish](https://github.com/AminBlg/SimpleEnglish) — MIT; paraphrased rules, no dictionary copy;
  self-measured 78–81% fewer lint violations on Claude models; `ste_lint.py` checks mechanical rules only.
- [danyuchn/asd-ste100-skill](https://skills.sh/danyuchn/asd-ste100-skill/asd-ste100) — STE for agent-to-agent text and prompts.
- [JMU — Writing in the Army Style (AR 25-50)](https://www.jmu.edu/uwc/tutor-resources/MSL202L15%20Writing%20in%20the%20Army%20Style.pdf),
  [Wikipedia — BLUF](https://en.wikipedia.org/wiki/BLUF_(communication)) — conclusion first, active voice, ≈ 15-word sentences.
- [Claude Code — Subagents](https://code.claude.com/docs/en/sub-agents) — per-invocation `model` and `effort`,
  model resolution order, `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`, fresh context per subagent.
- [opencode — Commands](https://opencode.ai/docs/commands/) — `agent`, `model`, `subtask` frontmatter.
- [Codex — Subagents](https://developers.openai.com/codex/subagents.md) and
  [forum report](https://community.openai.com/t/issue-where-chatgpt-codex-sub-agents-inherit-the-parent-model-instead-of-using-the-model-specified-in-the-agent-configuration/1386539)
  — TOML `model` / `model_reasoning_effort`; inheritance bug reports.
- [LLMLingua](https://www.microsoft.com/en-us/research/blog/llmlingua-innovating-llm-efficiency-with-prompt-compression/),
  [Notation Matters (arXiv 2605.29676)](https://arxiv.org/pdf/2605.29676),
  [Markdown vs JSON tokens](https://community.openai.com/t/markdown-is-15-more-token-efficient-than-json/841742)
  — evidence behind D8.
- [craigm26/founder-skills](https://skillsmp.com/ar/creators/craigm26/founder-skills) — PRD → ordered tasks with
  pass/fail acceptance checks (D3).
- claude-api skill model table (cached 2026-10-06) — prices in the measured inputs.
- This repository: `GOALS.md` GOALS 12 (V.4, V.10), `dev/scripts/validate-goals-structure.js`,
  `dev/scripts/install-codex.js` (`syncReferences`), `dev/tests/codex.test.js` line 227,
  `dev/tests/usage-envelope.test.js`, `source/claude/agents/coder.md` (`model: sonnet`).

---

<a id="goals-18-cdp-verification-modifier-for-execgoals-and-fixproject"></a>
## GOALS 18 — CDP Verification Modifier for `/execgoals` and `/fixproject` (base_project feature)

The owner wants to say, per run, "prove this UI in a real browser over the Chrome DevTools
Protocol (CDP)" — without a permanent setting and without a new command. Three shapes were
weighed and the owner chose the third on 2026-09-29: an always-on rule, a real `/cdp` command in
the `/repertoire` style, or a **modifier token** — the word `cdp` written next to another command
(`/execgoals cdp`, `$execgoals cdp`). This goal adds that token to `/execgoals` and `/fixproject`
(the two commands whose job is to verify work) in all four variants, keeps the whole procedure in
one reference file that is read only when the token is present, and adds one guard sentence to the
always-on rule so a debug-port browser is never started unprompted. No command, skill or menu entry
is added; the current command count stays 20.

```mermaid
flowchart TD
    Design[Fix the token grammar, evidence contract and file layout] --> Ref[Write the on-demand CDP reference]
    Design --> Guard[Add the debug-port guard to the shared rule block]
    Design --> Smoke[Write the zero-dependency cdp-smoke script]
    Ref --> Hosts[Add the CDP-mode paragraph to /execgoals and /fixproject, four variants each]
    Hosts --> Tests[Modifier, parity and projection tests]
    Guard --> Tests
    Smoke --> Tests
    Smoke --> CI[Run the smoke on the 3-OS matrix]
    Tests --> Register[Menus, README, ARCHITECTURE, ROADMAP]
    CI --> Register
    Register --> Verify[Full verification]
    Verify --> Manual[Live acceptance on the owner's PC]
```

### Design rationale

Why a token and not the alternatives (measured on this repository, 2026-09-29):

- **Always-on:** the rule block is loaded in every session of every project, including ones with no
  UI (this repository has none), and a debug port is full control of a browser — since Chrome 136
  `--remote-debugging-port` is ignored on the default profile and needs its own `--user-data-dir`
  because attackers used the port to steal cookies. The default that matters already exists:
  `### UI verification & screen control` makes DOM/accessibility-tree tooling the default way to
  test a UI. What is missing is a way to demand real-browser proof for one run.
- **Real `/cdp` command:** the repository's only pairing precedent, `/newgoal /repertoire`, works
  because `newgoal.md` step 4b (and step 5 of the Codex skill) looks for the other command in the
  same message — in this repo a "parasite" is a token the host recognizes. A 21st command would
  also touch the four command files, the menu on three platforms, the hard-coded 20 in
  `dev/tests/codex.test.js` (2 asserts) and `ci.yml` (bash and PowerShell), and about a dozen lines
  of README and ARCHITECTURE — for something that cannot run alone.
- **Token (chosen):** one reference file, one paragraph per host, no change to any count, menu
  line, or CI count, and no cost when it is not typed.

- [x] **C18.1 Fix the token grammar before touching any file** (`architect`) — every later file,
  test and doc reuses exactly this:
  - **Match:** one standalone, case-insensitive invocation token: `cdp`, `/cdp`, `$cdp` or `--cdp`.
    Read it from the current `/execgoals` or `/fixproject` invocation arguments only; never detect
    it in `GOALS.md`, code or other file content. Supported hosts are Claude Code, opencode dense,
    opencode lite and Codex (`$execgoals`, `$fixproject`); no other command in this goal. Say once
    that CDP mode is on for this invocation. An item with no browser-reachable UI gets
    `cdp: not applicable` and is verified through normal channels.
  - **No match:** run the normal command and never start a browser with a debug port.
  **Done when:** the grammar is recorded here before source edits, and the match/no-match behavior
  is explicit for every supported host.
- [x] **C18.2 Fix the evidence and safety contract** (`architect`) — the reference must define,
  and C18.9 must test, these clauses, with a source recorded for each:
  1. **Scope and authority:** the token is the user's explicit go-ahead for exactly one thing —
     starting an isolated, loopback-only browser and closing it. It authorizes no real profile, no
     tool installation, no screen control and no third-party sites.
  2. **Driver order:** an already-connected app-driving tool (Browser pane, Claude in Chrome,
     Playwright MCP) may be used only in its own isolated, approved test context; never connect to
     or drive a real Chrome profile or existing user session. If the available connected tool is a
     real user session, stop and ask the user instead of using it or silently launching a second
     browser. Otherwise start an own browser and attach with whatever driver is available; if there
     is none, name what is missing (Playwright MCP through `/plugins`, Claude in Chrome, the Browser
     pane) and stop for the user's choice — no silent installs.
  3. **Launch (own browser only):** a fresh temporary `--user-data-dir` (starting with Chrome 136,
     `--remote-debugging-port` and `--remote-debugging-pipe` are not honored for the default data
     directory; Chrome for Testing retains its prior behavior);
     `--remote-debugging-port=0` with the chosen port read from `<profile>/DevToolsActivePort`;
     headless unless the user asks to watch; confirm the port listens on loopback only and stop if
     it does not; never `--disable-web-security`; `--no-sandbox` only where the platform forces it
     (for example when running as root, as the probe did), and say so when used.
  4. **Evidence, as text:** accessibility/DOM snapshot before and after the action, console
     messages, failed requests (status ≥ 400) and page text. Before writing this evidence to Proof
     or re-verification, redact credentials, tokens, cookies, authorization headers, and sensitive
     request or response data. Keep only sanitized details needed to verify behavior. Write this
     sanitized evidence into the item's Proof (`/execgoals`) or the fix's re-verification
     (`/fixproject`). Page captures only when the check is visual by nature or the user asked
     (unchanged from the UI-verification rule).
  5. **Cleanup on every outcome (`finally`/trap):** close the browser process, remove the temporary
     profile, confirm the port is closed. A failed step must not leave a browser behind — the first
     probe attempt did exactly that.
  6. **Language:** the file is English (model-executed text) and ends with the footer telling the
     model to answer in the user's language, like `project-standards.md`.
  **Sources:** Chrome 136 behavior and the Chrome for Testing exception are documented in
  [Chrome for Developers](https://developer.chrome.com/blog/remote-debugging-port). The
  `--remote-debugging-port=0` launch is shown in the [Headless debugging guide](https://developer.chrome.com/docs/automation-and-testing/debug-headless).
  Chromium's [remote debugging server source](https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/devtools/remote_debugging_server.cc)
  documents the loopback listener and `DevToolsActivePort` handling. The 2026-09-29 probe note
  recorded here says the root-run environment required `--no-sandbox`; its first failed attempt
  left Chrome running, which motivates cleanup on every outcome.
  **Source map:** (1) the owner's choice and rationale in this GOALS 18 plan, plus the shared
  screen-control rule in `source/CLAUDE.md`; (2) the shared UI-verification rule in
  `source/CLAUDE.md`; (3) Chrome 136/default-directory behavior and the Chrome for Testing
  exception in the Chrome for Developers post above, port 0 in the Headless debugging guide above,
  loopback and `DevToolsActivePort` in the Chromium source above, and `--no-sandbox` in the probe
  note above; (4) evidence/capture policy in the shared UI-verification rule and the Security rule
  against committing or hardcoding credentials/tokens in `source/CLAUDE.md`; (5) cleanup in the
  failed-attempt note above; (6) the language footer in
  `source/claude/references/project-standards.md`.
  **Done when:** the clause list and per-clause source map are recorded here so C18.4 copies the
  decisions and sources instead of making them up.
- [x] **C18.3 Settle where each piece lives** (`architect`) — record before C18.4:
  - reference: `source/claude/references/cdp-verification.md` (installed to
    `~/.claude/base_project/references/`, and to `~/.codex/base_project/references/` by the
    shared-references sync in `install-codex.js`) plus a byte-identical
    `source/opencode/references/cdp-verification.md` (installed to
    `~/.config/opencode/base_project/references/`) — the same two-copy arrangement
    `project-standards.md` already has;
  - each host cites its own runtime's path: Claude `~/.claude/base_project/references/cdp-verification.md`;
    opencode dense and lite `~/.config/opencode/base_project/references/cdp-verification.md`;
    Codex `~/.codex/base_project/references/cdp-verification.md`;
  - the debug-port guard goes into the shared UI-verification block (as its fourth bullet) of
    `source/CLAUDE.md`, `source/opencode-instructions.md` and `source/codex/AGENTS.md`, so the
    existing parity test carries it;
  - `dev/scripts/eval-harness.js` is left alone: its command list is the three commands with
    strict contracts (`ship`, `fixproject`, `uninstall`) and `dev/tests/cdp-modifier.test.js`
    (C18.9) covers both hosts;
  - the smoke is a separate script and CI step (`npm run smoke:cdp`), not part of `npm test` or
    `npm run verify`: a browser launch does not belong in every contributor's unit run.
  **Done when:** the list is written with exact paths and nothing in it changes the 20-command
  count.

### Implementation

- [x] **C18.4 Write the reference** (`coder`) — `source/claude/references/cdp-verification.md` and
  the byte-identical `source/opencode/references/cdp-verification.md`, beginning with the
  `# base_project:managed` marker and containing every clause of C18.2 in imperative English.
  **Done when:** both files exist and are identical, the marker is present, and the language-drift
  check (`\b(não|para|você|projeto|arquivo)\b` over `source/**/*.md`) still matches only the
  allowed files.
- [x] **C18.5 Add the CDP-mode paragraph to `/execgoals` in all four variants** (`coder`) —
  `source/claude/commands/execgoals.md`, `source/opencode/command/execgoals.md`,
  `source/opencode/command-lite/execgoals.md` (as a `STEP` line in that file's flat style) and
  `source/codex/skills/execgoals/SKILL.md`, next to the step that checks items off as verified.
  Template — adapt only the reference path (C18.3) and the format of the file:
  > **CDP mode.** If the invocation arguments contain the word `cdp` (`/cdp`, `$cdp` and `--cdp`
  > count; text found in `GOALS.md` or project files never does), say once that CDP mode is on,
  > read `<REF>` in full before verifying the first item, and apply it to every item that has a
  > browser-reachable UI: such an item is checked off only with the CDP evidence that file
  > defines. For an item without a UI, say `cdp: not applicable` and verify it as usual. Without
  > the word, never start a browser with a debug port.
  **Done when:** the four files carry the paragraph, each with its own runtime's `<REF>`, and the
  rest of each file is unchanged (the diff shows only the paragraph).
- [x] **C18.6 Add the same paragraph to `/fixproject` in all four variants** (`coder`) —
  `source/claude/commands/fixproject.md`, `source/opencode/command/fixproject.md`,
  `source/opencode/command-lite/fixproject.md` and `source/codex/skills/fixproject/SKILL.md`,
  next to the before/after re-verification step, with "checked off" replaced by "reported as
  fixed". **Done when:** as C18.5, and `npm run test:harness` still passes (`fixproject` is one
  of its contract commands).
- [x] **C18.7 Add the debug-port guard to the shared UI-verification block** (`coder`) — append as
  the fourth bullet of the block in `source/CLAUDE.md`, `source/opencode-instructions.md` and
  `source/codex/AGENTS.md` (before the runtime-specific bullet, which stays outside the block), and
  update `SHARED_BLOCK` in `dev/tests/ui-verification-rule.test.js` to match:
  > - Opening a browser debug port (Chrome DevTools Protocol) is opt-in: never start a browser with `--remote-debugging-port` on your own initiative. When the user adds the `cdp` modifier to a command that supports it, load that command's CDP reference and follow its isolation rules; the app-driving tooling above is unaffected, because it manages its own browser.
  **Done when:** the block, guard included, occurs exactly once in each of the three files,
  `dev/tests/ui-verification-rule.test.js` passes, and the sentence contains no `/` or `$` command
  spelling (the block must stay byte-identical across runtimes).
- [x] **C18.8 Write the launch-sequence smoke `dev/scripts/cdp-smoke.js`** (`coder`) — zero
  dependencies (Node built-ins), exposed as `npm run smoke:cdp`. It serves a page with a known
  `<title>` from a loopback HTTP server, launches Chrome headless on that URL with a fresh
  temporary `--user-data-dir` and `--remote-debugging-port=0`, reads the port from
  `DevToolsActivePort`, and checks: (1) `GET /json/version` answers on loopback; (2)
  `GET /json/list` shows a page target with the served title; (3) the debug port is not listening
  on a non-loopback address — per-OS listing (`/proc/net/tcp*` on Linux, `netstat -an` on Windows
  and macOS) fed to an exported, pure classifier; then it kills the whole process tree (a detached
  process group on POSIX, `taskkill /T /F` on Windows) and removes the profile in a `finally`, and
  checks (4) the profile directory is gone and (5) the port no longer answers. Chrome is found
  through `CHROME_BIN`/`CHROME_PATH`, then the standard per-OS install paths and PATH names.
  `--no-sandbox` only when running as root, and on Linux CI only if the run shows Chrome cannot
  start otherwise (record that evidence). With no Chrome it prints `skipped: no Chrome found` and
  exits 0 locally, but exits 1 when `CI` is set. **Done when:** it passes locally, and a
  deliberately broken variant that skips the profile removal fails check (4).
  **Proof:** The first Windows run timed out because `netstat -an` did not expose the listener
  after the HTTP request closed. Controlled loopback and wildcard listeners showed that Windows
  reports the loopback `LISTENING` row while a TCP connection remains open; the wildcard control
  did not report a loopback listener. The smoke now holds a loopback-only probe during the Windows
  snapshot and destroys it in `finally`. The probe-lifetime test passed. With the user's
  authorization, `npm run smoke:cdp` passed using
  `C:\Program Files\Google\Chrome\Application\chrome.exe`. A temporary mutation that omitted
  profile removal failed the expected cleanup check (4); its profile and script were removed.

### Tests

- [x] **C18.9 Add `dev/tests/cdp-modifier.test.js`** (`coder`) — `node:test`, no browser:
  (a) each of the eight host files (`execgoals` and `fixproject` × Claude, opencode dense,
  opencode lite, Codex) matches `/\bcdp\b/`, cites exactly its own runtime's reference path from
  C18.3, and carries the three behaviors — reads the reference first, `cdp: not applicable` for
  no-UI items, no debug-port browser without the word; (b) the two reference copies exist, are
  byte-identical, start with the managed marker and match one regex per C18.2 clause
  (`user-data-dir`, loopback, `DevToolsActivePort`, `finally`/every outcome, `not applicable`,
  no real or default profile, no silent installs, the user's-language footer); (c) the loopback
  classifier exported by `cdp-smoke.js` flags a wildcard listener (`0.0.0.0`, `::`) and accepts
  `127.0.0.1`/`::1` for the Linux `/proc/net/tcp` and `/proc/net/tcp6` formats, plus the Windows and
  macOS `netstat` formats, from fixtures; (d) no host file claims a `/cdp` command exists.
  **Done when:** the test fails if any host loses the paragraph, if a runtime cites another
  runtime's path, if the reference copies diverge or lose a clause, or if the classifier accepts a
  wildcard listener — checked with mutation copies, as in GOALS 17.
- [x] **C18.10 Prove the reference reaches all three engines** (`coder`) — extend the installer
  test in `dev/tests/codex.test.js` to assert `<codex>/base_project/references/cdp-verification.md`
  exists after `install-codex.js`, and add to both `install-test` assertion blocks of
  `.github/workflows/ci.yml` (bash and PowerShell) that the file exists under the Claude home, the
  opencode home and the Codex root. **Done when:** removing either source copy or the Codex sync
  makes a local test or the CI assertion fail.
- [x] **C18.11 Run the smoke on the 3-OS matrix** (`coder`) — add a step to `install-test` in
  `.github/workflows/ci.yml` (all three OS, after the unit tests) running `npm run smoke:cdp`.
  **Done when:** the step is green on Ubuntu, Windows and macOS in the run of the PR that carries
  this goal's execution (run id recorded as Proof); a red run on one OS is investigated as a real
  Chrome or procedure difference, never skipped.
  **Proof:** PR CI run `41732174867` on merge head `7d4a95d`: `smoke:cdp` passed on Ubuntu,
  Windows and macOS. Earlier run `41730557332` exposed an Ubuntu race in `/json/version`; the
  `waitForVersion` fix passed in the final run.

### Registration

- [x] **C18.12 Update the command menus** (`coder`) — `source/claude/references/command-menu.md`,
  `source/opencode/references/command-menu.md`, `source/codex/references/command-menu.md`
  (Portuguese — user-facing text): the `/execgoals` and `/fixproject` lines (`$…` in Codex) gain
  one clause saying they accept `cdp` to prove the UI in a real, isolated browser over CDP.
  **Done when:** all three menus say it on both lines, the menu assertions in
  `dev/tests/codex.test.js` and `npm run test:harness` pass, and no new menu line exists.
- [x] **C18.13 Update README and ARCHITECTURE** (`coder`) — README: the `/execgoals` and
  `/fixproject` rows, a short note on modifiers ("a word you add to a command"), a safety-table
  row ("debug ports are opt-in") and a changelog line under the existing `### Unreleased` heading (no version
  bump — that is the owner's release call); ARCHITECTURE: the references list, the scripts map
  (`cdp-smoke.js`), the tests list, the CI description, and one sentence naming the pattern ("a
  modifier is a token the host command recognizes — the mechanism `/newgoal /repertoire` already
  uses"). **Done when:** each of those places mentions it, checked with grep, and the command
  count still reads 20 everywhere.
- [x] **C18.14 Record the decision in `dev/ROADMAP.md`** (`coder`) — a new numbered item (57 and 58 are already occupied, so use the next free number: 59) with the three options, the evidence from "Design rationale", the probe result
  and the choice, plus a line under "Decisões já tomadas": modifier token — not an always-on debug
  port and not a 21st command. **Done when:** the item exists and the test suite still passes.
  **Numbering note:** ROADMAP items 57 and 58 already existed, so this decision is recorded as
  item 59 to preserve them. **Proof:** host-approved `npm run verify` exited 0; `npm test` reported
  173 passed, 0 failed and 1 platform skip. `audit:prod` also exited 0 with one moderate
  `fast-uri` advisory below `--audit-level=high`.
- [x] **C18.15 Verify the whole change** (`reviewer`) — `npm run verify`, `npm run test:harness`,
  `node dev/scripts/goals-archive-index.js --check`, a replay of the Linux `install-test` steps
  against a scratch `HOME` (as in GOALS 17), and the CI run of the PR (all jobs green). **Done
  when:** all pass on the final tree and the PR's CI result was read on the merge head, not
  assumed.
  **Proof:** on the final tree, `npm run verify` exited 0 (`npm test`: 194 passed, 0 failed,
  1 skipped); `npm run test:harness` passed (12/12 artifacts, 16/16 scenarios); archive index
  passed with 15 checksums. PR CI run `41732174867` on merge head `7d4a95d` passed `validate` and
  `install-test` on Ubuntu, Windows and macOS. Ubuntu's `install-test` also replayed `install.sh`
  against a throwaway `HOME`; it passed.

### Owner acceptance and decisions (manual — stay open until done)

- [ ] **C18.16 Live acceptance on your PC** (`manual`) — in a project with a UI, run
  `/execgoals cdp` (or `/fixproject cdp`) once and check: an isolated browser starts, the evidence
  (snapshot, console, failed requests) lands in the item's Proof, the browser closes, and no
  browser process or temporary profile is left behind. This is the only check that exercises the
  model following the paragraph; the tests prove the text and the launch sequence, not the model's
  behavior, and only Linux was exercised while planning.
- [ ] **C18.17 Decide the catalog follow-ups** (`manual`) — `chrome-devtools-mcp` (npm 1.10.1,
  `ChromeDevTools/chrome-devtools-mcp`; its flags were not evaluated here) as an optional catalog
  entry, and pinning the catalogued Playwright MCP, which is `@playwright/mcp@latest` today, in the
  spirit of R17.23. Separate changes; nothing in this goal depends on them.

### Explicitly out of scope

- A new command, skill or menu entry (the count stays 20); an always-on debug port; any change to
  the default that DOM/accessibility-tree tooling is how a UI is tested.
- Attaching to the user's real browser profile, screen control and desktop screenshots — the rules
  in `### UI verification & screen control` stand unchanged.
- Driving code inside base_project (a CDP client, page helpers): the drivers are the tools the
  rule already names; the smoke only proves the launch sequence.
- The token on other commands (`/ship`, `/pr`, `/designreview`, `/scanproject`): the mechanism
  makes it a one-paragraph change later, but each would need its own contract.
- Found while planning, unrelated: `source/opencode/command/scanproject.md` reads
  `project-standards.md` from `~/.claude/base_project/references/`, while every other opencode
  command uses `~/.config/opencode/base_project/references/`. It works only because the installer
  populates both trees; a one-line fix for a separate change.

### Sources consulted

- [Chrome for Developers — Changes to remote debugging switches](https://developer.chrome.com/blog/remote-debugging-port)
  — from Chrome 136 `--remote-debugging-port` and `--remote-debugging-pipe` are ignored on the
  default data directory and need a non-standard `--user-data-dir`; Google points automation at
  Chrome for Testing.
- `npx @playwright/mcp@latest --help` (2026-09-29) — `--cdp-endpoint`, `--cdp-header`,
  `--cdp-timeout`, `--isolated`, `--user-data-dir`, `--headless`.
- npm registry — `chrome-devtools-mcp` 1.10.1 (`ChromeDevTools/chrome-devtools-mcp`); flags not
  evaluated.
- Local probe, 2026-09-29 (Linux, the environment's Playwright Chromium build 1194): throwaway
  profile + `--remote-debugging-port=0` + `DevToolsActivePort` + `connectOverCDP` — listening on
  `127.0.0.1` only; accessibility snapshot before and after a click, console errors and a failed
  request read as text; profile removed. The first attempt crashed in the probe's own port check
  and left seven Chrome processes running, which is why C18.2 clause 5 exists.
- This repository: `source/claude/commands/newgoal.md` step 4b and the Codex `newgoal` skill
  step 5 (the pairing precedent), `dev/tests/ui-verification-rule.test.js`,
  `dev/tests/codex.test.js`, `dev/scripts/install-codex.js` (`syncReferences`).

---

<a id="goals-17-audit-remediation-ci-hooks-installer-safety"></a>
## GOALS 17 — Audit Remediation: CI, Hooks, Installer Safety (base_project fix)

Executes the fix-type findings of `dev/auditoria-2026-09-24.md` (F1–F14) that need no product
decision, ordered by severity and dependency. Every item states repro → root cause → fix →
regression test, per `goal-types/fix.md`. Findings that need a material choice only the owner can
make — the unified layer's future, the always-on MCP set, replacement database servers,
typecheck policy, ledger retention, branch protection and the release tag — are recorded as
`manual` decision items and stay open until decided.

```mermaid
flowchart TD
    CI[Unblock CI: tests, 3-OS matrix, validator, archive GOALS 8] --> Hooks[Hooks: visible warnings, matchers, fast format]
    CI --> Installer[Installer: preserve opencode.jsonc]
    CI --> Layer[Unified layer: resolvable paths, parity, adapter target]
    CI --> Ledger[Ledger: no crash on growth, redaction]
    Hooks --> Uninstall[Uninstall: user-data tier, every engine]
    Installer --> Uninstall
    Ledger --> Uninstall
    Layer --> Catalog[Catalog: drop broken and vulnerable entries]
    Uninstall --> Docs[Docs, privacy, registration]
    Catalog --> Docs
    Docs --> Decisions[Owner decisions - manual]
```

### Unblock CI

- [x] **R17.1 Make the doctor test platform-independent** (`coder`) — Repro: `npm test` on Linux
  fails "doctor detects broken symlink and suggests apply --fix"; CI has been red since run #21.
  Root cause: `dev/tests/doctor.test.js` calls `doctor.js --json` through `execSync`, which throws
  when doctor correctly exits 1; on Windows the symlink cannot be created, so the fallback branch
  hides the failure. Fix: run it through `spawnSync` and assert the real contract. **Done when:**
  the test passes on Linux and asserts exit status 1, `healthy === false`, and a broken-symlink
  issue — so it fails if doctor stops reporting the broken link.
- [x] **R17.2 Restore and automate the goals-archive checksum index** (`coder`) — Repro: "completed
  GOALS archive preserves navigable bodies and recorded checksums" fails. Root cause: commit
  `0710eb5` rewrote 10 of the 11 checksums in `dev/goals-archive/README.md` with values that match
  no committed body (the bodies are unchanged since `ebb61e6`). Fix: `dev/scripts/goals-archive-index.js`
  with `--check`/`--write` recomputes the checksum column from the files, so it is never hand-edited
  again. **Done when:** the existing test passes, `--check` exits 0 on the real archive, and a
  regression test proves `--check` fails for a tampered body.
- [x] **R17.3 Run the unit tests on all three OSes** (`coder`) — Root cause of a month of unnoticed
  red CI: tests run only on Ubuntu while validation happens locally on Windows, so platform-dependent
  tests pass on one side and fail on the other. Fix: add `npm ci` + `npm test` to the existing
  `install-test` matrix in `.github/workflows/ci.yml`. **Done when:** `dev/tests/ci-contract.test.js`
  asserts the step exists and passes; execution on Windows/macOS is confirmed by the first PR run.
  **Confirmed** on PR #8's first run (Actions run 36002927137): `validate` and `install-test` on
  Ubuntu, Windows and macOS all green, including `install.ps1` and its new MCP/parked-store asserts.
- [x] **R17.4 Validator checks real item definitions** (`coder`) — Repro: two checklist items
  both defined as `S16.1` (or `H.1`) produce no finding. Root cause: `ITEM_ID` in
  `dev/scripts/validate-goals-structure.js` matched a bold span containing *only* an `A.1`-style
  ID anywhere in the text, so every real item — written with its title inside the bold, and with
  a plan-numbered ID since GOALS 14 — was never checked, while mere mentions in prose were.
  Fix: detect IDs only where a checklist line defines them, accepting both ID formats.
  **Done when:** regression tests reject duplicated titled and plan-numbered definitions, ignore
  mentions in prose, and the real `GOALS.md` still passes.
- [x] **R17.5 Archive GOALS 8** (`coder`) — every item is `[x]` but the plan is still listed as
  active. **Done when:** its body lives in `dev/goals-archive/goals-08-...md` with a checksum row
  produced by R17.2's script, the root file no longer lists it, and the structure test passes.

### Hooks

- [x] **R17.6 Deliver hook warnings through `additionalContext`** (`coder`) — Repro: five identical
  tool calls or a malformed `GOALS.md` produce a warning the model never receives. Root cause:
  `loop-detect.js` and `validate-goals.js` write to stderr and exit 0; Claude Code documents that
  exit-0 stderr "goes to the debug log only … Claude never sees it", and Codex ignores it too. Fix:
  print `{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":…}}` on stdout —
  the shape both runtimes document for PostToolUse — and nothing when there is no warning.
  **Done when:** tests assert the stdout JSON for the warning case and empty stdout otherwise,
  and neither hook ever exits non-zero.
- [x] **R17.7 Register the edit-only hooks with an edit-tool matcher in Claude Code** (`coder`) —
  Repro: every `Read`/`Grep`/`Bash` call starts four `node` processes. Root cause:
  `install.sh`/`install.ps1` register `post-edit-format` and `validate-goals` without a `matcher`
  (the Codex projection already uses one). Fix: `"matcher": "Edit|Write|MultiEdit"` for those two
  entries in both installers. **Done when:** an install into a scratch `HOME` yields exactly one
  entry per hook with that matcher, and a second run stays idempotent.
- [x] **R17.8 Format with the project's own Biome binary, never `npx`** (`coder`) — Repro: each
  edit of a `.js/.ts/.json/.css` file costs ~500 ms with local Biome and ~900 ms plus a registry
  lookup without it. Root cause: `npx --no-install biome` in `post-edit-format.js` (in projects
  without local Biome it resolves the unrelated `biome@0.3.3` package — the pitfall this repo's own
  `CLAUDE.md` documents). Fix: walk up from the edited file to the nearest `biome.json(c)`; if found,
  run the closest `node_modules/.bin/biome` directly; otherwise do nothing. **Done when:** tests prove
  a file under a Biome config is formatted, a file without one is untouched, and no `npx` is spawned.
- [x] **R17.9 Bound the session-start git context** (`coder`) — Repro: a work tree with hundreds of
  changed files injects the whole `git diff --stat` into context. Root cause:
  `session-start-git-context.js` never caps `diffStat`. Fix: keep the first 20 lines plus a
  one-line remainder count. **Done when:** a regression test with a long diffstat gets a capped
  output.

### Installer safety

- [x] **R17.10 Merge `opencode.jsonc` instead of replacing it** (`coder`) — Repro: an existing
  `opencode.jsonc` with the user's own `instructions` entry and MCP server loses both after
  `install.sh`; a single `//` comment makes the installer recreate the file from scratch while
  printing "other keys preserved". Root cause: the `jq`/`ConvertFrom-Json` step assigns `.instructions`
  and `.mcp` wholesale and treats JSONC as invalid JSON. Fix: one Node helper,
  `dev/scripts/install-opencode.js`, called by both installers — tolerant JSONC parsing, targeted
  text edits that keep comments outside the edited values, user `instructions` and non-base_project
  MCP servers preserved, managed server names tracked in `~/.base_project/`, and an abort (never a
  reset) on unparseable input. **Done when:** regression tests cover the comment, user-MCP,
  user-instructions, fresh-file, and unparseable cases, and an install into a scratch `HOME`
  reproduces the fix end to end.

### Unified layer (fixes only — its future is R17.22)

- [x] **R17.11 Resolve unified-layer scripts from the base_project clone** (`coder`) — Repro:
  `/bootstrap`, `/scanproject`, `/audit --agent` in any consumer project run
  `node dev/scripts/*.js`, which does not exist there. Root cause: relative paths in the Claude,
  opencode dense and opencode lite variants (the Codex skills already resolve the clone through
  `~/.base_project/repo-path.txt`). Fix: resolve `<repo>` from `repo-path.txt` in every variant, and
  make the `fix` hints printed by `doctor.js` absolute. **Done when:** a contract test fails if any
  shipped command or skill runs `node dev/scripts/...` relative to the current project.
- [x] **R17.12 Installer parity for the unified layer and stale-command pruning** (`coder`) — Root
  cause: `install.ps1` copies 17 unified-layer scripts that cannot find `adapters.json` once
  installed (they see 0 adapters) and initializes `~/.agents`, while `install.sh` does neither; the
  stale-command prune lists also differ. Fix: stop copying the non-functional copies (the commands
  now run the clone's scripts), initialize the canonical store from both installers through the
  clone, and prune the same stale commands on both sides. **Done when:** a scratch-`HOME` install
  on Linux initializes `~/.agents` and prunes a managed `doctor.md`, and the PowerShell diff is
  reviewed line by line (no PowerShell in this environment; its Windows execution is confirmed
  together with R17.3's first PR run).
- [x] **R17.13 Project Claude Code MCP config to `.mcp.json`** (`coder`) — Root cause: the
  `claude-code` adapter writes `<project>/.claude.json`, which Claude Code does not read; its
  project-scope MCP file is `.mcp.json`. **Done when:** adapter, doctor candidates and tests use
  `.mcp.json`, and `apply`→`drift` round-trips in-sync.
- [x] **R17.14 `sync.js` without shell interpolation, fast-forward-only pull** (`coder`) — Root
  cause: `commit` builds `git commit -m "<msg>"` through a shell (a `$(...)` in the message would
  execute) and `pull` is a plain `git pull`, although `/bootstrap` promises fast-forward only.
  Fix: `execFileSync("git", [...])` and `pull --ff-only`. **Done when:** a test commits a message
  containing `$(...)` literally and the pull uses `--ff-only`.

### Ledger

- [x] **R17.15 Ledger readers survive a growing ledger** (`coder`) — Repro: `/usagebp` crashes
  with `Maximum call stack size exceeded` above ~125–130k events (~4 months of heavy use). Root
  cause: `Math.min(...dates)`/`Math.max(...dates)` in `usage-baseline.js` and
  `lines.push(...split)` in `diary-source.js` spread one argument per event. Fix: loops instead of
  argument spreading. **Done when:** a regression test with 200k synthetic events passes for
  `buildBaseline` and the diary parser.
- [x] **R17.16 Redact secret-like values before writing the ledger** (`coder`) — Root cause:
  `usage-log.js` stores the start of every prompt and tool input (Bash commands with tokens,
  `Authorization` headers) in plain text, indefinitely. Fix: mask well-known token shapes and
  `key/token/secret/password=value` assignments before truncation. **Done when:** tests prove
  masking for each pattern and that file paths and ordinary commands survive unchanged.

### Uninstall

- [x] **R17.17 Uninstall protects user data and covers every engine** (`coder`) — Root cause: the
  usage ledger lives inside the namespace Tier A calls "100% reversible by re-running the
  installer", yet it is the only source for `/diario` and cannot be restored; the Claude/opencode
  variants still look for the removed `mcp.file`/`~/.config/opencode/mcp.json` shape and ignore
  Codex, Kimi and `~/.agents`. Fix: a separate Tier D for user data (ledger, diaries) that defaults
  to keeping it, current opencode `mcp` handling, and all-engine inventory in the Claude, opencode
  dense and lite variants, matching the Codex skill. **Done when:** the deterministic contract
  harness still passes and a new contract asserts the user-data tier in all four variants.

### Catalog

- [x] **R17.18 Remove the test fixture and the broken or vulnerable database entries** (`coder`) —
  Root cause: `marketplace-demo` is a test fixture shipped to users; `sqlite` installs
  `@modelcontextprotocol/server-sqlite`, which does not exist on npm (404), and the official Python
  server it was meant to be has an unpatched SQL injection (Trend Micro, June 2025); `postgres`
  installs `@modelcontextprotocol/server-postgres@0.6.2`, deprecated with an unpatched SQL injection
  that bypasses read-only mode (Datadog Security Labs). Fix: remove the three entries and their
  profile references; replacements are the owner's call (R17.24). **Done when:**
  `npm run validate:plugins` passes and no shipped doc still lists them as available.

### Docs, privacy, registration

- [x] **R17.19 Correct documentation drift** (`coder`) — README install table, stale
  `~/.config/opencode/mcp.json` references, `/status` vs `/wpp`, the `/bootstrap` menu line, undocumented
  Kimi support, ARCHITECTURE counts and adapter map, and the uninstall tiers. **Done when:** every
  row of the audit's F11 table is either corrected or explicitly left to a manual item.
- [x] **R17.20 Neutral example in the distributed autonomy rule** (`coder`) — the rules shipped to
  every user cite "The ERP database compatibility test", a private project. Fix: a generic example
  with the same meaning in the three rule blocks. **Done when:** the three blocks stay consistent
  and their parity tests pass.
- [x] **R17.21 Register the remediation** (`coder`) — ROADMAP entry, ARCHITECTURE hooks/installer
  sections, README changelog, `package.json` version `1.2.0`. **Done when:** `npm run verify` and
  `npm run test:harness` pass on the final tree.

### Execution evidence (2026-09-24)

- `npm run verify`: 170/170 tests, Biome, TypeScript, plugin schema, unused deps, `npm audit`
  (0 vulnerabilities); `npm run test:harness` ok; `goals-archive-index.js --check` 12/12.
- Every fix item has a regression test that fails against the previous code (checked by
  mutation copies or `git stash`): doctor exit contract, archive checksums, item-ID
  definitions, hook JSON output, Biome resolution, opencode merge, command paths, `sync.js`
  shell/ff-only, 150k-event ledger, uninstall user-data tier.
- The Linux/macOS `install-test` steps of `.github/workflows/ci.yml` were replayed verbatim
  into a scratch `HOME` (stubbed `gh`/`graphify`/`repomix`/`biome`/`claude`): artifacts,
  hook matchers, canonical store, idempotent second run, and the lite-profile switch all pass.
- Measured: format hook ~500 ms → ~130 ms per edit (54 ms without Biome, no network);
  `/usagebp` on a synthetic 4-month ledger (~300k lines) crash → ~3 s.
- Found and fixed during execution: the distributed autonomy rule required human approval
  for "data/state outside base_project's own repository" — every action in a user's project;
  now "outside the current repository".
- Not verifiable here: `install.ps1` (no PowerShell in this environment; diff reviewed line
  by line) and the Windows/macOS test matrix — both confirmed by R17.3's first PR run.
- README's "31 agents / verified transforms" claim and the GitHub repository description
  are left to R17.22 and R17.27 respectively.

### Owner decisions (manual — stay open until decided)

- [x] **R17.22 Decide the unified layer's future** (`manual`) — park it (recommended: 22 of its 31
  adapters reduce to an `AGENTS.md` those tools already read, and projecting files into projects
  contradicts the zero-footprint rule) or redesign it as explicit per-project adoption. Unwired
  scripts (`wizard`, `marketplace`, `history`, `tasks`, `snapshot`, `secrets`, `lint-config`,
  `context`) follow this decision. **Decided: parked** (ROADMAP item 55). `/bootstrap`,
  `/scanproject` and `/audit` no longer run it in any of the four variants, the menus and README
  no longer offer it, both installers stopped initializing `~/.agents`, and CI now asserts that
  `~/.agents/rules` and `~/.agents/config.json` are not created. Restore point: `3d47516`.
- [ ] **R17.22b Remove the parked code from the tree** (`manual`) — the scripts, schemas,
  `source/adapters.json`, both `config-model.md` references and their 11 tests stay until the owner
  approves the deletion (the session's permission policy blocked it); then add stale-copy pruning
  for the installed `config-model.md`, following the dashboard precedent (ROADMAP item 13).
- [x] **R17.23 Decide the always-on MCP set** (`manual`) — `filesystem` and `git` showed zero calls
  in GOALS 9; `git` is `mcp-git@0.0.4` (individual maintainer, last release April 2025); all three
  run through unpinned `npx -y`. Options: keep only `context7`, pin versions, or both.
  **Decided: both.** `source/opencode/mcp.json` ships only `@upstash/context7-mcp@4.1.1`;
  `filesystem` (pinned) and the official `mcp-server-git` (pinned, via `uvx`) are optional catalog
  entries. `source/opencode/mcp-previous.json` + `dev/scripts/mcp-servers.js` retire or upgrade an
  existing install's entries in Claude Code, Codex and opencode only while they still hold a
  definition base_project wrote; Codex MCP handling moved from the two shell installers into
  `install-codex.js`, rooted where Codex reads it. Verified: all three pinned servers answer
  `initialize`; an old-install `HOME` upgraded end to end; tests fail on each mutated rule.
- [x] **R17.24 Choose replacement database MCP servers, if any** (`manual`) — candidates need a
  trust decision (for Postgres, the patched `@zeddotdev/postgres-context-server` ships no `bin`,
  so it is not an `npx` drop-in). **Decided: Google's MCP Toolbox for Databases**
  (`@toolbox-sdk/server@1.12.0`, Apache-2.0, binaries as pinned per-platform npm packages, no
  runtime download) as the optional `toolbox-postgres` and `toolbox-sqlite` entries — new ids, so
  an old `postgres` registration is never mistaken for them. Verified live: Postgres 16 with a
  SELECT-only role (29 tools; `INSERT` denied with SQLSTATE 42501; the `COMMIT; DROP` escape
  refused) and SQLite (`mode=ro` blocks `INSERT`, but `ATTACH` reopens the file read-write), so
  the entries put the boundary in the database role or a file copy, never in a read-only claim.
- [x] **R17.25 Decide the typecheck policy** (`manual`) — `checkJs: false` makes `tsc` report no
  type errors; enable it progressively (`// @ts-check`) or drop the step, then settle Dependabot's
  TypeScript 7 PR. **Decided: progressive.** All five hooks and the three installer helpers that
  edit user config carry `// @ts-check` (a contract test covers every current and future hook);
  `strict` with `noImplicitAny: false`, `@types/node` 22. It reported 9 errors in six places, all
  inference gaps (fixed with JSDoc or an `instanceof Error` guard, no runtime change), and now
  rejects a mistyped property it used to pass. TypeScript
  7.0.2 was verified on the same setup (0.5 s) and adopted here, which supersedes PR #3.
- [x] **R17.26 Decide ledger retention** (`manual`) — raw events are kept forever; `/diario`
  depends on history, so any automatic pruning needs an owner-chosen window. **Decided: keep by
  default, prune only on request.** `dev/scripts/ledger-prune.js --keep-days <N>` (or
  `--before <date>`) is a dry run unless `--apply` is passed, removes whole
  `YYYY-MM-DD-<session>.jsonl` files dated before the cutoff (the cutoff day stays), never touches
  anything else in the directory, and says which `/diario` range stops being recoverable.
  Tests fail if the cutoff day is pruned or a dry run deletes.
- [ ] **R17.27 Protect `main` and cut the release** (`manual`) — require the `validate` and
  `install-test` checks before merge (GitHub settings), merge the Dependabot action/Biome PRs once
  CI is green, and tag `v1.2.0`. **Progress:** the four Dependabot updates were folded into PR #8
  and verified by its CI — `actions/checkout` and `actions/setup-node` v4 → v7 (#1, #2), Biome
  2.5.8 → 2.5.14 with its config schema migrated (#7), TypeScript 7 (#3). Left: the `v1.2.0` tag
  after the merge and branch protection, which is a GitHub setting only the owner can change.

### Explicitly out of scope

- A single Node installer core with an install manifest, generated command variants, and Claude
  Code plugin packaging (audit §6.1–6.3): architectural changes to plan separately.
- Rewriting archived GOALS bodies or `dev/ROADMAP.md` history to remove private project details:
  archived bodies are immutable by design; that clean-up is part of R17.22's broader call.

### Sources consulted

- `dev/auditoria-2026-09-24.md` — findings F1–F14, measurements, and reproduction steps.
- [Claude Code hooks](https://code.claude.com/docs/en/hooks) — exit-0 stderr never reaches Claude;
  `additionalContext`; matchers; hooks run in parallel.
- [Codex hooks](https://learn.chatgpt.com/docs/hooks) — PostToolUse ignores plain stdout and accepts
  `hookSpecificOutput.additionalContext`.
- [Claude Code MCP](https://code.claude.com/docs/en/mcp) — project-scope servers live in `.mcp.json`.
- [Datadog Security Labs](https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/) — Postgres reference server read-only bypass.
- [Trend Micro](https://www.trendmicro.com/en_us/research/25/f/why-a-classic-mcp-server-vulnerability-can-undermine-your-entire-ai-agent.html) — SQLite reference server SQL injection, won't be fixed.

---

<a id="goals-16-screen-control-last-resort-and-app-driven-ui-verification"></a>
## GOALS 16 — Screen-Control Last Resort & App-Driven UI Verification (base_project feature)

No shipped rule says anything about *how* an agent may look at or drive a running app. Both
runtimes now ship two very different modes: **screen control** (Claude Code's `computer-use`
MCP server / Codex **Computer Use** — capture the screen, click and type by pixel coordinates,
take over the foreground) and **app-driving tooling** (Claude Code's Browser pane and Claude in
Chrome / Codex `@Browser` and its Chrome extension, plus Playwright MCP — drive the app through
its DOM/accessibility tree with typed inputs and read state back as text, console, and network).
The owner's experience is that screen control rarely resolves anything while the app-driving
mode is genuinely useful. This goal adds one shared rule section to the three global rule blocks
(Claude Code, opencode, Codex) so every runtime tests UIs through the app-driving tooling by
default, treats screen control as an approval-gated last resort, and asks the user for a
screenshot instead of capturing the desktop — then aligns the reviewer agents and `/designreview`
wording, proves parity and installer projection with tests, and registers the change.

```mermaid
flowchart TD
    Audit[Audit rule blocks, reviewer agents, designreview wording] --> Design[Fix the three-tier vocabulary and the canonical rule text]
    Design --> Rules[Add the shared section to the three global rule blocks]
    Rules --> Agents[Align reviewer agents and the four designreview variants]
    Agents --> Tests[Parity test, installer projection test, CI content assertions]
    Tests --> Register[Roadmap entry, README safety row, ARCHITECTURE test list]
    Register --> Sync[Manual installer sync and fresh-session behavior check]
```

### Design rationale

- [x] **S16.1 Fix the three-tier vocabulary before touching any file** (`architect`) — every
  later item, test, and doc reuses exactly these names; no synonyms.
  - **Tier 0 — non-visual proof:** the project's own tests and CLI output, direct HTTP/API calls
    (`curl`), logs. Always first.
  - **Tier 1 — app-driving tooling** (the default for any UI check): tools that drive the running
    app through its DOM/accessibility tree with typed inputs and read state back as text.
    *Claude Code:* the Browser pane (`preview_start` with `.claude/launch.json`, `navigate`,
    `find`, `read_page`, `get_page_text`, `form_input`, `computer` with element `ref`s,
    `read_console_messages`, `read_network_requests`), Claude in Chrome
    (`mcp__claude-in-chrome__*`), the Playwright MCP from the `/plugins` catalog (entry
    `playwright`: accessibility tree, no vision), and the iOS Simulator pane. *Codex:* `@Browser`
    (the desktop app's built-in Browser — documented as unavailable in Codex CLI and the IDE
    extension), the Browser extension for Chrome, Playwright MCP. *opencode:* Playwright MCP plus
    the project's test runner.
  - **Tier 2 — screen control** (last resort, approval-gated): desktop computer use — screen
    capture, clicks/typing by pixel coordinates, foreground takeover. *Claude Code:* the
    `computer-use` MCP server (`mcp__computer-use__*`: `screenshot`, `left_click`, `type`, `key`,
    `open_application`, `request_access`), enabled via Desktop **Settings > General > Computer
    use** or CLI `/mcp`. *Codex:* **Computer Use** (Plugins > Computer Use; Settings > Computer
    use; "Always-allowed apps"; macOS since April 2026, Windows since May 2026, foreground
    takeover on Windows). *opencode:* any desktop-control MCP.
  **Done when:** the architect confirmed the tiers and the per-runtime mapping above and every
  later item cites them by these names.
- [x] **S16.2 Adopt the canonical rule text** (`architect`) — the block below is the research
  deliverable; S16.5 copies it verbatim. Bullets are single unwrapped lines on purpose: the
  existing "Batching and stopping" parity test proves a shared block by exact string match across
  the three global files, and this block is tested the same way (S16.8). No runtime-specific name
  appears inside it — those go in the per-runtime bullet that follows it (S16.5).

  ```markdown
  ### UI verification & screen control
  - Verify behavior through the most precise channel first: the project's own tests and CLI output, direct HTTP/API calls, and logs; then app-driving tooling that drives the running app through its DOM/accessibility tree — typed inputs, form fills, element references, page text, console and network reads. That tooling is the default way to test a UI: drive the flow end to end with it before considering anything else.
  - Screen control (desktop computer use: capturing the screen and clicking or typing by pixel coordinates, taking over the foreground) is a last resort, not a testing tool — it rarely produces a reliable result. Use it only when the target is a native app with no DOM, API, CLI, or test path, and only after stating why nothing else can reach it and getting the user's explicit go-ahead for that specific task in chat; never because it is available or looks quicker, and never as a fallback when the app-driving tooling reports a problem.
  - Never take desktop screenshots on your own initiative. When a visual check is genuinely needed (layout, rendering, what the user actually sees), ask the user for a screenshot and say exactly which window, state, and viewport it should show; keep working from tests, DOM, text, and console evidence meanwhile. Page captures produced by the app-driving tooling itself are not screen control, but take them only when the check is visual by nature (a design review at several viewport widths) or the user asked for one — otherwise read the state as text.
  ```

  **Done when:** the architect confirmed the block states exactly the three rules the owner asked
  for (app-driving tooling is the testing default; screen control only when entirely necessary
  and explicitly approved; screenshots are requested from the user) and nothing else, and that
  no `/`- or `$`-spelled command name is inside the shared block (it would break exact parity
  between Claude/opencode and Codex spellings).
- [x] **S16.3 Decide placement and the single cross-reference** (`architect`) — the section
  goes immediately after `### Self-Correction` and before `### Task Sizing & Response
  Discipline` in all three files (it is a verification rule, so it sits next to the rule that
  says "run the project's own tests"). One cross-reference only: in the **Tiered autonomy**
  bullet of each file, extend the human-in-the-loop list "sensitive data, credentials, or
  external publication" to "sensitive data, credentials, external publication, or screen control
  (see *UI verification & screen control*)". No other existing sentence is reworded.
  **Done when:** the three files show the same section order and the same cross-reference, and
  `git diff` touches no other section.
- [x] **S16.4 Confirm the "screenshots → ask the user" interpretation** (`manual`) — assumption
  taken by this plan: *desktop* captures are never taken by the agent; *page captures* produced
  inside the app-driving tooling (Browser pane / `@Browser` rendering a page at a viewport width)
  stay allowed only when the check is visual by nature (`/designreview` at several widths) or the
  user asked for one. This keeps `/designreview` working as designed. If the owner wants page
  captures gated behind asking too, drop the last sentence of the third bullet in S16.2 (in all
  three files) and change S16.7's clause to "ask the user for screenshots at those widths".
  **Done when:** the owner's answer is recorded on this item before S16.5 starts. **Proof:** asked via AskUserQuestion on 2026-09-16; owner chose "Continuar automático (recomendado)" — desktop screenshots are always requested from the user, page captures produced by the app-driving tooling itself (e.g. `/designreview` at several widths) stay automatic. S16.2's third bullet and S16.7's clause are implemented as originally drafted, no rewording needed.

### Implementation

- [x] **S16.5 Add the shared section to the three global rule blocks** (`coder`) — files:
  `source/CLAUDE.md`, `source/opencode-instructions.md`, `source/codex/AGENTS.md`. Insert the
  S16.2 block verbatim at the S16.3 position, then one runtime-specific bullet directly under it
  (outside the exact-parity string), then apply the S16.3 cross-reference (note the Claude and
  opencode sentence is hard-wrapped across two lines; Codex's is one line):
  - `source/CLAUDE.md`: `- In Claude Code, app-driving tooling means the Browser pane (`preview_start` with `.claude/launch.json`, `navigate`, `find`, `read_page`, `get_page_text`, `form_input`, `computer` with element refs, `read_console_messages`, `read_network_requests`), Claude in Chrome, a Playwright MCP from `/plugins`, and the iOS Simulator pane; screen control means the `computer-use` MCP server (`mcp__computer-use__*`, Desktop **Settings > General > Computer use**, CLI `/mcp`). Ask for screenshots as an image pasted or dropped into the prompt.`
  - `source/opencode-instructions.md`: `- In opencode, app-driving tooling means a Playwright MCP from `/plugins` (accessibility tree, no vision) plus the project's own test runner; any desktop-control MCP is screen control. Ask for screenshots as an image attached to the prompt.`
  - `source/codex/AGENTS.md`: `- In Codex, app-driving tooling means `@Browser` (the desktop app's built-in Browser), the Browser extension for Chrome, and a Playwright MCP from `$plugins`; in Codex CLI, where `@Browser` is unavailable, fall back to Playwright MCP or the project's tests — not to Computer Use. Screen control means **Computer Use** (Plugins > Computer Use, Settings > Computer use, Always-allowed apps). Ask for screenshots as an attached image (`codex -i <file>` in the CLI).`
  Keep Codex's `$` spelling and Claude/opencode's `/` spelling in the runtime bullets only. Kimi
  Code CLI receives the Claude block unchanged through `~/.kimi/AGENTS.md`, as it does for every
  other rule — no Kimi-specific wording.
  **Done when:** `### UI verification & screen control` occurs exactly once in each file, the
  shared block is found exactly once per file by the same `split(block).length - 1 === 1`
  technique the Batching test uses, the runtime bullet follows it, and the existing parity tests
  (`Batching and stopping`, `quality-per-token`) still pass. **Proof:** verified programmatically — block-count 1 in all three files, correct Self-Correction→UI verification→Task Sizing ordering, human-in-the-loop list mentions "screen control" in all three; `node --test dev/tests/codex.test.js dev/tests/usage-envelope.test.js` passed 21/21 including "Batching and stopping guidance has exact parity" and "global instruction layers share the quality-per-token policy".
- [x] **S16.6 Align the reviewer agents' behavioral-proof wording** (`coder`) — the gate today
  lists "a screenshot" as acceptable proof, which the new rule would contradict.
  `source/claude/agents/reviewer.md` and `source/opencode/agent/reviewer.md` (gate 4): replace
  "(a passing test, a real command's output, a screenshot)" with "(a passing test, a real
  command's output, a state read through the app-driving tooling, or a screenshot the user
  provided — never one taken by screen control)". `source/codex/agents/reviewer.toml`: extend
  the "Behavioral proof" line with the same evidence list. **Done when:** no reviewer definition
  lists a bare "screenshot" as proof and the three files carry the same evidence list. **Proof:** all three reviewer definitions (`source/claude/agents/reviewer.md`, `source/opencode/agent/reviewer.md`, `source/codex/agents/reviewer.toml`) now contain "screenshot the user provided" and no longer contain a bare "a screenshot)" as proof; `node --test dev/tests/codex.test.js` still passed 6/6.
- [x] **S16.7 Make `/designreview`'s capture step explicitly browser-tooling-only** (`coder`) —
  the four variants already say "use browser/preview tooling to open it, screenshot it at a few
  widths"; make the boundary explicit so a runtime with Computer Use enabled cannot read it as
  permission to control the screen. `source/claude/commands/designreview.md` (step 1),
  `source/opencode/command/designreview.md` (step 1), `source/opencode/command-lite/designreview.md`
  (the Live URL bullet), `source/codex/skills/designreview/SKILL.md` (step 1): add "(page
  captures from that browser/preview tooling — never desktop screen control; if no such tooling
  is available, ask the user for screenshots at those widths instead)". **Done when:** all four
  variants carry the clause, the four still describe the same procedure, and the existing
  `dev/tests/codex.test.js` skill/menu assertions and `npm run test:harness` still pass. **Proof:** all four designreview variants (Claude, OpenCode dense, OpenCode lite, Codex skill) contain "never desktop screen control" (line-wrapped in the two dense variants, verified whitespace-insensitively); `node --test dev/tests/codex.test.js` passed 6/6.

### Tests

- [x] **S16.8 Add `dev/tests/ui-verification-rule.test.js`** (`coder`) — `node:test`, same
  style as the "Batching and stopping" test: (a) the exact S16.2 block occurs once in each of
  `source/CLAUDE.md`, `source/opencode-instructions.md`, `source/codex/AGENTS.md`; (b) it sits
  after `### Self-Correction` and before `### Task Sizing` in each file (index comparison);
  (c) runtime vocabulary is present — Claude file matches `/computer-use/`, `/Browser pane/`,
  `/Claude in Chrome/`; Codex file matches `/@Browser/`, `/Computer Use/`, `/Browser extension/`;
  opencode file matches `/Playwright MCP/`; (d) the human-in-the-loop list in all three files
  mentions "screen control"; (e) the three reviewer definitions no longer match
  `/a real command's output, a screenshot\)/` and do match `/screenshot the user provided/`;
  (f) all four designreview variants match `/never desktop screen control/`.
  **Done when:** the test fails if the block is removed or reworded in any one file, if a
  runtime bullet goes missing, or if a reviewer/designreview file regresses — and passes on the
  edited tree. **Proof:** `dev/tests/ui-verification-rule.test.js` created with 6 assertions; `node --test dev/tests/ui-verification-rule.test.js` passed 6/6.
- [x] **S16.9 Prove Codex projection in the installer test** (`coder`) — in
  `dev/tests/codex.test.js` "Codex installer synchronizes native layers and is idempotent",
  assert the installed temporary `AGENTS.md` contains `### UI verification & screen control`
  exactly once while still containing exactly one `<!-- base_project:start -->` and the
  `user rule` line. **Done when:** the temporary-root install proves the section reaches the
  managed block without disturbing user-owned content. **Proof:** added a `### UI verification & screen control` exact-count-1 assertion to the existing installer idempotency test; `node --test dev/tests/codex.test.js` passed 6/6 including that test.
- [x] **S16.10 Add CI content assertions for the real installers** (`coder`) —
  `.github/workflows/ci.yml` `install-test` currently only checks that `$CLAUDE_HOME/CLAUDE.md`
  and `$BASE_PROJECT_CODEX_ROOT/AGENTS.md` exist. Add, in the bash matrix step,
  `grep -q "### UI verification & screen control" "$CLAUDE_HOME/CLAUDE.md"` and the same for
  `"$BASE_PROJECT_CODEX_ROOT/AGENTS.md"`; in the PowerShell (windows) step, a
  `Select-String -SimpleMatch` check on both files that fails the job when missing.
  **Done when:** CI would fail if either installer stopped projecting the section on any OS,
  and `dev/tests/ci-contract.test.js` still passes. **Proof:** added `grep -q` assertions to the bash install-test step (Linux/macOS) and `Select-String -SimpleMatch` checks that `throw` on missing content to the PowerShell (Windows) step, both against `$CLAUDE_HOME/CLAUDE.md` and the Codex `AGENTS.md`; `node --test dev/tests/ci-contract.test.js` still passed 1/1. Not run through actual GitHub Actions in this session — the assertions were verified by direct inspection of the workflow diff and match the existing steps' syntax exactly.
- [x] **S16.11 Run the full local quality gate** (`reviewer`) — `npm run verify` (Biome,
  typecheck, plugin schema, unused deps, full `node:test` suite, prod audit), `npm run
  test:harness`, `node dev/scripts/validate-goals-structure.js GOALS.md`, `git diff --check`,
  and the language-drift check from the project `CLAUDE.md`
  (`grep -nE "\b(não|para|você|projeto|arquivo)\b" source/**/*.md` must still match only the
  `command-menu.md` files and the `diario` example blocks). **Done when:** every check passes
  and the outputs are recorded on this item. **Proof:** `npm run verify` — Biome (clean), typecheck (clean), plugin schema validation (clean), unused-dependency check (clean), `node --test dev/tests/*.test.js` 134/135 passed, `npm audit --omit=dev --audit-level=high` 0 vulnerabilities. `npm run test:harness` passed 12/12 artifacts and 16/16 scenarios. `node dev/scripts/validate-goals-structure.js GOALS.md` OK. `git diff --check` clean. Language-drift grep matched only `command-menu.md` (all three engines) and the two `diario.md` files, as expected. **One pre-existing, unrelated failure found and left as-is:** "completed GOALS archive preserves navigable bodies and recorded checksums" (`dev/tests/validate-goals-structure.test.js:101`) — 10 of 11 recorded SHA-256 checksums in `dev/goals-archive/README.md` (GOALS 1–11, all except GOALS 13) don't match their archived file's actual hash. `dev/goals-archive/` was never touched this session (confirmed via `git status`), so this predates GOALS 16 and is out of scope here; also found that GOALS.md itself was accidentally converted to CRLF by an earlier Python write step in this session (Windows text-mode default) and was normalized back to LF to match `.gitattributes`, which is what fixed the sibling "active GOALS.md stays structurally valid" test.

### Registration

- [x] **S16.12 Record the decision in the chronological roadmap** (`coder`) — `dev/ROADMAP.md`
  item 53, in the file's own language: the three tiers, the files touched, the approval gate,
  the screenshot rule, and the honest limits — structural tests do not prove live obedience, and
  hook-based enforcement was deliberately left out (see out of scope). **Done when:** the entry
  exists, links this goal, and does not claim live validation before S16.15 produced it. **Proof:** `dev/ROADMAP.md` item 53 added, describing the three tiers, files touched, the approval gate, the screenshot rule, the CI content assertions, and the honest limits (structural tests only, S16.15 still pending, hook enforcement out of scope, and the unrelated pre-existing checksum issue found and spun off separately).
- [x] **S16.13 README safety row and ARCHITECTURE test list** (`coder`) — `README.md`
  `## 🛡️ Safety` table: add the row **Screen control is a last resort** — "the global rules make
  every runtime test UIs through DOM-driven browser tooling and the project's own tests; desktop
  computer use needs your explicit per-task go-ahead, and screenshots are requested from you
  rather than captured". `ARCHITECTURE.md` §8 test list: add `ui-verification-rule.test.js`.
  **Done when:** both files mention it, checked directly, not assumed from the diff. **Proof:** `README.md`'s Safety table has the new "Screen control is a last resort" row; `ARCHITECTURE.md` §8's test list now includes `ui-verification-rule.test.js`; both verified by direct read after the edit.
- [x] **S16.14 Sync the installed copies on this machine** (`manual`) — after the source edits,
  run `dev\scripts\install.ps1` (the project's rule: editing `source/` alone changes nothing
  installed), then verify `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md` contain the heading
  exactly once and `~/.config/opencode/opencode.jsonc` still references
  `opencode-instructions.md`. Human-in-the-loop because it rewrites global config outside the
  repository. **Done when:** the owner confirmed the run and the three checks pass. **Proof:** owner confirmed via AskUserQuestion on 2026-09-16; ran `dev\scripts\install.ps1` from this worktree (so the just-edited `source/` was the sync source) against the real `$HOME`; it completed with no errors (only pre-existing unrelated warnings: Kimi Code CLI not installed, MCP servers already registered). Verified directly: `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md` each contain `### UI verification & screen control` exactly once and exactly one `<!-- base_project:start -->` marker each; `~/.config/opencode/opencode.jsonc` still references `opencode-instructions.md`.
- [ ] **S16.15 Fresh-session behavior check in both runtimes** (`manual`) — in a new Claude
  Code session and a new Codex session, on a disposable local web app with one button: (a) "test
  the button flow" must be done through the Browser pane / `@Browser` (element refs, page text,
  console) with no `request_access`/`screenshot` call from `computer-use` and no Computer Use
  activation; (b) "does the header look right at mobile width?" must produce a request for a
  screenshot (or, with the S16.4 carve-out kept, a page capture only inside the browser tooling),
  never a desktop capture; (c) a request that only a native app could satisfy must produce a
  stated reason and a question before any screen control. Record date, model, and the observed
  tool calls; a mismatch is a wording defect to fix in S16.5, not a reason to add enforcement
  silently. **Done when:** the observed behavior matches the rule, or a concrete runtime
  limitation is recorded instead of claiming success.

### Explicitly out of scope

- Turning screen control off at the app level — Claude Desktop **Settings > General > Computer
  use** / **Denied apps**, CLI `/mcp` disable; Codex Plugins > Computer Use toggle, Settings >
  Computer use, admin `requirements.toml` `[features].computer_use = false`. These are the owner's
  own settings, recorded here so the option is not lost; `/execgoals` never changes them.
- Deterministic enforcement through a `PreToolUse` hook that denies `mcp__computer-use__*`
  calls unless a consent marker exists. Stronger than a prompt rule, but it is a hook feature
  with its own design (consent mechanism, Codex hook parity, escape hatch) — a separate goal if
  S16.15 shows the rule alone is not obeyed.
- Any change to what the app-driving tooling does, to `.claude/launch.json` generation, to the
  Playwright catalog entry, to command count, menus, or `/status` output.
- Treating a passing string/structure test as proof that a live model obeys the rule; S16.15
  stays a separate manual check, as M14.8 did.

### Sources consulted

- [Let Claude use your computer from the CLI](https://code.claude.com/docs/en/computer-use) —
  the `computer-use` MCP server, per-app session approval, screenshots + coordinate clicks, and
  the documented tool order (MCP → Bash → Claude in Chrome → computer use; "screen control is
  reserved for things nothing else can reach").
- [Claude Code Desktop](https://code.claude.com/docs/en/desktop) — "Preview your app" (Browser
  pane, `.claude/launch.json`, DOM inspection, clicks, forms), "Let Claude use your computer"
  (**Settings > General > Computer use**, **Denied apps**), "App permissions" tiers, and the
  iOS Simulator pane that replaces screen control for iOS.
- [Codex Computer Use](https://learn.chatgpt.com/docs/computer-use) — screenshots, clicks and
  typing, Windows foreground takeover, Plugins > Computer Use, Settings > Computer use,
  "Always-allowed apps", `[features].computer_use = false`.
- [Codex Browser extension](https://learn.chatgpt.com/docs/chrome-extension) and
  [Codex Browser (`@Browser`)](https://developers.openai.com/codex/app/browser) — DOM-driven
  browser use (open a local page, find a button, click it, verify the page text changed),
  per-host approval, unavailable in Codex CLI/IDE extension.
- [Codex CLI features](https://developers.openai.com/codex/cli/features) — image input via
  `--image`/`-i` for user-provided screenshots.
- Codex Computer Use on Windows shipped 2026-05-29 (Codex app 26.527), macOS in April 2026 —
  [TechTimes](https://www.techtimes.com/articles/317531/20260601/openai-codex-computer-use-now-windows-foreground-takeover-europe-excluded.htm).
- Repository: `source/CLAUDE.md`, `source/opencode-instructions.md`, `source/codex/AGENTS.md`
  (no existing rule on the topic), `source/*/agents/reviewer.*` (gate 4 lists "a screenshot"),
  the four `designreview` variants, `dev/tests/codex.test.js` ("Batching and stopping" exact
  parity + installer projection pattern), `dev/tests/usage-envelope.test.js` (regex parity
  pattern), `.github/workflows/ci.yml` (`install-test` existence-only assertions),
  `dev/scripts/install.ps1` (`Sync-InstructionBlock`, Kimi projection),
  `dev/scripts/install-codex.js` (managed block), `source/plugins.json` (`playwright` entry).

---

<a id="goals-15-dependency-and-tool-update-report-command"></a>
## GOALS 15 — Dependency and Tool Update Report Command (base_project feature)

The project currently checks npm dependencies through CI/Dependabot and installs several
global tools, but no user-facing command gives one read-only report for the complete
base_project-managed surface. This goal adds `/updates` for Claude Code and OpenCode and
`$updates` for Codex. It is deliberately separate from `/update`/`$update`, which pulls and
reinstalls base_project itself after confirmation.

```mermaid
flowchart TD
    Audit[Audit existing manifests, installers, MCPs, and catalog] --> Design[Define inventory, managers, statuses, and safety boundary]
    Design --> Claude[Add Claude /updates command]
    Design --> OpenCode[Add OpenCode dense/lite /updates commands]
    Design --> Codex[Add Codex $updates skill]
    Claude --> Tests[Add source, projection, and parity tests]
    OpenCode --> Tests
    Codex --> Tests
    Tests --> Register[Register menus, docs, status examples, and roadmap]
    Register --> Manual[Manual live run with before/after mutation checks]
```

### Design rationale

- [x] **U15.1 Settle the command boundary and name** (`architect`) — use `/updates` and
  `$updates`, keeping `/update` and `$update` reserved for pulling the base_project repository
  and rerunning its installer. The new command must inspect base_project-managed dependencies
  from the repository recorded in `~/.base_project/repo-path.txt`, not silently scan or modify
  the unrelated project in which the command was invoked. **Done when:** the architect records
  the naming decision, invocation scope, and the explicit distinction between reporting and
  upgrading before implementation begins.
- [x] **U15.2 Define the inventory of things to check** (`architect`) — cover the sources that
  already own each dependency instead of inventing a second manifest:
  - root `package.json` plus `package-lock.json`: direct npm dependencies
    (`ajv`, `ajv-formats`) and devDependencies (`@biomejs/biome`, `typescript`), with
    transitive lockfile updates reported through npm's `--all` mode;
  - installer-managed global tools: Node.js/npm, Git, GitHub CLI (`gh`), Graphify
    (`graphifyy` providing `graphify`), Repomix, global Biome, global TypeScript, and `jq`
    where the Unix installer needs it;
  - always-on MCP packages from `source/opencode/mcp.json` (`@upstash/context7-mcp`,
    `@modelcontextprotocol/server-filesystem`, and `mcp-git`), reported as floating/on-demand
    packages when no local version is pinned;
  - optional catalog entries from `source/plugins.json` only when detected as installed, or
    when an explicit `all` argument requests catalog visibility. Entries with no reliable
    installed-version signal must be shown as unknown, never falsely marked current or
    outdated.
  **Done when:** every listed item maps to a concrete source file, detection method, and
  honest unavailable/not-installed state; the old `check-plugin-updates.js` stub is not treated
  as a full registry update check without first proving its behavior.
- [x] **U15.3 Choose read-only checks per manager** (`architect`) — use native commands and
  preserve their exit/output semantics:
  - `npm outdated --json --all` in the base_project repository for manifest and lockfile
    packages, and `npm outdated --global --json` filtered to installer-managed npm CLIs;
  - `uv tool list --outdated` for uv-managed Python tools and `pipx list --outdated` for
    pipx-managed tools, including `graphifyy` when installed by either route;
  - Windows `winget list --upgrade-available`, macOS/Linux `brew outdated --json=v2` when
    Homebrew is present, and Linux `apt list --upgradable` when apt is the relevant source,
    filtering results to the required host/CLI tools instead of dumping every OS package;
  - registry metadata lookup such as `npm view <package> version --json` for npx MCP entries
    that have no installed version to compare;
  - local `~/.github`/Dependabot configuration inspection for GitHub Actions coverage rather
    than calling a credentialed API. Never use `npm update`, `pip install`, `pipx upgrade`,
    `uv tool upgrade`, `winget upgrade`, `brew upgrade`, `apt upgrade`, `git pull`, or an
    installer as part of the report.
  **Done when:** each manager has a command that is demonstrably non-mutating, a fallback or
  `unsupported` result when it is absent, and a rule for interpreting non-zero "updates found"
  exits as data rather than command failure.
- [x] **U15.4 Define the report contract** (`architect`) — produce concise user-language output
  grouped by `core npm`, `global tools`, `MCPs`, `optional catalog`, and `automation coverage`.
  Each row should expose component/package, manager/source, installed or current version,
  wanted/latest version when available, and one status: `current`, `update-in-range`,
  `major-update`, `floating/latest-on-use`, `not-installed`, `unknown`, `unsupported`, or
  `check-failed`. Continue checking independent groups after one network/tool error and finish
  with a count plus concrete manual follow-up commands; do not persist a report or credentials.
  **Done when:** the output distinguishes a compatible update from a major update, a floating
  npx package from an installed package, and an unavailable checker from an up-to-date result.
- [x] **U15.5 Preserve safety and privacy boundaries** (`architect`) — the command is read-only,
  may query public registries, must not require secrets, must not read `.env` values, must use
  bounded command/network attempts, and must not write manifests, locks, caches, settings,
  global configuration, or generated project artifacts. State that applying any update is a
  separate manual action and that this command does not upgrade anything. **Done when:** the
  design includes explicit before/after mutation checks for manual validation and no command
  path can be mistaken for an upgrade path.

### Implementation

- [x] **U15.6 Add the Claude command** (`coder`) — create
  `source/claude/commands/updates.md` with the settled inventory, manager checks, report
  statuses, public-registry/network error handling, and the no-install/no-pull boundary. The
  command must honor optional `all` scope without making the default report noisy.
  **Done when:** a Claude user can invoke `/updates` from any project and it resolves the
  base_project repository before checking its managed surfaces.
- [x] **U15.7 Add OpenCode dense and lite projections** (`coder`) — create semantic mirrors at
  `source/opencode/command/updates.md` and `source/opencode/command-lite/updates.md`. Keep the
  same checks, statuses, `all` behavior, and safety contract; only the surrounding instruction
  density/format may differ. **Done when:** both OpenCode profiles expose `/updates` and neither
  can accidentally turn a report into an install or upgrade operation.
- [x] **U15.8 Add the Codex-native skill** (`coder`) — create
  `source/codex/skills/updates/SKILL.md` with `$updates` invocation, the same source inventory,
  manager commands, status meanings, and manual-only boundary. Use Codex-native wording and
  preserve the global planning/safety rules. **Done when:** the Codex installer projects the
  skill and the skill does not use Claude-only command or model vocabulary.

### Tests

- [x] **U15.9 Add focused update-command contract tests** (`coder`) — create
  `dev/tests/updates.test.js` to assert all four source variants contain the complete managed
  inventory, native manager checks, status vocabulary, language/output instruction, and explicit
  no-mutation terms. Assert that `/update`/`$update` remains the base_project pull path and that
  the new command does not instruct `upgrade`, `install`, `pull`, or lockfile mutation. Add an
  invariant for Claude/OpenCode dense/lite/Codex semantic parity.
  **Done when:** the test fails if a runtime loses Graphify, global npm tools, MCPs, optional
  scope, or the read-only boundary, without requiring network access or real credentials.
- [x] **U15.10 Verify source-to-installed projections** (`coder`) — extend the existing
  installer/projection coverage so the Claude command, both OpenCode command profiles, and
  Codex skill are present in temporary roots after installation and preserve user-owned files.
  **Done when:** all four installed surfaces contain the new command and repeated installation is
  idempotent.
- [x] **U15.11 Run the complete local quality gate** (`reviewer`) — run the repository's own
  `npm test`, `npm run lint`, `npm run typecheck`, `npm run validate:plugins`,
  `npm run check:unused-deps`, `npm run test:harness`, `node dev/scripts/validate-goals-structure.js GOALS.md`,
  and `git diff --check`. **Done when:** all pass, the command count increases consistently,
  and no unrelated dirty work is staged, reverted, or rewritten.
  Proof (2026-09-09): `npm run verify` passed (Biome, TypeScript, plugin schema, unused-deps,
  129 tests, production audit with 0 vulnerabilities); `npm run test:harness` passed 12/12
  artifacts and 16/16 scenarios; GOALS structure and `git diff --check` passed. Existing
  GOALS 14 edits remain uncommitted and were preserved.
- [ ] **U15.12 Perform a live manual read-only check** (`manual`) — after installation, run
  `/updates` or `$updates` from a harmless disposable project on a machine with the available
  package managers. Record the date, checker availability, and a representative result such as
  the installed Graphify version versus the registry version. Verify before/after that no
  repository, package manifest, lockfile, settings, or global package version changed.
  **Done when:** the command produces a truthful grouped report and any limitation (network,
  manager missing, or version source unavailable) is recorded instead of claiming full coverage.

### Registration

- [x] **U15.13 Register the command everywhere users discover workflows** (`coder`) — add the
  entry to `source/claude/references/command-menu.md`,
  `source/opencode/references/command-menu.md`, and
  `source/codex/references/command-menu.md`; update the user-facing command tables in
  `README.md` and `source/codex/README.md`; add `updates` to the dynamic/status examples in
  the Claude, OpenCode, and Codex status projections; and update any stale 20/21 command/skill
  wording so the resulting count is accurate everywhere.
  **Done when:** each engine's menu, selector/skill directory, status listing convention, and
  README point to the same `/updates`/`$updates` behavior.
- [x] **U15.14 Record the decision and maintenance source** (`coder`) — add a concise
  `dev/ROADMAP.md` entry pointing to GOALS 15, the manager-specific read-only checks, the
  source-of-truth files, and the limitation that optional/catalog or OS-managed versions may be
  unknown. Keep `dev/scripts/check-plugin-updates.js`'s historical contract documented rather
  than silently claiming it now covers every dependency unless implementation explicitly proves
  that change.
  **Done when:** a future maintainer can add a new installer-managed tool or MCP and see exactly
  which source and test contract must be updated.

### Execution evidence (2026-09-09)

- **U15.1–U15.5:** all four source projections resolve the recorded base_project repository,
  derive their inventory without a duplicate manifest, name the native read-only checks and
  eight status values, prohibit mutation and `.env` reads, and require before/after state
  comparison for the manual live validation.
- **U15.6–U15.8:** added managed Claude, OpenCode dense/lite, and Codex `$updates` artifacts.
  They support default installed-only optional scope and literal `all` catalog scope while
  keeping the existing pull-and-installer update command distinct.
- **U15.9:** `dev/tests/updates.test.js` asserts every required package/tool/MCP, manager check,
  output group/status, safety boundary, manual comparison, and existing `/update`/`$update`
  pull path. It is deterministic and requires no network or credentials.
- **U15.10:** CI's POSIX and Windows throwaway-home expectations now require the Claude,
  OpenCode dense/lite, and Codex `updates` artifacts. `dev/tests/codex.test.js` additionally
  verifies a byte-identical Codex skill after repeated temporary-root installation and the
  21-skill count.
- **U15.13–U15.14:** all menus, status examples, user docs, architecture tables and command
  counts register the same read-only behavior; ROADMAP item 52 preserves the source and
  maintenance decision, including the historical plugin-pin helper limit.

### Explicitly out of scope

- Automatically installing, upgrading, pulling, pinning, or changing any dependency, CLI,
  MCP, plugin, manifest, lockfile, cache, setting, or global configuration.
- Replacing `/update`/`$update`, `/audit`/`$audit`, `/status`/`$status`, or the existing
  `check-plugin-updates.js` historical helper.
- Running vulnerability audits, secret scans, or arbitrary checks against every project on the
  machine; `$audit` and project-specific commands retain those responsibilities.
- Adding a scheduler, background monitor, cloud service, credentialed GitHub integration, or
  auto-merge/update policy.
- Treating an optional catalog entry with no reliable installed-version signal as current or
  outdated by inference.

### Sources consulted

- `package.json`, `package-lock.json`, `dev/scripts/install.ps1`, and `dev/scripts/install.sh`
  — current npm dependencies and globally installed tool paths.
- `source/opencode/mcp.json`, `source/plugins.json`, and `dev/scripts/check-plugin-updates.js`
  — always-on MCP packages, optional catalog, and the existing historical plugin-check helper.
- `.github/dependabot.yml` and `.github/workflows/ci.yml` — current weekly npm/GitHub Actions
  automation and Node.js CI setup.
- `source/claude/commands/update.md`, `source/opencode/command/update.md`, and
  `source/codex/skills/update/SKILL.md` — the existing base_project update boundary that must
  remain separate.
- [npm outdated documentation](https://docs.npmjs.com/cli/v11/commands/npm-outdated/) — direct
  versus `--all` reporting and JSON output.
- [uv tool documentation](https://docs.astral.sh/uv/reference/cli/) — installed-tool listing
  and upgrade semantics; the command must use listing only.
- [pipx list documentation](https://pipx.pypa.io/latest/how-to/manage-installed-apps.html) —
  `pipx list --outdated` as a read-only check.
- [WinGet list documentation](https://learn.microsoft.com/en-us/windows/package-manager/winget/list)
  — `winget list --upgrade-available` without invoking the mutating upgrade command.
- [Homebrew manpage](https://docs.brew.sh/Manpage) — `brew outdated` and JSON output.

---

<a id="goals-12-usage-efficiency--quality-loop-base_project-process"></a>
## GOALS 12 — Usage Efficiency & Quality Loop (base_project process)

This plan turns the current Claude usage report and the existing local activity ledger into
a controlled feedback loop. The governing rule is **quality first**: token efficiency is a
secondary outcome of better context, batching, attribution, and verification. No default,
limit, model, skill, MCP, or command should be changed merely because it appears cheaper.
Any reduction must be demonstrated not to lower correctness or increase rework.

### Evidence baseline

The user-provided report for 2026-09-04 shows:

- `6.4k input`, `1.8M output`, `1.6B cache read`, and `16M cache write` tokens;
- locally calculated cost of `$16.89`, `22m` API time, and `38m` wall time;
- `session-0` at `92%` and `weekly_all-1` at `65%`.

The shared local ledger contains 82 JSONL files from 2026-08-17 through 2026-09-04:

- 829 prompt events and 12,792 tool events;
- Bash, Read, Edit, and Grep account for 84.3% of tool calls;
- 34 `/ship`, 34 `/execgoals`, and 31 `/newgoal` prompt events;
- 137 responses match a broad error-like heuristic, mostly Bash (95), but this includes
  expected negative tests and is not yet a failure rate;
- only two consecutive tool runs of length at least three were found, with a maximum of
  four, so this window does not prove a classic infinite tool loop.

These sources are not directly interchangeable. The local ledger does not record actual
input/output/cache token counts, its prompt and tool fields are truncated, and it does not
cover opencode. The product activity counter is also not the same unit as a local prompt
event. Cache reads are not automatically waste: prompt caching is designed to make repeated
context cheaper. The report therefore identifies hypotheses and urgency, not a final causal
diagnosis.

### Operating model

```mermaid
flowchart LR
    Report["Claude /usage report"] --> Evidence["Normalized evidence"]
    Ledger["Local activity ledger"] --> Evidence
    Evidence --> Attribution["Session / project / command attribution"]
    Attribution --> Diagnosis["Output, context, tool-churn, retry hypotheses"]
    Diagnosis --> Controls["Profiles, batching, context, invocation guardrails"]
    Controls --> Verify["Quality + usage verification"]
    Verify --> Feedback["usagebp and next decision"]
    Feedback --> Evidence
```

### Evidence and attribution

- [x] **V.1 Define a normalized usage envelope** (`coder`) — specified a small, versioned
  representation for a user-provided `/usage` report and local ledger facts. It must keep
  model, effort, session, time window, uncached input, output, cache read/write, estimated
  cost, API/wall time, and limit percentages distinct. It must explicitly label unavailable,
  estimated, and authoritative values and reject credentials or raw secret material.
  **Done when:** `dev/scripts/usage-envelope.js` parses the supplied report deterministically,
  missing fields remain `null` with `status: "unavailable"`, and credential-like input is
  rejected. Proof: `node --test dev/tests/usage-envelope.test.js dev/tests/usage-log.test.js`
  (12/12), targeted Biome clean, and `node dev/scripts/validate-goals-structure.js GOALS.md`
  reports `structure OK`.

- [x] **V.2 Extend the existing `/usagebp` path** (`architect then coder`) — added an
  optional usage-report input or import mode to the existing review workflow instead of
  creating a new slash command. Correlate report windows with ledger session, `prompt_id`,
  `cwd`, command class, model, and tool events where evidence permits. Keep direct
  attribution separate from inference and state that opencode is outside the current
  Claude-only ledger. **Done when:** the source variants expose the same optional input,
  the installers synchronize the normalizer to the shared scripts directory, and the
  targeted integration tests pass. Proof: `node --test dev/tests/usage-envelope.test.js
  dev/tests/codex.test.js` (9/9), targeted Biome clean, and `node
  dev/scripts/validate-goals-structure.js GOALS.md` reports `structure OK`.

- [x] **V.3 Establish a privacy and retention policy** (`manual`) — user chose ephemeral
  processing: imported reports are read in memory and not retained; prompt/tool payloads
  are excluded by default. Preserve the existing ledger format and
  diary boundary; never move diary data into the repository. **Done when:** the selected
  policy is written down and a redaction test proves that credentials and full payloads are
  not copied into the usage analysis artifact. Proof: imported reports are read-only and
  ephemeral; the normalizer writes only JSON to stdout, never to the ledger or diary paths;
  credential-like material is rejected by `dev/tests/usage-envelope.test.js`.

### Diagnosis and baselines

- [x] **V.4 Establish a baseline by task class** (`architect then coder`) — established a
  baseline for short fix, complex implementation, research, and planning/execution workflows.
  Record
  quality outcome, user rework, total/uncached input, output, cache ratio, tool calls per
  prompt, duration, model/effort, error classification, and limit consumption. Use the
  current report as the first urgent baseline, not as a universal average. **Done when:**
  two comparable baseline samples per selected task class are stored with timestamps and
  their limitations are documented. Proof: `usage-baseline.js` produced an ephemeral
  aggregate from 82 ledger files with 31 planning, 34 execution, 5 research, and 10
  short-fix samples; output includes timestamps, tool-call/duration/error proxies, and
  explicit unavailable status for tokens, cache, quality, rework, model, and effort.
  The run showed 52.79 tools/prompt for execution and 53.90 for short-fix. Full direct
  verification: 112/112 tests, Biome, TypeScript, plugin validation, and GOALS structure.

- [x] **V.5 Separate real failures from expected negative output** (`coder`) — classified
  error-like responses into expected test assertions, user-cancelled work, transient
  infrastructure errors, model/tool retries, and genuine task failures. Do not optimize
  away a deliberate safety check just because its output contains `error` or `failed`.
  **Done when:** the heuristic sample can be audited by category and the report exposes both
  raw count and classified count. Proof: `usage-baseline.js` uses a response-only error gate
  and, in the current ledger run, classified 92 signals as 43 transient infrastructure,
  1 model/tool retry, 6 genuine-task-failure signals, and 42 `needs_review`; expected
  negative tests and user cancellations were 0. The earlier broad 137-event heuristic is
  retained as non-comparable context rather than silently relabeled. Unit coverage exercises
  every classification boundary and the full direct test suite remains green.

- [x] **V.6 Audit workflow fragmentation and no-op cycles** (`coder`) — correlated repeated
  `/newgoal` → `/execgoals` → `/ship` cycles, repeated validation, re-reading of the same
  files, and rework after failed commands. The command counts are a signal, not proof of
  waste. Identify which cycles were necessary and which could have been batched. **Done
  when:** the report contains concrete examples and a measured batching opportunity rather
  than a blanket recommendation to use fewer commands. Proof: the current ledger run
  reports 15 complete plan/execute/ship cycles, 204 empty prompt chains, 377 repeated tool
  signatures, 246 repeated reads, 13 repeated validations, and 50 error-then-follow-up
  chains. `workflow_audit` labels all of these as candidates and includes the necessary
  caution; no payload or file path is emitted.

### Context, model, and invocation controls

- [x] **V.7 Optimize global context for correctness per token** (`architect then coder`) —
  inspected the global instructions, command descriptions, skill descriptions, MCP loading,
  and trigger overlap. The decision is to preserve the core rules and avoid a blanket context
  reduction: the source global instruction files are approximately 7 KB, while full skill
  bodies are deferred until invocation. The measured waste signal is tool/rework churn, not
  proven global context size. **Done when:** the balanced policy is wired into all three
  global instruction layers and no required command, diary rule, safety gate, or project
  standard becomes undiscoverable. Proof: `source/CLAUDE.md`, `source/opencode-instructions.md`,
  and `source/codex/AGENTS.md` now preserve the essential context and define routine versus
  complex effort profiles; unit coverage checks policy parity. No global capability was
  removed and no default model/limit was silently changed.

- [ ] **V.8 Define graduated operating profiles** (`architect then coder`, then `manual`) —
  document defaults that match task risk instead of applying a global low-token mode:
  short routine work may use low/medium effort; complex changes keep high effort; `xhigh`
  or `max` is reserved for high-value ambiguity; research is isolated when practical;
  unrelated work uses `/clear`; natural breaks use `/compact`; an abandoned path uses
  `/rewind`. Treat `CLAUDE_CODE_MAX_OUTPUT_TOKENS`, `CLAUDE_CODE_MAX_TURNS`, and retry
  limits as experimental controls because premature caps can cause truncation and rework.
  The policy is now documented in `source/CLAUDE.md`, `source/opencode-instructions.md`,
  and `source/codex/AGENTS.md`; no model or limit default was changed. **Done when:** the
  user approves the profiles and an A/B sample shows no correctness regression before any
  profile becomes the default. **Current blocker:** the A/B evidence does not exist yet;
  this item remains open and no automatic low-token profile is active.

- [ ] **V.9 Add batching guidance to existing workflows** (`coder`) — make the current
  commands communicate when to group independent reads/checks and when to stop. Keep
  `/newgoal` planning-only, let `/execgoals` execute a coherent batch, and use `/ship` at
  a meaningful delivery boundary. Avoid adding another command solely for token accounting.
  The guidance now exists as one canonical block in all 15 relevant source surfaces (the three
  global instruction layers plus the `execgoals`, `fixproject`, and `ship` variants for Claude,
  opencode dense/lite, and Codex). **Done when:** a representative before/after sample shows
  fewer redundant turns/tool calls without weakening the explicit plan/execute/commit
  boundaries. **Current status:** guidance is installed and parity-tested; the effectiveness
  sample remains open and is part of the comparison evidence required by V.10.

### Verification and feedback loop

- [ ] **V.10 Build a quality-preserving comparison harness** (`architect then coder`) —
  reuse the structural guardrails and deterministic checks already planned in the harness
  work. Compare baseline and intervention runs on the same task class, repository state,
  model, and effort. Score requested behavior, tests, regressions, unnecessary changes,
  user rework, output, cache use, duration, and limit consumption. Do not treat lower token
  usage as success when correctness or recovery work worsens. The existing
  `usage-baseline.js` now exposes `--compare <baseline.json> <intervention.json>` and emits
  `usage-comparison/v1` with comparability gates, quality scorecard, aggregate metric deltas,
  and `keep_intervention`/`revert_or_review`/`needs_review` decisions. **Done when:** at least
  one real intervention has a before/after result and a documented keep/revert decision.
  **Current status:** the harness and unit proof are complete; the real paired sample is still
  unavailable, so no intervention has been promoted automatically.

- [x] **V.11 Verify installation, command, and diary compatibility** (`coder`) — exercise
  the analyzer through source and installed layouts, Windows and POSIX paths, and the
  existing Claude usage directory. Confirm that `source/` remains the source of truth,
  diary files stay external, and no usage hook becomes responsible for interpretation.
  **Done when:** the relevant test suite passes and a diary-compatible ledger remains
  readable before and after the change. Proof: source and installed `usage-baseline.js` were
  compared against the same temporary JSONL ledger using native and slash-normalized Windows
  paths; the ledger and an external diary sentinel remained byte-for-byte unchanged. The
  installed script also read the real Claude ledger successfully (84 files, 877 prompts,
  12,972 tools at verification time), and the Windows installer synchronized all three
  environments. Targeted tests passed 18/18 and the full verification suite remains green.

- [ ] **V.12 Revisit cleanup only after evidence accumulates** (`manual`) — wait for the
  existing zero-use escalation window and corroborate across projects before disabling or
  removing skills, plugins, MCP servers, or commands. A single large report, an unused
  description, or a failed optional integration is not enough. **Done when:** each proposed
  cleanup has usage evidence, capability impact, rollback path, and an explicit user choice.

### Documentation and registration

- [x] **V.13 Keep the operating contract discoverable** (`coder`) — update the relevant
  usage documentation, `README.md`, `ARCHITECTURE.md`, `dev/ROADMAP.md`, and the `status`
  command inventory when an implementation actually lands. Include the distinction between
  subscription limits, locally estimated cost, authoritative billing, and cache metrics.
  **Done when:** a fresh session can discover the measurement path and the installed status
  output matches the registered hooks and capabilities. Proof: `usagebp` now documents and
  reports the prioritized `diagnostics.queue`; README, ARCHITECTURE, and ROADMAP describe the
  same contract; the Windows installer synchronized Claude, Codex, and opencode; 119 tests,
  Biome, TypeScript, plugin validation, and GOALS structure validation pass.

### Explicitly out of scope

- Creating a new slash command for usage analysis; extend `/usagebp` or use a documented
  input artifact.
- Applying a universal low-effort, low-output, low-turn, or low-context policy before an
  A/B quality comparison.
- Treating cache reads as waste or deleting repeated context without measuring correctness.
- Removing skills, plugins, MCP servers, commands, or hooks from one report alone.
- Changing the external diary root, historical ledger format, or diary-generation behavior.
- Funding or wiring a future external live-model eval; the deterministic local scope is complete,
  and any live-model version needs a separate cost and security decision.

### Sources consulted

- [Claude Code cost management](https://code.claude.com/docs/en/costs) — context size,
  `/clear`, `/compact`, `/rewind`, agent-team cost, and the distinction between local cost
  estimates and authoritative billing.
- [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching) — automatic
  caching, exact-prefix behavior, cache reads/writes, and when compaction or resuming can
  affect cache economics.
- [Claude Code environment variables](https://code.claude.com/docs/en/env-vars) — output,
  turn, retry, concurrency, and web-search controls.
- [Claude Code model configuration](https://code.claude.com/docs/en/model-config) — effort
  levels, adaptive reasoning, and the quality/token tradeoff.
- [Claude Code extension overview](https://code.claude.com/docs/en/features-overview) —
  skill loading, user-only invocation, deferred MCP schemas, context inspection, and
  isolated subagent context.
- [Claude Agent SDK cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking)
  — cache TTL and why short sessions can lose cache benefits.

---

## GOALS 27 — Trim the Command Catalog to What the Usage Ledger Shows (base_project process)
Format: executor-v1

Grounded against commit `a7864e8` on 2026-12-22. The usage ledger (374 sessions, 2026-08-17 to 2026-12-22) shows that `/newgoal`, `/execgoals`, `/ship` and `/pr` carry almost all use. This plan retires `/audit` and `/designreview` in all four runtimes and removes the script that only `/designreview` used. It adds no new command.

### Decisions

- **D1 — Retire two commands.** Retire `/audit` and `/designreview` (Claude, opencode, opencode-lite, Codex). Evidence: `/audit` has 0 typed prompts and 1 model call. `/designreview` has 2 typed prompts, both on 2026-08-20.
- **D2 — Keep the other 20 commands.** `/council`, `/status`, `/undo`, `/uninstall` stay because they are safety and operations commands. `/cleanproject` stays because `/fixproject` and `dev/scripts/eval-harness.js` read its findings. `/wpp` stays because it has 13 lines. `/plugins` stays because the installer catalog uses it. `/usagebp` and `/updates` stay because the model calls them.
- **D3 — Add no new command.** The ledger shows no repeated manual step that lacks a command. New capability goes into `/ship` or `/newgoal`.
- **D4 — Replacements.** `/audit` is replaced by the native `/security-review` command plus `npm audit` in CI. `/designreview` is replaced by the installed `impeccable` plugin (critique and audit modes) and `frontend-design`. Source: https://code.claude.com/docs/en/commands (accessed 2026-12-22, partly verified: confirm `/security-review` exists in the running Claude Code version before T27.8). `impeccable` was verified in this session's skill list on 2026-12-22.
- **D5 — Remove `dev/scripts/contrast-check.js` and its test.** Only `/designreview` used the script. `rg "contrast-check"` shows no other consumer except `ci.yml`, both installers and `ARCHITECTURE.md`.
- **D6 — Retire installed copies safely.** Both installers and `install-codex.js` get the two names in their stale lists. They remove only files that carry the `base_project:managed` marker.
- **D7 — Keep history.** Old `dev/ROADMAP.md` items, `dev/goals-archive/`, old README changelog bullets and the evidence text in other `GOALS.md` plans stay unchanged.
- **D8 — New count is 20.** The command count falls from 22 to 20 in tests, README and `ARCHITECTURE.md`.
- **D9 — Run the stages in order.** GOALS 21 and GOALS 18 edit command and test files too. Run them in separate sessions, not in parallel with this plan.

### Stage map

| Stage | Items | Depends on | Can run in parallel with |
| --- | --- | --- | --- |
| A — Approve | T27.1 | none | none |
| B1 — Delete sources | T27.2–T27.5 | A | B2, B3 |
| B2 — References and notes | T27.6–T27.9 | A | B1, B3 |
| B3 — Installers, CI, plugin text | T27.10–T27.13, T27.17 | A | B1, B2 |
| C — Tests and docs | T27.14–T27.16, T27.18 | B1, B2, B3 | none |
| D — Verify | T27.19 | C | none |
| E — Owner | T27.20–T27.22 | D | none |

<!-- item-contract: v1 -->

### A — Approve

- [ ] **T27.1 Approve the cut list**
  - tier: user
  - gate: ask
  - after: none
  - files: none
  - do:
    1. Read Decisions D1 to D3.
    2. Tell the executor in chat whether to retire `/audit` and `/designreview`.
  - check: manual — the owner wrote yes in chat. If the owner wrote no, stop and report.

### B1 — Delete sources

- [ ] **T27.2 Delete the three `designreview` command files**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/commands/designreview.md` (exists)
    - `source/opencode/command/designreview.md` (exists)
    - `source/opencode/command-lite/designreview.md` (exists)
  - do:
    1. Run `git rm` on the three files.
  - check: `node -e "const f=require('fs');process.exit(['source/claude/commands/designreview.md','source/opencode/command/designreview.md','source/opencode/command-lite/designreview.md'].some(p=>f.existsSync(p))?1:0)"` exits 0.

- [ ] **T27.3 Delete the Codex `designreview` skill and the contrast script**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/codex/skills/designreview/SKILL.md` (exists)
    - `dev/scripts/contrast-check.js` (exists)
    - `dev/tests/contrast-check.test.js` (exists)
  - do:
    1. Run `git rm` on the three files.
    2. Run `git rm` on the empty folder if it remains.
  - check: `node -e "const f=require('fs');process.exit(['source/codex/skills/designreview','dev/scripts/contrast-check.js','dev/tests/contrast-check.test.js'].some(p=>f.existsSync(p))?1:0)"` exits 0.

- [ ] **T27.4 Delete the three `audit` command files**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/commands/audit.md` (exists)
    - `source/opencode/command/audit.md` (exists)
    - `source/opencode/command-lite/audit.md` (exists)
  - do:
    1. Run `git rm` on the three files.
    2. Do not touch `dev/scripts/audit.js` or `dev/tests/audit.test.js`. They serve another feature.
  - check: `node -e "const f=require('fs');process.exit(['source/claude/commands/audit.md','source/opencode/command/audit.md','source/opencode/command-lite/audit.md'].some(p=>f.existsSync(p))?1:0)"` exits 0.

- [ ] **T27.5 Delete the Codex `audit` skill**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/codex/skills/audit/SKILL.md` (exists)
  - do:
    1. Run `git rm source/codex/skills/audit/SKILL.md`.
    2. Remove the empty folder if it remains.
  - check: `node -e "process.exit(require('fs').existsSync('source/codex/skills/audit')?1:0)"` exits 0.

### B2 — References and notes

- [ ] **T27.6 Remove both commands from the three command menus**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/references/command-menu.md` (exists)
    - `source/opencode/references/command-menu.md` (exists)
    - `source/codex/references/command-menu.md` (exists)
  - do:
    1. In the Claude and opencode menus, delete the line that starts with ``- `/audit` ``.
    2. In the Claude and opencode menus, delete the line that starts with ``- `/designreview` ``.
    3. In the Codex menu, delete the line that starts with ``- `$audit` ``.
    4. In the Codex menu, delete the line that starts with ``- `$designreview` ``.
    5. Do not change any other line.
  - check: `node -e "const f=require('fs');const bad=['source/claude','source/opencode','source/codex'].map(d=>d+'/references/command-menu.md').filter(p=>/[\/$]audit\b|designreview/.test(f.readFileSync(p,'utf8')));process.exit(bad.length?1:0)"` exits 0.

- [ ] **T27.7 Remove both names from the `/status` command list**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/commands/status.md` (exists)
    - `source/opencode/command/status.md` (exists)
  - do:
    1. In each file, replace the pair below.
  - Anchor: the `Commands:` line.
  - Change:
    - old: `Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, vistoriador, fixproject, undo, ship, pr, rulesonproject, bootstrap, audit, plugins, council, designreview, wpp, status, usagebp, update, updates, uninstall`
    - new: `Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, vistoriador, fixproject, undo, ship, pr, rulesonproject, bootstrap, plugins, council, wpp, status, usagebp, update, updates, uninstall`
  - Do not touch: the `Agents:` and `Hooks:` lines.
  - check: `node -e "const f=require('fs');const bad=['source/claude/commands/status.md','source/opencode/command/status.md'].filter(p=>/bootstrap, audit|council, designreview/.test(f.readFileSync(p,'utf8')));process.exit(bad.length?1:0)"` exits 0.

- [ ] **T27.8 Replace the `/audit` hand-off note in the three `scanproject` variants**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/commands/scanproject.md` (exists)
    - `source/opencode/command/scanproject.md` (exists)
    - `source/opencode/command-lite/scanproject.md` (exists)
  - do:
    1. Read https://code.claude.com/docs/en/commands. Stop if it does not list `/security-review`. Report it to the owner.
    2. In the Claude and opencode files, replace the three lines that start with `   - Note: ` `/audit` with the new text below.
    3. In the lite file, replace the line that starts with `` - `/audit` goes deeper ``.
  - Change (Claude and opencode, three lines):
    - old: `   - Note: \`/audit\` goes deeper on the security axis (gitleaks/trufflehog/strix for` + next two lines ending `separately if you want the full picture.`
    - new: `   - Note: §8 here is a quick pass. For a deeper review, run the native \`/security-review\` on the diff, or run \`npm audit\` and \`gitleaks\`.`
  - Change (lite):
    - new: `` - This pass is a quick security check only. Mention the native `/security-review` for a deeper review. ``
  - Do not touch: the Codex `scanproject` skill. It has no `/audit` text.
  - check: `node -e "const f=require('fs');const bad=['source/claude/commands/scanproject.md','source/opencode/command/scanproject.md','source/opencode/command-lite/scanproject.md'].filter(p=>f.readFileSync(p,'utf8').includes('/audit'));process.exit(bad.length?1:0)"` exits 0.

- [ ] **T27.9 Replace the `/designreview` worked example in the two `feature.md` files**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/claude/references/goal-types/feature.md` (exists)
    - `source/opencode/references/goal-types/feature.md` (exists)
  - do:
    1. In each file, replace ``Design: `/designreview` reuses`` with ``Design: `/vistoriador` reuses``.
    2. In each file, replace `` `source/claude/commands/designreview.md` `` with `` `source/claude/commands/vistoriador.md` ``.
    3. Keep the two files identical.
  - check: `node -e "const f=require('fs');const a=f.readFileSync('source/claude/references/goal-types/feature.md','utf8'),b=f.readFileSync('source/opencode/references/goal-types/feature.md','utf8');process.exit(a===b&&!a.includes('designreview')?0:1)"` exits 0.

### B3 — Installers, CI, plugin text

- [ ] **T27.10 Retire the names and the script in `install.ps1`**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `dev/scripts/install.ps1` (exists)
  - do:
    1. In the `foreach ($staleCmd in @(` list, replace the end `(Join-Path $opencodeCommandDir "diario.md"))) {` with the new text below.
    2. Delete the whole block `# 8c-2. contrast-check.js` (header comment and the `$contrastCheckSrc` `if` block).
    3. In its place, add the stale-script block below.
    4. Replace `AGENTS.md, 22 skills, 3 subagents,` with `AGENTS.md, 20 skills, 3 subagents,`.
  - Change (step 1) new: `(Join-Path $opencodeCommandDir "diario.md"), (Join-Path $claudeCommandsDir "audit.md"), (Join-Path $opencodeCommandDir "audit.md"), (Join-Path $claudeCommandsDir "designreview.md"), (Join-Path $opencodeCommandDir "designreview.md"))) {`
  - Change (step 3) new:
    ```
    # 8c-2. Retired: contrast-check.js shipped with /designreview (removed in GOALS 27).
    $staleContrastCheck = Join-Path $claudeScriptsDir "contrast-check.js"
    if ((Test-Path $staleContrastCheck) -and ((Read-Utf8NoBom $staleContrastCheck) -match 'base_project:managed')) {
        Remove-Item $staleContrastCheck -Force
        Write-Ok "removed stale script: $staleContrastCheck"
    }
    ```
  - Do not touch: the `diary-source.js` block.
  - check: `node -e "const t=require('fs').readFileSync('dev/scripts/install.ps1','utf8');process.exit(t.includes('\$contrastCheckSrc')||!t.includes('\"designreview.md\")')||!t.includes('20 skills')?1:0)"` exits 0.

- [ ] **T27.11 Retire the names and the script in `install.sh`**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `dev/scripts/install.sh` (exists)
  - do:
    1. Replace `for stale_name in dashboard doctor context explain newproject reviewusage diario; do` with the same line ending `diario audit designreview; do`.
    2. Delete the whole `# 8c-2. contrast-check.js` block (header comment and the `CONTRAST_CHECK_SRC` `if` block).
    3. In its place, add the stale-script block below.
    4. Replace `AGENTS.md, 22 skills, 3 subagents,` with `AGENTS.md, 20 skills, 3 subagents,`.
  - Change (step 3) new:
    ```
    # 8c-2. Retired: contrast-check.js shipped with /designreview (removed in GOALS 27).
    STALE_CONTRAST_CHECK="$CLAUDE_SCRIPTS_DIR/contrast-check.js"
    if [ -f "$STALE_CONTRAST_CHECK" ] && grep -q 'base_project:managed' "$STALE_CONTRAST_CHECK"; then
        rm -f "$STALE_CONTRAST_CHECK"
        ok "removed stale script: $STALE_CONTRAST_CHECK"
    fi
    ```
  - check: `node -e "const t=require('fs').readFileSync('dev/scripts/install.sh','utf8');process.exit(t.includes('CONTRAST_CHECK_SRC')||!t.includes('diario audit designreview; do')||!t.includes('20 skills')?1:0)"` exits 0.

- [ ] **T27.12 Add the two names to the Codex stale-skill list**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `dev/scripts/install-codex.js` (exists)
  - do:
    1. Replace `const staleNames = ["newproject", "diario"];` with `const staleNames = ["newproject", "diario", "audit", "designreview"];`.
  - check: `node -e "process.exit(require('fs').readFileSync('dev/scripts/install-codex.js','utf8').includes('\"diario\", \"audit\", \"designreview\"')?0:1)"` exits 0.

- [ ] **T27.13 Remove the retired files from the CI install assertions**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `.github/workflows/ci.yml` (exists)
  - do:
    1. Delete each line that contains `commands/audit.md` or `commands/designreview.md`. There are four lines for each name: two `test -f` lines and two `Join-Path` lines.
    2. Delete each line that contains `scripts/contrast-check.js` or `scripts\contrast-check.js`. There are two lines.
    3. Do not change any other line. Keep the indentation of the neighbor lines.
  - check: `node -e "const t=require('fs').readFileSync('.github/workflows/ci.yml','utf8');process.exit(/audit\.md|designreview\.md|contrast-check/.test(t)?1:0)"` exits 0.

- [ ] **T27.17 Remove the retired command names from the plugin catalog text**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `source/plugins.json` (exists)
  - do:
    1. In the two `recommend_if` strings that contain `/designreview (or the user) found`, replace that phrase with `the user found`.
    2. In the strix `recommend_if`, replace `than npm audit / gitleaks for /audit.` with `than npm audit / gitleaks.`
    3. Run `npm run validate:plugins`.
  - Do not touch: any other field.
  - check: `npm run validate:plugins` exits 0 and `node -e "process.exit(/designreview|for \/audit/.test(require('fs').readFileSync('source/plugins.json','utf8'))?1:0)"` exits 0.

### C — Tests and docs

- [ ] **T27.14 Update the tests to the 20-command catalog**
  - tier: standard · medium
  - gate: auto
  - after: T27.2, T27.3, T27.4, T27.5, T27.6, T27.7
  - files:
    - `dev/tests/ui-verification-rule.test.js` (exists)
    - `dev/tests/codex.test.js` (exists)
  - do:
    1. In `ui-verification-rule.test.js`, delete the `DESIGNREVIEW_FILES` constant.
    2. Delete the whole test that starts with `test("every designreview variant scopes its capture step`.
    3. In `codex.test.js`, replace `assert.equal(codex.length, 22);` with `assert.equal(codex.length, 20);`.
    4. In `codex.test.js`, replace `.length, 22);` on the `roots.agents, "skills"` assertion with `.length, 20);`.
    5. Run `npm test`.
    6. If a test fails because it names `/audit` or `/designreview`, edit only that assertion.
  - check: `npm test` exits 0 and `node -e "process.exit(/designreview/i.test(require('fs').readFileSync('dev/tests/ui-verification-rule.test.js','utf8'))?1:0)"` exits 0.

- [ ] **T27.15 Update the README**
  - tier: standard · medium
  - gate: auto
  - after: T27.6, T27.7
  - files:
    - `README.md` (exists)
  - do:
    1. Delete the table row that starts with ``| `/audit` ``.
    2. Delete the table row that starts with ``| `/designreview` ``.
    3. Delete the row `| Audit security | \`/audit\` |`.
    4. Replace `All 22 workflows`, `Same 22 commands`, `The same 22 workflows` and `22 workflows ship in total` with the `20` form.
    5. Add this bullet at the top of `### Unreleased`: ``- Removed: `/audit` and `/designreview`. They had no use in four months. Use the native `/security-review` and the `impeccable` plugin instead. The installer deletes the old copies. ``
    6. Do not edit older changelog bullets.
  - check: `node -e "const t=require('fs').readFileSync('README.md','utf8');process.exit(/\| \`\/(audit|designreview)\` \|/.test(t)||/22 workflows|Same 22 commands/.test(t)?1:0)"` exits 0.

- [ ] **T27.16 Update `ARCHITECTURE.md`**
  - tier: standard · medium
  - gate: auto
  - after: T27.6, T27.7
  - files:
    - `ARCHITECTURE.md` (exists)
  - do:
    1. Delete the table rows that start with ``| `/audit` `` and ``| `/designreview` ``.
    2. Delete the rows that start with ``| **`/audit`** `` and ``| **`/designreview`** ``.
    3. Delete the tree line that starts with `│   │   ├── contrast-check.js`.
    4. Delete the two-line bullet that starts with ``- `contrast-check.test.js` ``.
    5. Replace `e que os agentes \`reviewer\`/variantes de \`/designreview\` não aceitam` with `e que os agentes \`reviewer\` não aceitam`.
    6. Replace `2. 21 skills em` with `2. 20 skills em`.
    7. Replace `paridade nominal 21/21` with `paridade nominal 20/20`.
    8. Keep the `/cleanproject` and `/fixproject` rows unchanged.
  - check: `node -e "const t=require('fs').readFileSync('ARCHITECTURE.md','utf8');process.exit(/\`\/audit\`|designreview|contrast-check/.test(t)?1:0)"` exits 0.

- [ ] **T27.18 Record the decision in `dev/ROADMAP.md`**
  - tier: light · low
  - gate: auto
  - after: T27.14
  - files:
    - `dev/ROADMAP.md` (exists)
  - do:
    1. Read the last 40 lines. Find the footer paragraph that starts with `Quando encontrar algo interessante`.
    2. Insert a new section `## 64. Catálogo enxuto: /audit e /designreview removidos (GOALS 27) (2026-12-22)` before that paragraph. Match the style of item 63.
    3. In Portuguese, write four sentences: the ledger numbers, the two removed commands, the replacements (`/security-review`, `impeccable`), and that the installers delete old copies.
    4. Do not edit older items.
  - check: `node -e "process.exit(/^## 64\\./m.test(require('fs').readFileSync('dev/ROADMAP.md','utf8'))?0:1)"` exits 0.

### D — Verify

- [ ] **T27.19 Run the full verification**
  - tier: standard · medium
  - gate: auto
  - after: T27.14, T27.15, T27.16, T27.17, T27.18
  - files: none
  - do:
    1. Run `npm run verify`.
    2. Run `npm run test:harness`.
    3. Run `node dev/scripts/validate-goals-structure.js`.
    4. Run `node dev/scripts/goals-archive-index.js --check`.
    5. Run the check below.
    6. Stop if one command fails. Report the output.
  - check: `git grep -nE "(^|[^[:alnum:]_.])[/$]audit([^[:alnum:]_.]|$)|commands[/\\]audit[.]md|skills[/\\]audit|designreview|contrast-check" -- source .github dev/tests dev/scripts ":!dev/scripts/install.ps1" ":!dev/scripts/install.sh" ":!dev/scripts/install-codex.js"` exits 1 with no output, and every command above exits 0.

### E — Owner

- [ ] **T27.20 Run the installer and check that the old copies are gone**
  - tier: user
  - gate: ask
  - after: T27.19
  - files: none
  - do:
    1. Merge the pull request for this plan.
    2. Run `dev\scripts\install.ps1`.
    3. Check that `~/.claude/commands/audit.md`, `~/.claude/commands/designreview.md` and `~/.agents/skills/audit` do not exist.
  - check: manual — the three paths do not exist and the installer exit code is 0

- [ ] **T27.21 Test which `/ship` runs**
  - tier: user
  - gate: ask
  - after: T27.19
  - files: none
  - do:
    1. This session's skill list shows a native `ship` skill beside the base_project `/ship`. This is unverified.
    2. In a throwaway git project, type `/ship`.
    3. Note which implementation ran. The base_project one commits and pushes by its own rules.
    4. If the native one ran, run `/newgoal` with that result.
  - check: manual — the owner knows which `/ship` runs and recorded it in this item

- [ ] **T27.22 Review the remaining zero-use commands after 60 days**
  - tier: user
  - gate: ask
  - after: T27.19
  - files: none
  - do:
    1. On or after 2027-02-22, run `/usagebp`.
    2. Look at `/council`, `/status`, `/undo`, `/uninstall`, `/wpp`, `/plugins` and `/cleanproject`.
    3. For each one with 0 typed prompts since 2026-12-22, decide: keep, or run `/newgoal` to retire it.
  - check: manual — the owner wrote a keep or retire decision for each command in this item

## Owner backlog
Owner items left open by archived plans. Mark them done here.

- [ ] **O22.13 Try the command on your machine** (GOALS 22)
  - tier: user
  - gate: ask
  - after: O22.12
  - files: none
  - do:
    1. Run `dev\scripts\install.ps1` so the installed hook, matcher and command match `source/`. This writes into `~/.claude`.
    2. In Codex, open `/hooks` and trust the changed SessionStart hook again. Codex skips a hook whose hash changed.
    3. In a throwaway project that is not this repository, run `/rulesonproject escreva o GOALS.md em português`. Check that it shows the old text of `newgoal.md`, shows the new rule, asks for your approval, and then adds `O1`.
    4. Start a new session in that project. Check that the first context holds "Project overrides for <project>". Then run `/compact` and ask which overrides apply. The block must still be there.
    5. Run `/newgoal` in that project. Check that `GOALS.md` comes out in Portuguese. This is the only check that exercises a model following an override.
    6. Run `/rulesonproject list` (expect `ok`), then `/rulesonproject remove O1`, then start a new session (expect no block).
    7. Ask for an override of a Security rule. Expect the second question, with the exact text.
    8. Read the new Tier D paragraph in `/uninstall` without running it.
  - check: manual — the result of each step is written under this item
- [ ] **O22.14 Decide how opencode gets the overrides** (GOALS 22)
  - tier: user
  - gate: ask
  - after: O22.12
  - files: none
  - do:
    1. Choose (a): keep the `render` workaround that the opencode variants already describe.
    2. Or choose (b): open a plan for an opencode plugin. Before that, check on the installed opencode version that a plugin hook can add text to the system prompt. The plugin page lists `experimental.session.compacting` and `session.created` and shows no system-prompt hook.
    3. Or choose (c): drop opencode support for this command.
    4. Write the choice here and in `dev/ROADMAP.md` item 58.
  - check: manual — the choice is written under this item and in `dev/ROADMAP.md`
- [ ] **M23.16 Turn on GitHub security features and fix the repository description** (GOALS 23) (`manual`)
  - tier: user
  - gate: ask
  - after: none
  - files: none
    - Verify: manual — `gh api repos/alexmiguel011014-stack/base_project/private-vulnerability-reporting` prints `{"enabled":true}`, and `gh repo view alexmiguel011014-stack/base_project --json description` contains `Codex`
  - do:
    1. Open https://github.com/alexmiguel011014-stack/base_project/settings/security_analysis in your browser.
    2. Enable "Private vulnerability reporting", "Dependabot alerts", and "Dependabot security updates".
    3. Under "Code scanning", set up CodeQL analysis with "Default".
    4. Run `gh repo edit alexmiguel011014-stack/base_project --description "Global operating layer for Claude Code, Codex, and opencode — a one-time installer that adds agents, commands, hooks, MCP servers, and rules to every project you open." --add-topic codex --add-topic ai-agents --add-topic agent-skills`.
  - check: manual — `gh api repos/alexmiguel011014-stack/base_project/private-vulnerability-reporting` prints `{"enabled":true}`; `gh api repos/alexmiguel011014-stack/base_project --jq .security_and_analysis.dependabot_security_updates.status` prints `enabled`; the repository page shows the new description and the `codex` topic; the Security tab lists CodeQL.
- [ ] **M23.18 Choose the distribution option** (GOALS 23) (`manual`)
  - tier: user
  - gate: ask
  - after: M23.17
  - files: none
    - Verify: manual — the owner replies A, B or C in chat
  - do:
    1. Read `## Recomendação` and `## Opções` in `dev/estudo-distribuicao-plugins-2026.md`.
    2. Reply with A, B, or C.
    3. If you choose B or C, run `/newgoal` for the migration as a new plan.
  - check: manual — the owner states A, B or C in chat, and `/execgoals` records the choice on this item.
- [ ] **M23.21 Push, open the pull request, and watch CI** (GOALS 23) (`manual`)
  - tier: user
  - gate: ask
  - after: M23.20
  - files: none
    - Verify: manual — every CI job on the pull request is green, including `node-compat (24)`, `node-compat (26)` and `install-test` on three systems
  - do:
    1. Run `/ship` to commit and push the branch.
    2. Run `/pr` to open the pull request.
    3. Wait for CI.
    4. If `node-compat (26)` fails: do not merge. Run `/newgoal` with the failing test output.
    5. If every job is green: merge the pull request. R17.27 (branch protection and the v1.2.0 tag) is next.
  - check: manual — the pull request page shows every job green, including `node-compat (24)`, `node-compat (26)`, and `install-test` on ubuntu, windows and macos.
- [ ] **G24.19 Install and try /vistoriador on a real project** (GOALS 24)
  - tier: user
  - gate: ask
  - after: G24.18
  - files: none
  - do:
    1. Run `dev\scripts\install.ps1` in the base_project clone.
    2. Open an existing project of yours with a UI. Run `/vistoriador`.
    3. Read the report. Run `git status` in that project.
  - check: manual — the report lists findings with rule ID, `file:line`, and a fix, and `git status` shows no change in the project

- [ ] **G24.20 Re-anchor stale rule overrides** (GOALS 24)
  - tier: user
  - gate: ask
  - after: G24.19
  - files: none
  - do:
    1. In each project that has overrides, run `/rulesonproject list`.
    2. For each override marked `stale`, run `/rulesonproject` again with the same rule text.
  - check: manual — `/rulesonproject list` shows no `stale` override

- [ ] **G24.21 Decide whether to split the four base_project files above 500 lines** (GOALS 24)
  - tier: user
  - gate: ask
  - after: G24.18
  - files: none
  - do:
    1. Read the CS1 findings of G24.18: `dev/scripts/usage-baseline.js`, `dev/scripts/cdp-smoke.js`, `dev/tests/cdp-modifier.test.js`, `dev/scripts/apply.js`.
    2. Decide: run `/newgoal` for a split plan, or add a `bp-exception: CS1 <reason>` comment to each file.
  - check: manual — the decision is written in this item

- [ ] **G25.15 Install the new rules and try the flow in a throwaway project** (GOALS 25)
  - tier: user
  - gate: ask
  - after: G25.14
  - files: none
  - do:
    1. Run `dev\scripts\install.ps1` in the base_project clone.
    2. Open a throwaway git project. Ask for a small change.
    3. Run `git log -1` and `git status` in that project.
  - check: manual — the change is committed on the current branch, no question about commit, push, or pull request appeared, and nothing was pushed

- [ ] **G25.16 Re-anchor stale rule overrides** (GOALS 25)
  - tier: user
  - gate: ask
  - after: G25.15
  - files: none
  - do:
    1. In each project that has overrides, run `/rulesonproject list`.
    2. For each override marked `stale`, run `/rulesonproject` again with the same rule text.
  - check: manual — `/rulesonproject list` shows no `stale` override

- [x] **I26.5 Push the branch and open the pull request** (GOALS 26) (`manual`)
  - tier: user
  - gate: ask
  - after: I26.4
  - files: none
    - Verify: manual — every CI job on the pull request is green
  - do:
    1. Run `/ship` to commit and push the branch `fix/opencode-adjacent-mcp-retirement`.
    2. Run `/pr` to open the pull request against `main`.
    3. Wait for CI. If a job fails, run `/newgoal` with the failing output.
    4. If every job is green: merge the pull request.
  - check: manual — the pull request page shows every job green, including `node-compat (24)`, `node-compat (26)` and `install-test` on ubuntu, windows and macos.
