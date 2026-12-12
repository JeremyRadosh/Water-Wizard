"use strict";
// Issue #3 UI contract. Checks source-level wiring, not runtime OpenRCT2 rendering.
const fs = require("fs");
const assert = require("assert");
const source = fs.readFileSync(process.argv[2] || "src/water-wizard.js", "utf8");
assert(!/switchTab\(["']waterfall["']\)/.test(source), "obsolete Waterfall tab navigation must be absent");
assert(!/activeTab\s*===?\s*["']waterfall["']/.test(source), "obsolete Waterfall tab branch must be absent");
assert(!/text:\s*["']Waterfall["']\s*,\s*isPressed/.test(source), "obsolete Waterfall tab widget must be absent");
assert(!/WATERFALL_TOOL_ID|startWaterfallSelectionTool|waterfallLinePoints/.test(source), "obsolete selection tool must be absent");
for (const symbol of ["function generateRiver(", "function waterfallResolveObject(", "function waterfallActionOK(", "function waterfallWallExists(", "waterfallWizardBusy", "waterfallBuildBusy"]) {
  assert(source.includes(symbol), "required integrated construction dependency missing: " + symbol);
}
assert(/image:\s*["']water["']/.test(source), "Native River icon tab must remain");
assert(/frameBase:\s*5367/.test(source), "Native Info icon tab (SPR_TAB_KIOSKS_AND_FACILITIES_0) must remain");
assert(/function switchTab\(tab\)/.test(source), "Programmatic switchTab helper must remain");
console.log("PASS: obsolete tab absent, native River/Info tabs retained, integrated waterfall dependencies retained");
