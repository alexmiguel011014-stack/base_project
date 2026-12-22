# base_project

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub stars](https://img.shields.io/github/stars/alexmiguel011014-stack/base_project.svg?style=social&label=Star)](https://github.com/alexmiguel011014-stack/base_project)
[![GitHub forks](https://img.shields.io/github/forks/alexmiguel011014-stack/base_project.svg?style=social&label=Fork)](https://github.com/alexmiguel011014-stack/base_project)

## 📦 A global operating layer for Claude Code, Codex, and opencode

**base_project** is a one-time installation that provides a consistent layer of agents, workflows, MCP servers, and rules for **Claude Code**, **Codex**, and **opencode**. Install it once on your machine, and every project you open afterward gets the same capabilities automatically — **without ever writing a single file into your project repositories.**

> ⭐ **Star this repo** to show your support!

---

## 🚀 Quick Start

### Prerequisites

- **git**, to clone this repository.
- **Node.js 22 or newer.** The hooks run on Node, and the installer uses it to merge `opencode.jsonc` and to sync the Codex skills. Without Node, the installer skips those steps and warns.
- **jq** (macOS/Linux only). `install.sh` uses it to merge the hooks into `~/.claude/settings.json`; without it, that step is skipped.
- **Windows PowerShell 5.1 or PowerShell 7** (Windows only).
- At least one of **Claude Code**, **Codex**, or **opencode**.

Optional: `npm`, `pipx` (or `pip`), and `gh`. The installer uses them to install `repomix`, `biome`, `tsc`, `graphify`, and `gh` when they are missing; a failure there only prints a warning.

### Installation

#### Windows
```powershell
git clone https://github.com/alexmiguel011014-stack/base_project.git
cd base_project
powershell -File dev/scripts/install.ps1
```

#### macOS / Linux
```bash
git clone https://github.com/alexmiguel011014-stack/base_project.git
cd base_project
bash dev/scripts/install.sh
```

That's it. Open any project — nothing else to configure per-project.

### 📈 Updating

```sh
git pull inside base_project/, then re-run the same install command.
```

It's safe to run repeatedly — it only touches the file blocks it manages and merges your existing customizations.

---

## 🏗️ How It Works

<details>
<summary><b>Project Architecture</b></summary>

```mermaid
flowchart LR
    subgraph BP["base_project (this repo)"]
        S["source/ ← Origin. Distributed by installer."]
        I["dev/scripts/install.ps1 / install.sh ← The real installer"]
    end
    subgraph GLOBAL["Your machine"]
        C["~/.claude/ ← Agents, commands, CLAUDE.md block"]
        X["~/.codex/ + ~/.agents/skills/ ← AGENTS, agents, skills, hooks"]
        O["~/.config/opencode/ ← Agent, command, mcp.json"]
    end
    subgraph PROJ["Any project you open"]
        P["No extra files.<br/>Nothing to commit."]
    end

    S --> I
    I --> C
    I --> X
    I --> O
    C -. read automatically by Claude Code .-> PROJ
    X -. read automatically by Codex .-> PROJ
    O -. read automatically by opencode .-> PROJ
```

All three engines have native customization layers — the installer writes to those locations once, so **nothing needs to be copied into (or committed by) your actual project**.

Anything project‑specific — `graphify-out/`, `repomix-output.xml`, your `.env` — still lives in the project itself, generated on demand by the `/bootstrap` command.

</details>

---

## 📥 What Gets Installed

| Source | Installed To | Purpose |
|--------|-------------|---------|
| `source/CLAUDE.md` | `~/.claude/CLAUDE.md` (delimited block) | Global rules for Claude Code |
| `source/opencode-instructions.md` | Linked from `~/.config/opencode/opencode.jsonc` | Global rules for opencode |
| `source/claude/agents/*.md` | `~/.claude/agents/` | `architect`, `coder`, `reviewer` subagents |
| `source/claude/commands/*.md` | `~/.claude/commands/` | All 22 workflows — see the Commands section below |
| `source/opencode/agent/*.md` | `~/.config/opencode/agents/` | Same trio, opencode format |
| `source/opencode/command/*.md` | `~/.config/opencode/commands/` | Same commands, opencode format (`dense` profile, default) |
| `source/opencode/command-lite/*.md` | `~/.config/opencode/commands/` | Same 22 commands, flat checklist rewrite for weaker/free LLM backends (`lite` profile, opt-in — see below) |
| `source/codex/AGENTS.md` | `~/.codex/AGENTS.md` (delimited block) | Codex-native global operating rules |
| `source/codex/skills/*/SKILL.md` | `~/.agents/skills/` | The same 22 workflows as native Codex skills (`$scanproject`, `$wpp`, etc.) |
| `source/codex/agents/*.toml` | `~/.codex/agents/` | The same `architect`, `coder`, `reviewer` roles in Codex's native format |
| `source/codex/references/` + shared references | `~/.codex/base_project/references/` | Codex menu plus shared standards and goal types |
| `source/opencode/mcp.json` | Merged into the `mcp` section of `~/.config/opencode/opencode.jsonc`, registered via `claude mcp add --scope user`, and merged into `~/.codex/config.toml` | Context7 only, pinned to an exact version (always on — no credentials needed). Filesystem and git left the always-on set in v1.2.0 (zero measured use, unpinned) and are optional in `/plugins`, like GitHub, which needs a real personal access token. Re-running the installer retires them only where they still have the definition base_project wrote (`source/opencode/mcp-previous.json`). |
| `source/plugins.json` | Engine `base_project/plugins.json` namespaces | Optional catalog read by `/plugins` or `$plugins` |
| `source/hooks/*.js` | `~/.claude/base_project/hooks/`, registered by Claude Code and Codex | Loop detection, scoped auto-format, GOALS structural validation, git-context injection, per-project rule overrides (`project-rules.js`), shared usage ledger (secrets masked before writing) |
| `source/CLAUDE.md` + `source/opencode/mcp.json` | `~/.kimi/AGENTS.md` (delimited block) + `~/.kimi/mcp.json` | Kimi Code CLI, only when `~/.kimi/` already exists; start it with `kimi --mcp-config-file ~/.kimi/mcp.json` |

**opencode command profile.** By default the installer copies the `dense` command set (the same rich, multi-step instructions Claude Code gets). If you're running opencode against a weaker or free LLM backend and it struggles to follow the dense commands, switch to `lite` — flatter, less-branchy versions of the same 20 commands, same names, no functionality removed:

```bash
bash dev/scripts/install.sh --opencode-commands lite   # macOS/Linux
```
```powershell
.\dev\scripts\install.ps1 -OpencodeCommands lite        # Windows
```

The choice is remembered (`~/.base_project/opencode-command-profile.txt`) — re-running the installer later with no flag keeps whichever profile you last picked. Switch back any time with `--opencode-commands dense` / `-OpencodeCommands dense`. Claude Code's own command set is unaffected either way.

The installer also checks for (and installs if missing) the global CLI tools these rely on: `gh`, `graphify`, `repomix`, `biome`, `tsc`.

22 workflows ship in total — see the Commands section below for the complete, current list.

**Codex invocation:** use `$scanproject`, `$newgoal`, `$ship`, `$wpp`, and so on. Enabled skills also appear in Codex's slash selector, but Codex does not support arbitrary custom top-level names like `/wpp`; custom prompt files would be namespaced under `/prompts:`. This is why the faithful Codex spelling is `$wpp`, not `/wpp`.

**Codex hook trust:** Codex asks you to review and trust a newly installed or changed hook command before it runs. That review is intentional; base_project merges its hooks idempotently but never bypasses Codex's trust boundary.

### Unified config layer (GOALS 6) — parked

The experimental `~/.agents/` layer — one canonical store projected into 31 agents through
per-agent adapters — is parked since v1.2.0. No command runs it and the installer no longer
initializes `~/.agents/rules/` or `~/.agents/config.json`; `~/.agents/skills/` is still used, but
only as Codex's native skills directory. It only worked inside this repository, its projections
wrote files into project repositories (breaking the promise at the top of this README), and the
22 "generic" adapters came down to an `AGENTS.md` those tools already read natively
(`dev/auditoria-2026-09-24.md`, F4). Its code and tests stay under `dev/scripts/` and `dev/tests/`
until removal is confirmed; `dev/ROADMAP.md` item 55 records the decision and the restore point.

---

## 🛠️ The `architect` / `coder` / `reviewer` Workflow

1. **architect** (read-only) — plans non-trivial changes, never edits files.
2. **coder** — applies the plan with surgical, scoped edits.
3. **reviewer** — runs the project's own lint/typecheck/test commands, drafts Conventional Commit messages. It does not run `git commit`; the main session commits after the checks pass (the `Delivery` rule).

---

## 📜 Commands

Roughly the order you'd reach for them in a project's life — start a project, understand
what's there, fix it, ship it, then the everyday extras:

The table uses Claude Code/opencode `/name` spelling. In Codex, every row has the same name and behavior with `$name` spelling.

| Command | What it does |
|---|---|
| `/bootstrap` | Syncs with the project's own remote first (fast-forward pull if behind), then maps it into `graphify-out/` + `repomix-output.xml` for token-efficient context. |
| `/newgoal` | Classifies the goal type, researches it, and writes an **executor-v1** `GOALS.md` plan with ordered stages, exact files and anchors, tiers, gates, and runnable checks. It does not implement the plan; ask for status or choose whether to execute or adjust it. |
| `/repertoire` | Researches a subject in depth — a project's real-world domain (scientific evidence, regulatory/legal, cultural, media discourse) feeding `/newgoal`, or a standalone topic/trend/claim you want investigated on its own. States its search limits (live web, no paid databases) before running; confirms every time. |
| `/execgoals` | Executes one active plan of `GOALS.md` item by item (`/execgoals 21` picks plan 21) and reads only that plan. Executor-v1 items go to `coder` at the item's tier; the command runs each `check:` itself, retries once, escalates one tier, then stops and reports. Older plans keep the `architect`/`coder` workflow. Runs a structural GOALS check after each edit batch, resumes safely if interrupted, and accepts the `cdp` modifier for real-browser UI verification over CDP. |
| `/scanproject` | Rigorously audits an existing project against the shared `project-standards.md` checklist (identity, version control, secrets, dependencies, tests, lint/CI, basic security, structure). Read-only — reports findings, never edits. **Start here.** |
| `/audit` | Deeper security-only pass than `/scanproject`: dependency vulnerabilities, outdated packages, exposed secrets. Uses Strix instead of a static scan if it's installed. |
| `/cleanproject` | Deeper organization-only pass than `/scanproject`: dead files, misplaced folders, duplication. Read-only — proposes a reorganization, never moves or deletes anything. |
| `/vistoriador` | Inspects the project against `code-standards.md`: files above 500 lines, functions above 50 lines, module boundaries, the `## Code map` in `ARCHITECTURE.md`, and UI consistency (one shared component per repeated element, design tokens, the same action in the same place on every page). Lists each violation with file, line, and fix. Read-only; `/fixproject vistoriador` applies the fixes. A `bp-exception: <rule ID> <reason>` comment exempts a unique, custom element. |
| `/fixproject` | Applies the fixes found by `/scanproject`, `/cleanproject`, and/or `/vistoriador`, with real before/after re-verification of each one — not a patch applied and assumed to work. Accepts the `cdp` modifier to verify UI behavior in a real, isolated browser over CDP. |
| `/undo` | Reverts the most recent batch of change — uncommitted edits, untracked new files, or the last commit — with confirmation tiered by risk. Never `git reset --hard` or force-push without a separate explicit gate; a pushed commit is undone with `git revert`, never rewritten. |
| `/ship` | Commits and pushes the current project's changes. Checks readiness first (clean state, no secrets, lint/test passing, remote configured) and guides through whatever's blocking instead of a raw git error. Never force-pushes, never resolves conflicts automatically. |
| `/pr` | Opens a pull request for the current branch — drafts the title/body from the real commit range against the base branch, pushes the branch if needed, and opens the PR ready for review without asking. Never merges. |
| `/plugins` | Looks at the current project, recommends which optional plugins fit — from the catalog, the official marketplace, and the open web if nothing else covers the need — and installs the ones you pick. |
| `/council` | Pressure-tests a hard decision through 5 independent advisor perspectives + a synthesized verdict. Always asks for confirmation first — it costs roughly 6x a single-pass answer. |
| `/designreview` | Critiques a design — an external mockup/screenshot/URL, or a UI Claude just generated — against a research-backed rubric (Nielsen Norman heuristics, UICrit, Criticmate, UXBench). Runs a deterministic WCAG-contrast/tap-target check, then calibrates against named real-world exemplars (Stripe, Linear, Vercel, Notion — optionally with a live gallery lookup) before a global-then-local judgment pass, and reports findings ranked by severity. |
| `/status` | Shows the base_project version and a plain name-only list of everything currently active on this machine (agents, commands, hooks, plugins). No explanations. |
| `/usagebp` | Reads the local usage ledger and reports what's actually being used: installed-but-never-touched tools, what's used and where, what's failing, what's slow, plus a prioritized diagnostic queue. It can compare two annotated baselines without treating lower token use as success by itself. Covers Claude Code and Codex when their hooks are active; opencode activity isn't tracked. |
| `/update` | Checks whether base_project itself has a newer version on GitHub and, on confirmation, pulls it and re-runs the installer. Never touches an unrelated project. |
| `/updates` | Reports available updates for base_project-managed dependencies, tools, MCPs, and detected optional components. Read-only: never installs, upgrades, pulls, or changes configuration. |
| `/rulesonproject` | Sets rules that apply to this project only and vetoes the base_project rule each one replaces. Saved outside the project (`~/.base_project/project-rules/`), so neither the project nor base_project changes. The SessionStart hook prints the overrides at the start of every session and after a compaction. An override is an instruction, not a deletion; vetoing a safety rule needs a separate confirmation. opencode does not print overrides automatically (run `/rulesonproject render`). Subcommands: `list`, `remove`, `find`, `render`, `adopt`, `key`. |
| `/uninstall` | Cleanly removes everything base_project installed globally, with tiered confirmation — bigger-blast-radius items (hooks, MCP servers) confirmed separately. Never deletes the base_project repo itself. |
| `/wpp` | Shows the "what do you want to do now?" menu on demand — the same one shown automatically at session start. It is never shown on its own after a task; this is how to bring it back. |

---

**Command modifiers.** A modifier is a word you add to a command to change that invocation's behavior. Add `cdp` to `/execgoals` or `/fixproject` to verify UI behavior in a real, isolated browser over CDP.

## 🔌 Optional Plugins

Not every project needs every tool — a Next.js app doesn't need Supabase MCP, and a small script doesn't need a browser automation server sitting in context. Instead of installing everything for everyone, `source/plugins.json` is a catalog the `/plugins` command reads: it looks at the project you're actually in (`package.json`, `requirements.txt`, a `supabase/` folder, DB files, etc.), tells you which entries it recommends and why, and asks before installing anything.

```sh
you> /plugins
ai > This looks like a Next.js + Supabase project.
     Recommended: Supabase MCP, Playwright MCP.
     Also in the catalog: Strix, Headroom, Ponytail, Skill UI bundle, GitHub MCP.
     Install the recommended two, more, or none?
```

**Currently cataloged:** Playwright MCP, Supabase MCP, GitHub MCP (needs your own token), PostgreSQL and SQLite (Google's MCP Toolbox), Filesystem and Git MCPs (formerly always on), Strix (AI pentest agent), Skill UI bundle (frontend-design + baseline-ui), StyleSeed (design-judgment engine with Stripe/Linear/Vercel/Notion reference skins), UX/UI Agent Skills (138-design-system library + DTCG tokens), Headroom (context compression), Ponytail (anti-overengineering discipline), and more design and orchestration skills — `source/plugins.json` is the full list.

The original Postgres and SQLite MCP entries were removed in GOALS 17: the official reference servers they pointed to are archived with unpatched SQL-injection flaws (the Postgres one bypasses its read-only mode), and the SQLite npm package never existed. Their replacement is Google's MCP Toolbox (`toolbox-postgres` and `toolbox-sqlite` in the catalog), pinned to an exact version, with least-privilege setup guidance.

### Claude Code vs. Codex vs. opencode

- **Claude Code** supports `claude mcp add --scope local`, which enables an MCP server for one project only — nothing is written into that project's repo.
- **Codex** uses its native plugin, skill, and MCP configuration flows. `$plugins` never executes a Claude/opencode install block by guesswork; if a catalog entry has no verified Codex action, it shows the source and skips it.
- **opencode** has no equivalent (there's an [open feature request](https://github.com/anomalyco/opencode/issues/17605) for it); accepting an MCP recommendation there adds it to opencode's *global* config, so it becomes available in every opencode project from then on.

`/plugins` tells you this before it touches anything.

### Adding Your Own Plugins

Append an entry to `source/plugins.json` (id, kind, summary, `recommend_if`, install command per engine) — no code changes needed anywhere else. `git pull` + re-run the installer to sync it, and `/plugins` picks it up automatically next time it runs.

---

## 🛡️ Safety

| Principle | Description |
|-----------|-------------|
| **Never overwrites your own customizations** | Every file this project installs is tagged with a `base_project:managed` marker. If a file already exists at the destination without that marker (i.e. you made it yourself), the installer skips it and warns you instead of overwriting it. |
| **Merges, doesn't clobber** | `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.codex/hooks.json`, `~/.codex/config.toml`, and `~/.config/opencode/opencode.jsonc` keep everything you already had — base_project only owns marked blocks/entries. In `opencode.jsonc` your own instructions, MCP servers and comments survive; if the file can't be parsed, it is left untouched rather than recreated. An MCP entry you edited is yours: the installer updates or retires only entries that still have the exact definition it wrote. |
| **Secrets stay out of git** | MCP configuration lives in your global config (Claude Code user scope, `opencode.jsonc`, `~/.codex/config.toml`), never inside a project repo, so API keys you add there are never at risk of being committed. The local usage ledger masks well-known token shapes before writing. |
| **Your usage history is yours** | The local usage ledger (`~/.claude/base_project/usage/`) is kept until you decide otherwise — it is what `/usagebp` reads. To trim it, `node <base_project clone>/dev/scripts/ledger-prune.js --keep-days 180` shows what would go (dry run, deletes nothing); add `--apply` to delete those whole-day files. `/uninstall` asks separately before touching it. |
| **Nothing is installed per-project** | If you ever stop using base_project, delete the managed block from `~/.claude/CLAUDE.md` and the marked files from the global directories — your projects were never touched. |
| **Screen control is a last resort** | The global rules make every runtime test UIs through DOM-driven browser tooling and the project's own tests; desktop computer use needs your explicit per-task go-ahead, and screenshots are requested from you rather than captured. |
| **Debug ports are opt-in** | A browser debug port starts only when you add the `cdp` modifier to `/execgoals` or `/fixproject`; the browser uses an isolated profile and a loopback-only listener. |

---

## 🧪 Testing the Installer Without Touching Your Real Config

Both scripts accept overrides that redirect the Claude Code, opencode, Codex and `~/.agents` directories into a scratch location. They are not a full sandbox: the installer still installs missing global CLI tools, registers MCP servers through the real `claude mcp add --scope user`, writes its state to `~/.base_project/`, and touches `~/.kimi/` when it exists. Run it with a throwaway `HOME` (as CI does) when you need complete isolation:

#### PowerShell
```powershell
$env:BASE_PROJECT_CODEX_ROOT = 'C:\temp\fake-codex'
$env:BASE_PROJECT_AGENTS_ROOT = 'C:\temp\fake-agents'
New-Item -ItemType Directory -Force $env:BASE_PROJECT_CODEX_ROOT | Out-Null
powershell -File dev/scripts/install.ps1 -ClaudeHome C:\temp\fake-claude -OpencodeHome C:\temp\fake-opencode
```

#### bash
```bash
mkdir -p /tmp/fake-codex
CLAUDE_HOME=/tmp/fake-claude OPENCODE_HOME=/tmp/fake-opencode \
BASE_PROJECT_CODEX_ROOT=/tmp/fake-codex BASE_PROJECT_AGENTS_ROOT=/tmp/fake-agents \
bash dev/scripts/install.sh
```

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🤝 Support

- ⭐ **Star the repo** on GitHub
- 🐛 **Report bugs** via [GitHub Issues](https://github.com/alexmiguel011014-stack/base_project/issues)
- 🔒 **Report a security vulnerability** — see [SECURITY.md](SECURITY.md), please don't file it as a public issue
- 🛠️ **Contribute** — see [CONTRIBUTING.md](CONTRIBUTING.md)
- 💡 **Suggest features** with the feature request template in [GitHub Issues](https://github.com/alexmiguel011014-stack/base_project/issues/new/choose)
- 📚 **Read the documentation** in `source/` and `dev/` for deep dives

---

*Made with ❤️ for the Claude Code, Codex, and opencode community.*

---

## 📦 Quick Commands Cheat Sheet

| Action | Command |
|--------|---------|
| Install | `powershell -File dev/scripts/install.ps1` (Win) / `bash dev/scripts/install.sh` (Mac/Linux) |
| Update | `git pull` + re-run install |
| Scan project | `/scanproject` |
| Audit security | `/audit` |
| Manage plugins | `/plugins` |
| Pressure-test a decision | `/council` |
| Map project context | `/bootstrap` |
| View this menu | `/wpp` |
| See what's installed and active | `/status` |

In Codex, replace `/` with `$` for the workflow rows above.

---

## 📬 Changelog

### Unreleased
- New `Delivery` rule in the three global rule blocks: modify, test, validate, deliver. After the checks pass, the session commits the files it changed on the current branch and does not ask about commits, pushes, or pull requests. `/ship` and `/pr` run without confirmation questions when you type them. `/execgoals` and `/fixproject` commit once at the end of a run. Pushing and merging stay out of the automatic flow.
- New `/vistoriador` (22nd command) and `references/code-standards.md`: classic code rules with numeric limits (500-line files, 50-line functions, complexity 10), modules with one entry point, a `## Code map` in `ARCHITECTURE.md`, and UI consistency rules, with a `bp-exception` comment for unique elements. The three global rule blocks were rewritten to the AI writing standard and gained a short `Code structure` section.
- Fixed: the installer no longer refuses to update `opencode.jsonc` when it retires two or more neighboring MCP entries, such as the old `filesystem` and `git` entries at the end of the list; before, it printed a parse error and left the file untouched
- New `/rulesonproject` (21st command): per-project rule overrides saved outside the project and printed by the SessionStart hook, which now also runs after a compaction. Safety rules need a separate confirmation. `/uninstall` keeps the overrides with your other data (Tier D).
- `/execgoals` and `/fixproject` accept the opt-in `cdp` modifier for UI verification in a real, isolated browser over CDP
- Executor-v1 plans (GOALS 21): `/newgoal` writes AI-only items with a tier, a gate and a runnable `check:`; `/execgoals` dispatches each item to a cheaper model, checks it itself and escalates on failure; a new AI-facing writing standard (paraphrased from ASD-STE100) with `npm run lint:ai-style` / `report:ai-style`; replies lead with the answer (BLUF). Existing plans are unchanged.
- The "what do you want to do now?" menu is no longer printed after a finished task (it cost about a thousand tokens each time and stayed in the context); it still appears at session start, and `/wpp` brings it back on demand
- `/diario` (contribution diary) was removed; diary files already on disk stay where they are
- opencode files now install to `~/.config/opencode/agents/` and `commands/`, the plural folders opencode documents; the installer removes base_project's own copies from the legacy `agent/` and `command/` folders and leaves your files there
- The always-on Context7 MCP is pinned to 4.7.3, and existing installs upgrade on the next installer run; every npm package in the plugin catalog is pinned to an exact version
- CI tests Node.js 24 and 26 besides the minimum, Node.js 22; it uses a read-only token and pins each action to a commit

### v1.2.0 (unreleased — tag pending)
- Audit remediation (GOALS 17, `dev/auditoria-2026-09-24.md`): CI green again and unit tests run on Linux, Windows and macOS
- Hook warnings now reach the model (`additionalContext`); auto-format no longer goes through `npx` and only runs on edits
- `opencode.jsonc` is merged, not replaced: your own instructions, MCP servers and comments survive; unparseable files are left untouched
- Unified config layer (GOALS 6) parked: `/bootstrap`, `/scanproject` and `/audit` no longer run it, and the installer no longer initializes `~/.agents` (it only worked inside the base_project clone)
- `/usagebp` no longer crashes on large ledgers; the ledger masks secrets before writing, and `dev/scripts/ledger-prune.js` trims it on request (dry run by default)
- `/uninstall` keeps your usage history, diaries and `~/.agents` content unless you explicitly delete them (new Tier D)
- Catalog: removed the Postgres and SQLite MCP entries (unpatched SQL injection / nonexistent package) and a test fixture; PostgreSQL and SQLite come back through Google's MCP Toolbox, pinned, with least-privilege guidance verified against a live database
- Type checking that checks something: hooks and installer helpers opt in with `// @ts-check` on TypeScript 7 (before, `tsc` checked no file at all)
- Always-on MCPs: only Context7, pinned to an exact version; filesystem and git moved to the optional catalog (git now the official server) and are retired from existing installs only where base_project's own definition is still there
- Since v1.1.0: native Codex support, opencode `lite` profile, unified config layer (experimental), `/repertoire`, `/diario`, `/pr`, `/undo`, `/updates`, `/usagebp`, typed `/newgoal`, deterministic contract harness, screen-control-as-last-resort rule

### v1.1.0
- `/ship`, `/designreview`, `/execgoals`; `/goals` renamed to `/newgoal`; `/council` confirmation gate
- Usage ledger and multi-engine support; public release preparation

### v1.0.0
- Initial release with full agent/command/MCP suite
- Cross-engine support (Claude Code + Codex + opencode)
- Plugin catalog system
- Safety markers and merge-versus-overwrite logic
- Graphify + Repomix integration for token-efficient context

---

## 🔗 Links

- **GitHub:** https://github.com/alexmiguel011014-stack/base_project
- **Issues:** https://github.com/alexmiguel011014-stack/base_project/issues
