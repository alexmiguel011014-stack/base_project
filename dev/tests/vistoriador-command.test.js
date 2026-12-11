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
