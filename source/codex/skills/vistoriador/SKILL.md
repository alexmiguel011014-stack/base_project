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
