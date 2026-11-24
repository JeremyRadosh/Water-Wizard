'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('src/water-wizard.js','utf8');
function extract(a,b){let i=src.indexOf(a),j=src.indexOf(b,i+a.length);
 assert(i>=0&&j>i,'expected source anchors: '+a);return src.slice(i,j);}
const paintCode=extract('function riverFindSandySurfaceIndexV09099()','function generateRiver(');
const surfaces={};
function put(x,y,style,water,owned=true){surfaces[x+','+y]={type:'surface',surfaceStyle:style,edgeStyle:4,slope:0,baseHeight:10,waterHeight:water,hasOwnership:owned}}
put(1,1,0,0);put(2,1,0,16);put(3,1,0,0);put(4,1,0,16);put(8,8,0,0);put(6,6,0,0,false);
const warnings=[];
const state={landscapingWidth:0,landscapingOptions:{sandyShore:true},network:{mode:'none'},
 objectManager:{getAllObjects(){return [{identifier:'rct2.terrain_surface.sand',name:'Sand',index:7}]}},
 getSurface(x,y){return surfaces[x+','+y]||null;},
 riverIsOwnedSurface(s){return !!s.hasOwnership;},
 addDiagnostic(message,isError){warnings.push({message,isError});}};
vm.createContext(state);vm.runInContext(paintCode,state);
const changes=[{x:1,y:1,oldWater:0},{x:2,y:1,oldWater:16},{x:3,y:1,oldWater:0},{x:6,y:6,oldWater:0}];
const waters=[{x:3,y:1,oldWater:0},{x:4,y:1,oldWater:16}];
const out=state.riverPaintNewJoinTilesV09101(changes,waters);
assert.equal(out.painted,2,'only two new owned tiles should be painted');
assert.equal(surfaces['1,1'].surfaceStyle,7);
assert.equal(surfaces['3,1'].surfaceStyle,7);
assert.equal(surfaces['2,1'].surfaceStyle,0,'previous wet waterway untouched');
assert.equal(surfaces['4,1'].surfaceStyle,0,'other existing lake untouched');
assert.equal(surfaces['8,8'].surfaceStyle,0,'outside construction untouched');
assert.equal(surfaces['6,6'].surfaceStyle,0,'unowned tile remains untouched');
assert.equal(surfaces['2,1'].waterHeight,16,'water remains unchanged');
assert.equal(surfaces['3,1'].edgeStyle,4,'cliff edge style unchanged');
const same=state.riverPaintNewJoinTilesV09101(changes,waters);
assert.equal(same.painted,0,'repeated paint idempotent');
state.landscapingOptions.sandyShore=false;put(5,5,0,0);
assert.equal(state.riverPaintNewJoinTilesV09101([{x:5,y:5,oldWater:0}],[]).skipped,'option disabled');
assert.equal(surfaces['5,5'].surfaceStyle,0);
state.landscapingOptions.sandyShore=true;
// Validate integration for each successful constructor; not invoked during preflight.
const direct=extract("function riverBuildFromWorkflow(","function generateRiver(");
const hybrid=extract("function rwbHybridFinishMouthsV09038()","var rwbTC05PartialApprovedV09036");
assert(direct.includes("riverPaintNewJoinTilesV09101(wjPlan.changes,wjPlan.waters)"),'direct water-join missing paint');
assert(direct.includes("riverPaintNewJoinTilesV09101(tj.edits,[])"),'terrace water-join missing paint');
const directApply=direct.indexOf("rwbWaterJoinV9012Apply(wjPlan,");
const directPaint=direct.indexOf("riverPaintNewJoinTilesV09101(wjPlan.changes");
const directFailed=direct.indexOf("if(!r.success)",directApply);
assert(directApply>=0&&directFailed>directApply&&directPaint>directFailed,'direct paint must follow successful apply');
const terraceFailed=direct.indexOf("if(!tr.success)");
const terracePaint=direct.indexOf("riverPaintNewJoinTilesV09101(tj.edits");
assert(terraceFailed>=0&&terracePaint>terraceFailed,'terrace paint must follow successful apply');
assert(hybrid.includes("paintNewJoinChanges=paintNewJoinChanges.concat(p.changes)"),'hybrid join does not accumulate changes');
assert(hybrid.indexOf("riverPaintNewJoinTilesV09101(paintNewJoinChanges,paintNewJoinWaters)")>hybrid.indexOf("rwbHybridRebuildSubmergedMouthV09046(hybrid)"),'hybrid must paint only after completing shoreline edits');
console.log('PASS: Sandy Shore water/terrace/hybrid joins paint only new tiles after success; preserve pre-existing waterways, geometry and water.');
