'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const file=JSON.parse(fs.readFileSync(process.argv[3]||'tests/legacy-park-lab/replay_outputs/tc04-baseline.json','utf8'));
const fixture=JSON.parse(fs.readFileSync('../fixtures/named-test-cases.json','utf8')).cases['Test Case 04'];
const width=file.width,height=file.height;
assert.equal(width,fixture.mapWidth);assert.equal(height,fixture.mapHeight);
const cells=file.baseHeight.map((baseHeight,i)=>({
 type:'surface',baseHeight,slope:file.slope[i],waterHeight:file.waterHeight[i],
 ownership:2,hasOwnership:true
}));
const map={size:{x:width,y:height},
 getTile(x,y){
   if(x<0||y<0||x>=width||y>=height)return null;
   return {numElements:1,elements:[cells[y*width+x]]};
 }};
const traces=[];
const sandbox={map,network:{mode:'none'},registerPlugin(){},console:{log(x){traces.push(String(x));}},
  context:{setTimeout(fn){fn();return 1;},clearTimeout(){}},
  ui:{getWindow(){return null;},showError(){}}};
vm.createContext(sandbox);
new vm.Script(source,{filename:'src/water-wizard.js'}).runInContext(sandbox,{timeout:30000});
function run(str){return vm.runInContext(str,sandbox,{timeout:30000});}
Object.assign(sandbox,{riverPoints:fixture.points.map(([x,y])=>({x,y})),
  riverStrokeStarts:fixture.strokeStarts,riverWidth:fixture.riverWidth,
  riverDepth:fixture.riverDepth,waterLevel:fixture.waterLevel,
  generateWater:true,selectedBankType:'gentle_slope'});
const baseline=run('planFlatRiverSections()');
assert(baseline.sections.length>=2,'TC04 original PARK must contain multiple elevation sections');
console.log('TC04 baseline sections='+baseline.sections.length+' (the user live test had four; this fixture is not identical)');
sandbox.__sections=baseline.sections;
let built=0,miss=0;
for(const sec of baseline.sections){
 sandbox.__sec=sec;
 const terrain=run('buildRiverTerrainPlan(__sec.tiles, {}, {})');
 assert(!terrain.error,'TC04 terrain planner: '+terrain.error);
 sandbox.__terrain=terrain;
 const operations=run('buildTerrainOperations(__terrain)');
 assert(!operations.error,'TC04 terrain operations: '+operations.error);
 sandbox.__ops=operations;
 const fast=run('rwbRiverFastPrepareV09023(__terrain,__ops)');
 if(!fast.profiles){miss++;continue;}
 for(const p of fast.profiles){
   const c=cells[p.y*width+p.x];c.baseHeight=p.base;c.slope=p.slope;
 }
 const water=(terrain.bottomBaseHeight+2*fixture.waterLevel)*8;
 for(const p of sec.tiles.concat(terrain.banks)){
   const c=cells[p.y*width+p.x];
   if(c.baseHeight*8<water)c.waterHeight=water;
 }
 built++;
}
assert.equal(miss,0,'all TC04 flat-region profile builders should be available');
run('detectRiverWaterfallCandidates(__sections,false)');
const candidates=run('riverWaterfallCandidates');
const groups=candidates.map(c=>({upper:c.upper.z,lower:c.lower.z,
 source:c.source,regionPair:c.upper.region+'->'+c.lower.region,
 guide:c.guideTiles.map(t=>t.x+','+t.y),
 first:c.upperContact[0],last:c.lowerContact[0]}));
console.log('TC04 REAL PARK candidate analysis '+JSON.stringify(groups.map(({guide,...rest})=>({...rest,guideCount:guide.length}))));
const primaries=candidates.filter(c=>c.source==='painted slope');
assert(primaries.length>=1,'TC04 must retain the original painted-slope waterfall');
for(const candidate of candidates){
 if(candidate.source!=='nearby mouth')continue;
 assert(!primaries.some(c=>c.guideTiles===candidate.guideTiles),
    'one physical slope component must not create a second nearby-mouth waterfall');
}
console.log('PASS TC04 real-PARK detector dedup; flat regions '+built+', waterfall candidates '+candidates.length);
