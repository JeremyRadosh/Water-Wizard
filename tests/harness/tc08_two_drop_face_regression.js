// Two-drop TC08 regression: keep the accepted three-/four-drop
// planning unchanged, and avoid unsupported/exposed first two-drop face.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('src/water-wizard.js','utf8');
assert.doesNotThrow(()=>new Function(src));
assert(src.includes('var PLUGIN_VERSION = "0.9100"'));
const start=src.indexOf('function waterfallPlanCandidate(candidate){');
const finish=src.indexOf('function waterfallWizardOrder()',start);
assert(start>=0&&finish>start);
const make=new Function(
'getSurface','isInsideMap','waterfallGetWaterCorridor','riverIsOwnedTile',
'waterLevel','riverDepth','TERRAIN_BASE_STEP_Z','WATER_SURFACE_STEP_Z',
'isValidWaterWorldZ','waterfallPreviewStepOverride','waterfallPlanTopologicalCandidate',
'waterfallPlanRoutedCandidate','waterfallFindRoutedCentreline','log',
src.slice(start,finish)+'return waterfallPlanCandidate;');
function planFor(steps){
    const plan=make(
      (x,y)=>({baseHeight:(x===23||x===30)&&(y>=36)?46:72,slope:0,waterHeight:0}),
      (x,y)=>x>0&&y>0&&x<150&&y<150,
      ()=>new Proxy({},{get:()=>true}),()=>true,
      2,3,8,16,z=>Number.isInteger(z)&&z>0&&z%16===0,steps,
      ()=>{throw Error('unexpected topology');},
      ()=>{throw Error('unexpected route');},()=>null,()=>{}
    );
    return plan({source:'painted slope',routeCache:{route:null},
      upper:{z:560},lower:{z:304},
      geometry:{axis:'y',offset:0,mouthSpread:{},
       compactBentLip:false,guideLipVariation:0,
       upperMouth:{long:38,left:24,right:29,center:26.5},
       lowerMouth:{long:21,left:24,right:29,center:26.5}}});
}
const two=planFor(2),three=planFor(3),four=planFor(4);
assert(two.valid&&three.valid&&four.valid);
assert.equal(two.steps,2);
const faces=p=>p.rows.filter(r=>r.type==='drop').map(r=>r.index);
assert.deepEqual(faces(two),[3,16],
 'The first waterfall face should be near the safe upstream bank, not row 1 or row 12');
assert.deepEqual(two.stages.filter(s=>s.type==='pool').map(s=>s.rows),[12]);
assert(two.warnings.some(w=>w.includes('face exposure 48.0 -> 0.0')),
 'The 2-drop plan must genuinely reduce modeled exposed bank edges');
assert.deepEqual(faces(three),[4,9,16],
 'Previously successful 3-drop placement must remain unchanged');
assert.deepEqual(faces(four),[4,8,12,16],
 'Previously successful 4-drop placement must remain unchanged');
assert.deepEqual(four.stages.filter(s=>s.type==='pool').map(s=>s.rows),[3,3,3]);
const begin=src.indexOf('function candidateDropRows(steps){');
const end=src.indexOf('    // Score exposed lateral edges',begin);
const candidates=new Function('innerRows',src.slice(begin,end)+'return candidateDropRows;');
const pairs=candidates(16)(2),triples=candidates(16)(3),quads=candidates(16)(4);
assert(pairs.length<=100);
assert(pairs.some(a=>a.join(',')==='3,16'));
assert(pairs.some(a=>a.join(',')==='4,12'));
assert(pairs.every(a=>a[1]-a[0]>=4));
assert(new Set(pairs.map(a=>a.join(','))).size===pairs.length);
assert(triples.length<=100&&quads.length<=100);
console.log('TC08 two-drop coordinated face placement and 3/4-drop preservation passed');
