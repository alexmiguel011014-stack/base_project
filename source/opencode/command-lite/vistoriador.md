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
