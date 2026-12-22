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
