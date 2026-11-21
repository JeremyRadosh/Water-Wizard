#!/usr/bin/env node
'use strict';
// Runs production TC07 planner on the actual PRE .park surface export.
// This is a bounded offline surface simulation, not an OpenRCT2 engine replay.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const pluginPath=process.argv[2]||'src/water-wizard.js';
const terrainPath=process.argv[3]||'tests/legacy-park-lab/tc07-terrain.json';
const testPath=process.argv[4]||'tests/fixtures/tc07_case.json';
const source=fs.readFileSync(pluginPath,'utf8');
const park=JSON.parse(fs.readFileSync(terrainPath,'utf8'));
const cas=JSON.parse(fs.readFileSync(testPath,'utf8'));
assert.equal(park.width,150);assert.equal(park.height,150);
const logs=[];
const cells=park.baseHeight.map((baseHeight,i)=>({
    type:'surface',baseHeight,slope:park.slope[i],
    waterHeight:park.waterHeight[i],ownership:2,hasOwnership:true
}));
const original=cells.map(s=>({b:s.baseHeight,m:s.slope,w:s.waterHeight}));
const map={
    size:{x:park.width,y:park.height},
    getTile(x,y){
        if(x<0||y<0||x>=park.width||y>=park.height)return null;
        return {numElements:1,elements:[cells[y*park.width+x]]};
    },
    getAllEntitiesOnTile(){return [];}
};
const sandbox={map,network:{mode:'none'},
    context:{setTimeout(f){f();return 1;},clearTimeout(){},getRandom(){return 0.5;}},
    ui:{getWindow(){return null;},showError(){}},registerPlugin(){},
    console:{log(...a){logs.push(a.join(' '));}}};
vm.createContext(sandbox);
new vm.Script(source,{filename:pluginPath}).runInContext(sandbox,{timeout:25000});
Object.assign(sandbox,{riverPoints:cas.points.map(([x,y])=>({x,y})),
    riverStrokeStarts:cas.strokeStarts,riverWidth:cas.riverWidth,riverDepth:cas.riverDepth,
    waterLevel:cas.waterLevel,generateWater:cas.generateWater,selectedBankType:cas.selectedBankType});
function run(expr){return vm.runInContext(expr,sandbox,{timeout:25000});}
const painted=run('getPaintedRiverbedTiles()');
const sections=run('planFlatRiverSections()');
const lakes=run('riverLakeSections()');
const mask=run('waterfallGetAuthorizedFootprint()');
assert.equal(painted.length,157,'canonical TC07 painted route changed');
assert.equal(sections.sections.length,4,'canonical TC07 flat sections changed');
assert.equal(lakes.length,2,'TC07 should touch exactly two original waterbodies');
sandbox.__empty=[];
assert.equal(run('rwbAdaptiveGradientJoinPlanV09071(__empty,__empty,{},[])'),null);
Object.assign(sandbox,{__empty:[],__sections:sections.sections,__lakes:lakes,
    __mask:mask,__painted:painted});
const plan=run('rwbAdaptiveGradientJoinPlanV09071(__sections,__lakes,__mask,__painted)');
assert.ok(plan&&!plan.error,'adaptive planner refused TC07: '+(plan&&plan.error));
assert.equal(plan.mode,'terrace_join');
assert.equal(plan.stats.slopedBed,20);
assert.ok(plan.stats.depthClamped>0,'hill should constrain bank depth');
assert.ok(plan.edits.length>250&&plan.edits.length<546,'unexpected TC07 edit footprint');
// Exactly sixteen deliberately short, rock-faced waterfall endcap edges.
 // Every other edge remains unchanged; the independent audit below verifies
 // no new dry/dry seams, no taller cliffs and no disturbances away from falls.
assert.equal(plan.stats.fullNonCliffAfter-plan.stats.fullNonCliffBefore,32);
assert.equal(plan.waters.length,265,'TC07 should retain river-water width without protruding side terraces');
assert.equal(plan.stats.bankWater,146,'coherent bank-water footprint should be preserved');
assert.equal(plan.stats.trimmedBankWater,0,'taper stage should replace ad-hoc fringe trimming');
assert.equal(plan.stats.isolatedPoolRepairs,1,'single-tile lower pool must be merged into lake water');
assert.equal(plan.stats.taperTrim,8,'cascade transitions must withdraw eight unsupported optional bank-water tiles');
assert.equal(plan.stats.restoredDryShoreEdges,4,'rebuild four original-height dry shoreline crests');
assert.equal(plan.stats.crestDriedBankTiles,9,'crest support should replace invalid optional water');
assert.equal(plan.stats.invisiblePoolEdges,0,'no hanging, fully unsupported waterfall pool edge');
assert.equal(plan.stats.undressedWaterStepEdges,0,'no unscened lower water-level edge at optional bank');
assert.equal(plan.stats.partialSlopeShorelines,0,'no partially supported waterfall waterline remains');
assert.equal(plan.stats.waterlineCaps,8,'eight dry-bank waterfall rock endcaps must be added');
assert.equal(plan.stats.waterlineCapCliffs,16,'only sixteen one-height rock endcap edges are authorized');

assert.equal(plan.sections.length,5,'single-tile lower-water waterfall tier must be removed');
assert.ok(plan.sections.every(s=>s.tiles.length>=2),'isolated one-tile waterfall terrace');
for(const p of plan.edits){
    assert.ok(mask[p.x+','+p.y],'edit outside painted/bank selection: '+p.x+','+p.y);
    assert.ok(!p.oldWater||p.oldWater===p.newWater,'original lake water modified');
    assert.ok(p.newWater===0||(p.newWater>=16&&p.newWater%16===0),'invalid water Z');
}
 sandbox.__gradientPlan=plan;
const stale=plan.anchors.find(a=>!mask[a.x+','+a.y]);
assert.ok(stale,'missing unchanged outside anchor');
const anchorTile=cells[stale.y*park.width+stale.x];
anchorTile.baseHeight+=2;
let staleResult=run('rwbTerraceJoinApplyV09032(__gradientPlan)'); // install plan first
assert.equal(staleResult.success,false,'stale anchor should abort');
assert.equal(plan.edits.every(p=>{
    const c=cells[p.y*park.width+p.x],o=original[p.y*park.width+p.x];
    return c.baseHeight===o.b&&c.slope===o.m&&c.waterHeight===o.w;
}),true,'stale abort mutated a tile');
anchorTile.baseHeight-=2;
const result=run('rwbTerraceJoinApplyV09032(__gradientPlan)');
assert.ok(result.success,'transaction failed: '+result.error);
for(const p of plan.edits){
    const c=cells[p.y*park.width+p.x];
    assert.equal(c.baseHeight,p.newBase);
    assert.equal(c.slope,p.newSlope);
    assert.equal(c.waterHeight,p.newWater);
}
assert.equal(cells.every((c,i)=>original[i].w===0||c.waterHeight===original[i].w),true,'lake water changed');

// Independently decode actual OpenRCT2 native slope bits, rather than asking
// the production planner to audit its own (possibly incorrect) orientation.
// Its earlier unrotated slope encoder produced 1,000+ visibly torn edges
// while incorrectly reporting a seamless virtual field.
function physicalCorner(t,c){
    const native=t.m,physical=(native&16)|((native&3)<<2)|((native&12)>>2);
    let z=t.b+((physical&(1<<c))?2:0);
    if(physical&16){
        let missing=-1;
        for(let j=0;j<4;j++)if(!(physical&(1<<j))){missing=j;break;}
        if(missing>=0&&c===(missing+2)%4)z+=2;
    }
    return z;
}
function gapOnEdge(a,b,pairs){
    return Math.max(...pairs.map(([c,d])=>Math.abs(physicalCorner(a,c)-physicalCorner(b,d))));
}
// Water on a bank slope is only valid if it has space to meet all
// adjacent *dry* terrain. A lowered dry neighbor below the new bank's
// waterline creates an invisible water edge, even with zero terrain seams.
const wetBank=new Set(),paintedSet=new Set(painted.map(p=>p.x+','+p.y));
for(const p of plan.edits){
    if(p.oldWater||!p.newWater||paintedSet.has(p.x+','+p.y))continue;
    wetBank.add(p.x+','+p.y);
    for(const [dx,dy,cornerPairs] of [
        [1,0,[[3,0],[2,1]]],[-1,0,[[0,3],[1,2]]],
        [0,1,[[1,0],[2,3]]],[0,-1,[[0,1],[3,2]]]
    ]){
        const nx=p.x+dx,ny=p.y+dy;
        if(nx<0||ny<0||nx>=park.width||ny>=park.height)continue;
        const neigh=cells[ny*park.width+nx];
        if(neigh.waterHeight)continue;
        const dry={b:neigh.baseHeight,m:neigh.slope};
        const dryHigh=Math.max(...cornerPairs.map(pair=>physicalCorner(dry,pair[1])))*8;
        assert.ok(dryHigh>=p.newWater,
           'bank water would face lower dry terrain at '+p.x+','+p.y+' > '+nx+','+ny);
    }
}
assert.equal(wetBank.size,146,'river bank water must still extend beyond painted riverbed');

// Independent waterline audit against the FINAL committed native slope
// encoding; this test does not use the production solver's virtual corners.
// A complete two-corner dry edge below the water surface is invisible support.
const physPairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
const physDirs=[[1,0],[-1,0],[0,1],[0,-1]];
const dropSeeds=[];
for(const pt of painted){
    const i=pt.y*park.width+pt.x,z=cells[i].waterHeight;
    if(physDirs.some(([dx,dy])=>{
        const xx=pt.x+dx,yy=pt.y+dy;
        if(xx<0||yy<0||xx>=park.width||yy>=park.height)return false;
        return paintedSet.has(xx+','+yy)&&cells[yy*park.width+xx].waterHeight!==z;
    }))dropSeeds.push(pt);
}
const nearDrop=new Set();
for(const p of dropSeeds)for(let dx=-5;dx<=5;dx++)
    for(let dy=-5+Math.abs(dx);dy<=5-Math.abs(dx);dy++)
        nearDrop.add((p.x+dx)+','+(p.y+dy));
let physicalPoolOverhangs=0,physicalPartialBankEdges=0;
for(const [id] of [...wetBank].map(k=>[k])){
    if(!nearDrop.has(id))continue;
    const [x,y]=id.split(',').map(Number),water=cells[y*park.width+x].waterHeight;
    for(let j=0;j<4;j++){
        const [dx,dy]=physDirs[j],xx=x+dx,yy=y+dy;
        if(xx<0||yy<0||xx>=park.width||yy>=park.height)continue;
        const other=cells[yy*park.width+xx];if(other.waterHeight)continue;
        const phys={b:other.baseHeight,m:other.slope};
        const hs=physPairs[j].map(pair=>physicalCorner(phys,pair[1])*8);
        if(Math.max(...hs)<water)physicalPoolOverhangs++;
        else if(Math.min(...hs)<water)physicalPartialBankEdges++;
    }
}
assert.equal(physicalPoolOverhangs,0,'actual OpenRCT2 slope encoding leaves hanging waterfall water tiles');
assert.equal(physicalPartialBankEdges,0,'one-corner support also exposes pool water edges in OpenRCT2');
assert.ok(dropSeeds.length>=8,'waterfall transition coverage unexpectedly absent');

const fixedIsland=cells[57*park.width+129];
assert.equal(fixedIsland.waterHeight,96,'TC07 one-tile depression should inherit surrounding 96-Z water');
const auditedEdges=new Set();
let correctlyOriented=0,exposedBankSeams=0,verifiedRockCaps=0;
for(const p of plan.edits){
    for(const [dx,dy,pairs] of [
        [1,0,[[3,0],[2,1]]],[-1,0,[[0,3],[1,2]]],
        [0,1,[[1,0],[2,3]]],[0,-1,[[0,1],[3,2]]]
    ]){
        const x=p.x,y=p.y,nx=x+dx,ny=y+dy;
        if(nx<0||ny<0||nx>=park.width||ny>=park.height)continue;
        const id=[y*park.width+x,ny*park.width+nx].sort((a,b)=>a-b).join(':');
        if(auditedEdges.has(id))continue;
        auditedEdges.add(id);
        const a=y*park.width+x,b=ny*park.width+nx;
        const oldGap=gapOnEdge(original[a],original[b],pairs);
        const nowA={b:cells[a].baseHeight,m:cells[a].slope},
              nowB={b:cells[b].baseHeight,m:cells[b].slope};
        const newGap=gapOnEdge(nowA,nowB,pairs);
        if(newGap>oldGap){
            const wetA=cells[a].waterHeight>0,wetB=cells[b].waterHeight>0;
            assert.equal(oldGap,0,'new cliff arose on an already imperfect seam');
            assert.equal(newGap,2,'waterfall dry-bank rock endcap must be exactly one terrain height');
            assert.notEqual(wetA,wetB,'new cliff faces must separate wet waterfall and dry bank only');
            assert.ok(nearDrop.has(x+','+y)||nearDrop.has(nx+','+ny),
                'new waterfall rock face unexpectedly far from a waterfall');
            verifiedRockCaps++;
        }
        if(newGap>2)exposedBankSeams++;
        correctlyOriented++;
    }
}
assert.ok(correctlyOriented>850,'TC07 physical-edge regression did not cover the repaired banks');
assert.equal(exposedBankSeams,0,'no newly tall physical bank cliff');
assert.equal(verifiedRockCaps,16,'endcap seam allowance must be limited to sixteen short edges');

const selected=new Set(painted.map(p=>p.x+','+p.y)),reached=new Set(),queue=[painted[0]];
reached.add(painted[0].x+','+painted[0].y);
for(let i=0;i<queue.length;i++){
    const p=queue[i],s=cells[p.y*park.width+p.x];
    assert.ok(s.waterHeight>0,'painted dry tile: '+p.x+','+p.y);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const id=(p.x+dx)+','+(p.y+dy);
        if(selected.has(id)&&!reached.has(id)){reached.add(id);queue.push({x:p.x+dx,y:p.y+dy});}
    }
}
assert.equal(reached.size,painted.length,'selected riverbed physically disconnected');
sandbox.__newSections=plan.sections;
run('detectRiverWaterfallCandidates(__newSections,true)');
const candidates=sandbox.riverWaterfallCandidates;
assert.equal(candidates.length,4,'TC07 should have four coherent cascades, not an isolated fifth one');
let valid=0;
for(const c of candidates){
    sandbox.__candidate=c;
    const w=run('waterfallPlanWetEdgeCandidate(__candidate)');
    if(w&&w.valid&&w.dropTiles&&w.dropTiles.length)valid++;
}
assert.equal(valid,candidates.length,'a waterfall lip is unbuildable');

// TC07 actual churn positions from the 2026-11-21 in-game diagnostic log.
// Churn is decorative; it must NEVER re-carve a preformed dry rock endcap.
// Previously that second terraforming pass silently undid every new cap.
const loggedChurn=[
 [113,83],[115,84],[116,84],[114,81],[115,82],[116,81],[117,81],[115,81],
 [117,79],[116,80],[115,80],[116,79],[118,79],
 [116,78],[117,78],[118,78],[119,78]
];
const dryBeforeChurn=new Map();
for(let y=0;y<park.height;y++)for(let x=0;x<park.width;x++){
    const c=cells[y*park.width+x];
    if(c.waterHeight===0)dryBeforeChurn.set(x+','+y,[c.baseHeight,c.slope]);
}
for(const [x,y] of loggedChurn){
    const surface=cells[y*park.width+x];
    sandbox.__churnX=x;sandbox.__churnY=y;sandbox.__churnZ=surface.waterHeight;
    assert.ok(surface.waterHeight>0,'recorded churn point is no longer water: '+x+','+y);
    assert.equal(run('waterfallChurnSubmergeTile(__churnX,__churnY,__churnZ)'),true,
        'churn tile submersion was unexpectedly rejected at '+x+','+y);
}
for(const [id,[b,m]] of dryBeforeChurn){
    const [x,y]=id.split(',').map(Number),c=cells[y*park.width+x];
    assert.equal(c.baseHeight,b,'churn illegally re-terraced dry bank at '+id);
    assert.equal(c.slope,m,'churn illegally altered waterfall rock cap at '+id);
}
let postChurnPartial=0,postChurnUnsupported=0;
for(const id of nearDrop){
    const [x,y]=id.split(',').map(Number);
    if(x<1||y<1||x>=park.width-1||y>=park.height-1)continue;
    const s=cells[y*park.width+x];if(!s.waterHeight)continue;
    for(const [dx,dy,pairs] of [
       [1,0,[[3,0],[2,1]]],[-1,0,[[0,3],[1,2]]],
       [0,1,[[1,0],[2,3]]],[0,-1,[[0,1],[3,2]]]
    ]){
       const other=cells[(y+dy)*park.width+x+dx];
       if(other.waterHeight)continue;
       const heights=pairs.map(pair=>physicalCorner({b:other.baseHeight,m:other.slope},pair[1])*8);
       if(Math.max(...heights)<s.waterHeight)postChurnUnsupported++;
       else if(Math.min(...heights)<s.waterHeight)postChurnPartial++;
    }
}
assert.equal(postChurnUnsupported,0,'churn reintroduced a floating water edge');
assert.equal(postChurnPartial,0,'churn reintroduced a partially supported water edge');
console.log(JSON.stringify({result:'PASS',plugin:sandbox.PLUGIN_VERSION,
    originalLakeWaterPreserved:true,painted:painted.length,waterConnected:reached.size,
    surfaceEdits:plan.edits.length,newWater:plan.waters.length,wetBank:wetBank.size,waterlineCaps:plan.stats.waterlineCaps,verifiedRockCaps,postChurnUnsupported,postChurnPartial,isolatedPoolRepairs:plan.stats.isolatedPoolRepairs,physicalPoolOverhangs,physicalPartialBankEdges,crestRestores:plan.stats.restoredDryShoreEdges,taperTrim:plan.stats.taperTrim,
    independentlyDecodedEdges:correctlyOriented,exposedBankSeams,sharedEdges:plan.stats.fullEdges,discrepancyBefore:plan.stats.fullNonCliffBefore,
    discrepancyAfter:plan.stats.fullNonCliffAfter,originalCliffs:plan.stats.originalCliffs,
    depthLimitedVertices:plan.stats.depthClamped,waterfallCandidates:valid},null,2));
