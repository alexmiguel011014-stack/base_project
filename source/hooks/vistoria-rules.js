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
