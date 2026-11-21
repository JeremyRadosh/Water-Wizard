"use strict";
// Issue #3 UI contract. Checks source-level wiring, not runtime OpenRCT2 rendering.
const fs = require("fs");
const assert = require("assert");
const source = fs.readFileSync(process.argv[2] || "src/river-waterfall-builder.js", "utf8");
assert(!/switchTab\(["']waterfall["']\)/.test(source), "obsolete Waterfall tab navigation must be absent");
assert(!/activeTab\s*===?\s*["']waterfall["']/.test(source), "obsolete Waterfall tab branch must be absent");
assert(!/text:\s*["']Waterfall["']\s*,\s*isPressed/.test(source), "obsolete Waterfall tab widget must be absent");
assert(!/WATERFALL_TOOL_ID|startWaterfallSelectionTool|waterfallLinePoints/.test(source), "obsolete selection tool must be absent");
for (const symbol of ["function generateRiver(", "function waterfallResolveObject(", "function waterfallActionOK(", "function waterfallWallExists(", "waterfallWizardBusy", "waterfallBuildBusy"]) {
  assert(source.includes(symbol), "required integrated construction dependency missing: " + symbol);
}
assert(/switchTab\(["']river["']\)/.test(source), "River tab must remain");
assert(/switchTab\(["']info["']\)/.test(source), "Info tab must remain");
console.log("PASS: obsolete tab absent, River/Info retained, integrated waterfall dependencies retained");
