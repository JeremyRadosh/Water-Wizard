'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const start=source.indexOf('function waterfallPlanTerminalShoreCrestsV09080(');
const end=source.indexOf('function waterfallPlanEnclosedPoolWaterV09079(',start);
assert(start>=0&&end>start,'terminal crest repair is present');
const extracted=source.slice(start,end);
const lips=[{x:59,y:66},{x:60,y:67},{x:61,y:68}];
function caseRun(edit,plan={shoreAnchored:true,dropTiles:lips}){
 const grid={};
 for(let x=55;x<=67;x++)for(let y=62;y<=73;y++)
  grid[x+','+y]={baseHeight:34,slope:0,waterHeight:0,numElements:1,ownership:2};
 grid['62,69']={baseHeight:34,slope:8,waterHeight:0,numElements:1,ownership:2};
 grid['61,69']={baseHeight:32,slope:0,waterHeight:288,numElements:1,ownership:2};
 grid['62,68']={baseHeight:32,slope:0,waterHeight:272,numElements:2,ownership:2};
 grid['62,70']={baseHeight:34,slope:12,waterHeight:0,numElements:1,ownership:2};
 grid['63,69']={baseHeight:32,slope:12,waterHeight:272,numElements:1,ownership:2};
 if(edit)edit(grid);
 const env={
  map:{getTile(x,y){const t=grid[x+','+y];return t?{numElements:t.numElements}:null;}},
  getSurface(x,y){return grid[x+','+y]||null;},
  riverIsOwnedSurface(t){return t.ownership===2;},
  isInsideMap(x,y){return x>=0&&y>=0&&x<150&&y<150;},
  rwbWJCorner(b,s,c){return b+(((((s&3)<<2)|((s&12)>>2))&(1<<c))?2:0);},
  isValidWaterWorldZ(z){return Number.isInteger(z)&&z>0&&z%16===0;},
  worldZToBaseHeight(z){return z/8;},
  WATER_SURFACE_STEP_Z:16,log(){}
 };
 vm.createContext(env);
 vm.runInContext(extracted+'\nthis.repair=waterfallPlanTerminalShoreCrestsV09080;',env);
 const changed=[],authorized={};Object.keys(grid).forEach(k=>authorized[k]=true);
 const result=env.repair(changed,plan,authorized);
 return {result,changed};
}
const positive=caseRun();
assert.equal(positive.result.count,1);
const t=positive.changed[0];
assert.equal(t.x,62);assert.equal(t.y,69);
assert.equal(t.oldBase,34);assert.equal(t.newBase,34);
assert.equal(t.oldSlope,8);assert.equal(t.newSlope,12);
assert.equal(t.oldWater,0);assert.equal(t.newWater,0);
assert.equal(t.cornerTransition,true);
assert.equal(caseRun(null,{shoreAnchored:false,dropTiles:lips}).result.count,0);
assert.equal(caseRun(null,{shoreAnchored:true,dropTiles:[{x:13,y:17}]}).result.count,0);
assert.equal(caseRun(g=>g['62,68'].waterHeight=288).result.count,0);
assert.equal(caseRun(g=>g['62,69'].slope=12).result.count,0);
assert.equal(caseRun(g=>g['62,69'].numElements=2).result.count,0);
console.log('PASS: RJTC05 terminal dry-crest repair and five negative controls');
