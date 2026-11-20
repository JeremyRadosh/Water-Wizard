#!/usr/bin/env node
'use strict';
/*
 * Run the UNMODIFIED OpenRCT2 River & Waterfall Builder source code in a VM
 * against surface elements from an actual PARK save and the named test cases.
 *
 * EXPLICIT ENGINE LIMIT: game action projection uses the tested normal-corner
 * shape convention. It does NOT emulate OpenRCT2's automatic steep-slope
 * normalization or the post-generation shoreline and waterfall routines.
 * Stop instead of silently pretending to know an unsupported game action.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
function parseArgs(argv) {
  const a={};for(let i=0;i<argv.length;i++){
    const k=argv[i];if(!k.startsWith('--')) throw Error('Unexpected '+k);
    if (['--quiet','--strict-projection'].includes(k)){a[k.slice(2)]=true;continue;}
    if(i+1>=argv.length)throw Error('No value for '+k);a[k.slice(2)]=argv[++i];
  }return a;
}
function createSurfaceMap(t){
  const w=t.width,h=t.height;const cells=t.baseHeight.map((baseHeight,i)=>({
    type:'surface',baseHeight,slope:t.slope[i],waterHeight:t.waterHeight[i],ownership:2,hasOwnership:true
  }));
  const map={size:{x:w,y:h},getTile(x,y){if(x<0||y<0||x>=w||y>=h)return null;return {elements:[cells[y*w+x]]};}};
  const at=(x,y)=>cells[y*w+x];return {map,cells,at};
}
function runTest(source, park, name, test, strictProjection){
  const {map,cells,at}=createSurfaceMap(park),logs=[];
  const sandbox={map,context:{},ui:{getWindow(){return null}},
    registerPlugin(def){sandbox.pluginRegistration={name:def.name,version:def.version}},
    console:{log(...args){if(logs.length<1000)logs.push(args.join(' '))}}, network:{mode:'none'}};
  vm.createContext(sandbox);
  new vm.Script(source,{filename:'river-waterfall-builder.js'}).runInContext(sandbox,{timeout:12000});
  const version=sandbox.PLUGIN_VERSION;
  const c=test.case;
  sandbox.riverPoints=c.points.map(([x,y])=>({x,y}));
  sandbox.riverStrokeStarts=c.strokeStarts.slice();
  sandbox.riverWidth=c.riverWidth;sandbox.riverDepth=c.riverDepth;
  sandbox.waterLevel=c.waterLevel;sandbox.generateWater=c.generateWater;
  sandbox.selectedBankType=c.selectedBankType;
  const painted=vm.runInContext('getPaintedRiverbedTiles()',sandbox,{timeout:12000});
  const paintedSet={};painted.forEach(p=>paintedSet[p.x+','+p.y]=true);
  // Exactly the production section/lake planners, using real initial terrain.
  const lakes=vm.runInContext('riverLakeSections()',sandbox,{timeout:12000});
  const sections=vm.runInContext('planFlatRiverSections()',sandbox,{timeout:12000});
  const out={case:name,savedName:test.savedName,pluginVersion:version,
    map:[park.width,park.height],selectionPoints:c.points.length,paintedTiles:painted.length,
    lakeSections:lakes.map(l=>({tiles:l.tiles.length,waterZ:l.waterZ})),
    skipped:sections.skipped,spillCandidates:sections.spillCandidates.length,
    planned:[],simulation:{terrainActions:0,waterWrites:0,unsupportedCornerActions:0,
      outOfBounds:0,mutatedOriginalWetTerrain:0},tiles:[],limitations:[
       'Original plugin river-section and bank-action planner executed unmodified in a JavaScript VM',
       'Normal-corner landraise/landlower operations projected; not an OpenRCT2 GameAction emulator',
       'Post-build junction repairs and waterfall construction NOT executed',
       'Scenery/ownership barriers approximated; automatic steep-slope normalization unsupported'
    ]};
  const originalWet=cells.map(s=>s.waterHeight>0);
  let complete=true;
  for(const section of sections.sections){
    sandbox.riverPoints=section.points;
    // Re-plan using the original selected-paint protection (production order).
    sandbox.__labSectionTiles=section.tiles;sandbox.__labPainted=paintedSet;
    const terrain=vm.runInContext('buildRiverTerrainPlan(__labSectionTiles,__labPainted)',sandbox,{timeout:12000});
    if(terrain.error)throw Error(name+' terrain plan: '+terrain.error);
    sandbox.__labTerrain=terrain;
    const ops=vm.runInContext('buildTerrainOperations(__labTerrain)',sandbox,{timeout:15000});
    if(ops.error)throw Error(name+' terrain actions: '+ops.error);
    out.planned.push({flatBedTiles:section.tiles.length,bankTiles:terrain.banks.length,
        terrainActions:ops.length,cornerCoverage:ops.cornerActionTileCount,
        loweringCoverage:ops.loweringTileCoverage,referenceBase:terrain.referenceHeight,
        bottomBase:terrain.bottomBaseHeight});
    const touched=new Set();
    for (const op of ops){
      if(!['landlower','landraise'].includes(op.action)) throw Error('Unexpected action '+op.action);
      const g=op.group;
      for(let y=g.y1;y<=g.y2;y++)for(let x=g.x1;x<=g.x2;x++){
        if(x<0||y<0||x>=park.width||y>=park.height){out.simulation.outOfBounds++;continue;}
        const id=y*park.width+x,s=at(x,y);touched.add(id);
        if(op.action==='landlower' && op.selectionType===4){
          if(s.slope!==0){out.simulation.unsupportedCornerActions++;complete=false;continue;}
          s.baseHeight-=2;
        }else if(op.action==='landraise'&&op.selectionType===4){
          if(s.slope!==0){out.simulation.unsupportedCornerActions++;complete=false;continue;}
          s.baseHeight+=2;
        }else if(op.action==='landraise'&&op.selectionType>=0&&op.selectionType<4){
          // The bank planner already applies the verified 180° corner
          // conversion: selectionType is also the final *slope bit* index.
          const bit=1<<op.selectionType;
          if(s.slope&0x10 || s.slope&bit){
            // An action on an already raised corner can produce a steep shape
            // and raise adjacent corners automatically: do not guess.
            out.simulation.unsupportedCornerActions++;complete=false;continue;
          }
          s.slope |= bit;
          if(s.slope===15){s.baseHeight+=2;s.slope=0;}
        } else {out.simulation.unsupportedCornerActions++;complete=false;continue;}
      }
      out.simulation.terrainActions++;
    }
    if(c.generateWater){
      const waterZ=(terrain.bottomBaseHeight+c.waterLevel*2)*8;
      const wetTiles=section.tiles.concat(terrain.banks);
      for(const p of wetTiles){
        const i=p.y*park.width+p.x,s=cells[i];
        // From production's applyWaterBatch() and WaterSetHeightAction:
        // A tile above water level gets an empty water assignment.
        s.waterHeight=(waterZ/8>s.baseHeight)?waterZ:0;
        out.simulation.waterWrites++;
      }
    }
  }
  for(let i=0;i<cells.length;i++){
    const s=cells[i];
    const change=s.baseHeight!==park.baseHeight[i]||s.slope!==park.slope[i]||s.waterHeight!==park.waterHeight[i];
    if(!change)continue;
    const x=i%park.width,y=Math.floor(i/park.width);
    out.tiles.push({x,y,baseHeight:s.baseHeight,slope:s.slope,waterHeight:s.waterHeight/16});
    if(originalWet[i]&&(s.baseHeight!==park.baseHeight[i]||s.slope!==park.slope[i]))out.simulation.mutatedOriginalWetTerrain++;
  }
  // Patch contract waterHeight is stored as an OpenRCT2 *surface unit* (16Z)
  // in Python, so convert each mutated tile to that unit only on disk.
  out.completeNormalActionProjection=complete && out.simulation.outOfBounds===0;
  out.changedTiles=out.tiles.length;
  out.pluginLogTail=logs.filter(l=>/BRANCH PREFLIGHT|LAKE PREFLIGHT/.test(l)).slice(-5);
  if(strictProjection&&!out.completeNormalActionProjection)throw Error(name+': unsupported steep or corner actions '+out.simulation.unsupportedCornerActions);
  return out;
}
function main(){
  const args=parseArgs(process.argv.slice(2));const root=__dirname;
  const pluginPath=args.plugin||path.join(root,'river-waterfall-builder.js');
  const parkPath=args.terrain||path.join(root,'baseline-terrain.json');
  const casesPath=args.cases||path.join(root,'rjtc_test_cases.json');
  const output=args.output||path.join(root,'replay-results.json');
  const source=fs.readFileSync(pluginPath,'utf8');
  const park=JSON.parse(fs.readFileSync(parkPath,'utf8'));
  const data=JSON.parse(fs.readFileSync(casesPath,'utf8'));
  const names=args.case?[args.case]:Object.keys(data.cases);
  const results={format:1,source:path.basename(pluginPath),tests:{}};
  for(const name of names){
    if(!data.cases[name])throw Error('Unknown case '+name);
    const result=runTest(source,park,name,data.cases[name],args['strict-projection']);
    results.tests[name]=result;
    if(!args.quiet)console.log(name+': '+result.pluginVersion+' actual planner; sections '+result.planned.length+'; planned actions '+result.simulation.terrainActions+'; projected edits '+result.changedTiles+'; unsupported game actions '+result.simulation.unsupportedCornerActions);
  }
  fs.writeFileSync(output,JSON.stringify(results,null,2)+'\n');
  if(!args.quiet)console.log('Saved replay:',output);
}
try{main();}catch(e){console.error('REPLAY ERROR:',e.stack||String(e));process.exitCode=2;}