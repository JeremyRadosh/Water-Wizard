#!/usr/bin/env node
'use strict';
// CLIFFTC01 direct wet-to-wet regression using actual surface bytes extracted
// from the known-good Flatland_test.park baseline. This tests the CURRENT
// plugin's river preparation, detection and wet-edge waterfall preview.
// Offline simulation does not replace OpenRCT2 actions or visual inspection.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const fixture=JSON.parse(fs.readFileSync('tests/fixtures/cliff_baseline_surface_rle.json','utf8'));
assert.equal(fixture.fromPark,'Flatland_test.park');
const [width,height]=fixture.map,[x0,y0,x1,y1]=fixture.rect,n=(x1-x0+1)*(y1-y0+1);
const arrays={};
for(const field of ['baseHeight','slope','waterHeight']){
  const values=Array.from({length:width*height},()=>fixture.default[field]);
  let ix=0;
  for(const [value,count] of fixture.fields[field]){
    for(let j=0;j<count;j++){
      const y=y0+Math.floor(ix/(x1-x0+1)),x=x0+ix%(x1-x0+1);
      values[y*width+x]=value;
      ix++;
    }
  }
  assert.equal(ix,n,'RLE surface length '+field);
  arrays[field]=values;
}
const originalWater=arrays.waterHeight.slice();
const cells=arrays.baseHeight.map((baseHeight,i)=>({
  type:'surface',baseHeight,slope:arrays.slope[i],waterHeight:arrays.waterHeight[i],
  ownership:2,hasOwnership:true
}));
const map={size:{x:width,y:height},
 getTile(x,y){
   if(x<0||y<0||x>=width||y>=height)return null;
   return {numElements:1,elements:[cells[y*width+x]]};
 },
 getAllEntitiesOnTile(){return [];}};
const logs=[];
const sandbox={map,network:{mode:'none'},
 context:{setTimeout(fn){fn();return 1;},clearTimeout(){}},
 ui:{getWindow(){return null;},showError(){}},registerPlugin(){},
 console:{log(...args){logs.push(args.join(' '));}}};
vm.createContext(sandbox);
new vm.Script(source,{filename:'src/water-wizard.js'}).runInContext(sandbox,{timeout:30000});
function run(cmd){return vm.runInContext(cmd,sandbox,{timeout:30000});}
const cliffCases=[
 {name:'CLIFFTC01',points:[[84,39],[84,38],[84,37],[84,36],[83,36],[83,35],[83,34],[83,33],[83,32],[83,31],[83,30],[83,29],[82,29],[82,28],[83,28],[84,28],[84,27],[84,26],[84,25],[84,24],[83,23],[83,22],[83,21],[83,20],[83,19]],fromZ:176,toZ:112,edges:6},
 {name:'CLIFFTC02',points:[[81,40],[81,39],[82,39],[82,38],[82,37],[83,38],[83,37],[84,37],[84,36],[85,36],[86,36],[87,36],[87,35],[88,35],[89,35],[90,35],[90,34],[91,34],[91,33],[92,33],[92,32],[93,32],[93,31],[93,30],[93,29],[93,28],[94,28],[95,28],[96,29],[96,28],[97,28],[97,27],[97,26],[98,26],[98,25],[98,24],[99,24]],fromZ:176,toZ:112,edges:7}
];
const results=[];
for(const tc of cliffCases){
  // Cases overlap, so recreate the ORIGINAL park for each one.
  for(let i=0;i<cells.length;i++){
    cells[i].baseHeight=arrays.baseHeight[i];
    cells[i].slope=arrays.slope[i];
    cells[i].waterHeight=arrays.waterHeight[i];
  }
  Object.assign(sandbox,{riverPoints:tc.points.map(([x,y])=>({x,y})),
    riverStrokeStarts:[0],riverWidth:2,riverDepth:3,waterLevel:2,
    generateWater:true,selectedBankType:'gentle_slope'});
  run('waterfallAuthorizedFootprint=null; waterfallWaterCorridor=null;');
  // A clean CLIFFTC baseline is a DRY path across two elevations. The
  // cliff's wet-to-wet lip is created during construction, not a hybrid
  // lake join through existing water. An already-used park can trigger a
  // wholly different hybrid rollback and is not a CLIFFTC baseline test.
  const preExistingWet=tc.points.filter(([x,y])=>cells[y*width+x].waterHeight>0);
  assert.equal(preExistingWet.length,0,tc.name+' baseline already contains built river water');
  sandbox.__cleanAuthorized=run('waterfallGetAuthorizedFootprint()');
  const hybridBefore=run('rwbHybridPartitionV09038(__cleanAuthorized)');
  assert.equal(hybridBefore,null,tc.name+' clean cliff incorrectly enters hybrid waterway join');
  const painted=run('getPaintedRiverbedTiles()');
  const cleanWaterJoin=run('rwbWaterJoinV9012Plan(getPaintedRiverbedTiles(),{allowedTiles:__cleanAuthorized})');
  assert.equal(cleanWaterJoin,null,tc.name+' clean cliff incorrectly enters preexisting-lake join');
  const sections=run('planFlatRiverSections()'),lakes=run('riverLakeSections()');
  assert.equal(sections.sections.length,2,tc.name+' flat regions changed');
  assert.equal(lakes.length,0,tc.name+' unexpected lake regions');
  const pairs=sections.sections.map(s=>s.z).sort((a,b)=>a-b);
  assert.equal(pairs.join(','),'14,22',tc.name+' elevation sections changed');
  // These are straight wet-over-wet cliffs, not natural-gradient lake joins.
  Object.assign(sandbox,{__sections:sections.sections,__painted:painted});
  const gradient=run('rwbAdaptiveGradientJoinPlanV09071(__sections,[],waterfallGetAuthorizedFootprint(),__painted)');
  assert.equal(gradient,null,tc.name+' incorrectly diverted to TC07 natural-gradient path');
  let profiled=0;
  for(const section of sections.sections){
    sandbox.riverPoints=section.points;
    sandbox.__riverBed=section.tiles;
    const terrain=run('buildRiverTerrainPlan(__riverBed, {}, {})');
    assert.ok(!terrain.error,tc.name+' terrain plan failed: '+terrain.error);
    sandbox.__terrain=terrain;
    const operations=run('buildTerrainOperations(__terrain)');
    assert.ok(!operations.error,tc.name+' terrain operations failed: '+operations.error);
    sandbox.__ops=operations;
    const fast=run('rwbRiverFastPrepareV09023(__terrain,__ops)');
    assert.ok(fast.profiles,tc.name+' fast terrain shaping rejected: '+fast.reason);
    for(const p of fast.profiles){
      const t=cells[p.y*width+p.x];
      t.baseHeight=p.base;t.slope=p.slope;
      profiled++;
    }
    const water=(terrain.bottomBaseHeight+2*2)*8;
    for(const p of section.tiles.concat(terrain.banks)){
      const t=cells[p.y*width+p.x];
      if(t.baseHeight*8<water)t.waterHeight=water;
    }
  }
  sandbox.riverPoints=tc.points.map(([x,y])=>({x,y}));
  run('detectRiverWaterfallCandidates(__sections,true)');
  const candidates=run('riverWaterfallCandidates');
  const match=candidates.find(c=>c.upper.z===tc.fromZ&&c.lower.z===tc.toZ);
  assert.ok(match,tc.name+' direct wet cliff connection not detected');
  assert.ok(match.directWetBoundary,tc.name+' incorrectly interpreted as dry corridor waterfall');
  sandbox.__cliff=match;
  const plan=run('waterfallPlanWetEdgeCandidate(__cliff)');
  assert.ok(plan&&plan.valid,tc.name+' direct wet-edge plan rejected');
  assert.equal(plan.dropTiles.length,tc.edges,tc.name+' waterfall face lost breadth');
  assert.equal(plan.allTiles.length,tc.edges,tc.name+' direct wet-edge must not excavate dry terrain');
  assert.equal(plan.steps,1,tc.name+' direct cliff should be a singular scenery drop');
  assert.equal(plan.directWet,true);
  assert.ok(plan.dropTiles.every(t=>t.edges.length===1),tc.name+' degenerate cliff face');

  // Exercise the actual UI wizard planner and source-support validator,
  // not merely the low-level direct wet-edge detection helper.
  const idx=candidates.indexOf(match);
  assert.ok(idx>=0);
  sandbox.__wizardCandidateIndex=idx;
  run('waterfallWizardIndex=__wizardCandidateIndex; waterfallWizardSelections=riverWaterfallCandidates.map(function(){return {steps:0,poolExtra:0,state:"pending"};})');
  const wizardPlan=run('waterfallWizardPlan()');
  assert.ok(wizardPlan&&wizardPlan.valid,tc.name+' wizard disabled an otherwise valid direct cliff: '+(wizardPlan&&wizardPlan.warnings||[]).join(' / '));
  assert.ok(wizardPlan.directWet,tc.name+' wizard changed route away from scenery-only waterfall');
  assert.equal(wizardPlan.dropTiles.length,tc.edges,tc.name+' wizard trimmed the authentic cliff mouth');

  assert.ok(cells.every((c,i)=>originalWater[i]===0||c.waterHeight===originalWater[i]),tc.name+' changed original water');
  results.push({name:tc.name,painted:painted.length,sections:sections.sections.length,
    terrainProfiles:profiled,cliffFaces:plan.dropTiles.length,fromZ:tc.fromZ,toZ:tc.toZ});
}
console.log('PASS real-PARK clean CLIFFTC01/02 (no hybrid route) and direct-cliff waterfall previews');
console.log(JSON.stringify({plugin:sandbox.PLUGIN_VERSION,results},null,2));
