# Archived plan — GOALS 24 — Code Standards, UI Consistency, /vistoriador and Leaner Global Rules

> Status: completed; owner items G24.19, G24.20 and G24.21 continue in root `GOALS.md` `## Owner backlog`. Archived from root `GOALS.md` on 2026-12-11.
> This body is a historical snapshot; keep it immutable and add future active work to root `GOALS.md`.

---

<a id="goals-24-code-standards-ui-consistency-and-vistoriador"></a>
## GOALS 24 — Code Standards, UI Consistency, /vistoriador and Leaner Global Rules (base_project feature)
Format: executor-v1

Grounded at commit `fca15a8`, this plan adds `code-standards.md` (classic code rules with numeric limits, modules, a code map, and UI consistency), the 22nd command `vistoriador` that reports each violation with its file, line, and fix, and a `/fixproject vistoriador` hand-off. It also rewrites the three global rule blocks to the AI writing standard and adds a short `Code structure` section, without changing the text that tests pin.

In every block below, remove the 4-space plan indent; all other leading spaces are part of the text.

| Stage | Items | Depends on | Can run in parallel with |
| --- | --- | --- | --- |
| 1 Reference and script | G24.1, G24.2, G24.3, G24.7 | none | 3 |
| 2 Command and hand-off | G24.4, G24.5, G24.6, G24.8, G24.9 | 1 | 3 |
| 3 Global rules and references | G24.10, G24.11, G24.12, G24.13, G24.14 | G24.1, G24.6 | G24.7, G24.8, G24.9 |
| 4 Tests | G24.15 | 2, 3 | none |
| 5 Registration | G24.16, G24.17 | 4 | none |
| 6 Verification | G24.18 | 5 | none |
| 7 Owner | G24.19, G24.20, G24.21 | 6 | none |
<!-- item-contract: v1 -->

### Decisions

Measured on 2026-12-11 at `fca15a8`:

- Global rule blocks today: `source/CLAUDE.md` 126 lines and 1757 words, `source/opencode-instructions.md` 127 lines and 1710 words, `source/codex/AGENTS.md` 64 lines and 1300 words. Claude Code documents a target of "under 200 lines per CLAUDE.md file", so size is inside the target.
- The defect is ambiguity, not size. `npm run report:ai-style` logic finds 60, 59, and 31 findings in the three blocks: asides in dashes, sentences above 25 words, `should`/`may`, and `verify`/`ensure`. Vague triggers: "non-trivial", "substantial work", "when the value is clear", "judgment call".
- After this plan: each block has 91 lines. Words: 1668, 1621, and 1650. Findings outside the pinned sections: 0. The Codex block grows because it gets the same rules as the other two blocks plus `Code structure`.
- base_project itself has 4 files above 500 lines: `dev/scripts/usage-baseline.js` 928, `dev/scripts/cdp-smoke.js` 893, `dev/tests/cdp-modifier.test.js` 705, `dev/scripts/apply.js` 677.
- Every file and pair in this plan was applied to a scratch copy of `fca15a8`. Biome, `tsc --noEmit`, `npm run lint:ai-style`, and all 219 tests passed there.

Decisions (each item copies them; none is reopened during execution):

- D1 Type: feature. The owner's request of 2026-12-11 overrides GOALS 21 D9 for the three global rule blocks only. All other model-executed files stay as they are. No existing plan changes.
- D2 One reference, `code-standards.md`, holds every rule with an ID: CS1 to CS14, MOD1 to MOD6, MAP1 to MAP5, UI1 to UI7. It ships as two identical copies. Codex receives it through `syncReferences()` in `dev/scripts/install-codex.js`, which copies every file of `source/claude/references/`.
- D3 Limits: CS1 warns above 300 lines and requires a split above 500. CS2 is 50 lines per function. CS3 is cyclomatic complexity 10. CS4 is cognitive complexity 15. CS5 is nesting depth 4. CS6 is 4 parameters. Sources: ESLint `max-lines` default 300, `max-lines-per-function` default 50, `max-depth` default 4, `max-params` default 3; Biome `noExcessiveLinesPerFunction` default 50 and `noExcessiveCognitiveComplexity` default 15; McCabe 1976 and NIST SP 500-235 for 10; CS6 raises the ESLint default by one so that one options object fits.
- D4 The 500-line rule has no single documented origin. It spread through linter defaults (Regal and DCM use 500) and team guides. Why: the owner named it, and it is the split line; the ESLint default 300 is the early warning.
- D5 The only exception is a comment `bp-exception: <rule ID> <reason>` in the file. It turns off one rule ID for one file. Why: the owner's "not for something unique and personalized" needs one objective test that a script can read.
- D6 The code map is the `## Code map` section of `ARCHITECTURE.md`, one row per module: Module, Path, Responsibility, Entry point. Paths are code text, not links. It is updated in the same change as the module. Projects with fewer than 10 source files need none. Why: matklad's ARCHITECTURE.md codemap answers "where is the thing that does X"; agents edit and read it, so it cannot wait for a twice-a-year review.
- D7 UI1 to UI7 implement internal consistency (Nielsen Norman Group heuristic 4): one shared component per repeated element, fixed variants, design tokens instead of raw colors, one layout component, the same action in the same place, the same word, and one component per state. Default placement: title at top left, primary action at top right of the page header. Tokens are CSS custom properties or the theme file; the DTCG 2025.10 JSON format is not required.
- D8 The command is named `vistoriador`, the owner's word. It is the 22nd command in four variants, read-only. `/fixproject vistoriador` fixes its findings. It is not merged into `/scanproject`, which checks repository hygiene against `project-standards.md` and stays a short first pass.
- D9 The deterministic part is `source/hooks/vistoria.js` (walk, report, CLI) plus `source/hooks/vistoria-rules.js` (rule checks). It checks CS1, UI1, UI3, MAP1, and MAP4 only. Function-level rules come from the project linter. Why: both installers copy every `hooks/*.js` (GOALS 22 D7 precedent). Two files keep each one under 300 lines, so the script passes its own CS1.
- D10 The three global blocks get a `### Code structure` section of 7 bullets before `### Self-Correction`. The other text is rewritten to `ai-writing-standard.md` Part A. These parts stay byte-exact because tests pin them: the `### UI verification & screen control` section, the `### Batching and stopping` section (parity across 15 files in `dev/tests/codex.test.js`), the menu prohibition sentence, the BLUF bullet, and the quality-per-token phrases. The headings that `source/hooks/project-rules.js` protects stay: `Security`, `Autonomy & Confirmations` (Codex: `Autonomy and Confirmations`), `UI verification & screen control`, plus the words "Tiered autonomy" and "human-in-the-loop".
- D11 Objective replacements in the rewrite: "non-trivial changes" becomes "a change that touches two or more files or needs a design choice". "`xhigh`/`max` only when the value is clear" becomes "only for irreversible, security, or migration work", the same rule as `/newgoal` step 5. "substantial work" becomes "the first `/bootstrap` check". "Plan ≠ execute" becomes "Plan only".
- D12 `project-standards.md` section 9 drops "a judgement of scale, not a fixed size rule", which contradicts CS1. `goal-types/build.md` and `goal-types/feature.md` require the code map.
- D13 `status.md` (Claude and opencode dense) has missed `rulesonproject` since GOALS 22. G24.9 adds it with `vistoriador`.
- D14 `/rulesonproject` overrides store a 3-to-8-word anchor from the base text. The rewrite can make an anchor `stale`. The owner re-anchors in G24.20.
- D15 Out of scope: splitting the 4 base_project files above 500 lines (owner decision G24.21), enforcing limits in a user's CI (zero footprint), parsing function bodies, and rewriting other model-executed files.

### Implementation

- [x] **G24.1 Write the code-standards reference**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: none
  - files: `source/claude/references/code-standards.md` (new), `source/opencode/references/code-standards.md` (new)
  - do:
    1. Write `source/claude/references/code-standards.md` with exactly the content of the block below.
    2. Copy that file byte for byte to `source/opencode/references/code-standards.md`.
    3. Change no installer. Both installers copy each references directory whole.

    `````text
    # base_project:managed

    Code standards for every project that base_project serves.
    `/vistoriador` reports against this file. `/fixproject` fixes against it.
    Each rule has an ID. Each finding names its rule ID.

    ## 1. Scope and exceptions

    1. Apply these rules to source code that people or agents write and edit.
    2. Do not apply them to generated files, lockfiles, vendored code, database migrations, data fixtures, or minified files.
    3. If an element is unique on purpose, write `bp-exception: <rule ID> <reason>` in a comment in its file.
    4. A `bp-exception` turns off that one rule ID for that one file. All other rules still apply.
    5. Write a `bp-exception` only for an element that exists once in the product and is custom on purpose.
    6. Example: a landing-page hero, a one-off data chart, a branded splash screen.
    7. Do not write a `bp-exception` to avoid a refactor or to pass a check.

    ## 2. Size and complexity

    | ID | Measure | Limit | Source |
    | --- | --- | --- | --- |
    | CS1 | Lines in one source file | Warning above 300. Split above 500. | ESLint `max-lines` default 300; Regal and DCM default 500 |
    | CS2 | Lines in one function | 50 | ESLint `max-lines-per-function` and Biome `noExcessiveLinesPerFunction` default 50 |
    | CS3 | Cyclomatic complexity of one function | 10 | McCabe 1976; NIST SP 500-235 |
    | CS4 | Cognitive complexity of one function | 15 | Biome `noExcessiveCognitiveComplexity` default 15 |
    | CS5 | Nesting depth of blocks in one function | 4 | ESLint `max-depth` default 4 |
    | CS6 | Parameters of one function | 4. Pass one options object for more. | ESLint `max-params` default 3, raised by one for an options object |

    1. Split a file above 500 lines by responsibility. Give each new file one responsibility.
    2. If the project linter has a rule for CS2 to CS6, use the linter result. Do not count by hand.
    3. Do not raise a limit in the linter configuration to pass a check. Write a `bp-exception` with the reason.

    ## 3. Classic rules

    | ID | Rule | Evidence of a violation |
    | --- | --- | --- |
    | CS7 | One responsibility per module, class, and function. | Its accurate name needs "and" or "manager". |
    | CS8 | Extract shared logic at the third copy, not before (rule of three). | The same logic block occurs three or more times. |
    | CS9 | Build only what the current request needs (YAGNI). | An option, parameter, or abstraction has no caller. |
    | CS10 | Name a thing for what it does. | Names such as `data`, `info`, `tmp`, `handle2`, or one letter outside a short loop. |
    | CS11 | Give each magic number and magic string a named constant. | A literal other than 0, 1, -1, or an empty string decides logic. |
    | CS12 | Return early on invalid input with a guard clause. | An `else` block follows a branch that returns. |
    | CS13 | Delete dead code and commented-out code. Git keeps the history. | Unreachable code, an unused export, or a block of commented-out code. |
    | CS14 | Hide the internals of a module behind its entry point (information hiding). | Another module imports a file inside the module. |

    ## 4. Modules

    1. MOD1: In an application, group code by feature, not by file type. Example: `src/features/orders/` holds the orders UI, logic, and data access.
    2. MOD2: Give each module one entry point: `index.ts`, `index.js`, `__init__.py`, `mod.rs`, or the language equivalent.
    3. MOD3: Import another module only through its entry point.
    4. MOD4: Keep one dependency direction: UI, then application logic, then data access. Data access never imports UI.
    5. MOD5: Put code that two or more features use in `src/shared/`. Put shared UI components in `src/shared/ui/`.
    6. MOD6: Add a new responsibility as a new module. Do not add it to an unrelated module.
    7. If the framework names a folder for a purpose, use that folder instead of MOD1 or MOD5. Example: `app/` in Next.js.

    ## 5. Code map

    1. MAP1: A project with 10 or more source files keeps a code map in `ARCHITECTURE.md` under the heading `## Code map`.
    2. MAP2: Write one table row per module with the columns `Module`, `Path`, `Responsibility`, and `Entry point`.
    3. MAP3: Write each path as code text, not as a link.
    4. MAP4: Update the code map in the same change that adds, removes, renames, or moves a module.
    5. MAP5: Before you fix a reported problem, read the code map. Then read only the module that the problem names.

    ## 6. UI consistency: same element, same body

    1. UI1: Build each repeated element once, as one shared component. Repeated elements: button, input, select, card, table, modal, toast, page header, empty state, loading state.
    2. UI2: Give each shared component a fixed set of variants. Example: button variants `primary`, `secondary`, `danger`, and sizes `sm`, `md`.
    3. UI3: Take colors, spacing, font sizes, radii, and shadows from design tokens. Design tokens are CSS custom properties or the theme file.
    4. UI3 forbids raw hex, `rgb()`, and `hsl()` color values in a component file. The token file is the only place for them.
    5. UI4: Render every page, tab, and screen inside one layout component with fixed regions: header, content, and footer.
    6. UI5: Put the same action in the same place on every page. Default: the page title at top left and the primary action at top right of the page header.
    7. UI6: Use the same word for the same action on every page. Example: "Save" on every page, not "Save" on one page and "Submit" on another.
    8. UI7: Show each state with one shared component: one empty state, one loading state, and one error state.

    ## 7. Findings

    1. Write each finding as: rule ID, severity, file and line, the problem, and the fix with its target path.
    2. Use severity `medium` for CS1 above 500 lines, CS2 to CS6, MOD3, MOD4, MAP1, UI1, UI3, UI4, and UI5.
    3. Use severity `low` for every other rule ID, and for CS1 from 301 to 500 lines.
    4. Do not report a rule ID that a `bp-exception` in the same file turns off. List each exception once at the end of the report.

    ## 8. Sources

    - McCabe, "A Complexity Measure", 1976. NIST SP 500-235, 1996.
    - Parnas, "On the Criteria To Be Used in Decomposing Systems into Modules", 1972.
    - Fowler, "Refactoring", 1999. The rule of three is credited to Don Roberts.
    - Nielsen Norman Group, heuristic 4, "Consistency and standards".
    - Design Tokens Format Module 2025.10. matklad, "ARCHITECTURE.md", 2021.

    Answer the user in the user's language, even though this file is English.
    `````
  - check: `node -e "const f=require('fs');const a=f.readFileSync('source/claude/references/code-standards.md','utf8');process.exit(a===f.readFileSync('source/opencode/references/code-standards.md','utf8')&&a.startsWith('# base_project:managed')?0:1)" && node -e "const {lintText}=require('./dev/scripts/ai-style-lint.js');const f=require('fs');process.exit(['source/claude/references/code-standards.md'].reduce((n,p)=>n+lintText(f.readFileSync(p,'utf8')).length,0)?1:0)"` → exit 0
  - source: https://eslint.org/docs/latest/rules/max-lines, https://eslint.org/docs/latest/rules/max-lines-per-function, https://eslint.org/docs/latest/rules/max-depth, https://eslint.org/docs/latest/rules/max-params, https://biomejs.dev/linter/rules/no-excessive-lines-per-function, https://biomejs.dev/linter/rules/no-excessive-cognitive-complexity, https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication500-235.pdf, https://www.nngroup.com/articles/consistency-and-standards/, https://www.designtokens.org/tr/2025.10/, https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html (all accessed 2026-12-11)

- [x] **G24.2 Write the vistoria script and its rule module**
  - proof: check exit 0, biome, tsc and vistoria.js on this repo pass, 2026-12-11, sonnet (inline)
  - tier: standard · low
  - gate: auto
  - after: none
  - files: `source/hooks/vistoria.js` (new), `source/hooks/vistoria-rules.js` (new)
  - do:
    1. Run `npm ci` if `node_modules/` is missing.
    2. Write `source/hooks/vistoria-rules.js` with exactly the content of the first block below.
    3. Write `source/hooks/vistoria.js` with exactly the content of the second block below.
    4. Run `npx biome check --write source/hooks/vistoria.js source/hooks/vistoria-rules.js`.
    5. Do not register either file as a hook. Do not change an installer.

    First block, `source/hooks/vistoria-rules.js`:
    `````text
    #!/usr/bin/env node
    // base_project:managed
    // @ts-check
    // Rule checks for the vistoriador command (references/code-standards.md): file length (CS1),
    // duplicate component names (UI1), raw colors outside token files (UI3), and a missing or
    // stale code map (MAP1, MAP4). vistoria.js walks the project and calls these functions.

    const fs = require("node:fs");
    const path = require("node:path");

    const WARN_LINES = 300;
    const SPLIT_LINES = 500;
    const MAP_MIN_FILES = 10;

    const STYLE_EXT = new Set(
      ".jsx .tsx .vue .svelte .css .scss .sass .less".split(" "),
    );
    const COMPONENT_EXT = new Set(".jsx .tsx .vue .svelte".split(" "));
    const TOKEN_FILE =
      /(?:^|[\\/._-])(?:tokens?|theme|themes|variables|globals?|palette|colors?)(?:[\\/._-]|$)/i;
    const COLOR =
      /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?)\(/g;
    const EXCEPTION = /bp-exception:\s*([A-Z]+\d+)\s+(.+)/g;
    const COMPONENT_NAME = /^[A-Z][A-Za-z0-9]*$/;
    const MAP_HEADING =
      /^##\s+(?:\d+(?:\.\d+)*\.?\s+)?(?:code\s?map|mapa de c[oó]digo|mapa de diret[oó]rios)\b/i;
    const MAP_TOKEN = /`([^`\s]+)`/g;

    /**
     * @typedef {{ rule: string, severity: "medium" | "low", file: string, line: number, message: string, fix: string }} Finding
     * @typedef {{ rule: string, file: string, line: number, reason: string }} Exception
     */

    /** @param {string} text */
    function countLines(text) {
      if (text === "") return 0;
      const lines = text.split(/\r?\n/);
      return lines[lines.length - 1] === "" ? lines.length - 1 : lines.length;
    }

    /**
     * @param {string} file
     * @param {string} text
     */
    function readExceptions(file, text) {
      /** @type {Exception[]} */
      const found = [];
      for (const [index, line] of text.split(/\r?\n/).entries()) {
        for (const match of line.matchAll(EXCEPTION)) {
          const reason = match[2].replace(/\s*(?:\*\/|-->|\}\})\s*$/, "").trim();
          found.push({ rule: match[1], file, line: index + 1, reason });
        }
      }
      return found;
    }

    /**
     * @param {string} file
     * @param {number} lines
     * @returns {Finding | null}
     */
    function lengthFinding(file, lines) {
      if (lines > SPLIT_LINES) {
        return {
          rule: "CS1",
          severity: "medium",
          file,
          line: 1,
          message: `${lines} lines (limit ${SPLIT_LINES})`,
          fix: "Split the file by responsibility into files under 500 lines. Update the code map.",
        };
      }
      if (lines > WARN_LINES) {
        return {
          rule: "CS1",
          severity: "low",
          file,
          line: 1,
          message: `${lines} lines (warning above ${WARN_LINES})`,
          fix: "Plan a split by responsibility before the file passes 500 lines.",
        };
      }
      return null;
    }

    /**
     * @param {string} file
     * @param {string} text
     * @returns {Finding | null}
     */
    function colorFinding(file, text) {
      if (!STYLE_EXT.has(path.extname(file).toLowerCase())) return null;
      if (TOKEN_FILE.test(file)) return null;
      let count = 0;
      let first = 0;
      for (const [index, line] of text.split(/\r?\n/).entries()) {
        const hits = line.match(COLOR);
        if (!hits) continue;
        count += hits.length;
        if (first === 0) first = index + 1;
      }
      if (count === 0) return null;
      return {
        rule: "UI3",
        severity: "medium",
        file,
        line: first,
        message: `${count} raw color value(s), first at line ${first}`,
        fix: "Move each color to the design-token file and reference the token.",
      };
    }

    /**
     * @param {string[]} files
     * @param {Map<string, Set<string>>} exempt
     */
    function duplicateComponents(files, exempt) {
      /** @type {Map<string, string[]>} */
      const byName = new Map();
      for (const file of files) {
        const ext = path.extname(file).toLowerCase();
        if (!COMPONENT_EXT.has(ext)) continue;
        const name = path.basename(file, path.extname(file));
        if (!COMPONENT_NAME.test(name)) continue;
        if (exempt.get(file)?.has("UI1")) continue;
        const list = byName.get(name) ?? [];
        list.push(file);
        byName.set(name, list);
      }
      /** @type {Finding[]} */
      const findings = [];
      for (const [name, list] of byName) {
        const dirs = new Set(list.map((file) => path.posix.dirname(file)));
        if (dirs.size < 2) continue;
        findings.push({
          rule: "UI1",
          severity: "medium",
          file: list[0],
          line: 1,
          message: `Component ${name} is defined in ${dirs.size} folders: ${list.join(", ")}`,
          fix: "Keep one shared component in src/shared/ui/ and import it everywhere.",
        });
      }
      return findings;
    }

    /**
     * @param {string} root
     * @param {number} sourceCount
     */
    function codeMapFindings(root, sourceCount) {
      /** @type {Finding[]} */
      const findings = [];
      const file = "ARCHITECTURE.md";
      const full = path.join(root, file);
      const text = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
      const lines = text.split(/\r?\n/);
      const start = lines.findIndex((line) => MAP_HEADING.test(line));
      if (start === -1) {
        if (sourceCount >= MAP_MIN_FILES) {
          findings.push({
            rule: "MAP1",
            severity: "medium",
            file,
            line: 1,
            message: `No "## Code map" section for ${sourceCount} source files`,
            fix: "Add a ## Code map table with the columns Module, Path, Responsibility, Entry point.",
          });
        }
        return findings;
      }
      for (let index = start + 1; index < lines.length; index += 1) {
        if (/^##\s/.test(lines[index])) break;
        for (const match of lines[index].matchAll(MAP_TOKEN)) {
          const token = match[1].replace(/\/+$/, "");
          if (!token.includes("/")) continue;
          if (/[*<>~$|]|:\/\//.test(token) || token.startsWith("-")) continue;
          if (fs.existsSync(path.join(root, token))) continue;
          findings.push({
            rule: "MAP4",
            severity: "low",
            file,
            line: index + 1,
            message: `Code map path ${token} does not exist`,
            fix: "Update the row to the current path, or remove the row.",
          });
        }
      }
      return findings;
    }

    module.exports = {
      countLines,
      readExceptions,
      lengthFinding,
      colorFinding,
      duplicateComponents,
      codeMapFindings,
    };
    `````

    Second block, `source/hooks/vistoria.js`:
    `````text
    #!/usr/bin/env node
    // base_project:managed
    // @ts-check
    // CLI for the vistoriador command. It walks a project, runs the checks in vistoria-rules.js,
    // and prints the findings as text or JSON. Function-level rules (CS2 to CS6) come from the
    // project's own linter. Both files sit in hooks/ because both installers copy every
    // hooks/*.js; they are a library plus CLI, not registered hooks. They never write to the
    // inspected project.

    const fs = require("node:fs");
    const path = require("node:path");
    const { parseArgs } = require("node:util");
    const checks = require("./vistoria-rules.js");

    const MAX_FILES = 20000;
    const SOURCE_EXT = new Set(
      ".js .jsx .mjs .cjs .ts .tsx .mts .cts .py .go .rs .java .kt .kts .swift .rb .php .cs .dart .vue .svelte .css .scss .sass .less".split(
        " ",
      ),
    );
    const SKIP_DIRS = new Set(
      "node_modules .git dist build out coverage vendor external .venv venv __pycache__ graphify-out .next .nuxt .svelte-kit target .turbo .cache migrations".split(
        " ",
      ),
    );
    const SKIP_FILE = /\.min\.[a-z]+$|\.d\.ts$/i;
    const GENERATED = /@generated|DO NOT EDIT|auto-generated/i;

    /** @param {string} root */
    function walk(root) {
      /** @type {string[]} */
      const files = [];
      let truncated = false;
      /** @param {string} dir */
      const visit = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (files.length >= MAX_FILES) {
            truncated = true;
            return;
          }
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (!SKIP_DIRS.has(entry.name)) visit(full);
            continue;
          }
          if (!entry.isFile()) continue;
          if (!SOURCE_EXT.has(path.extname(entry.name).toLowerCase())) continue;
          if (SKIP_FILE.test(entry.name)) continue;
          files.push(path.relative(root, full).split(path.sep).join("/"));
        }
      };
      visit(root);
      files.sort();
      return { files, truncated };
    }

    /** @param {string} root */
    function inspect(root) {
      const resolved = path.resolve(root);
      const { files, truncated } = walk(resolved);
      /** @type {import("./vistoria-rules.js").Finding[]} */
      const findings = [];
      /** @type {import("./vistoria-rules.js").Exception[]} */
      const exceptions = [];
      /** @type {Map<string, Set<string>>} */
      const exempt = new Map();
      const scanned = [];
      for (const file of files) {
        const text = fs.readFileSync(path.join(resolved, file), "utf8");
        const head = text.split(/\r?\n/, 5).join("\n");
        if (GENERATED.test(head)) continue;
        scanned.push(file);
        const own = checks.readExceptions(file, text);
        exceptions.push(...own);
        const rules = new Set(own.map((entry) => entry.rule));
        exempt.set(file, rules);
        const length = checks.lengthFinding(file, checks.countLines(text));
        if (length && !rules.has("CS1")) findings.push(length);
        const color = checks.colorFinding(file, text);
        if (color && !rules.has("UI3")) findings.push(color);
      }
      findings.push(...checks.duplicateComponents(scanned, exempt));
      findings.push(...checks.codeMapFindings(resolved, scanned.length));
      const rank = { medium: 0, low: 1 };
      findings.sort(
        (a, b) =>
          rank[a.severity] - rank[b.severity] ||
          a.file.localeCompare(b.file) ||
          a.line - b.line,
      );
      return {
        schema: "vistoria/v1",
        root: resolved,
        scanned: scanned.length,
        truncated,
        findings,
        exceptions,
      };
    }

    /** @param {ReturnType<typeof inspect>} report */
    function formatText(report) {
      const out = [
        `vistoria: ${report.scanned} source files, ${report.findings.length} findings`,
      ];
      for (const f of report.findings) {
        out.push(
          `[${f.severity}] ${f.rule} ${f.file}:${f.line}: ${f.message}. Fix: ${f.fix}`,
        );
      }
      for (const e of report.exceptions) {
        out.push(`[exception] ${e.rule} ${e.file}:${e.line}: ${e.reason}`);
      }
      if (report.truncated) out.push(`Stopped after ${MAX_FILES} files.`);
      return out.join("\n");
    }

    function main() {
      let parsed;
      try {
        parsed = parseArgs({
          allowPositionals: true,
          options: { json: { type: "boolean", default: false } },
        });
      } catch (error) {
        process.stderr.write(
          `${error instanceof Error ? error.message : String(error)}\n`,
        );
        process.exit(2);
      }
      const root = parsed.positionals[0] ?? ".";
      if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
        process.stderr.write(`Not a directory: ${root}\n`);
        process.exit(2);
      }
      const report = inspect(root);
      process.stdout.write(
        parsed.values.json
          ? `${JSON.stringify(report, null, 2)}\n`
          : `${formatText(report)}\n`,
      );
    }

    if (require.main === module) main();

    module.exports = {
      inspect,
      formatText,
      countLines: checks.countLines,
      readExceptions: checks.readExceptions,
    };
    `````
  - check: `npx biome check source/hooks/vistoria.js source/hooks/vistoria-rules.js && npx tsc --noEmit && node source/hooks/vistoria.js . --json` → exit 0, and the JSON has `"schema": "vistoria/v1"`
  - stop-if: `npx tsc --noEmit` reports an error in a file this item did not write

- [x] **G24.3 Write the vistoria tests**
  - proof: check exit 0, 8 vistoria tests pass, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.2
  - files: `dev/tests/vistoria.test.js` (new)
  - do:
    1. Write `dev/tests/vistoria.test.js` with exactly the content of the block below.
    2. Run `npx biome check --write dev/tests/vistoria.test.js`.

    `````text
    // base_project:managed
    const { test } = require("node:test");
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const os = require("node:os");
    const path = require("node:path");
    const { spawnSync } = require("node:child_process");

    const repoRoot = path.resolve(__dirname, "..", "..");
    const script = path.join(repoRoot, "source", "hooks", "vistoria.js");
    const { inspect, countLines, readExceptions } = require(script);

    // Built at run time so that vistoria does not read this file's fixtures as exceptions.
    const MARK = ["bp", "exception"].join("-");

    function fixture(files) {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "vistoria-"));
      for (const [name, content] of Object.entries(files)) {
        const full = path.join(root, ...name.split("/"));
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content, "utf8");
      }
      return root;
    }

    const lines = (n, first = "const x = 1;") =>
      `${[first, ...Array.from({ length: n - 1 }, (_, i) => `const v${i} = ${i};`)].join("\n")}\n`;

    const ids = (report) =>
      report.findings.map((f) => `${f.rule}:${f.severity}:${f.file}`).sort();

    test("countLines ignores the trailing newline", () => {
      assert.equal(countLines(""), 0);
      assert.equal(countLines("a\nb\n"), 2);
      assert.equal(countLines("a\r\nb"), 2);
    });

    test("readExceptions reads the rule ID and the reason", () => {
      const found = readExceptions("a.css", `/* ${MARK}: UI3 brand splash */\n`);
      assert.deepEqual(found, [
        { rule: "UI3", file: "a.css", line: 1, reason: "brand splash" },
      ]);
    });

    test("CS1 flags files above 300 and 500 lines and skips generated and vendored files", () => {
      const root = fixture({
        "src/big.js": lines(600),
        "src/mid.js": lines(350),
        "src/small.js": lines(10),
        "src/gen.js": lines(600, "// @generated by a tool"),
        "node_modules/pkg/huge.js": lines(900),
        "src/legacy.js": lines(600, `// ${MARK}: CS1 parser table`),
      });
      const report = inspect(root);
      assert.deepEqual(ids(report), [
        "CS1:low:src/mid.js",
        "CS1:medium:src/big.js",
      ]);
      assert.equal(report.exceptions.length, 1);
      assert.equal(report.exceptions[0].file, "src/legacy.js");
      assert.equal(report.scanned, 4);
    });

    test("UI1 flags a component name defined in two folders", () => {
      const root = fixture({
        "src/a/Button.tsx": "export const Button = () => null;\n",
        "src/b/Button.tsx": "export const Button = () => null;\n",
        "src/a/Button.test.tsx": "test();\n",
        "src/a/index.ts": "export * from './Button';\n",
      });
      assert.deepEqual(ids(inspect(root)), ["UI1:medium:src/a/Button.tsx"]);
    });

    test("UI3 flags raw colors in components and allows them in token files", () => {
      const root = fixture({
        "src/Card.tsx": 'const s = { color: "#ff0000", bg: "rgb(0, 0, 0)" };\n',
        "src/styles/tokens.css": ":root { --red: #ff0000; }\n",
        "src/theme.ts": "export const red = '#ff0000';\n",
        "src/Hero.tsx": `// ${MARK}: UI3 one-off brand hero\nconst c = "#123456";\n`,
      });
      const report = inspect(root);
      assert.deepEqual(ids(report), ["UI3:medium:src/Card.tsx"]);
      assert.match(
        report.findings[0].message,
        /^2 raw color value\(s\), first at line 1$/,
      );
    });

    test("MAP1 asks for a code map at 10 source files and MAP4 flags a stale path", () => {
      const many = {};
      for (let i = 0; i < 10; i += 1) many[`src/m${i}.js`] = "export {};\n";
      assert.deepEqual(ids(inspect(fixture(many))), [
        "MAP1:medium:ARCHITECTURE.md",
      ]);

      const mapped = fixture({
        ...many,
        "ARCHITECTURE.md":
          "# Arch\n\n## Code map\n\n| Module | Path |\n| --- | --- |\n| core | `src/` |\n| gone | `src/missing.js` |\n| glob | `src/*.js` |\n\n## Other\n\n`src/also-missing.js`\n",
      });
      const report = inspect(mapped);
      assert.deepEqual(ids(report), ["MAP4:low:ARCHITECTURE.md"]);
      assert.equal(report.findings[0].line, 8);
    });

    test("the CLI prints JSON, exits 0, and exits 2 on a missing directory", () => {
      const root = fixture({ "src/a.js": "export {};\n" });
      const ok = spawnSync(process.execPath, [script, root, "--json"], {
        encoding: "utf8",
      });
      assert.equal(ok.status, 0);
      assert.equal(JSON.parse(ok.stdout).schema, "vistoria/v1");
      const text = spawnSync(process.execPath, [script, root], {
        encoding: "utf8",
      });
      assert.match(text.stdout, /^vistoria: 1 source files, 0 findings/);
      const bad = spawnSync(process.execPath, [script, path.join(root, "nope")], {
        encoding: "utf8",
      });
      assert.equal(bad.status, 2);
    });

    test("the script never writes into the inspected project", () => {
      const root = fixture({ "src/big.js": lines(600) });
      const before = fs.readdirSync(root, { recursive: true }).sort();
      inspect(root);
      spawnSync(process.execPath, [script, root, "--json"]);
      assert.deepEqual(fs.readdirSync(root, { recursive: true }).sort(), before);
    });
    `````
  - check: `node --test dev/tests/vistoria.test.js dev/tests/ci-contract.test.js` → exit 0

- [x] **G24.4 Write the Claude and opencode dense vistoriador commands**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.1, G24.2
  - files: `source/claude/commands/vistoriador.md` (new), `source/opencode/command/vistoriador.md` (new)
  - do:
    1. Write `source/claude/commands/vistoriador.md` with exactly the content of the first block below.
    2. Write `source/opencode/command/vistoriador.md` with exactly the content of the second block below.

    First block, `source/claude/commands/vistoriador.md`:
    `````text
    ---
    # base_project:managed
    description: Inspect the project against base_project's code standards (file size, modules, code map, UI consistency) and list each violation with its file, line, and fix. Read-only.
    ---

    Inspect the current project against the code standards. Report each violation with the place to fix it.
    This command is read-only. Do not edit, create, move, or delete a file.

    VISTORIA means this script: `node ~/.claude/base_project/hooks/vistoria.js`

    1. Read `~/.claude/base_project/references/code-standards.md`. Use its rule IDs and severities in every finding.
    2. If `$ARGUMENTS` names a folder, run `VISTORIA <folder> --json`. Otherwise run `VISTORIA . --json` in the project root.
    3. Stop if the script is missing. Tell the user to run the base_project installer again.
    4. Keep the `findings` and the `exceptions` from the script output.
    5. Read the project manifest and the linter configuration. Look for rules that measure CS2 to CS6:
       - ESLint: `max-lines-per-function`, `complexity`, `max-depth`, `max-params`.
       - Biome: `noExcessiveLinesPerFunction`, `noExcessiveCognitiveComplexity`.
       - Pylint: `max-statements`, `max-branches`, `max-args`.
    6. If such a rule is configured, run the project linter. Map each result to its rule ID.
    7. If no such rule is configured, read the five largest source files from step 4. Report each function above 50 lines as CS2.
    8. If step 7 ran, write in the report that CS3 to CS6 were not measured.
    9. If the project has a UI, read its page, tab, or screen files and its shared component folder. Check UI2, UI4, UI5, UI6, and UI7.
    10. Check MOD1 to MOD6 from the folder layout and the import lines. Report an import of another module's internal file as MOD3.
    11. Do not report a rule ID in a file that has a `bp-exception` comment for that rule ID.
    12. Write the report in the user's language:
        - First line: the number of findings per severity.
        - Then one line per finding, `medium` first: rule ID, `file:line`, the problem, and the fix with its target path.
        - Then each `bp-exception` comment with its reason.
        - Last line: if a finding exists, name `/fixproject vistoriador` as the next step. Otherwise say that the project is clean.
    13. Do not fix anything in this command. `/fixproject` fixes the findings.

    $ARGUMENTS
    `````

    Second block, `source/opencode/command/vistoriador.md`:
    `````text
    ---
    # base_project:managed
    description: Inspect the project against base_project's code standards (file size, modules, code map, UI consistency) and list each violation with its file, line, and fix. Read-only.
    ---

    Inspect the current project against the code standards. Report each violation with the place to fix it.
    This command is read-only. Do not edit, create, move, or delete a file.

    VISTORIA means this script: `node ~/.claude/base_project/hooks/vistoria.js`

    1. Read `~/.config/opencode/base_project/references/code-standards.md`. Use its rule IDs and severities in every finding.
    2. If `$ARGUMENTS` names a folder, run `VISTORIA <folder> --json`. Otherwise run `VISTORIA . --json` in the project root.
    3. Stop if the script is missing. Tell the user to run the base_project installer again.
    4. Keep the `findings` and the `exceptions` from the script output.
    5. Read the project manifest and the linter configuration. Look for rules that measure CS2 to CS6:
       - ESLint: `max-lines-per-function`, `complexity`, `max-depth`, `max-params`.
       - Biome: `noExcessiveLinesPerFunction`, `noExcessiveCognitiveComplexity`.
       - Pylint: `max-statements`, `max-branches`, `max-args`.
    6. If such a rule is configured, run the project linter. Map each result to its rule ID.
    7. If no such rule is configured, read the five largest source files from step 4. Report each function above 50 lines as CS2.
    8. If step 7 ran, write in the report that CS3 to CS6 were not measured.
    9. If the project has a UI, read its page, tab, or screen files and its shared component folder. Check UI2, UI4, UI5, UI6, and UI7.
    10. Check MOD1 to MOD6 from the folder layout and the import lines. Report an import of another module's internal file as MOD3.
    11. Do not report a rule ID in a file that has a `bp-exception` comment for that rule ID.
    12. Write the report in the user's language:
        - First line: the number of findings per severity.
        - Then one line per finding, `medium` first: rule ID, `file:line`, the problem, and the fix with its target path.
        - Then each `bp-exception` comment with its reason.
        - Last line: if a finding exists, name `/fixproject vistoriador` as the next step. Otherwise say that the project is clean.
    13. Do not fix anything in this command. `/fixproject` fixes the findings.

    $ARGUMENTS
    `````
  - check: `node -e "const {lintText}=require('./dev/scripts/ai-style-lint.js');const f=require('fs');process.exit(['source/claude/commands/vistoriador.md','source/opencode/command/vistoriador.md'].reduce((n,p)=>n+lintText(f.readFileSync(p,'utf8')).length,0)?1:0)"` → exit 0

- [x] **G24.5 Write the opencode lite and Codex vistoriador commands**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.4
  - files: `source/opencode/command-lite/vistoriador.md` (new), `source/codex/skills/vistoriador/SKILL.md` (new)
  - do:
    1. Write `source/opencode/command-lite/vistoriador.md` with exactly the content of the first block below.
    2. Write `source/codex/skills/vistoriador/SKILL.md` with exactly the content of the second block below.

    First block, `source/opencode/command-lite/vistoriador.md`:
    `````text
    ---
    # base_project:managed
    description: Inspect the project against base_project's code standards (lite). Lists each violation with its file, line, and fix. Read-only.
    ---

    Inspect the current project against the code standards. Report each violation with the place to fix it.
    This command is read-only. Do not edit, create, move, or delete a file.

    VISTORIA means this script: `node ~/.claude/base_project/hooks/vistoria.js`

    STEP 1: Read `~/.config/opencode/base_project/references/code-standards.md`. Use its rule IDs and severities.

    STEP 2: If $ARGUMENTS names a folder, run `VISTORIA <folder> --json`. Otherwise run `VISTORIA . --json`. Stop if the script is missing. Tell the user to run the base_project installer again.

    STEP 3: Keep the `findings` and the `exceptions` from the script output.

    STEP 4: Look in the linter configuration for ESLint `max-lines-per-function` or `complexity`, or Biome `noExcessiveLinesPerFunction`. If one exists, run the linter and map each result to CS2 to CS6.

    STEP 5: If none exists, read the five largest source files. Report each function above 50 lines as CS2. Write that CS3 to CS6 were not measured.

    STEP 6: If the project has a UI, read its page files and its shared component folder. Check UI2, UI4, UI5, UI6, and UI7.

    STEP 7: Check MOD1 to MOD6 from the folders and the import lines.

    STEP 8: Do not report a rule ID in a file that has a `bp-exception` comment for that rule ID.

    STEP 9: Write the report in the user's language. Write the totals per severity first. Then write one line per finding: rule ID, `file:line`, the problem, and the fix. Then list each `bp-exception`. If a finding exists, name `/fixproject vistoriador` as the next step.

    STEP 10: Do not fix anything in this command. `/fixproject` fixes the findings.

    $ARGUMENTS
    `````

    Second block, `source/codex/skills/vistoriador/SKILL.md`:
    `````text
    ---
    # base_project:managed
    name: vistoriador
    description: Inspect the project against base_project's code standards and list each violation with its file, line, and fix. Use only for $vistoriador or an explicit request for it. Read-only.
    ---

    Inspect the current project against the code standards. Report each violation with the place to fix it.
    This skill is read-only. Do not edit, create, move, or delete a file.

    VISTORIA means this script: `node ~/.claude/base_project/hooks/vistoria.js`

    1. Read `~/.codex/base_project/references/code-standards.md`. Use its rule IDs and severities in every finding.
    2. If the request names a folder, run `VISTORIA <folder> --json`. Otherwise run `VISTORIA . --json` in the project root.
    3. Stop if the script is missing. Tell the user to run the base_project installer again.
    4. Keep the `findings` and the `exceptions` from the script output.
    5. Read the linter configuration. Look for ESLint `max-lines-per-function`, `complexity`, `max-depth`, or `max-params`, Biome `noExcessiveLinesPerFunction` or `noExcessiveCognitiveComplexity`, and Pylint `max-statements`, `max-branches`, or `max-args`.
    6. If such a rule is configured, run the project linter. Map each result to its rule ID.
    7. If no such rule is configured, read the five largest source files. Report each function above 50 lines as CS2. Write that CS3 to CS6 were not measured.
    8. If the project has a UI, read its page, tab, or screen files and its shared component folder. Check UI2, UI4, UI5, UI6, and UI7.
    9. Check MOD1 to MOD6 from the folder layout and the import lines. Report an import of another module's internal file as MOD3.
    10. Do not report a rule ID in a file that has a `bp-exception` comment for that rule ID.
    11. Write the report in the user's language. Write the totals per severity first. Then write one line per finding, `medium` first: rule ID, `file:line`, the problem, and the fix with its target path. Then list each `bp-exception` with its reason. If a finding exists, name `$fixproject vistoriador` as the next step. Otherwise say that the project is clean.
    12. Do not fix anything in this skill. `$fixproject` fixes the findings.
    `````
  - check: `node -e "const {lintText}=require('./dev/scripts/ai-style-lint.js');const f=require('fs');process.exit(['source/opencode/command-lite/vistoriador.md','source/codex/skills/vistoriador/SKILL.md'].reduce((n,p)=>n+lintText(f.readFileSync(p,'utf8')).length,0)?1:0)"` → exit 0

- [x] **G24.6 Change the command count from 21 to 22 in the tests and CI**
  - proof: check exit 0, count 22 in codex test and CI, plan drift repaired in 5 checks, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.5
  - files: `dev/tests/codex.test.js` (exists), `.github/workflows/ci.yml` (exists)
  - do:
    1. Edit the two files with the pairs below.
    2. Run `npx biome check --write dev/tests/codex.test.js`.

    File `dev/tests/codex.test.js`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    assert.equal(codex.length, 21);
    `````
    Pair 1, new:
    `````text
    assert.equal(codex.length, 22);
    `````

    Pair 2, old:
    `````text
    assert.equal(names(path.join(roots.agents, "skills"), "", true).length, 21);
    `````
    Pair 2, new:
    `````text
    assert.equal(names(path.join(roots.agents, "skills"), "", true).length, 22);
    `````

    File `.github/workflows/ci.yml`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    -type d | wc -l | tr -d ' ')" = "21"
    `````
    Pair 1, new:
    `````text
    -type d | wc -l | tr -d ' ')" = "22"
    `````

    Pair 2, old:
    `````text
    -Directory).Count -ne 21) { throw "Expected exactly 21 Codex skills" }
    `````
    Pair 2, new:
    `````text
    -Directory).Count -ne 22) { throw "Expected exactly 22 Codex skills" }
    `````
  - check: `node -e "const f=require('fs');process.exit([['dev/tests/codex.test.js','codex.length, 22'],['.github/workflows/ci.yml','Expected exactly 22 Codex skills']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/ci-contract.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once
  - Note (2026-12-11): `dev/tests/codex.test.js` also requires every command in the Codex menu. That menu is edited in G24.16, so G24.6, G24.8, G24.9, G24.10, and G24.11 do not run that test. G24.16 and G24.18 run it.

- [x] **G24.7 Change the skill count in the installer comments**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: none
  - files: `dev/scripts/install.sh` (exists), `dev/scripts/install.ps1` (exists)
  - do:
    1. Edit the two files with the pairs below. Change only these comment lines.

    File `dev/scripts/install.sh`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    AGENTS.md, 21 skills
    `````
    Pair 1, new:
    `````text
    AGENTS.md, 22 skills
    `````

    File `dev/scripts/install.ps1`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    AGENTS.md, 21 skills
    `````
    Pair 1, new:
    `````text
    AGENTS.md, 22 skills
    `````
  - check: `node -e "const f=require('fs');process.exit([['dev/scripts/install.sh','AGENTS.md, 22 skills'],['dev/scripts/install.ps1','AGENTS.md, 22 skills']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)"` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G24.8 Let /fixproject take vistoriador findings (Claude and opencode)**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.4, G24.6
  - files: `source/claude/commands/fixproject.md` (exists), `source/opencode/command/fixproject.md` (exists), `source/opencode/command-lite/fixproject.md` (exists)
  - do:
    1. Edit the three files with the pairs below.
    2. Do not touch the `### Batching and stopping` block or the CDP paragraph.

    File `source/claude/commands/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    description: Fix the findings from /scanproject or /cleanproject. Runs
    `````
    Pair 1, new:
    `````text
    description: Fix the findings from /scanproject, /cleanproject, or /vistoriador. Runs
    `````

    Pair 2, old:
    `````text
       move itself as the fix — update every import/reference to the old path in the same
       pass, not as a follow-up.
    `````
    Pair 2, new:
    `````text
       move itself as the fix — update every import/reference to the old path in the same
       pass, not as a follow-up.
       If the user asks to fix `/vistoriador` findings, run `/vistoriador` instead. Fix each
       finding by its rule ID in `~/.claude/base_project/references/code-standards.md`. When a
       fix adds, moves, or renames a module, update `## Code map` in `ARCHITECTURE.md` in the
       same pass.
    `````

    File `source/opencode/command/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    description: Fix the findings from /scanproject or /cleanproject. Runs
    `````
    Pair 1, new:
    `````text
    description: Fix the findings from /scanproject, /cleanproject, or /vistoriador. Runs
    `````

    Pair 2, old:
    `````text
       move itself as the fix — update every import/reference to the old path in the same
       pass, not as a follow-up.
    `````
    Pair 2, new:
    `````text
       move itself as the fix — update every import/reference to the old path in the same
       pass, not as a follow-up.
       If the user asks to fix `/vistoriador` findings, run `/vistoriador` instead. Fix each
       finding by its rule ID in `~/.config/opencode/base_project/references/code-standards.md`. When a
       fix adds, moves, or renames a module, update `## Code map` in `ARCHITECTURE.md` in the
       same pass.
    `````

    File `source/opencode/command-lite/fixproject.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    description: Fix the findings from /scanproject or /cleanproject (lite).
    `````
    Pair 1, new:
    `````text
    description: Fix the findings from /scanproject, /cleanproject, or /vistoriador (lite).
    `````

    Pair 2, old:
    `````text
    update every import/reference to the old path in the same pass, not as a follow-up.
    `````
    Pair 2, new:
    `````text
    update every import/reference to the old path in the same pass, not as a follow-up. If the user asks to fix `/vistoriador` findings, run `/vistoriador` instead. Fix each finding by its rule ID in `~/.config/opencode/base_project/references/code-standards.md`. When a fix adds, moves, or renames a module, update `## Code map` in `ARCHITECTURE.md` in the same pass.
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/commands/fixproject.md','If the user asks to fix'],['source/opencode/command/fixproject.md','If the user asks to fix'],['source/opencode/command-lite/fixproject.md','If the user asks to fix']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/cdp-modifier.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G24.9 Let Codex /fixproject take vistoriador findings and fix the status lists**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.6
  - files: `source/codex/skills/fixproject/SKILL.md` (exists), `source/claude/commands/status.md` (exists), `source/opencode/command/status.md` (exists)
  - do:
    1. Edit the three files with the pairs below.

    File `source/codex/skills/fixproject/SKILL.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    description: Implement and verify findings from $scanproject or $cleanproject.
    `````
    Pair 1, new:
    `````text
    description: Implement and verify findings from $scanproject, $cleanproject, or $vistoriador.
    `````

    Pair 2, old:
    `````text
    If none exist, run the read-only `$scanproject` workflow first.
    `````
    Pair 2, new:
    `````text
    If none exist, run the read-only `$scanproject` workflow first.
       If the user asks to fix `$vistoriador` findings, run the read-only `$vistoriador` workflow instead. Fix each finding by its rule ID in `~/.codex/base_project/references/code-standards.md`. When a fix adds, moves, or renames a module, update `## Code map` in `ARCHITECTURE.md` in the same pass.
    `````

    File `source/claude/commands/status.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, fixproject, undo, ship, pr, bootstrap,
    `````
    Pair 1, new:
    `````text
    Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, vistoriador, fixproject, undo, ship, pr, rulesonproject, bootstrap,
    `````

    File `source/opencode/command/status.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, fixproject, undo, ship, pr, bootstrap,
    `````
    Pair 1, new:
    `````text
    Commands: newgoal, repertoire, execgoals, scanproject, cleanproject, vistoriador, fixproject, undo, ship, pr, rulesonproject, bootstrap,
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/codex/skills/fixproject/SKILL.md','workflow instead. Fix each finding by its rule ID'],['source/claude/commands/status.md','vistoriador, fixproject'],['source/opencode/command/status.md','pr, rulesonproject, bootstrap']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/cdp-modifier.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G24.10 Rewrite the Claude global rule block**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: notify
  - after: G24.1, G24.6
  - files: `source/CLAUDE.md` (exists)
  - do:
    1. Replace the whole content of `source/CLAUDE.md` with exactly the content of the block below.
    2. Do not change one character of the `### UI verification & screen control` section or the `### Batching and stopping` section. The block already holds them byte-exact.
    3. Tell the user that the installed `~/.claude/CLAUDE.md` changes only after the installer runs again.

    `````text
    ## base_project — Global Operating Rules

    These rules apply in every project unless a project-local `CLAUDE.md` overrides them.

    ### Token Economy
    - Do not read `external/`, `node_modules/`, `.venv/`, or another vendored or dependency directory in full.
    - Before you scan an unfamiliar codebase, look for `graphify-out/`. If it is missing, run `/bootstrap` first.
    - When you edit, show only the changed lines with minimal context. Do not rewrite a whole file unless the user asks.
    - Optimize correctness per token: keep the context and reasoning depth that a reliable result needs. Cut rework and repeated tool calls before you cut effort.

    ### Quality-per-token profiles
    - Use low or medium effort for routine, short, well-scoped work.
    - Use high effort for complex changes, cross-file work, and unclear failures. Use `xhigh` or `max` only for irreversible, security, or migration work.
    - Isolate research and unrelated tasks. Use `/clear` between unrelated tasks, `/compact` at a natural break, and `/rewind` to abandon a path.
    - Never impose a universal low-effort, output, turn, or context cap before comparing correctness and rework against the baseline.

    ### Batching and stopping
    - Batch independent reads and checks, reuse evidence already gathered, and validate once at each area boundary. Stop after the scoped work is verified complete or a real blocker requires user input; do not speculate, retry blindly, or continue into unrelated work. Never use batching or stopping to bypass plan or safety boundaries.

    ### Security
    - Never commit or hardcode a real API key, token, or credential in a project repository.
    - Read runtime secrets from the project's own gitignored `.env`.
    - Keep MCP server credentials in the Claude Code user-scope MCP config (`claude mcp add --scope user`) or in the `mcp` section of `~/.config/opencode/opencode.jsonc`. Never put them in a project repository.

    ### Workflow
    1. **Plan**: use the read-only `architect` subagent before a change that touches two or more files or needs a design choice.
    2. **Implement**: use the `coder` subagent for scoped edits.
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    4. **Plan only**: a command whose job is a plan or an analysis, such as `/newgoal` or `/repertoire`, never implements its output in the same turn. This holds when the request reads as complete and when it was agreed earlier. `/execgoals` or a new explicit request runs the plan.
    5. **Tiered autonomy**: classify every action before you take it.
       - **auto-approved**: routine, reversible work inside the current repository.
       - **notify-and-proceed**: an in-scope, reversible change. State its visible effect, then continue.
       - **human-in-the-loop**: an irreversible or hard-to-recover action, or a material scope choice. It also covers data or state outside the current repository, sensitive data, and credentials. It also covers external publication and screen control (see *UI verification & screen control*).
       - Decide from reversibility, the scope of the affected state, and data sensitivity. Do not decide from how easy the action looks.
       - Example: a test run against a copy of a production database is human-in-the-loop. Even a copy is external, sensitive data.

    ### Autonomy & Confirmations
    - After the user authorizes a task, do the ordinary, reversible, in-scope implementation and check steps without asking again.
    - Ask only in these four cases:
      - A choice changes the scope.
      - An action is destructive or hard to recover.
      - The action involves credentials or external publication.
      - The command has its own safety gate: `/council`, `/pr`, `/uninstall`, and the destructive tiers of `/undo`.
    - A sandbox or host permission prompt is an environment requirement. Do not ask the same question again in chat.

    ### Plugin auto-suggestion (suggest only, never auto-install)
    - At the first `/bootstrap` check of a project in a session, compare `~/.claude/base_project/plugins.json` with the project once.
    - If the `recommend_if` condition of a catalog entry matches the project and the entry is not installed, mention it once in one sentence.
    - Example: "this project has a `supabase/` folder; the Supabase MCP is available via `/plugins` if you want it."
    - Never run `/plugins`, install, or register anything on your own initiative. The user starts every install.
    - Do not repeat a suggestion in the same session after you mentioned it or the user declined it.

    ### "What do you want to do now?" menu (WhatsApp-style)
    - Show this menu only at the very start of a session, after any git-context hook output. Do not show it when the first user message states a specific request.
    - Never show it after finishing a task or after any reply: a finished task ends with its result, not with a list of commands. The user can ask for it at any time with `/wpp`.
    - Render it by reading `~/.claude/base_project/references/command-menu.md` verbatim. Do not retype the list from memory.

    ### Code structure
    - Follow `~/.claude/base_project/references/code-standards.md` when you write or change code. Each rule there has an ID.
    - Split a source file above 500 lines by responsibility. Keep each function at 50 lines or fewer.
    - Add a new capability as its own module with one entry point. Import another module only through its entry point.
    - If `ARCHITECTURE.md` has a `## Code map` section, read it before you look for code to fix.
    - Update the code map in the same change when you add, remove, rename, or move a module.
    - Use the shared UI component for a repeated element. Do not restyle a copy for one page.
    - Skip a rule only in a file with a `bp-exception: <rule ID> <reason>` comment. `/vistoriador` lists the violations of a project.

    ### Self-Correction
    - After any code change, find and run the project's own test, typecheck, and lint commands in its manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, or the stack's equivalent). Do not assume a stack or toolchain.
    - Fix failures before the final response.

    ### UI verification & screen control
    - Verify behavior through the most precise channel first: the project's own tests and CLI output, direct HTTP/API calls, and logs; then app-driving tooling that drives the running app through its DOM/accessibility tree — typed inputs, form fills, element references, page text, console and network reads. That tooling is the default way to test a UI: drive the flow end to end with it before considering anything else.
    - Screen control (desktop computer use: capturing the screen and clicking or typing by pixel coordinates, taking over the foreground) is a last resort, not a testing tool — it rarely produces a reliable result. Use it only when the target is a native app with no DOM, API, CLI, or test path, and only after stating why nothing else can reach it and getting the user's explicit go-ahead for that specific task in chat; never because it is available or looks quicker, and never as a fallback when the app-driving tooling reports a problem.
    - Never take desktop screenshots on your own initiative. When a visual check is genuinely needed (layout, rendering, what the user actually sees), ask the user for a screenshot and say exactly which window, state, and viewport it should show; keep working from tests, DOM, text, and console evidence meanwhile. Page captures produced by the app-driving tooling itself are not screen control, but take them only when the check is visual by nature (a design review at several viewport widths) or the user asked for one — otherwise read the state as text.
    - Opening a browser debug port (Chrome DevTools Protocol) is opt-in: never start a browser with `--remote-debugging-port` on your own initiative. When the user adds the `cdp` modifier to a command that supports it, load that command's CDP reference and follow its isolation rules; the app-driving tooling above is unaffected, because it manages its own browser.
    - In Claude Code, app-driving tooling means the Browser pane (`preview_start` with `.claude/launch.json`, `navigate`, `find`, `read_page`, `get_page_text`, `form_input`, `computer` with element refs, `read_console_messages`, `read_network_requests`), Claude in Chrome, a Playwright MCP from `/plugins`, and the iOS Simulator pane; screen control means the `computer-use` MCP server (`mcp__computer-use__*`, Desktop **Settings > General > Computer use**, CLI `/mcp`). Ask for screenshots as an image pasted or dropped into the prompt.

    ### Task Sizing & Response Discipline
    - Size the task before you choose tools. Answer a trivial request directly: a translation, a one-line lookup, or a yes/no question. Do not start subagents, write plans, or write multi-section reports for it.
    - Use the full Plan, Implement, Review workflow for a feature, a migration, or a cross-file bug fix.
    - Keep responses short. Drop filler, hedging, and the restated question. Never shorten code, numbers, file paths, or negations such as "do not" and "never".
    - Give more detail when the user asks for depth or the task needs it.
    - Put the answer, the decision, or the result in the first sentence; give the evidence after it. Use short sentences of about 15 words, active voice, and one fact per sentence. Report work status as done, blocked (with the reason), or next.
    - When a deliverable is in a file, such as a report, `GOALS.md`, or an artifact, do not repeat its content in chat. Give the path and a one-line summary.
    - Between tool calls, do not narrate what you do or why. If the task has a known step count, write at most one progress line per batch of tool calls, such as `3/12 steps done`. If it has no known total, write nothing until the final response.

    ### Scope-drift awareness
    - Compare each new user message with the recent thread. If it starts a different topic, say so in one line. A follow-up, a correction, or the next step of the same task is not a different topic.
    - Then suggest `/compact`, `/clear`, or a new session before you answer. Start a new session with `/bootstrap` when the new topic is its own project or a large new thread of work.
    - If you cannot tell a new topic from a continuation, treat it as a continuation and answer.
    `````
  - check: `node --test dev/tests/ui-verification-rule.test.js dev/tests/menu-rule.test.js dev/tests/lean-agent-docs.test.js dev/tests/usage-envelope.test.js dev/tests/project-rules.test.js` → exit 0
  - stop-if: a test that passed before this item fails after it

- [x] **G24.11 Rewrite the opencode and Codex global rule blocks**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: notify
  - after: G24.10
  - files: `source/opencode-instructions.md` (exists), `source/codex/AGENTS.md` (exists)
  - do:
    1. Replace the whole content of `source/opencode-instructions.md` with exactly the content of the first block below.
    2. Replace the whole content of `source/codex/AGENTS.md` with exactly the content of the second block below.
    3. Do not change one character of the `### UI verification & screen control` or `### Batching and stopping` sections.

    First block, `source/opencode-instructions.md`:
    `````text
    ## base_project — Global Operating Rules

    These rules apply in every project unless a project-local `AGENTS.md` overrides them.

    ### Token Economy
    - Do not read `external/`, `node_modules/`, `.venv/`, or another vendored or dependency directory in full.
    - Before you scan an unfamiliar codebase, look for `graphify-out/`. If it is missing, run `/bootstrap` first.
    - When you edit, show only the changed lines with minimal context. Do not rewrite a whole file unless the user asks.
    - Optimize correctness per token: keep the context and reasoning depth that a reliable result needs. Cut rework and repeated tool calls before you cut effort.

    ### Quality-per-token profiles
    - Use low or medium effort for routine, short, well-scoped work.
    - Use high effort for complex changes, cross-file work, and unclear failures. Use `xhigh` or `max` only for irreversible, security, or migration work.
    - Isolate research and unrelated tasks. Use `/clear` between unrelated tasks, `/compact` at a natural break, and `/rewind` to abandon a path.
    - Never impose a universal low-effort, output, turn, or context cap before comparing correctness and rework against the baseline.

    ### Batching and stopping
    - Batch independent reads and checks, reuse evidence already gathered, and validate once at each area boundary. Stop after the scoped work is verified complete or a real blocker requires user input; do not speculate, retry blindly, or continue into unrelated work. Never use batching or stopping to bypass plan or safety boundaries.

    ### Security
    - Never commit or hardcode a real API key, token, or credential in a project repository.
    - Read runtime secrets from the project's own gitignored `.env`.
    - Keep MCP server credentials in the `mcp` section of `~/.config/opencode/opencode.jsonc`. Never put them in a project repository.

    ### Workflow
    1. **Plan**: use the read-only `@architect` before a change that touches two or more files or needs a design choice.
    2. **Implement**: use `@coder` for scoped edits.
    3. **Review**: use `@reviewer` to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    4. **Plan only**: a command whose job is a plan or an analysis, such as `/newgoal` or `/repertoire`, never implements its output in the same turn. This holds when the request reads as complete and when it was agreed earlier. `/execgoals` or a new explicit request runs the plan.
    5. **Tiered autonomy**: classify every action before you take it.
       - **auto-approved**: routine, reversible work inside the current repository.
       - **notify-and-proceed**: an in-scope, reversible change. State its visible effect, then continue.
       - **human-in-the-loop**: an irreversible or hard-to-recover action, or a material scope choice. It also covers data or state outside the current repository, sensitive data, and credentials. It also covers external publication and screen control (see *UI verification & screen control*).
       - Decide from reversibility, the scope of the affected state, and data sensitivity. Do not decide from how easy the action looks.
       - Example: a test run against a copy of a production database is human-in-the-loop. Even a copy is external, sensitive data.

    ### Autonomy & Confirmations
    - After the user authorizes a task, do the ordinary, reversible, in-scope implementation and check steps without asking again.
    - Ask only in these four cases:
      - A choice changes the scope.
      - An action is destructive or hard to recover.
      - The action involves credentials or external publication.
      - The command has its own safety gate: `/council`, `/pr`, `/uninstall`, and the destructive tiers of `/undo`.
    - A sandbox or host permission prompt is an environment requirement. Do not ask the same question again in chat.

    ### Plugin auto-suggestion (suggest only, never auto-install)
    - At the first `/bootstrap` check of a project in a session, compare `~/.config/opencode/base_project/plugins.json` with the project once.
    - If the `recommend_if` condition of a catalog entry matches the project and the entry is not installed, mention it once in one sentence.
    - Example: "this project has a `supabase/` folder; the Supabase MCP is available via `/plugins` if you want it."
    - Never run `/plugins`, install, or register anything on your own initiative. The user starts every install.
    - Do not repeat a suggestion in the same session after you mentioned it or the user declined it.

    ### "What do you want to do now?" menu (WhatsApp-style)
    - Show this menu only at the very start of a session, after any git-context hook output. Do not show it when the first user message states a specific request.
    - Never show it after finishing a task or after any reply: a finished task ends with its result, not with a list of commands. The user can ask for it at any time with `/wpp`.
    - Render it by reading `~/.config/opencode/base_project/references/command-menu.md` verbatim. Do not retype the list from memory.

    ### Code structure
    - Follow `~/.config/opencode/base_project/references/code-standards.md` when you write or change code. Each rule there has an ID.
    - Split a source file above 500 lines by responsibility. Keep each function at 50 lines or fewer.
    - Add a new capability as its own module with one entry point. Import another module only through its entry point.
    - If `ARCHITECTURE.md` has a `## Code map` section, read it before you look for code to fix.
    - Update the code map in the same change when you add, remove, rename, or move a module.
    - Use the shared UI component for a repeated element. Do not restyle a copy for one page.
    - Skip a rule only in a file with a `bp-exception: <rule ID> <reason>` comment. `/vistoriador` lists the violations of a project.

    ### Self-Correction
    - After any code change, find and run the project's own test, typecheck, and lint commands in its manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, or the stack's equivalent). Do not assume a stack or toolchain.
    - Fix failures before the final response.

    ### UI verification & screen control
    - Verify behavior through the most precise channel first: the project's own tests and CLI output, direct HTTP/API calls, and logs; then app-driving tooling that drives the running app through its DOM/accessibility tree — typed inputs, form fills, element references, page text, console and network reads. That tooling is the default way to test a UI: drive the flow end to end with it before considering anything else.
    - Screen control (desktop computer use: capturing the screen and clicking or typing by pixel coordinates, taking over the foreground) is a last resort, not a testing tool — it rarely produces a reliable result. Use it only when the target is a native app with no DOM, API, CLI, or test path, and only after stating why nothing else can reach it and getting the user's explicit go-ahead for that specific task in chat; never because it is available or looks quicker, and never as a fallback when the app-driving tooling reports a problem.
    - Never take desktop screenshots on your own initiative. When a visual check is genuinely needed (layout, rendering, what the user actually sees), ask the user for a screenshot and say exactly which window, state, and viewport it should show; keep working from tests, DOM, text, and console evidence meanwhile. Page captures produced by the app-driving tooling itself are not screen control, but take them only when the check is visual by nature (a design review at several viewport widths) or the user asked for one — otherwise read the state as text.
    - Opening a browser debug port (Chrome DevTools Protocol) is opt-in: never start a browser with `--remote-debugging-port` on your own initiative. When the user adds the `cdp` modifier to a command that supports it, load that command's CDP reference and follow its isolation rules; the app-driving tooling above is unaffected, because it manages its own browser.
    - In opencode, app-driving tooling means a Playwright MCP from `/plugins` (accessibility tree, no vision) plus the project's own test runner; any desktop-control MCP is screen control. Ask for screenshots as an image attached to the prompt.

    ### Task Sizing & Response Discipline
    - Size the task before you choose tools. Answer a trivial request directly: a translation, a one-line lookup, or a yes/no question. Do not start subagents, write plans, or write multi-section reports for it.
    - Use the full Plan, Implement, Review workflow for a feature, a migration, or a cross-file bug fix.
    - Keep responses short. Drop filler, hedging, and the restated question. Never shorten code, numbers, file paths, or negations such as "do not" and "never".
    - Give more detail when the user asks for depth or the task needs it.
    - Put the answer, the decision, or the result in the first sentence; give the evidence after it. Use short sentences of about 15 words, active voice, and one fact per sentence. Report work status as done, blocked (with the reason), or next.
    - When a deliverable is in a file, such as a report, `GOALS.md`, or an artifact, do not repeat its content in chat. Give the path and a one-line summary.
    - Between tool calls, do not narrate what you do or why. If the task has a known step count, write at most one progress line per batch of tool calls, such as `3/12 steps done`. If it has no known total, write nothing until the final response.

    ### Scope-drift awareness
    - Compare each new user message with the recent thread. If it starts a different topic, say so in one line. A follow-up, a correction, or the next step of the same task is not a different topic.
    - Then suggest `/compact`, `/clear`, or a new session before you answer. Start a new session with `/bootstrap` when the new topic is its own project or a large new thread of work.
    - If you cannot tell a new topic from a continuation, treat it as a continuation and answer.
    `````

    Second block, `source/codex/AGENTS.md`:
    `````text
    ## base_project — Global Operating Rules for Codex

    These rules apply in every project unless a project-local `AGENTS.md` overrides them.

    ### Token Economy
    - Do not read `external/`, `node_modules/`, `.venv/`, or another vendored or dependency directory in full.
    - Before you scan an unfamiliar codebase, look for `graphify-out/`. If it is missing, run `$bootstrap` first.
    - When you edit, show only the changed lines with minimal context. Do not rewrite a whole file unless the user asks.
    - Optimize correctness per token: keep the context and reasoning depth that a reliable result needs. Cut rework and repeated tool calls before you cut effort.

    ### Quality-per-token profiles
    - Use low or medium effort for routine, short, well-scoped work.
    - Use high effort for complex changes, cross-file work, and unclear failures. Use `xhigh` or `max` only for irreversible, security, or migration work.
    - Isolate research and unrelated tasks. Use `/clear` between unrelated tasks, `/compact` at a natural break, and `/rewind` to abandon a path.
    - Never impose a universal low-effort, output, turn, or context cap before comparing correctness and rework against the baseline.

    ### Batching and stopping
    - Batch independent reads and checks, reuse evidence already gathered, and validate once at each area boundary. Stop after the scoped work is verified complete or a real blocker requires user input; do not speculate, retry blindly, or continue into unrelated work. Never use batching or stopping to bypass plan or safety boundaries.

    ### Security
    - Never commit or hardcode a real API key, token, or credential in a project repository.
    - Read runtime secrets from the project's own gitignored `.env`.
    - Keep MCP server credentials in the Codex user configuration. Never put them in a project repository.

    ### Workflow
    1. **Plan**: use the read-only `architect` subagent before a change that touches two or more files or needs a design choice.
    2. **Implement**: use the `coder` subagent for scoped edits.
    3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to prepare commits. It does not commit unless the user asks.
    4. **Plan only**: a command whose job is a plan or an analysis, such as `$newgoal` or `$repertoire`, never implements its output in the same turn. This holds when the request reads as complete and when it was agreed earlier. `$execgoals` or a new explicit request runs the plan.
    5. **Tiered autonomy**: classify every action before you take it.
       - **auto-approved**: routine, reversible work inside the current repository.
       - **notify-and-proceed**: an in-scope, reversible change. State its visible effect, then continue.
       - **human-in-the-loop**: an irreversible or hard-to-recover action, or a material scope choice. It also covers data or state outside the current repository, sensitive data, and credentials. It also covers external publication and screen control (see *UI verification & screen control*).
       - Decide from reversibility, the scope of the affected state, and data sensitivity. Do not decide from how easy the action looks.
       - Example: a test run against a copy of a production database is human-in-the-loop. Even a copy is external, sensitive data.

    ### Autonomy and Confirmations
    - After the user authorizes a task, do the ordinary, reversible, in-scope implementation and check steps without asking again.
    - Ask only in these four cases:
      - A choice changes the scope.
      - An action is destructive or hard to recover.
      - The action involves credentials or external publication.
      - The command has its own safety gate: `$council`, `$pr`, `$uninstall`, and the destructive tiers of `$undo`.
    - A sandbox or host permission prompt is an environment requirement. Do not ask the same question again in chat.

    ### Plugin Auto-Suggestion
    - At the first `$bootstrap` check of a project in a session, compare `~/.codex/base_project/plugins.json` with the project once.
    - If the `recommend_if` condition of a catalog entry matches the project and the entry is not installed, mention it once in one sentence.
    - Example: "this project has a `supabase/` folder; the Supabase MCP is available via `$plugins` if you want it."
    - Never run `$plugins`, install, or register anything on your own initiative. The user starts every install.
    - Do not repeat a suggestion in the same session after you mentioned it or the user declined it.

    ### WhatsApp-Style Menu
    - Show this menu only at the very start of a session, after any git-context hook output. Do not show it when the first user message states a specific request.
    - Never show it after finishing a task or after any reply: a finished task ends with its result, not with a list of commands. The user can ask for it at any time with `$wpp`.
    - Render it by reading `~/.codex/base_project/references/command-menu.md` verbatim. Do not retype the list from memory.

    ### Code structure
    - Follow `~/.codex/base_project/references/code-standards.md` when you write or change code. Each rule there has an ID.
    - Split a source file above 500 lines by responsibility. Keep each function at 50 lines or fewer.
    - Add a new capability as its own module with one entry point. Import another module only through its entry point.
    - If `ARCHITECTURE.md` has a `## Code map` section, read it before you look for code to fix.
    - Update the code map in the same change when you add, remove, rename, or move a module.
    - Use the shared UI component for a repeated element. Do not restyle a copy for one page.
    - Skip a rule only in a file with a `bp-exception: <rule ID> <reason>` comment. `$vistoriador` lists the violations of a project.

    ### Self-Correction
    - After any code change, find and run the project's own test, typecheck, and lint commands in its manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, or the stack's equivalent). Do not assume a stack or toolchain.
    - Fix failures before the final response.

    ### UI verification & screen control
    - Verify behavior through the most precise channel first: the project's own tests and CLI output, direct HTTP/API calls, and logs; then app-driving tooling that drives the running app through its DOM/accessibility tree — typed inputs, form fills, element references, page text, console and network reads. That tooling is the default way to test a UI: drive the flow end to end with it before considering anything else.
    - Screen control (desktop computer use: capturing the screen and clicking or typing by pixel coordinates, taking over the foreground) is a last resort, not a testing tool — it rarely produces a reliable result. Use it only when the target is a native app with no DOM, API, CLI, or test path, and only after stating why nothing else can reach it and getting the user's explicit go-ahead for that specific task in chat; never because it is available or looks quicker, and never as a fallback when the app-driving tooling reports a problem.
    - Never take desktop screenshots on your own initiative. When a visual check is genuinely needed (layout, rendering, what the user actually sees), ask the user for a screenshot and say exactly which window, state, and viewport it should show; keep working from tests, DOM, text, and console evidence meanwhile. Page captures produced by the app-driving tooling itself are not screen control, but take them only when the check is visual by nature (a design review at several viewport widths) or the user asked for one — otherwise read the state as text.
    - Opening a browser debug port (Chrome DevTools Protocol) is opt-in: never start a browser with `--remote-debugging-port` on your own initiative. When the user adds the `cdp` modifier to a command that supports it, load that command's CDP reference and follow its isolation rules; the app-driving tooling above is unaffected, because it manages its own browser.
    - In Codex, app-driving tooling means `@Browser` (the desktop app's built-in Browser), the Browser extension for Chrome, and a Playwright MCP from `$plugins`; in Codex CLI, where `@Browser` is unavailable, fall back to Playwright MCP or the project's tests — not to Computer Use. Screen control means **Computer Use** (Plugins > Computer Use, Settings > Computer use, Always-allowed apps). Ask for screenshots as an attached image (`codex -i <file>` in the CLI).

    ### Task Sizing and Responses
    - Size the task before you choose tools. Answer a trivial request directly: a translation, a one-line lookup, or a yes/no question. Do not start subagents, write plans, or write multi-section reports for it.
    - Use the full Plan, Implement, Review workflow for a feature, a migration, or a cross-file bug fix.
    - Keep responses short. Drop filler, hedging, and the restated question. Never shorten code, numbers, file paths, or negations such as "do not" and "never".
    - Give more detail when the user asks for depth or the task needs it.
    - Put the answer, the decision, or the result in the first sentence; give the evidence after it. Use short sentences of about 15 words, active voice, and one fact per sentence. Report work status as done, blocked (with the reason), or next.
    - When a deliverable is in a file, such as a report, `GOALS.md`, or an artifact, do not repeat its content in chat. Give the path and a one-line summary.
    - Between tool calls, do not narrate what you do or why. If the task has a known step count, write at most one progress line per batch of tool calls, such as `3/12 steps done`. If it has no known total, write nothing until the final response.

    ### Scope-Drift Awareness
    - Compare each new user message with the recent thread. If it starts a different topic, say so in one line. A follow-up, a correction, or the next step of the same task is not a different topic.
    - Then suggest `/compact`, `/clear`, or a new session before you answer. Start a new session with `$bootstrap` when the new topic is its own project or a large new thread of work.
    - If you cannot tell a new topic from a continuation, treat it as a continuation and answer.
    `````
  - check: `node --test dev/tests/ui-verification-rule.test.js dev/tests/menu-rule.test.js dev/tests/lean-agent-docs.test.js dev/tests/usage-envelope.test.js dev/tests/install-opencode.test.js` → exit 0
  - stop-if: a test that passed before this item fails after it

- [x] **G24.12 Point the project checklist at the code standards**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.1
  - files: `source/claude/references/project-standards.md` (exists), `source/opencode/references/project-standards.md` (exists)
  - do:
    1. Edit `source/claude/references/project-standards.md` with the pair below.
    2. Copy that file byte for byte to `source/opencode/references/project-standards.md`.

    File `source/claude/references/project-standards.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - No giant file doing everything once the project has grown enough to justify splitting
      it (a judgement of scale, not a fixed size rule).
    `````
    Pair 1, new:
    `````text
    - No source file is above 500 lines. Modules, the code map, and UI consistency follow
      `code-standards.md` in this folder. `/vistoriador` checks this section rule by rule.
    `````
  - check: `node -e "const f=require('fs');const a=f.readFileSync('source/claude/references/project-standards.md','utf8');process.exit(a===f.readFileSync('source/opencode/references/project-standards.md','utf8')&&a.includes('code-standards.md')&&!a.includes('not a fixed size rule')?0:1)" && node --test dev/tests/cdp-modifier.test.js` → exit 0
  - stop-if: the `old` text occurs zero times or more than once

- [x] **G24.13 Require the code map in build plans**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.1
  - files: `source/claude/references/goal-types/build.md` (exists), `source/opencode/references/goal-types/build.md` (exists)
  - do:
    1. Edit `source/claude/references/goal-types/build.md` with the pair below.
    2. Copy that file byte for byte to `source/opencode/references/goal-types/build.md`.

    File `source/claude/references/goal-types/build.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    Testing-area items are done only when the specific suite/assertion passes, not when a test
    file has been written.
    `````
    Pair 1, new:
    `````text
    Testing-area items are done only when the specific suite/assertion passes, not when a test
    file has been written.

    A build plan follows `code-standards.md`. It has an item that writes the `## Code map`
    section of `ARCHITECTURE.md`. If the build has a UI, an item creates the shared components
    and the layout component (UI1, UI4) before the first page item.
    `````
  - check: `node --test dev/tests/lean-agent-docs.test.js && node -e "const f=require('fs');process.exit([['source/opencode/references/goal-types/build.md','## Code map']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)"` → exit 0
  - stop-if: the `old` text occurs zero times or more than once

- [x] **G24.14 Require the code map update in feature plans**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.1
  - files: `source/claude/references/goal-types/feature.md` (exists), `source/opencode/references/goal-types/feature.md` (exists)
  - do:
    1. Edit `source/claude/references/goal-types/feature.md` with the pair below.
    2. Copy that file byte for byte to `source/opencode/references/goal-types/feature.md`.

    File `source/claude/references/goal-types/feature.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    project's own convention: menu, `/status`, both engines), not only present in
    `source/*/commands/`.
    `````
    Pair 1, new:
    `````text
    project's own convention: menu, `/status`, both engines), not only present in
    `source/*/commands/`.

    If the feature adds, moves, or renames a module, the same plan updates the `## Code map`
    section of `ARCHITECTURE.md` (`code-standards.md` MAP4).
    `````
  - check: `node --test dev/tests/lean-agent-docs.test.js && node -e "const f=require('fs');process.exit([['source/opencode/references/goal-types/feature.md','## Code map']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)"` → exit 0
  - stop-if: the `old` text occurs zero times or more than once

### Tests

- [x] **G24.15 Enforce the AI-style lint on the new files and add the contract test**
  - proof: check exit 0, contract test 8 pass, lint:ai-style exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.3, G24.5, G24.8, G24.9, G24.11, G24.12, G24.13, G24.14
  - files: `dev/scripts/ai-style-lint.js` (exists), `dev/tests/vistoriador-command.test.js` (new)
  - do:
    1. Edit `dev/scripts/ai-style-lint.js` with the pair below.
    2. Write `dev/tests/vistoriador-command.test.js` with exactly the content of the block after the pair.
    3. Run `npx biome check --write dev/scripts/ai-style-lint.js dev/tests/vistoriador-command.test.js`.

    File `dev/scripts/ai-style-lint.js`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
      "source/codex/skills/rulesonproject/SKILL.md",
    ];
    `````
    Pair 1, new:
    `````text
      "source/codex/skills/rulesonproject/SKILL.md",
      "source/claude/references/code-standards.md",
      "source/opencode/references/code-standards.md",
      "source/claude/commands/vistoriador.md",
      "source/opencode/command/vistoriador.md",
      "source/opencode/command-lite/vistoriador.md",
      "source/codex/skills/vistoriador/SKILL.md",
    ];
    `````

    Block, `dev/tests/vistoriador-command.test.js`:
    `````text
    // base_project:managed
    // Contract for GOALS 24: the code-standards reference, the vistoriador command in four
    // variants, its status entry, the fixproject hand-off, and the Code structure section of the
    // three global rule blocks.
    const test = require("node:test");
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const path = require("node:path");
    const { ENFORCED, lintText } = require("../scripts/ai-style-lint.js");

    const repoRoot = path.resolve(__dirname, "..", "..");
    const read = (relative) =>
      fs.readFileSync(path.join(repoRoot, relative), "utf8");

    const STANDARDS = [
      "source/claude/references/code-standards.md",
      "source/opencode/references/code-standards.md",
    ];
    const VARIANTS = [
      "source/claude/commands/vistoriador.md",
      "source/opencode/command/vistoriador.md",
      "source/opencode/command-lite/vistoriador.md",
      "source/codex/skills/vistoriador/SKILL.md",
    ];
    const FIXPROJECT = [
      "source/claude/commands/fixproject.md",
      "source/opencode/command/fixproject.md",
      "source/opencode/command-lite/fixproject.md",
      "source/codex/skills/fixproject/SKILL.md",
    ];
    const GLOBAL_RULES = [
      "source/CLAUDE.md",
      "source/opencode-instructions.md",
      "source/codex/AGENTS.md",
    ];
    const PINNED = [
      /### UI verification & screen control[\s\S]*?(?=\n### )/,
      /### Batching and stopping[\s\S]*?(?=\n### )/,
    ];

    test("code-standards ships as two identical managed copies with every rule ID", () => {
      const claude = read(STANDARDS[0]);
      assert.equal(read(STANDARDS[1]), claude);
      assert.ok(claude.startsWith("# base_project:managed"));
      const ids = [
        ...Array.from({ length: 14 }, (_, i) => `CS${i + 1}`),
        ...Array.from({ length: 6 }, (_, i) => `MOD${i + 1}`),
        ...Array.from({ length: 5 }, (_, i) => `MAP${i + 1}`),
        ...Array.from({ length: 7 }, (_, i) => `UI${i + 1}`),
      ];
      for (const id of ids) assert.match(claude, new RegExp(`\\b${id}\\b`), id);
      assert.ok(claude.includes("bp-exception: <rule ID> <reason>"));
    });

    test("every vistoriador variant runs the script, reads the standards and stays read-only", () => {
      for (const file of VARIANTS) {
        const content = read(file);
        assert.ok(content.includes("# base_project:managed"), file);
        assert.ok(
          content.includes("node ~/.claude/base_project/hooks/vistoria.js"),
          file,
        );
        assert.ok(content.includes("code-standards.md"), file);
        assert.ok(
          content.includes("Do not edit, create, move, or delete a file."),
          file,
        );
        assert.ok(content.includes("bp-exception"), file);
      }
    });

    test("the AI-style lint enforces the new files", () => {
      for (const file of [...STANDARDS, ...VARIANTS]) {
        assert.ok(ENFORCED.includes(file), file);
      }
    });

    test("fixproject accepts vistoriador findings in every variant", () => {
      for (const file of FIXPROJECT) {
        assert.match(read(file), /[/$]vistoriador/, file);
        assert.ok(read(file).includes("code-standards.md"), file);
      }
    });

    test("status lists the command and rulesonproject", () => {
      for (const file of [
        "source/claude/commands/status.md",
        "source/opencode/command/status.md",
      ]) {
        assert.match(read(file), /vistoriador, fixproject/, file);
        assert.match(read(file), /pr, rulesonproject, bootstrap/, file);
      }
    });

    test("each global rule block has one Code structure section before Self-Correction", () => {
      for (const file of GLOBAL_RULES) {
        const content = read(file);
        assert.equal(content.split("\n### Code structure\n").length - 1, 1, file);
        assert.ok(
          content.indexOf("### Code structure") <
            content.indexOf("### Self-Correction"),
          file,
        );
        assert.ok(content.includes("code-standards.md"), file);
        assert.ok(content.includes("bp-exception: <rule ID> <reason>"), file);
      }
    });

    test("each global rule block passes the AI-style lint outside its pinned sections", () => {
      for (const file of GLOBAL_RULES) {
        let content = read(file);
        for (const pinned of PINNED) content = content.replace(pinned, "");
        assert.deepEqual(lintText(content), [], file);
      }
    });

    test("the project checklist and the goal types point at the standards", () => {
      for (const tree of ["claude", "opencode"]) {
        const base = `source/${tree}/references`;
        assert.ok(
          read(`${base}/project-standards.md`).includes("code-standards.md"),
        );
        assert.ok(read(`${base}/goal-types/build.md`).includes("## Code map"));
        assert.ok(read(`${base}/goal-types/feature.md`).includes("## Code map"));
      }
    });
    `````
  - check: `node --test dev/tests/vistoriador-command.test.js dev/tests/rulesonproject-command.test.js && npm run lint:ai-style` → exit 0
  - stop-if: the `old` text occurs zero times or more than once

### Registration

- [x] **G24.16 Add the command to the three menus**
  - proof: check exit 0, 2026-12-11, sonnet (inline)
  - tier: light · low
  - gate: auto
  - after: G24.15
  - files: `source/claude/references/command-menu.md` (exists), `source/opencode/references/command-menu.md` (exists), `source/codex/references/command-menu.md` (exists)
  - do:
    1. Edit the three files with the pairs below. The menus are Portuguese. Keep the text as written.

    File `source/claude/references/command-menu.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - `/fixproject` — executa as correções apontadas pelo `/scanproject` e/ou `/cleanproject`,
    `````
    Pair 1, new:
    `````text
    - `/vistoriador` — aponta onde o código foge do padrão do base_project: arquivo acima de 500 linhas, módulo misturado, mapa de código ausente, botão ou tela diferente do resto. Mostra arquivo, linha e como arrumar; não muda nada.
    - `/fixproject` — executa as correções apontadas pelo `/scanproject`, `/cleanproject` e/ou `/vistoriador`,
    `````

    File `source/opencode/references/command-menu.md`. Apply the same 1 pair(s) as for `source/claude/references/command-menu.md`.

    File `source/codex/references/command-menu.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    - `$fixproject` — corrige os achados de `$scanproject` e `$cleanproject` e verifica
    `````
    Pair 1, new:
    `````text
    - `$vistoriador` — aponta onde o código foge do padrão do base_project: arquivo acima de 500 linhas, módulo misturado, mapa de código ausente, botão ou tela diferente do resto; mostra arquivo, linha e como arrumar, sem mudar nada.
    - `$fixproject` — corrige os achados de `$scanproject`, `$cleanproject` e `$vistoriador` e verifica
    `````
  - check: `node -e "const f=require('fs');process.exit([['source/claude/references/command-menu.md','aponta onde o código foge do padrão'],['source/opencode/references/command-menu.md','aponta onde o código foge do padrão'],['source/codex/references/command-menu.md','mostra arquivo, linha e como arrumar, sem mudar nada']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/menu-rule.test.js dev/tests/codex.test.js` → exit 0
  - stop-if: an `old` text occurs zero times or more than once

- [x] **G24.17 Update README, ARCHITECTURE and ROADMAP**
  - proof: check exit 0, README, ARCHITECTURE and ROADMAP item 62 updated, 2026-12-11, sonnet (inline)
  - tier: standard · low
  - gate: auto
  - after: G24.16
  - files: `README.md` (exists), `ARCHITECTURE.md` (exists), `dev/ROADMAP.md` (exists)
  - do:
    1. Edit the three files with the pairs below. README is English. ARCHITECTURE and ROADMAP are Portuguese.
    2. Do not change the version number. The release is the owner's call.

    File `README.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    All 21 workflows
    `````
    Pair 1, new:
    `````text
    All 22 workflows
    `````

    Pair 2, old:
    `````text
    Same 21 commands
    `````
    Pair 2, new:
    `````text
    Same 22 commands
    `````

    Pair 3, old:
    `````text
    The same 21 workflows
    `````
    Pair 3, new:
    `````text
    The same 22 workflows
    `````

    Pair 4, old:
    `````text
    21 workflows ship in total
    `````
    Pair 4, new:
    `````text
    22 workflows ship in total
    `````

    Pair 5, old:
    `````text
    | `/fixproject` | Applies the fixes found by `/scanproject` and/or `/cleanproject`,
    `````
    Pair 5, new:
    `````text
    | `/vistoriador` | Inspects the project against `code-standards.md`: files above 500 lines, functions above 50 lines, module boundaries, the `## Code map` in `ARCHITECTURE.md`, and UI consistency (one shared component per repeated element, design tokens, the same action in the same place on every page). Lists each violation with file, line, and fix. Read-only; `/fixproject vistoriador` applies the fixes. A `bp-exception: <rule ID> <reason>` comment exempts a unique, custom element. |
    | `/fixproject` | Applies the fixes found by `/scanproject`, `/cleanproject`, and/or `/vistoriador`,
    `````

    Pair 6, old:
    `````text
    ### Unreleased
    `````
    Pair 6, new:
    `````text
    ### Unreleased
    - New `/vistoriador` (22nd command) and `references/code-standards.md`: classic code rules with numeric limits (500-line files, 50-line functions, complexity 10), modules with one entry point, a `## Code map` in `ARCHITECTURE.md`, and UI consistency rules, with a `bp-exception` comment for unique elements. The three global rule blocks were rewritten to the AI writing standard and gained a short `Code structure` section.
    `````

    File `ARCHITECTURE.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text
    **21 comandos**
    `````
    Pair 1, new:
    `````text
    **22 comandos**
    `````

    Pair 2, old:
    `````text
    (21 comandos —
    `````
    Pair 2, new:
    `````text
    (22 comandos —
    `````

    Pair 3, old:
    `````text
    ## 4. Os 21 comandos
    `````
    Pair 3, new:
    `````text
    ## 4. Os 22 comandos
    `````

    Pair 4, old (occurs exactly 3 times; replace all 3):
    `````text
    mesmos 21
    `````
    Pair 4, new:
    `````text
    mesmos 22
    `````

    Pair 5, old:
    `````text
    | `/fixproject` | Corrige os achados do `/scanproject` e/ou `/cleanproject`
    `````
    Pair 5, new:
    `````text
    | `/vistoriador` | Vistoria o projeto contra `references/code-standards.md`: arquivo acima de 500 linhas, função acima de 50, fronteira de módulo, `## Code map` no `ARCHITECTURE.md` e consistência de UI. `hooks/vistoria.js` e `hooks/vistoria-rules.js` fazem as checagens determinísticas; o resto vem do linter do projeto e da leitura dos arquivos. Read-only; `/fixproject vistoriador` corrige. |
    | `/fixproject` | Corrige os achados do `/scanproject`, `/cleanproject` e/ou `/vistoriador`
    `````

    Pair 6, old:
    `````text
    - `rulesonproject-command.test.js` — contrato do comando nas 4 variantes, Tier D do `/uninstall` e matcher `compact` nos instaladores
    `````
    Pair 6, new:
    `````text
    - `rulesonproject-command.test.js` — contrato do comando nas 4 variantes, Tier D do `/uninstall` e matcher `compact` nos instaladores
    - `vistoria.test.js` — checagens determinísticas do `/vistoriador` (CS1, UI1, UI3, MAP1, MAP4, `bp-exception`) e o CLI
    - `vistoriador-command.test.js` — contrato do comando nas 4 variantes, a referência `code-standards.md` e a seção `Code structure` dos três blocos de regras globais
    `````

    File `dev/ROADMAP.md`. Replace each `old` text with its `new` text. Each `old` text occurs exactly once, unless the pair says otherwise.

    Pair 1, old:
    `````text

    ---

    ## Decisões já tomadas (histórico, não reabrir sem motivo novo)
    `````
    Pair 1, new:
    `````text

    ## 62. Padrão de código, consistência de UI e `/vistoriador` (GOALS 24) (2026-12-11)

    **Contexto**: o dono pediu regras clássicas de código (o limite de 500 linhas por arquivo e afins), consistência entre abas e telas, código por módulos com um mapa de código, e um comando que aponte onde cada projeto foge disso. Pediu também regras globais mais objetivas, sem duas leituras possíveis.

    **Decisões**: nova referência `code-standards.md` com IDs de regra e limites numéricos com fonte (ESLint, Biome, McCabe/NIST, Parnas, regra de três, heurística 4 da NN/g, Design Tokens 2025.10). Exceção só por comentário `bp-exception: <ID> <motivo>`. Mapa de código em `## Code map` no `ARCHITECTURE.md`. 22º comando `/vistoriador`, só leitura; `hooks/vistoria.js` faz as checagens determinísticas e `/fixproject vistoriador` corrige. Os três blocos de regras globais foram reescritos no padrão de escrita para IA, sem mudar o texto travado por teste (UI e controle de tela, Batching, menu, BLUF). Os 4 arquivos do próprio base_project acima de 500 linhas ficam para uma decisão do dono.

    ---

    ## Decisões já tomadas (histórico, não reabrir sem motivo novo)
    `````
  - check: `node -e "const f=require('fs');process.exit([['README.md','All 22 workflows'],['README.md','/vistoriador'],['ARCHITECTURE.md','## 4. Os 22 comandos'],['ARCHITECTURE.md','vistoria.test.js'],['dev/ROADMAP.md','## 62. ']].every(([p,s])=>f.readFileSync(p,'utf8').includes(s))?0:1)" && node --test dev/tests/menu-rule.test.js` → exit 0
  - stop-if: an `old` text occurs a different number of times than its pair says

### Verification

- [x] **G24.18 Check the whole change**
  - proof: check exit 0, npm run verify exit 0 with 219 tests, goals structure OK, archive index OK, 2026-12-11, sonnet (inline)
  - tier: standard · medium
  - gate: auto
  - after: G24.17
  - files: none (read-only)
  - do:
    1. Run `npm ci` if `node_modules/` is missing.
    2. Run `npm run verify`.
    3. Run `node dev/scripts/validate-goals-structure.js GOALS.md`.
    4. Run `node source/hooks/vistoria.js .`. Note the findings in the item proof.
    5. Run `node dev/scripts/goals-archive-index.js --check`.
    6. Stop if any command exits non-zero. Report the command and its output.
  - check: `npm run verify && node dev/scripts/validate-goals-structure.js GOALS.md && node source/hooks/vistoria.js . --json` → exit 0
  - stop-if: `npm run verify` fails in a file this plan did not touch

### Owner items (manual — stay open until done)

- G24.19, G24.20 and G24.21 (owner items) moved unchanged to `## Owner backlog` in root `GOALS.md` on 2026-12-11.

### Sources consulted

- https://code.claude.com/docs/en/memory — "target under 200 lines per CLAUDE.md file"; longer files "reduce adherence"; contradicting instructions may be picked arbitrarily; write specific instructions such as "Use 2-space indentation". Accessed 2026-12-11.
- https://eslint.org/docs/latest/rules/max-lines, https://eslint.org/docs/latest/rules/max-lines-per-function, https://eslint.org/docs/latest/rules/complexity, https://eslint.org/docs/latest/rules/max-depth, https://eslint.org/docs/latest/rules/max-params — defaults 300, 50, 20, 4, 3. Accessed 2026-12-11.
- https://biomejs.dev/linter/rules/no-excessive-lines-per-function (default 50, since v2.0.0, not recommended) and https://biomejs.dev/linter/rules/no-excessive-cognitive-complexity (default 15). Accessed 2026-12-11.
- https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication500-235.pdf — NIST Structured Testing keeps McCabe's limit of 10. Accessed 2026-12-11.
- https://www.openpolicyagent.org/projects/regal/rules/style/file-length and https://www.dcm.dev/docs/rules/common/avoid-long-files — default 500 lines. Accessed 2026-12-11.
- https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming) — Fowler, Refactoring (1999), credited to Don Roberts. Accessed 2026-12-11.
- https://cse.sc.edu/~mgv/csce330f24/ParnasCriteria.pdf — Parnas 1972, information hiding. Accessed 2026-12-11.
- https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html — codemap; name files, do not link them; keep it short. Accessed 2026-12-11.
- https://www.nngroup.com/articles/consistency-and-standards/ — internal consistency within a product. Accessed 2026-12-11.
- https://www.designtokens.org/tr/2025.10/ — Design Tokens Format Module 2025.10, first stable version (2025-10-28). Accessed 2026-12-11.
