#!/usr/bin/env node
'use strict';
// TC04: replay the ACTUAL Flatland_terrain.park, including the two accepted
// "allow spillover" choices. Compare the live waterfall planner with the
// GitHub-archived, user-accepted Flatland_terrain_TC04_success.park.
// These are real parsed PARK surfaces. OpenRCT2 GameAction execution is NOT
// emulated: terrain preparation uses the plugin's fast-profile planner.
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const args=process.argv.slice(2);
const plugin=fs.readFileSync(args[0]||'src/water-wizard.js','utf8');
const terrain=JSON.parse(fs.readFileSync(args[1]||'tests/legacy-park-lab/replay_outputs/tc04-baseline.json'));
const accepted=JSON.parse(fs.readFileSync(args[2]||'tests/legacy-park-lab/replay_outputs/tc04-accepted.json'));
const fixture=JSON.parse(fs.readFileSync(args[3]||'tests/fixtures/named-test-cases.json')).cases['Test Case 04'];
assert.equal(terrain.width,150);assert.equal(terrain.height,150);
const {width,height}=terrain;
const cells=terrain.baseHeight.map((baseHeight,i)=>({
 type:'surface',baseHeight,slope:terrain.slope[i],waterHeight:terrain.waterHeight[i],
 ownership:2,hasOwnership:true
}));
const map={size:{x:width,y:height},getTile(x,y){
 if(x<0||y<0||x>=width||y>=height)return null;
 return {numElements:1,elements:[cells[y*width+x]]};
},getAllEntitiesOnTile(){return []}};
const logs=[];
const ctx={map,network:{mode:'none'},registerPlugin(){},
 context:{setTimeout(f){f();return 1;},clearTimeout(){}},
 ui:{getWindow(){return null;},tileSelection:{tiles:[]},showError(){}},
 console:{log(x){logs.push(String(x));}}};
vm.createContext(ctx);
new vm.Script(plugin,{filename:'src/water-wizard.js'}).runInContext(ctx,{timeout:30000});
function run(code){return vm.runInContext(code,ctx,{timeout:30000})}
Object.assign(ctx,{
 riverPoints:fixture.points.map(([x,y])=>({x,y})),
 riverStrokeStarts:fixture.strokeStarts,
 riverWidth:fixture.riverWidth,riverDepth:fixture.riverDepth,waterLevel:fixture.waterLevel,
 generateWater:fixture.generateWater,selectedBankType:fixture.selectedBankType
});
const originalPoints=ctx.riverPoints;
const before=run('planFlatRiverSections()');
assert.equal(before.sections.length,2,'two ordinary flat regions before spillover approval');
assert.equal(before.spillCandidates.length,2,'two user-approved spillover regions');
const decisions={};
for(const c of before.spillCandidates)decisions[c.key]='water';
ctx.__choices=decisions;
const sections=run('planFlatRiverSections(__choices)').sections;
assert.equal(sections.length,4,'two normal regions + two spillover regions');
const painted=run('getPaintedRiverbedTiles()'),paintedSet={};
for(const t of painted)paintedSet[t.x+','+t.y]=true;
for(const section of sections){
 ctx.riverPoints=section.points;
 ctx.__section=section;ctx.__painted=paintedSet;
 const plan=run('buildRiverTerrainPlan(__section.tiles,__painted,__section.spill?{allowSpillover:true}:null)');
 assert(!plan.error,'section '+section.z+' terrain plan: '+plan.error);
 ctx.__terrain=plan;
 const ops=run('buildTerrainOperations(__terrain)');
 assert(!ops.error,'section '+section.z+' operation planning: '+ops.error);
 ctx.__ops=ops;
 const prepared=run('rwbRiverFastPrepareV09023(__terrain,__ops)');
 assert(prepared.profiles,'fast profile unavailable on section '+section.z+': '+prepared.reason);
 for(const update of prepared.profiles){
   const surface=cells[update.y*width+update.x];
   surface.baseHeight=update.base;surface.slope=update.slope;
 }
 const waterZ=(plan.bottomBaseHeight+2*fixture.waterLevel)*8;
 for(const tile of section.tiles.concat(plan.banks)){
   const surface=cells[tile.y*width+tile.x];
   if(surface.baseHeight*8<waterZ)surface.waterHeight=waterZ;
 }
}
ctx.riverPoints=originalPoints;ctx.__sections=sections;
run('detectRiverWaterfallCandidates(__sections,false)');
run('waterfallWizardOrder()');
const candidates=run('riverWaterfallCandidates');
const first=candidates.find(c=>c.upper.z===240&&c.lower.z===176&&c.source==='painted slope');
assert(first,'historical upper stepped waterfall not detected');
ctx.waterfallWizardIndex=candidates.indexOf(first);
const result=run('waterfallWizardPlan()');
assert(result&&result.valid,'upper TC04 stepped waterfall rejected');
assert.equal(result.steps,2,'TC04 upper waterfall must have two drops');
const dropColumns=[...new Set(result.dropTiles.map(t=>t.x))].sort((a,b)=>a-b);
const poolColumns=[...new Set(result.poolTiles.map(t=>t.x))].sort((a,b)=>a-b);
assert.deepEqual(dropColumns,[110,113],
  'drop positions must preserve accepted two-tile intermediate pool, not shift downstream face to x=112');
assert.deepEqual(poolColumns,[111,112],
  'TC04 accepted pool requires two complete rows');
const pools=result.stages.filter(s=>s.type==='pool');
assert.equal(pools.length,1);assert.equal(pools[0].rows,2);
function historical(x,y){return accepted.waterHeight[y*width+x]}
for(let y=125;y<=129;y++){
 assert.equal(historical(111,y),192,'historical accepted pool row x=111');
 assert.equal(historical(112,y),192,'historical accepted pool row x=112');
 assert.equal(historical(113,y),160,'historical downstream lower fall row x=113');
}
assert(result.dropTiles.some(t=>t.x===113));
assert(result.poolTiles.some(t=>t.x===112));
// The accepted PARK contains 46 unique wall-bearing coordinates, across
// ALL waterfalls. Catch future changes to the global face footprint as well
// as the specific intermediate-pool row regression.
const wallBaseline=JSON.parse(fs.readFileSync(
  path.join(path.dirname(args[3]||'tests/fixtures/named-test-cases.json'),
     '../baselines/tc04_accepted_wall_tiles.json'),'utf8'));
const got=new Set();
for(let i=0;i<candidates.length;i++){
  ctx.waterfallWizardIndex=i;
  const candidatePlan=run('waterfallWizardPlan()');
  assert(candidatePlan&&candidatePlan.valid,'TC04 candidate '+(i+1)+' invalid');
  for(const t of candidatePlan.dropTiles)got.add(t.x+','+t.y);
}
const expected=new Set(wallBaseline.wallTiles.map(([x,y])=>x+','+y));
assert.equal(expected.size,46,'TC04 accepted wall-face baseline was modified');
assert.deepEqual([...got].sort(),[...expected].sort(),
  'TC04 full waterfall wall-face footprint changed from accepted successful PARK');
console.log('PASS TC04 accepted real PARK: 2 spillover approvals, 4 regions, stepped drop columns 110/113 and two-row pool 111/112, all 46 waterfall-face tiles match accepted PARK');
