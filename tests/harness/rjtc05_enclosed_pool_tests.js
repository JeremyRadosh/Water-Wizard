#!/usr/bin/env node
'use strict';
// RJTC05 exact gap at 57,67: final dry bank 34/0xD surrounded by
// four Z=288 water tiles. This tests the REAL production physical corner
// decoder and pool-pocket planner, including forbidden/unsafe controls.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
function section(start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,'missing production helper '+start);
 return src.slice(a,b);
}
const source=section('function rwbWJRotateSlope(','function rwbWaterJoinV9012Plan(')
 +'\n'+section('function waterfallPlanEnclosedPoolWaterV09079(','var RWB_CHURN_NAME=');
function scenario(name,{authorized=true,shore=true,near=true,water=288,occupied=false,centerWater=0}={}){
 const cells=new Map();
 function surf(x,y,b,m,w){cells.set(x+','+y,{baseHeight:b,slope:m,waterHeight:w,ownership:2});}
 surf(57,67,38,0,centerWater);
 surf(58,67,32,9,water); // E
 surf(56,67,34,3,288);  // W
 surf(57,66,32,12,288); // N
 surf(57,68,34,6,288);  // S
 const original=JSON.stringify([...cells]);
 const center=cells.get('57,67');
 const existing={x:57,y:67,surface:center,oldBase:38,oldSlope:0,oldWater:centerWater,
   newBase:34,newSlope:13,newWater:centerWater,rowType:'dryshoulder',cornerTransition:true};
 const changed=[existing],logs=[];
 const runtime={
  changed,Math,console,
  getSurface:(x,y)=>cells.get(x+','+y)||null,
  map:{getTile(x,y){const sf=cells.get(x+','+y);return sf?{numElements:occupied&&x===57&&y===67?2:1,elements:[sf]}:null;}},
  riverIsOwnedSurface:()=>true,
  isInsideMap:(x,y)=>x>=0&&y>=0&&x<150&&y<150,
  isValidWaterWorldZ:z=>z>0&&z%16===0,
  worldZToBaseHeight:z=>z/8,
  log:s=>logs.push(s)
 };
 vm.createContext(runtime);vm.runInContext(source,runtime,{timeout:3000});
 const auth=authorized?{'57,67':true}:{};
 const plan={shoreAnchored:shore,dropTiles:[near?{x:59,y:66}:{x:10,y:10}]};
 runtime.__plan=plan;runtime.__auth=auth;
 const result=vm.runInContext('waterfallPlanEnclosedPoolWaterV09079(changed,__plan,__auth)',runtime,{timeout:3000});
 const shouldFill=name==='exact RJTC05 pocket';
 if(shouldFill){
   assert.equal(result.count,1,'RJTC05 enclosure must be filled in planned stage');
   assert.equal(changed.length,1,'do not duplicate planned shoreline cell');
   assert.equal(existing.newWater,288);
   assert.equal(existing.newBase,32);
   assert.equal(existing.newSlope,13);
   assert.equal(existing.oldBase,38,'original baseline immutable');
   assert.equal(existing.oldWater,0,'original water level immutable');
   const max=Math.max(...[0,1,2,3].map(c=>runtime.rwbWJCorner(existing.newBase,existing.newSlope,c)));
   assert.ok(max*8<288,'submerged tile must have NO terrain protrusions');
   assert.ok(logs.some(s=>s.includes('57,67')),'diagnostic should identify repaired cell');
 }else{
   assert.equal(result.count,0,name+': must NOT change selected dry island');
   assert.equal(existing.newWater,centerWater,name+': water was unexpectedly added');
   assert.equal(existing.newBase,34);
   assert.equal(existing.newSlope,13);
 }
 assert.equal(JSON.stringify([...cells]),original,'planning must not change live terrain or water');
 return {name,count:result.count,base:existing.newBase,slope:existing.newSlope,water:existing.newWater};
}
const results=[
 scenario('exact RJTC05 pocket'),
 scenario('outside authorized footprint',{authorized:false}),
 scenario('not shore-anchored',{shore:false}),
 scenario('away from falling lip',{near:false}),
 scenario('mixed neighboring water levels',{water:272}),
 scenario('scenery occupied tile',{occupied:true}),
 scenario('already water-covered tile',{centerWater:288})
];
console.log('PASS 7 controlled RJTC05 pool-pocket planner cases; no unauthorized terrain or water mutations');
console.log(JSON.stringify(results));
