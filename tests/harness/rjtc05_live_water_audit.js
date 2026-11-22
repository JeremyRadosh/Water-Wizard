#!/usr/bin/env node
'use strict';
// Diagnostic: replay real RJTC05 on original lake PARK with the current
// production river/waterfall terrain planners, preserving one VM and map.
// Observes post-build water vs terrain crests before any decorative churn.
// Does NOT claim to reproduce native OpenRCT2 GameAction side effects.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const p=JSON.parse(fs.readFileSync(process.argv[3]||'tests/legacy-park-lab/replay_outputs/lake-baseline.json','utf8'));
const fixture=JSON.parse(fs.readFileSync(process.argv[4]||'tests/fixtures/rjtc05_pool_hole.json','utf8'));
const {width:w,height:h}=p;
const cells=p.baseHeight.map((b,i)=>({type:'surface',baseHeight:b,slope:p.slope[i],
 waterHeight:p.waterHeight[i],ownership:2,hasOwnership:true}));
const original=cells.map(t=>({b:t.baseHeight,s:t.slope,w:t.waterHeight}));
const wallElements=new Map(),logs=[];
function get(x,y){return x>=0&&x<w&&y>=0&&y<h?cells[y*w+x]:null;}
const map={size:{x:w,y:h},rides:[],
 getTile(x,y){
   const t=get(x,y);if(!t)return null;
   const elements=[t,...(wallElements.get(x+','+y)||[])];
   return {numElements:elements.length,elements,getElement(i){return elements[i];}};
 },
 getAllEntitiesOnTile(){return []}
};
const sandbox={map,cheats:{disableClearanceChecks:true,allowSpecialColourSchemes:true},
 network:{mode:'none'},registerPlugin(){},console:{log(...args){logs.push(args.join(' '));}},
 context:{setTimeout(fn){fn();return 1;},clearTimeout(){},getRandom(){return 0.5;},
  getAllObjects:()=>[],
  queryAction(name,args,cb){cb({error:0});},
  executeAction(name,args,cb){
    if(name==='landsetheight'){
      const t=get(args.x/32,args.y/32);
      if(!t)throw Error('bad tile '+args.x+','+args.y);
      t.baseHeight=args.height;t.slope=args.style;
    }
    if(name==='wallplace'){
      const key=args.x/32+','+args.y/32;
      const els=wallElements.get(key)||[];
      els.push({type:'wall',object:args.object,baseZ:args.z,edge:args.edge});
      wallElements.set(key,els);
    }
    cb({error:0});
  }},
 ui:{getWindow(){return null;},showError(){},tileSelection:{tiles:[],range:null}}
};
vm.createContext(sandbox);
new vm.Script(src,{filename:'water-wizard.js'}).runInContext(sandbox,{timeout:30000});
function run(code){return vm.runInContext(code,sandbox,{timeout:120000});}
for(const name of ['riverWorkUpdate','riverWorkAdvance','riverWorkAddLine','riverWorkClose',
 'riverWorkShow','riverWorkBeginStages','refreshWindow','dismissCompletedRiverPreview',
 'showRiverWaterfallCandidateHighlight','waterfallPreviewOpen','refreshPathPreview',
 'waterfallWizardProgress','waterfallWizardSetControlsBusy']){
  sandbox[name]=()=>{};
}
sandbox.riverSpillWizard=(plan,callback)=>callback({});
sandbox.riverAuditStart=()=>{};
Object.assign(sandbox,{
 riverPoints:fixture.points.map(([x,y])=>({x,y})),
 riverStrokeStarts:fixture.strokeStarts.slice(),
 riverWidth:fixture.riverWidth,riverDepth:fixture.riverDepth,
 waterLevel:fixture.waterLevel,generateWater:true,
 selectedBankType:fixture.selectedBankType,
 riverPaintedBedExclusions:null,riverEnclosedBumpBedSupplement:[],
 riverAnalysisFlat:false,riverAnalysisReady:true,waterfallChurnEnabled:false
});
run('riverAnalysisSignature=riverPathSignature()');
run('riverBuildFromWorkflow([])');
const status=run('statusText');
console.log('RJTC05 RIVER STATUS '+status);
console.log('RJTC05 WATERFALL CANDIDATES '+run('riverWaterfallCandidates.length'));
const waterAfterRiver=cells.map(t=>t.waterHeight);
if(run('riverWaterfallCandidates.length')!==1){console.log(logs.slice(-50).join('\n'));process.exit(1);}
console.log('RJTC05 candidate '+JSON.stringify(run('riverWaterfallCandidates.map(c=>({from:c.upper.z,to:c.lower.z,shore:c.waterJoinShoreline}))')));
sandbox.waterfallResolveObject=()=>({index:17});
sandbox.waterfallWizardNext=()=>{};
const planned=run('waterfallWizardPlan()');
console.log('RJTC05 PLAN '+JSON.stringify({valid:planned&&planned.valid,
  shoreAnchored:planned&&planned.shoreAnchored,rows:planned&&planned.rows&&planned.rows.length,
  warning:planned&&planned.warnings,falls:planned&&planned.dropTiles&&planned.dropTiles.length}));
if(!planned||!planned.valid){console.log(logs.slice(-55).join('\n'));process.exit(1);}
run('waterfallWizardBuildCore({ordinal:1,click:Date.now(),controlsMs:0,workUiMs:0})');
console.log('RJTC05 WATERFALL STATUS '+run('statusText'));
const auth=run('waterfallGetAuthorizedFootprint()'),wetAllowed=run('waterfallGetWaterCorridor()');
const isolated=[];
for(let yy=60;yy<=72;yy++)for(let xx=54;xx<=67;xx++){
 const t=get(xx,yy);if(!t||t.waterHeight!==0)continue;
 const neighbors=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>get(xx+dx,yy+dy));
 const water=neighbors.map(n=>n&&n.waterHeight);
 if(water[0]&&water.every(v=>v===water[0]))
    isolated.push({x:xx,y:yy,original:original[yy*w+xx],
      afterRiver:waterAfterRiver[yy*w+xx],final:{base:t.baseHeight,slope:t.slope,water:t.waterHeight},
      adjoiningWater:water[0],authorized:!!auth[xx+','+yy],wetAllowed:!!wetAllowed[xx+','+yy],
      partOfPlannedRows:planned.rows.some(row=>row.tiles.some(p=>p.x===xx&&p.y===yy))});
}
console.log('RJTC05 DRY WATER-ENCLOSED TILES '+JSON.stringify(isolated));
assert.equal(original[67*w+57].w,0,'RJTC05 original fixture unexpectedly has water at 57,67');
assert.equal(waterAfterRiver[67*w+57],0,'RJTC05 river planner should leave the original bank gap for waterfall planning');
assert.equal(get(57,67).waterHeight,288,'RJTC05 waterfall must fill exact enclosed gap at 57,67');
assert.ok(Math.max(...[0,1,2,3].map(c=>run('rwbWJCorner('+get(57,67).baseHeight+','+get(57,67).slope+','+c+')')))*8<288,
   'repaired RJTC05 water tile must have all terrain corners below its water surface');
assert.deepEqual(isolated,[],'no fully enclosed dry tile allowed near RJTC05 waterfall');
const tiles=[];
for(let y=61;y<=70;y++)for(let x=56;x<=64;x++){
 const i=y*w+x,t=cells[i],orig=original[i],rw=waterAfterRiver[i];
 const cornerMax=Math.max(...[0,1,2,3].map(n=>run('rwbWJCorner('+t.baseHeight+','+t.slope+','+n+')')));
 const riverWater=rw>0;
 if(riverWater||t.waterHeight>0||orig.w>0)
    tiles.push({x,y,base:t.baseHeight,slope:'0x'+t.slope.toString(16),
      cornerMax,water:t.waterHeight,afterRiver:rw,originalWet:orig.w,
      missingWater:rw>0&&t.waterHeight!==rw,
      exposedCrest:t.waterHeight>0&&cornerMax*8>=t.waterHeight});
}
console.log('RJTC05 LOCAL WATER AUDIT '+JSON.stringify(tiles));
const lost=tiles.filter(t=>t.missingWater),exposed=tiles.filter(t=>t.exposedCrest);
console.log('RJTC05 SUMMARY '+JSON.stringify({
 lostWater:lost,exposedWaterCrests:exposed,
 logEnd:logs.filter(x=>/WATERFALL|CHURN/.test(x)).slice(-22)}));
