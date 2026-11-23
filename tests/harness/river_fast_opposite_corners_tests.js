'use strict';
// Tests actual production fast-profile validation and direct commit for the
// formerly rejected two-opposite-corner shape from the v0.9099 user log.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/water-wizard.js','utf8');
function extract(from,to){
  const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
  assert(a>=0&&b>a,'Missing production function: '+from);
  return source.slice(a,b);
}
const shared=extract('function rwbWJRotateSlope(mask){','function rwbWaterJoinV9012Plan(');
const corner=extract('function getTileCornerVertexKey(tile, corner) {','function hasProcessedNeighbour(');
const fast=extract('function rwbRiverFastProfileFromCornersV09023(heights){','function buildTerrainOperations(');
const ctx={
    network:{mode:'none'},
    context:{setTimeout(fn){fn();}},
    riverWorkUpdate(){},
    riverIsOwnedSurface(s){return !!s.hasOwnership},
};
vm.createContext(ctx);
vm.runInContext(shared+corner+fast,ctx);
assert.equal(ctx.rwbRiverFastProfileFromCornersV09023([12,14,12,14]).slope,10);
assert.equal(ctx.rwbRiverFastProfileFromCornersV09023([14,12,14,12]).slope,5);
// Every 2-level corner bitmask is representable by RCT2, including valleys.
for(let mask=0;mask<16;mask++){
  const heights=[0,1,2,3].map(n=>12+((mask&(1<<n))?2:0));
  const profile=ctx.rwbRiverFastProfileFromCornersV09023(heights);
  assert(profile,'Rejected legal normal slope mask '+mask);
  for(let n=0;n<4;n++)
    assert.equal(ctx.rwbWJCorner(profile.base,profile.slope,n),heights[n]);
}
for(const heights of [[12,14,12,14],[14,12,14,12]]){
  const surface={type:'surface',slope:0,baseHeight:14,waterHeight:0,hasOwnership:true};
  ctx.map={
    getTile(x,y){assert.equal(x,125);assert.equal(y,116);return {elements:[surface]};},
    getAllEntitiesOnTile(){return [];}
  };
  ctx.getSurface=()=>surface;
  const heightsByVertex={};
  [0,1,2,3].forEach(n=>heightsByVertex[ctx.getTileCornerVertexKey({x:125,y:116},n)]=heights[n]);
  const terrain={plan:[{x:125,y:116}],referenceHeight:14};
  const ops=[{action:'landraise'}];ops.fastVertexHeights=heightsByVertex;
  const plan=ctx.rwbRiverFastPrepareV09023(terrain,ops);
  assert.equal(plan.profiles.length,1,'Mixed corner must not cause whole-river fallback');
  let done=false;
  ctx.rwbRiverFastApplyV09023(plan,(ok,changed,error)=>{
    assert.equal(ok,true,error);assert.equal(changed,1);done=true;
  });
  assert.equal(done,true);assert.equal(surface.baseHeight,12);
  assert.equal(surface.slope,plan.profiles[0].slope);
  assert.equal(surface.waterHeight,0);
}
console.log('PASS: 16 normal-slope masks, both mixed-corner bank profiles, fast validation, atomic commit');
