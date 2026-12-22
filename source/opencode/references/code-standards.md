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
