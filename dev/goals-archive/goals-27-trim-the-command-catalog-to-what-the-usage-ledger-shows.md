# Archived plan — GOALS 27 — Trim the Command Catalog to What the Usage Ledger Shows

> Status: completed; owner items T27.20, T27.21 and T27.22 continue in root `GOALS.md` `## Owner backlog`. Archived from root `GOALS.md` on 2026-12-22.
> This body is a historical snapshot; keep it immutable and add future active work to root `GOALS.md`.

---

<a id="goals-27-trim-the-command-catalog-to-what-the-usage-ledger-shows"></a>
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

- [x] **T27.1 Approve the cut list**
  - tier: user
  - gate: ask
  - after: none
  - files: none
  - do:
    1. Read Decisions D1 to D3.
    2. Tell the executor in chat whether to retire `/audit` and `/designreview`.
  - check: manual — the owner wrote yes in chat. If the owner wrote no, stop and report.
  - proof: owner wrote "rode /execgoals 27" after the cut list was shown, 2026-12-22, owner

### B1 — Delete sources

- [x] **T27.2 Delete the three `designreview` command files**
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
  - proof: check passed, 2026-12-22, haiku
- [x] **T27.3 Delete the Codex `designreview` skill and the contrast script**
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
  - proof: check passed, 2026-12-22, haiku
- [x] **T27.4 Delete the three `audit` command files**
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
  - proof: check passed, 2026-12-22, haiku
- [x] **T27.5 Delete the Codex `audit` skill**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `source/codex/skills/audit/SKILL.md` (exists)
  - do:
    1. Run `git rm source/codex/skills/audit/SKILL.md`.
    2. Remove the empty folder if it remains.
  - check: `node -e "process.exit(require('fs').existsSync('source/codex/skills/audit')?1:0)"` exits 0.
  - proof: check passed, 2026-12-22, haiku
### B2 — References and notes

- [x] **T27.6 Remove both commands from the three command menus**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.7 Remove both names from the `/status` command list**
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
  - proof: check passed, 2026-12-22, haiku
- [x] **T27.8 Replace the `/audit` hand-off note in the three `scanproject` variants**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.9 Replace the `/designreview` worked example in the two `feature.md` files**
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
  - proof: check passed, 2026-12-22, haiku
### B3 — Installers, CI, plugin text

- [x] **T27.10 Retire the names and the script in `install.ps1`**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.11 Retire the names and the script in `install.sh`**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.12 Add the two names to the Codex stale-skill list**
  - tier: light · low
  - gate: auto
  - after: T27.1
  - files:
    - `dev/scripts/install-codex.js` (exists)
  - do:
    1. Replace `const staleNames = ["newproject", "diario"];` with `const staleNames = ["newproject", "diario", "audit", "designreview"];`.
  - check: `node -e "process.exit(require('fs').readFileSync('dev/scripts/install-codex.js','utf8').includes('\"diario\", \"audit\", \"designreview\"')?0:1)"` exits 0.
  - proof: check passed, 2026-12-22, haiku
- [x] **T27.13 Remove the retired files from the CI install assertions**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.17 Remove the retired command names from the plugin catalog text**
  - tier: standard · medium
  - gate: auto
  - after: T27.1
  - files:
    - `source/plugins.json` (exists)
  - do:
    1. In the two `recommend_if` strings that contain `/designreview (or the user) found`, replace that phrase with `the user found`.
    2. In the strix `recommend_if`, replace `than npm audit / gitleaks for /audit.` with `than npm audit / gitleaks.`
    3. In the strix `summary`, replace `Used by /audit when installed.` with `Use it for deeper security coverage.`
    4. In the design-judgment engine `summary`, replace `The generation-side counterpart to /designreview's critique: this is what actually fixes a flagged design well.` with `The generation-side counterpart to a design critique: this is what actually fixes a flagged design well.`
    5. Run `npm run validate:plugins`.
  - Do not touch: any other text in the file.
  - check: `npm run validate:plugins` exits 0 and `node -e "process.exit(/designreview|for \/audit|by \/audit/.test(require('fs').readFileSync('source/plugins.json','utf8'))?1:0)"` exits 0.
  - proof: check passed, 2026-12-22, sonnet
### C — Tests and docs

- [x] **T27.14 Update the tests to the 20-command catalog**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.15 Update the README**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.16 Update `ARCHITECTURE.md`**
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
  - proof: check passed, 2026-12-22, sonnet
- [x] **T27.18 Record the decision in `dev/ROADMAP.md`**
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
  - proof: check passed, 2026-12-22, haiku
### D — Verify

- [x] **T27.19 Run the full verification**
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
  - proof: check passed, 2026-12-22, sonnet
### E — Owner

- T27.20, T27.21 and T27.22 (owner items) moved unchanged to `## Owner backlog` in root `GOALS.md` on 2026-12-22.
