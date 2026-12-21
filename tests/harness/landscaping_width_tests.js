'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('src/water-wizard.js','utf8');
const a=src.indexOf('function riverFindSandySurfaceIndexV09099()');
const b=src.indexOf('function generateRiver(',a);
assert(a>=0&&b>a,'production surface paint helpers missing');
const paint=src.slice(a,b);
const config=src.slice(src.indexOf('function getCalculatedTotalWidth()'),src.indexOf('function getWaterLevelItems()'));
function world(width,kind){
 const surfaces={},objects=[
  {identifier:'rct2.terrain_surface.sand',name:'Sand',index:6},
  {identifier:'rct2.terrain_surface.grass_clumps',name:'Dirt & Grass Clumps',index:7},
  {identifier:'rct2.terrain_surface.rock',name:'Rock',index:8}];
 function put(x,y,water=0,owned=true,style=0){
  surfaces[x+','+y]={type:'surface',surfaceStyle:style,baseHeight:28,slope:0,
    waterHeight:water,edgeStyle:4,hasOwnership:owned};
 }
 for(let x=2;x<=36;x++)for(let y=2;y<=28;y++)put(x,y);
 let bed=[],bank=[];
 for(let x=10;x<=25;x++){
  put(x,10,32);bed.push({x,y:10});
  for(let y=11;y<=12;y++)bank.push({x,y});
 }
 put(20,16,32); // Existing unrelated water must not be painted.
 put(19,15,0,false); // Existing unowned land must be protected.
 const state={landscapingWidth:width,landscapingOptions:{
  sandyShore:kind==='sand',lushVegetation:kind==='forest'},
  network:{mode:'none'},objectManager:{getAllObjects(){return objects;}},
  getSurface(x,y){return surfaces[x+','+y]||null;},
  map:{getTile(x,y){let s=surfaces[x+','+y];return s?{elements:[s]}:null;}},
  riverIsOwnedSurface(s){return !!s.hasOwnership;},addDiagnostic(){}};
 vm.createContext(state);vm.runInContext(paint,state);
 return {surfaces,state,bed,bank,put};
}
function run(width,kind){
 const w=world(width,kind);
 const r=kind==='sand'?w.state.riverPaintSandyTerrainV09099(w.bed,w.bank):
  w.state.riverPaintForestV09102(w.bed,w.bank,false);
 assert(!r.error&&!r.skipped,JSON.stringify(r));
 assert.equal(w.surfaces['20,10'].waterHeight,32,'Do not modify river water');
 assert.equal(w.surfaces['20,16'].surfaceStyle,0,'Unrelated wet waterway unchanged');
 assert.equal(w.surfaces['19,15'].surfaceStyle,0,'Unowned landscaping ring unchanged');
 assert.equal(w.surfaces['20,12'].baseHeight,28,'Terrain height preserved');
 assert.equal(w.surfaces['20,12'].edgeStyle,4,'Terrain edge preserved');
 return w;
}
for(const kind of ['sand','forest']){
 const off=run(0,kind);
 assert.notEqual(off.surfaces['18,12'].surfaceStyle,0,
  kind+' width 0 must still paint structural riverbanks');
 assert.equal(off.surfaces['18,13'].surfaceStyle,0,
  kind+' width 0 must not paint any flat ground outside structural riverbanks');
 assert.equal(off.surfaces['18,15'].surfaceStyle,0,
  kind+' width 0 must not paint outer tiles beyond riverbanks');
 const one=run(1,kind);
 assert.equal(one.surfaces['18,13'].surfaceStyle,kind==='sand'?6:7,
  kind+' first additional ring uses correct texture');
 assert.equal(one.surfaces['18,14'].surfaceStyle,0,
  kind+' width 1 must not paint second additional ring');
 const three=run(3,kind);
 for(let y=13;y<=15;y++)
  assert.equal(three.surfaces['18,'+y].surfaceStyle,kind==='sand'?6:7,
   kind+' width 3 must paint contiguous extra ring '+y);
 assert.equal(three.surfaces['18,16'].surfaceStyle,0,
  kind+' width 3 must not paint beyond selected halo');
 assert.equal(three.surfaces['19,15'].surfaceStyle,0,
  kind+' extra halo may not paint unowned land');
 const six=run(6,kind);
 assert.equal(six.surfaces['18,17'].surfaceStyle,kind==='sand'?6:7,
  kind+' expanded radius six must reach new farther band');
}
const metrics=new Function('riverWidth','riverDepth','landscapingWidth',config+
 'return [getCalculatedTotalWidth(),getCalculatedTotalLandscapingWidth()]');
assert.deepEqual(metrics(4,2,0),[8,8]);
assert.deepEqual(metrics(4,2,3),[8,14]);
assert.deepEqual(metrics(4,2,6),[8,20]);
assert(src.includes('var signature=riverWidth+"/"+riverDepth+"/"+landscapingWidth'),
 'Highlight cache must invalidate when landscaping width changes');
assert(src.includes('return riverPreviewBedOnlyV09162 ? riverWidth : getCalculatedTotalLandscapingWidth();'),
 'Full highlight mode must use full landscaping width');
assert(src.includes('buildRiverTileList(highlightW,true)') && src.includes('var highlightW=riverGetPreviewHighlightWidthV09162();'),
 'Highlight must route through preview highlight width helper');
assert(src.includes('hwDrag=riverGetPreviewHighlightWidthV09162(),half=Math.floor(hwDrag/2)'),
 'Active brush must follow preview highlight width');
console.log('PASS: adjustable 0/1/3/6 decorative edge; Forest and Sand halo, unchanged water/terrain/ownership and preview width');
