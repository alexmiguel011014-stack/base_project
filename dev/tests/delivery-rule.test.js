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
