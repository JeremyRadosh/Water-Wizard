#!/usr/bin/env node
// Production full-mouth topological planner executed against an isolated tile-map fixture.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'river-waterfall-builder.js','utf8');
function extract(name){const m=new RegExp('function\\s+'+name+'\\s*\\(').exec(source);assert(m,'Missing '+name);let i=source.indexOf('{',m.index),depth=0,mode='code';for(;i<source.length;i++){let c=source[i],n=source[i+1];if(mode==='line'){if(c==='\n')mode='code';continue}if(mode==='block'){if(c==='*'&&n==='/'){mode='code';i++}continue}if(mode!=='code'){if(c==='\\'){i++;continue}if(c===(mode==='single'?"'":mode==='double'?'"':'`'))mode='code';continue}if(c==='/'&&n==='/'){mode='line';i++;continue}if(c==='/'&&n==='*'){mode='block';i++;continue}if(c==="'"){mode='single';continue}if(c==='"'){mode='double';continue}if(c==='`'){mode='template';continue}if(c==='{')depth++;if(c==='}'&&!--depth)return source.slice(m.index,i+1)}throw Error('Unterminated '+name)}
const key=(x,y)=>x+','+y;let wet=new Map(),authorized={},blocked=new Set();const logs=[];
const ctx=vm.createContext({Math,Object,Number,Array,console,waterLevel:4,riverDepth:4,WATER_SURFACE_STEP_Z:16,TERRAIN_BASE_STEP_Z:8,waterfallPreviewStepOverride:0,rwbTC05PartialSessionV09036:false,
 waterfallGetWaterCorridor:()=>authorized,isInsideMap:(x,y)=>x>0&&y>0&&x<127&&y<127,
 map:{getTile:(x,y)=>blocked.has(key(x,y))?{numElements:2}:{numElements:1}},
 getSurface:(x,y)=>x<=0||y<=0||x>=127||y>=127?null:{waterHeight:wet.get(key(x,y))||0,baseHeight:24,slope:0},
 worldZToBaseHeight:z=>z/8,log:s=>logs.push(s)});
vm.runInContext(extract('waterfallPlanTopologicalCandidate'),ctx,{timeout:10000});
let counts={valid:0,invalid:0,multiDrop:0,singleDrop:0,blocked:0,missingMouth:0,invalidGrid:0,requestedTooMany:0,wide:0};
function fixture({length=8,width=3,axis='x',steps=0,offset=0,obstacle=false,missing=false,invalidGrid=false}){
 wet=new Map();authorized={};blocked=new Set();ctx.waterfallPreviewStepOverride=steps;
 const guide=[],upper=[],lower=[];const at=(a,b)=>axis==='x'?{x:40+a,y:40+b}:{x:40+b,y:40+a};
 for(let a=0;a<length;a++)for(let b=0;b<width;b++){const p=at(a,b);guide.push(p);authorized[key(p.x,p.y)]=true;if(obstacle&&a===Math.floor(length/2))blocked.add(key(p.x,p.y));}
 for(let b=0;b<width;b++){let u=at(-1,b),l=at(length,b+offset);upper.push(u);lower.push(l);wet.set(key(u.x,u.y),320);if(!missing)wet.set(key(l.x,l.y),invalidGrid?264:256)}
 const candidate={upper:{z:320},lower:{z:invalidGrid?264:256},guideTiles:guide,upperContact:upper,lowerContact:lower,geometry:{upperMouth:{width},lowerMouth:{width},offset}};
 const p=ctx.waterfallPlanTopologicalCandidate(candidate);
 if(p.valid){counts.valid++;assert.strictEqual(p.topology,true);assert(p.allTiles.length>0);assert(p.dropTiles.length>0);assert(p.steps>=1);assert(p.steps<=p.maxSteps);if(p.steps>1){counts.multiDrop++;assert(p.poolTiles.length>0)}else counts.singleDrop++;if(width>=5)counts.wide++;const ids=new Set(p.allTiles.map(t=>key(t.x,t.y)));assert.strictEqual(ids.size,p.allTiles.length,'duplicate tiles');for(const t of p.allTiles){assert(authorized[key(t.x,t.y)],'outside corridor');assert(!blocked.has(key(t.x,t.y)),'blocked terrain');}}
 else counts.invalid++;
 return p;
}
// Wide and narrow full-mouth dry corridors, two orientations, several heights and explicit step counts.
for(const axis of ['x','y'])for(const width of [1,2,3,5,7])for(const length of [4,7,11])for(const steps of [0,1,2,3]){
 const p=fixture({axis,width,length,steps});if(!p.valid && (!p.warnings || !p.warnings.length))throw Error('Rejection without explanation');
}
// Deliberate rejection fixtures: missing lower mouth, obstructed channel, bad 16-Z grid, excessive drops.
for(const axis of ['x','y'])for(const width of [1,3,5]){
 let p=fixture({axis,width,missing:true});assert(!p.valid);counts.missingMouth++;
 p=fixture({axis,width,obstacle:true});assert(!p.valid);counts.blocked++;
 p=fixture({axis,width,invalidGrid:true});assert(!p.valid);counts.invalidGrid++;
 p=fixture({axis,width,steps:20});assert(!p.valid);counts.requestedTooMany++;
}
console.log('PASS production full-mouth topological planner');console.log(JSON.stringify(counts,null,2));
