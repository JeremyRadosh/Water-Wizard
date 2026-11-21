#!/usr/bin/env node
// Tests the actual straight-waterfall planner extracted from the production plugin.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'river-waterfall-builder.js','utf8');
function extract(name){
 const m=new RegExp('function\\s+'+name+'\\s*\\(').exec(source);assert(m,'Missing '+name);
 let i=source.indexOf('{',m.index),start=i,depth=0,mode='code';
 for(;i<source.length;i++){
  const c=source[i],n=source[i+1];
  if(mode==='line'){if(c==='\n')mode='code';continue;}
  if(mode==='block'){if(c==='*'&&n==='/'){mode='code';i++;}continue;}
  if(['single','double','template'].includes(mode)){if(c==='\\'){i++;continue;}if(c===(mode==='single'?"'":mode==='double'?'"':'`'))mode='code';continue;}
  if(c==='/'&&n==='/'){mode='line';i++;continue;}
  if(c==='/'&&n==='*'){mode='block';i++;continue;}
  if(c==="'"){mode='single';continue;}if(c==='"'){mode='double';continue;}if(c==='`'){mode='template';continue;}
  if(c==='{')depth++;if(c==='}'&&!--depth&&i>=start)return source.slice(m.index,i+1);
 }throw Error('Unterminated '+name);
}
let wet=new Set(), dryBase=100;
const ctx=vm.createContext({Math,Number,Array,Object,isFinite,
 TERRAIN_BASE_STEP_Z:8,WATER_SURFACE_STEP_Z:16,waterLevel:4,riverDepth:4,
 waterfallPreviewStepOverride:0,
 isValidWaterWorldZ:z=>Number.isInteger(z/16),
 isInsideMap:(x,y)=>x>=1&&x<127&&y>=1&&y<127,
 getSurface:(x,y)=>x<1||x>=127||y<1||y>=127?null:{waterHeight:wet.has(x+','+y)?320:0,baseHeight:dryBase,slope:0},
 waterfallGetWaterCorridor:()=>new Proxy({}, {get:()=>true}),
 riverIsOwnedTile:()=>true,
 waterfallFindRoutedCentreline:()=>null,
 waterfallPlanTopologicalCandidate:()=>{throw Error('unexpected topological planner')},
 waterfallPlanRoutedCandidate:()=>{throw Error('unexpected routed planner')}
});
vm.runInContext(extract('waterfallPlanCandidate'),ctx,{timeout:5000});
const count={valid:0,invalid:0,stages:0,rows:0,offsets:0,unequalWidths:0,dropOverrides:0};
function candidate(axis,span,offset,upperWidth,lowerWidth,height){
 const long=25,topLeft=30,bottomLeft=30+offset;
 const upper={left:topLeft,right:topLeft+upperWidth-1,long,center:topLeft+(upperWidth-1)/2};
 const lower={left:bottomLeft,right:bottomLeft+lowerWidth-1,long:long+span,center:bottomLeft+(lowerWidth-1)/2};
 return {source:'painted slope',upper:{z:320+height*16},lower:{z:320},geometry:{axis,offset,
 upperMouth:upper,lowerMouth:lower,mouthSpread:{upper:0,lower:0,uncoveredGuide:0},compactBentLip:false,guideLipVariation:0}};
}
for(const axis of ['x','y'])for(const span of [3,5,7,11,17])for(const offset of [-2,0,2])for(const [uw,lw] of [[2,2],[2,4],[5,2]])for(const height of [1,2,3,5,8])for(const override of [0,1,2,4]){
 const c=candidate(axis,span,offset,uw,lw,height);
 ctx.waterfallPreviewStepOverride=override;
 const p=ctx.waterfallPlanCandidate(c);
 if(!p.valid){count.invalid++;continue;}
 count.valid++;count.stages+=p.stages.length;count.rows+=p.rows.length;
 if(offset)count.offsets++;if(uw!==lw)count.unequalWidths++;if(override)count.dropOverrides++;
 assert(p.steps>=1&&p.steps<=p.maxSteps&&p.steps<=height);
 assert.strictEqual(p.rows.length,span-1);
 assert.strictEqual(p.stages.filter(s=>s.type==='drop').length,p.steps);
 assert.strictEqual(p.stages.filter(s=>s.type==='pool').length,p.steps-1);
 assert.strictEqual(p.stages.filter(s=>s.type==='drop').reduce((sum,s)=>sum+s.fromZ-s.toZ,0),height*16);
 assert.strictEqual(p.stages.filter(s=>s.type==='drop')[0].fromZ,c.upper.z);
 assert.strictEqual(p.stages.filter(s=>s.type==='drop').slice(-1)[0].toZ,c.lower.z);
 for(let i=0;i<p.rows.length;i++){
  const row=p.rows[i];assert(row.tiles.length>0);
  if(i){const prev=p.rows[i-1];assert(row.left<=prev.right&&prev.left<=row.right,'disconnected rows');}
  for(const t of row.tiles)assert(axis==='x'?t.x===row.along:t.y===row.along);
 }
}
// Block the entire dry corridor with existing water: construction must be rejected.
wet=new Set();for(let x=1;x<127;x++)for(let y=1;y<127;y++)wet.add(x+','+y);
const blocked=ctx.waterfallPlanCandidate(candidate('x',7,0,3,3,3));
assert.strictEqual(blocked.valid,false,'Planner must not overwrite a fully wet corridor');
count.blockedWetCorridor=1;
wet=new Set();
// Unrepresentable upper water height must be rejected, not rounded into an invalid pool.
const malformed=candidate('y',7,0,3,3,3);malformed.upper.z+=8;
const invalidWater=ctx.waterfallPlanCandidate(malformed);
assert.strictEqual(invalidWater.valid,false,'Unrepresentable water height accepted');
count.invalidWaterHeight=1;
assert(count.valid>1000,'Too few valid planner scenarios');
console.log('PASS waterfall straight-planner synthetic fixtures');console.log(JSON.stringify(count,null,2));
