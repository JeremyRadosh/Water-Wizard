'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const start=source.indexOf('function waterfallHasAcceptedSlopeGuideV09088(');
const end=source.indexOf('function detectRiverWaterfallCandidates(',start);
assert(start>=0&&end>start,'guide dedup helper must be present');
const ctx={};vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
const primary=[{x:100,y:99},{x:101,y:99}],other=[{x:102,y:99}];
assert.equal(ctx.waterfallHasAcceptedSlopeGuideV09088([],primary),false);
assert.equal(ctx.waterfallHasAcceptedSlopeGuideV09088([
 {source:'painted slope',guideTiles:primary}],primary),true,
 'same slope already has an accepted waterfall');
assert.equal(ctx.waterfallHasAcceptedSlopeGuideV09088([
 {source:'nearby mouth',guideTiles:primary}],primary),false,
 'recover a guide that has no primary waterfall');
assert.equal(ctx.waterfallHasAcceptedSlopeGuideV09088([
 {source:'painted slope',guideTiles:other}],primary),false,
 'distinct neighboring guides must not be blocked');
const detector=source.slice(end,source.indexOf('var waterfallPreviewStepOverride=',end));
assert(detector.includes('if(waterfallHasAcceptedSlopeGuideV09088(riverWaterfallCandidates,guide))'),
 'candidate discovery must use dedup');
assert(detector.includes("guide,'painted path'"),
 'path-based recovery must remain enabled for distinct waterfall shapes');
assert(detector.includes("guide,'nearby mouth'"),
 'unconnected nearby-mouth recovery must remain enabled');
console.log('PASS: TC04 duplicate slope-guide suppression without suppressing distinct or unmatched candidates');
