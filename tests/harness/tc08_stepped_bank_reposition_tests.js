const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('src/water-wizard.js','utf8');
new Function(src);
assert(src.includes('var PLUGIN_VERSION = "0.9099"'));
const begin=src.indexOf('function waterfallPlanCandidate(candidate){');
const end=src.indexOf('function waterfallWizardOrder()',begin);
assert(begin>=0&&end>begin,'Extract the real waterfall planner');
const factory=new Function(
'getSurface','isInsideMap','waterfallGetWaterCorridor','riverIsOwnedTile',
'waterLevel','riverDepth','TERRAIN_BASE_STEP_Z','WATER_SURFACE_STEP_Z',
'isValidWaterWorldZ','waterfallPreviewStepOverride',
'waterfallPlanTopologicalCandidate','waterfallPlanRoutedCandidate',
'waterfallFindRoutedCentreline','log',
src.slice(begin,end)+'return waterfallPlanCandidate;');
const planner=factory(
(x,y)=>({baseHeight:(x===23||x===30)&&(y>=36)?46:72,slope:0,waterHeight:0}),
(x,y)=>x>0&&y>0&&x<150&&y<150,
()=>new Proxy({},{get:()=>true}),()=>true,
2,3,8,16,z=>Number.isInteger(z)&&z>0&&z%16===0,4,
()=>{throw new Error('topological fallback not expected');},
()=>{throw new Error('routed fallback not expected');},()=>null,()=>{});
const candidate={
source:'painted slope',routeCache:{route:null},upper:{z:560},lower:{z:304},
geometry:{axis:'y',offset:0,mouthSpread:{},compactBentLip:false,guideLipVariation:0,
 upperMouth:{long:38,left:24,right:29,center:26.5},
 lowerMouth:{long:21,left:24,right:29,center:26.5}}
};
const plan=planner(candidate);
assert(plan&&plan.valid,'Four-drop TC08-like plan exists');
assert.equal(plan.steps,4,'Do not reduce requested drop count');
const rows=plan.rows.filter(r=>r.type==='drop').map(r=>r.index);
assert.deepEqual(rows,[4,8,12,16],'Reposition coordinated waterfall faces');
assert.deepEqual(plan.stages.filter(s=>s.type==='pool').map(s=>s.rows),
  [3,3,3],'Preserve meaningful intermediate pools');
assert(plan.warnings.some(w=>w.includes('face exposure 48.0 -> 0.0')),
  'Risk optimizer actually improves edge containment');
assert(src.includes('var minimumPool=Math.min(3,baselinePoolMin)'),
  'Preserve previously accepted two-row TC04 pools');
const first=src.indexOf('function candidateDropRows(steps){');
const last=src.indexOf('    // Score exposed lateral edges',first);
const variants=new Function('innerRows',
  src.slice(first,last)+'return candidateDropRows;')(16)(4);
assert(variants.length<=100,'Search remains capped');
assert(variants.some(v=>v.join(',')==='1,6,11,16'),'Original plan still eligible');
assert(variants.some(v=>v.join(',')==='4,8,12,16'),'Bank-supported alternative eligible');
console.log('TC08 coordinated bank-aware four-drop regression passed');
