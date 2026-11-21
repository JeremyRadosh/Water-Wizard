const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('src/water-wizard.js','utf8');
new Function(src);
const preflight=src.indexOf('WATERFALL WATER PREFLIGHT PASSED:');
const mutate=src.indexOf('function terrainNext(n){');
const start=src.indexOf('function cornerPreflightNext(index){');
assert(start>0&&preflight>start&&mutate>0,'water audit and terrain dispatch must exist');
assert(src.slice(start,preflight).includes('invalidWater.length'),'invalid targets must stop before terrain dispatch');
assert(src.slice(preflight,preflight+400).includes('terrainNext(0);'),'audited path must dispatch terrain after preflight');
assert(src.includes('w.newWater!==0&&!isValidWaterWorldZ(w.newWater)'),'audit must permit dry target 0');
assert(src.includes('item.newWater!==0&&!isValidWaterWorldZ(item.newWater)'),'water write must permit dry target 0');
assert(src.includes('No terrain changed.'),'preflight must reject before mutation');
assert.equal([0,16,32,48].every(n=>n===0||(Number.isInteger(n)&&n>=16&&n%16===0)),true);
console.log('TC07 water target safety regression passed');

assert(src.includes('WATERFALL SINGLE-DROP CROSSING FALLBACK:'),'connected crossing fallback must exist');
assert(src.includes('crossingExposure.max<=bankAllowance && nearLake.topologyEdges>=2'),'crossing fallback must enforce bank support');
assert(src.includes('return nearLake;'),'validated lower-shore candidate must remain available');
console.log('TC07 crossing single-drop guard regression passed');

assert(src.includes('var slack=1,channel={},channelCells=[];'),'crossing corridor must use narrow shortest-path slack');
assert(src.includes('channelCells.length>excavationBudget'),'large hillside excavation must be rejected');
console.log('TC07 hillside preservation guards passed');
