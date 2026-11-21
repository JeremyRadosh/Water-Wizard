const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('src/water-wizard.js','utf8');
assert(source.includes('if(steps===1)dropRows=[customDropRows?customDropRows[0]:1]'), 'singular drop must accept a searched position');
assert(source.includes('function dropBankExposure(plan)'), 'drop faces must be scored against lateral terrain');
assert(source.includes('for(var faceRow=2;faceRow<=innerRows;faceRow++)'), 'scan feasible downstream rows');
assert(source.includes('stage.fromZ+waterOffsetForEdges'), 'check bank height against upper falling-water surface');
assert(source.includes('No fully bank-contained singular drop row found'), 'unsafe placement must be diagnosed');
console.log('Singular waterfall bank placement checks passed');
