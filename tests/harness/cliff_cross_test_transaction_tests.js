#!/usr/bin/env node
'use strict';
// Cross-test regression for the user's exact CLIFFTC03 -> CLIFFTC01
// sequence. Builds both routes in one VM and one authentic Flatland_test.park
// terrain state, so a stale 4539-tile transaction cannot erase the first
// route and strand its already-placed waterfall scenery.
// Only OpenRCT2 GameActions/scenery rendering are mocked.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const park=JSON.parse(fs.readFileSync(process.argv[3]||'tests/legacy-park-lab/replay_outputs/cliff-baseline.json','utf8'));
const selection=JSON.parse(fs.readFileSync(process.argv[4]||'tests/fixtures/clifftc03_then_clifftc01.json','utf8'));
assert.equal(park.width,150);assert.equal(park.height,150);
const waterBefore=park.waterHeight.slice();
const cells=park.baseHeight.map((b,i)=>({
    type:'surface',baseHeight:b,slope:park.slope[i],
    waterHeight:park.waterHeight[i],ownership:2,hasOwnership:true
}));
const logs=[],wallScenery=[];
const map={
    size:{x:park.width,y:park.height},
    getTile(x,y){
        if(x<0||y<0||x>=park.width||y>=park.height)return null;
        return {numElements:1,elements:[cells[y*park.width+x]]};
    },
    getAllEntitiesOnTile(){return [];}
};
const sandbox={map,network:{mode:'none'},cheats:{disableClearanceChecks:true},
    context:{setTimeout(fn){fn();return 1;},clearTimeout(){},
        getRandom(){return 0.5;},
        queryAction(name,args,cb){cb({error:0});},
        executeAction(name,args,cb){
            if(name==='landsetheight'){
                const x=Math.floor(args.x/32),y=Math.floor(args.y/32),c=cells[y*park.width+x];
                c.baseHeight=args.height;c.slope=args.style;
            }
            cb({error:0});
        }},
    ui:{getWindow(){return null;},showError(){},tileSelection:{tiles:[],range:null}},
    registerPlugin(){},console:{log(...args){logs.push(args.join(' '));}}
};
vm.createContext(sandbox);
new vm.Script(source,{filename:'water-wizard.js'}).runInContext(sandbox,{timeout:30000});
function run(expr){return vm.runInContext(expr,sandbox,{timeout:30000});}
const mockNames=[
 'riverWorkUpdate','riverWorkAdvance','riverWorkAddLine','riverWorkClose',
 'riverWorkShow','riverWorkBeginStages','refreshWindow',
 'dismissCompletedRiverPreview','showRiverWaterfallCandidateHighlight',
 'waterfallPreviewOpen','refreshPathPreview'
];
for(const name of mockNames)if(typeof sandbox[name]==='function')sandbox[name]=()=>{};
sandbox.riverSpillWizard=(plan,completed)=>completed({});
sandbox.riverAuditStart=()=>{};
let snapshots=0,terraceApplies=0,rollbacks=0;
const snapshot=sandbox.rwbHybridSnapshotV09038;
sandbox.rwbHybridSnapshotV09038=function(...args){snapshots++;return snapshot(...args);};
const apply=sandbox.rwbTerraceJoinApplyV09032;
sandbox.rwbTerraceJoinApplyV09032=function(...args){terraceApplies++;return apply(...args);};
const restore=sandbox.rwbHybridRestoreV09038;
sandbox.rwbHybridRestoreV09038=function(...args){rollbacks++;return restore(...args);};
function prepare(name){
    const c=selection[name];
    Object.assign(sandbox,{
        riverPoints:c.points.map(([x,y])=>({x,y})),
        riverStrokeStarts:c.strokeStarts.slice(),
        riverWidth:c.riverWidth,riverDepth:c.riverDepth,waterLevel:c.waterLevel,
        generateWater:true,selectedBankType:'gentle_slope',
        riverPaintedBedExclusions:null,riverEnclosedBumpBedSupplement:[],
        riverAnalysisFlat:false,riverAnalysisReady:true
    });
    run('waterfallAuthorizedFootprint=null;waterfallWaterCorridor=null;');
    run('riverAnalysisSignature=riverPathSignature()');
}
function build(name){
    prepare(name);
    run('riverBuildFromWorkflow([])');
    const status=run('statusText');
    assert.ok(!/stopped|failed|invalid|preflight blocked|no safe/i.test(status),
        name+' failed: '+status+'; tail='+logs.slice(-12).join(' | '));
    return status;
}
const status03=build('CLIFFTC03');
assert.equal(terraceApplies,1,'CLIFFTC03 coordinated terrace route did not apply');
assert.equal(snapshots,1,'CLIFFTC03 must exercise the preliminary hybrid snapshot bug');
assert.equal(rollbacks,0,'CLIFFTC03 incorrectly rolled back during success');
assert.equal(run('rwbHybridSessionV09038'),null,'completed CLIFFTC03 retained stale hybrid route');
assert.equal(run('rwbHybridRollbackV09038'),null,'completed CLIFFTC03 retained stale rollback');
assert.equal(run('rwbThreeWayEndMask'),null,'completed CLIFFTC03 retained protected tile mask');
assert.equal(run('rwbTC05PartialSessionV09036'),false,'CLIFFTC03 retained hybrid session flag');
const firstResults=run('riverWaterfallCandidates.length');
assert.equal(firstResults,2,'CLIFFTC03 waterfall detection changed');
const protectedCells=[];
for(let y=52;y<=117;y++)for(let x=66;x<=102;x++){
    const t=cells[y*park.width+x],idx=y*park.width+x;
    if(t.baseHeight!==park.baseHeight[idx]||
       t.slope!==park.slope[idx]||t.waterHeight!==park.waterHeight[idx])
      protectedCells.push({idx,b:t.baseHeight,m:t.slope,w:t.waterHeight});
}
assert.ok(protectedCells.length>250,'CLIFFTC03 terrain changes were not applied');
// Simulate real waterfall scenery: the hybrid rollback must not restore
// terrain underneath these already-placed objects.
wallScenery.push({x:79,y:71,z:160,kind:'waterfall-wall'},
                 {x:82,y:92,z:96,kind:'waterfall-wall'});
const sceneryBefore=JSON.stringify(wallScenery);
const status01=build('CLIFFTC01');
assert.equal(terraceApplies,1,'CLIFFTC01 unexpectedly re-used prior terrace plan');
assert.equal(rollbacks,0,'CLIFFTC01 invoked old hybrid rollback');
assert.equal(run('rwbHybridSessionV09038'),null,'CLIFFTC01 retained old hybrid session');
assert.equal(run('rwbHybridRollbackV09038'),null,'CLIFFTC01 retained old hybrid backup');
assert.equal(JSON.stringify(wallScenery),sceneryBefore,'existing waterfall scenery changed');
for(const {idx,b,m,w} of protectedCells){
    const t=cells[idx];
    assert.deepEqual([t.baseHeight,t.slope,t.waterHeight],[b,m,w],
        'CLIFFTC01 erased prior CLIFFTC03 terrain at tile '+idx);
}
assert.equal(run('riverWaterfallCandidates.length'),1,'CLIFFTC01 should detect its own cliff waterfall');
assert.equal(run('riverWaterfallCandidates[0].directWetBoundary'),true,
    'CLIFFTC01 direct wet cliff route was lost');
assert.ok(waterBefore.every((z,i)=>!z||z===cells[i].waterHeight),
    'existing water heights changed');
// Review highlights belong to the successfully constructed hybrid's UI,
// whereas its terrain rollback snapshot must expire immediately.
run('rwbTC05PartialSessionV09036=true; rwbHybridSessionV09038={mode:"hybrid"}; rwbHybridRollbackV09038=[];');
run('rwbHybridDiscardV09077("completed hybrid preview",true)');
assert.equal(run('rwbHybridSessionV09038'),null,'completed hybrid must retire its snapshot');
assert.equal(run('rwbTC05PartialSessionV09036'),true,
    'completed hybrid must preserve skipped-waterfall review state');
run('rwbHybridDiscardV09077("next unrelated build")');
assert.equal(run('rwbTC05PartialSessionV09036'),false,
    'new build must retire old skipped-waterfall preview state');
console.log('PASS CLIFFTC03 -> CLIFFTC01 sequential real-PARK construction; '+
  protectedCells.length+' prior edited tiles preserved, 2 waterfall scenery items untouched');
console.log(JSON.stringify({plugin:sandbox.PLUGIN_VERSION,firstStatus:status03,secondStatus:status01,
    priorEdits:protectedCells.length,snapshots,terraceApplies,rollbacks,
    cliff03Candidates:firstResults,cliff01Candidates:run('riverWaterfallCandidates.length')},null,2));
