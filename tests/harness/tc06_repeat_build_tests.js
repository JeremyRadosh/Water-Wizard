// TC06 replay guards — run with Node: node tests/harness/tc06_repeat_build_tests.js
// Evaluates the actual v0.9093 helper extracted from the plugin source.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../src/water-wizard.js'), 'utf8');
assert.doesNotThrow(() => new Function(src));
assert.match(src, /var PLUGIN_VERSION = "0\.9093"/);
const first = src.indexOf('var rwbCompletedRouteProofV09093=null;');
const last = src.indexOf('function riverBuildFromWorkflow(precomputedBumps){', first);
assert(first >= 0 && last > first, 'Replay proof helper must exist');
const helper = src.slice(first, last);
const land = {
    '1,1': {baseHeight:14,slope:0,waterHeight:96},
    '1,2': {baseHeight:12,slope:4,waterHeight:112},
    '2,2': {baseHeight:10,slope:0,waterHeight:0}
};
const allowed = {'1,1':true, '1,2':true, '2,2':true};
let route = 'TC06';
const probe = new Function('getSurface','waterfallGetAuthorizedFootprint','map',
    'riverPathSignature','log', `
    var waterLevel=2,generateWater=true,selectedBankType='gentle_slope';
    ${helper}
    return {capture:rwbCaptureCompletedRouteV09093,replay:rwbIsCompletedRouteReplayV09093};
`)(
    (x,y)=>land[x+','+y], ()=>allowed, {size:{x:150,y:150}},
    ()=>route, ()=>{}
);
assert.equal(probe.replay(),false,'Never assume an unproven route is built');
assert.equal(probe.capture(),true);
assert.equal(probe.replay(),true,'Unchanged completed route is a no-op');
land['1,2'].baseHeight=16;
assert.equal(probe.replay(),false,'Edited terrain must invalidate replay');
land['1,2'].baseHeight=12;
assert.equal(probe.replay(),true);
land['1,1'].waterHeight=112;
assert.equal(probe.replay(),false,'Edited water must invalidate replay');
land['1,1'].waterHeight=96;
route='Other route';
assert.equal(probe.replay(),false,'Different path must not be skipped');
route='TC06';
assert.equal(probe.replay(),true);
delete land['2,2'];
assert.equal(probe.replay(),false,'Missing tiles must invalidate proof');
const build=src.indexOf('function riverBuildFromWorkflow(precomputedBumps){');
assert(src.indexOf('rwbIsCompletedRouteReplayV09093()',build) <
    src.indexOf('rwbHybridBuildSerialV09077++;',build),
    'Replay guard must run before starting a hybrid transaction');
assert(src.includes('if(builtCount>0&&builtCount===riverWaterfallCandidates.length&&'),
    'Only complete, non-partial waterfall runs may establish proof');
assert(src.includes('dismissCompletedRiverPreview();'),
    'Completed replay must clear highlighted preview');
console.log('TC06 exact-state replay: all 13 core assertions passed');
