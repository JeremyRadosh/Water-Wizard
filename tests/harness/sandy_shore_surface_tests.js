'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/water-wizard.js','utf8');
const begin=source.indexOf('function riverFindSandySurfaceIndexV09099()');
const end=source.indexOf('function generateRiver(',begin);
assert(begin>0&&end>begin,'real production sand-paint helper must exist');
const helper=source.slice(begin,end);
const surfaces={},make=(x,y,style,water=0)=>surfaces[x+','+y]={type:'surface',surfaceStyle:style,edgeStyle:7,
  slope:4,waterHeight:water,baseHeight:24,hasOwnership:true};
make(2,2,0);make(3,2,0,64);make(4,2,0);make(99,99,0);
const sand={identifier:'rct2.terrain_surface.sand',name:'Sand',index:6};
const objects=[{identifier:'rct2.terrain_surface.grass',name:'Grass',index:0},sand];
const sandbox={
  landscapingWidth:0,
  landscapingOptions:{sandyShore:true},
  objectManager:{getAllObjects(type){assert.equal(type,'terrain_surface');return objects;}},
  getSurface(x,y){return surfaces[x+','+y]||null;},
  riverIsOwnedSurface(s){return s.hasOwnership===true;},
  network:{mode:'none'}
};
vm.createContext(sandbox);vm.runInContext(helper,sandbox);
const paint=sandbox.riverPaintSandyTerrainV09099;
assert.equal(sandbox.riverFindSandySurfaceIndexV09099(),6,'loaded object index selected by identifier');
let r=paint([{x:2,y:2},{x:3,y:2}],[{x:4,y:2},{x:2,y:2}]);
assert.equal(r.painted,3);
assert.equal(surfaces['2,2'].surfaceStyle,6);
assert.equal(surfaces['3,2'].surfaceStyle,6,'riverbed underwater is painted');
assert.equal(surfaces['4,2'].surfaceStyle,6);
assert.equal(surfaces['99,99'].surfaceStyle,0,'outside river untouched');
assert.equal(surfaces['3,2'].waterHeight,64,'water preserved');
assert.equal(surfaces['3,2'].edgeStyle,7,'edge style preserved');
assert.equal(surfaces['3,2'].slope,4,'slope preserved');
sandbox.landscapingOptions.sandyShore=false;make(5,2,0);
r=paint([{x:5,y:2}],[]);assert.equal(r.skipped,'option disabled');assert.equal(surfaces['5,2'].surfaceStyle,0);
sandbox.landscapingOptions.sandyShore=true;sandbox.network.mode='client';
r=paint([{x:5,y:2}],[]);assert.match(r.skipped,/single-player/);assert.equal(surfaces['5,2'].surfaceStyle,0);
sandbox.network.mode='none';objects.splice(1);
r=paint([{x:5,y:2}],[]);assert.match(r.skipped,/not loaded/);assert.equal(surfaces['5,2'].surfaceStyle,0);
objects.push(sand);
make(6,2,0);surfaces['6,2'].hasOwnership=false;
r=paint([{x:6,y:2},{x:5,y:2}],[]);
assert.equal(r.painted,1);assert.equal(surfaces['6,2'].surfaceStyle,0);
console.log('PASS: opt-in Sandy Shore surface painting, loaded index resolution, safety and water/edge invariants');
