'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const plugin=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const park=JSON.parse(fs.readFileSync(process.argv[3]||'tests/legacy-park-lab/replay_outputs/tc06-baseline.json','utf8'));
const c=JSON.parse(fs.readFileSync(process.argv[4]||'tests/fixtures/named-test-cases.json','utf8')).cases['Test Case 06'];
const W=park.width,H=park.height;
assert.equal(W,150);assert.equal(H,150);
const cells=park.baseHeight.map((b,i)=>({
    type:'surface',baseHeight:b,slope:park.slope[i],waterHeight:park.waterHeight[i],
    ownership:2,hasOwnership:true
}));
const wet=(x,y,b,w)=>{const t=cells[y*W+x];t.baseHeight=b;t.waterHeight=w;};
// TC06 is a sequential multi-test case: after earlier constructed rivers there
// are two endpoint water contacts, at worldZ 592 and 96. Seed ONLY those
// validated regions; the original PARK terrain and all 205 path points remain
// the committed exact data. This covers the deterministic bank-containment
// rejection seen in the user's 2026-11-22 log without inventing a result PARK.
for(let x=8;x<=11;x++)for(let y=130;y<=136;y++)wet(x,y,72,592);
for(let x=126;x<=131;x++)for(let y=58;y<=64;y++)wet(x,y,10,96);
const map={size:{x:W,y:H},getTile(x,y){
 if(x<0||y<0||x>=W||y>=H)return null;
 return {numElements:1,elements:[cells[y*W+x]]};
},getAllEntitiesOnTile(){return []}};
const ctx={map,network:{mode:'none'},registerPlugin(){},
 context:{setTimeout(fn){fn();return 1;},clearTimeout(){}},
 ui:{getWindow(){return null;},tileSelection:{tiles:[]},showError(){}},
 console:{log(){}}};
vm.createContext(ctx);
vm.runInContext(plugin,ctx,{timeout:30000});
Object.assign(ctx,{
 riverPoints:c.points.map(([x,y])=>({x,y})),
 riverStrokeStarts:c.strokeStarts,riverWidth:c.riverWidth,
 riverDepth:c.riverDepth,waterLevel:c.waterLevel,generateWater:true,
 selectedBankType:c.selectedBankType
});
const run=(s)=>vm.runInContext(s,ctx,{timeout:30000});
const lakes=run('riverLakeSections()');
assert.deepEqual(Array.from(lakes,x=>x.waterZ).sort((a,b)=>a-b),[96,592]);
const sections=run('planFlatRiverSections()');
assert.equal(sections.sections.length,4);
assert.equal(sections.spillCandidates.length,0);
assert.equal(run('getPaintedRiverbedTiles()').length,406);
const preflight=run('rwbAdaptiveGradientJoinPlanV09071(planFlatRiverSections().sections,riverLakeSections(),waterfallGetAuthorizedFootprint(),getPaintedRiverbedTiles())');
assert(preflight&&preflight.attempted&&preflight.error,
  'expected optional adaptive optimizer to reject hillside bank preflight');
assert(preflight.error.startsWith('shallower safe bank cannot hold water at 104,80'),
  'TC06 bank-containment refusal changed unexpectedly: '+preflight.error);
const initial=cells.map(s=>[s.baseHeight,s.slope,s.waterHeight]);
run('rwbHybridBuildSerialV09077=11;rwbHybridOwnerV09077=11;rwbHybridSessionV09038={route:[]};rwbHybridRollbackV09038=[{x:104,y:80}];');
assert.equal(run("rwbCanHybridFallbackV09090('shallower safe bank cannot hold water at 104,80; depth limited by hillside')"),true,
 'safe hybrid transaction should be eligible for fallback');
run('rwbHybridOwnerV09077=10;');
assert.equal(run("rwbCanHybridFallbackV09090('shallower safe bank cannot hold water at 104,80')"),false,
 'foreign build snapshot must never permit fallback');
run('rwbHybridOwnerV09077=11;rwbHybridRollbackV09038=null;');
assert.equal(run("rwbCanHybridFallbackV09090('shallower safe bank cannot hold water at 104,80')"),false,
 'missing rollback must never permit fallback');
run('rwbHybridRollbackV09038=[{}];');
assert.equal(run("rwbCanHybridFallbackV09090('unrepresentable physical slope at 71,85')"),false,
 'other safety violations must remain fatal');
assert(sourceHasFallbackGate(plugin),'river workflow must invoke strict fallback safety predicate');
for(let i=0;i<cells.length;i++)assert.deepEqual([cells[i].baseHeight,cells[i].slope,cells[i].waterHeight],initial[i],
 'preflight mutated tile '+i);
console.log('PASS TC06 real-PARK fixture: 205 path points, 4 terraces, 2 preexisting water mouths, exact refusal 104,80; owned hybrid fallback allowed; stale and unsafe fallbacks rejected; no terrain altered');
function sourceHasFallbackGate(s){
 return s.includes('var safeHybridFallback=rwbCanHybridFallbackV09090(aj.error);') &&
  s.includes('TC06 SAFE HYBRID FALLBACK v0.9090') &&
  s.includes("riverShowBuildFailureV09090('The waterway joins could not be completed safely.')");
}
