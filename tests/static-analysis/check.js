"use strict";
/**
 * Static analysis quality gate for Water Wizard.
 * Uses ESLint's parser/scope analysis; never deletes source code.
 * Undefined references fail when newly introduced relative to the merge base.
 * Unused declarations are reported, not failed.
 */
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const { ESLint } = require("eslint");

const globals = [
  "context", "ui", "map", "park", "network", "scenario", "date", "cheats", "objectManager",
  "console", "global", "require", "module", "exports", "process",
  "setTimeout", "clearTimeout", "setInterval", "clearInterval",
  "TextEncoder", "TextDecoder"
];
const eslint = new ESLint({
  useEslintrc: false,
  baseConfig: {
    env: { es2021: true },
    parserOptions: { ecmaVersion: 2021, sourceType: "script" },
    globals: Object.fromEntries(globals.map(g => [g, "readonly"])),
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["warn", { vars: "all", args: "none", caughtErrors: "none" }],
      "no-unreachable": "error"
    }
  }
});

async function analyze(code, filePath = "plugin.js") {
  const results = await eslint.lintText(code, { filePath });
  return results[0].messages.map(m => ({
    rule: m.ruleId || "parse-error",
    severity: m.severity,
    line: m.line,
    column: m.column,
    message: m.message
  }));
}
function counts(messages, rule) {
  const out = new Map();
  for (const m of messages.filter(x => x.rule === rule)) {
    const key = m.message;
    out.set(key, (out.get(key) || 0) + 1);
  }
  return out;
}
function newFindings(before, after, rule) {
  const previous = counts(before, rule);
  const seen = new Map();
  return after.filter(m => {
    if (m.rule !== rule) return false;
    const n = (seen.get(m.message) || 0) + 1;
    seen.set(m.message, n);
    return n > (previous.get(m.message) || 0);
  });
}
async function checkSource(currentPath, baseRef) {
  const current = fs.readFileSync(currentPath, "utf8");
  const now = await analyze(current, currentPath);
  let old = [];
  if (baseRef) {
    const relative = path.relative(process.cwd(), currentPath).replace(/\\/g, "/");
    // A renamed plugin still compares against its original path on the base branch.
    let baseline;
    try {
      baseline = cp.execFileSync("git", ["show", baseRef + ":" + relative], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 20 * 1024 * 1024 });
    } catch (e) {
      if (relative !== "src/water-wizard.js") throw e;
      baseline = cp.execFileSync("git", ["show", baseRef + ":src/river-waterfall-builder.js"], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
    }
    old = await analyze(baseline, currentPath);
  }
  const errors = ["no-undef", "no-unreachable", "parse-error"].flatMap(rule => newFindings(old, now, rule));
  const unused = now.filter(x => x.rule === "no-unused-vars");
  console.log("Static analysis: " + currentPath);
  console.log("Unused declaration candidates (report only): " + unused.length);
  for (const m of unused.slice(0, 30)) console.log("  " + m.line + ":" + m.column + " " + m.message);
  if (unused.length > 30) console.log("  ... " + (unused.length - 30) + " more (full inventory can be generated locally)");
  console.log("New missing references/unreachable code/parse errors: " + errors.length);
  for (const m of errors) console.error("  " + m.line + ":" + m.column + " [" + m.rule + "] " + m.message);
  if (errors.length) process.exitCode = 1;
  return { errors, unused };
}
if (require.main === module) {
  const source = process.argv[2] || "src/water-wizard.js";
  const base = process.argv[3] || null;
  checkSource(source, base).catch(e => { console.error(e); process.exitCode = 1; });
}
module.exports = { analyze, newFindings, checkSource };
