#!/usr/bin/env node
// Executes the production routed-centreline algorithm in an isolated map fixture.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'river-waterfall-builder.js','utf8');
function extract(name){const m=new RegExp('function\\s+'+name+'\\s*\\(').exec(source);assert(m,'Missing '+name);let i=source.indexOf('{',m.index),depth=0,mode='code';const start=i;for(;i<source.length;i++){let c=source[i],n=source[i+1];if(mode==='line'){if(c==='\n')mode='code';continue}if(mode==='block'){if(c==='*'&&n==='/'){mode='code';i++}continue}if(mode!=='code'){if(c==='\\'){i++;continue}if(c===(mode==='single'?"'":mode==='double'?'"':'`'))mode='code';continue}if(c==='/'&&n==='/'){mode='line';i++;continue}if(c==='/'&&n==='*'){mode='block';i++;continue}if(c==="'"){mode='single';continue}if(c==='"'){mode='double';continue}if(c==='`'){mode='template';continue}if(c==='{')depth++;if(c==='}'&&!--depth)return source.slice(m.index,i+1)}throw Error('Unterminated '+name)}
let wet=new Map(),blocked=new Set(),base=new Map();const key=(x,y)=>x+','+y;
const ctx=vm.createContext({Math,Object,Number,Array,riverDepth:4,waterLevel:4,isInsideMap:(x,y)=>x>=1&&y>=1&&x<127&&y<127,
 map:{getTile:(x,y)=>blocked.has(key(x,y))?{numElements:2}:{numElements:1}},
 getSurface:(x,y)=>x<1||y<1||x>=127||y>=127?null:{waterHeight:wet.get(key(x,y))||0,baseHeight:base.get(key(x,y))||100}});
ctx.WATER_SURFACE_STEP_Z=16;ctx.TERRAIN_BASE_STEP_Z=8;ctx.waterfallPreviewStepOverride=0;ctx.isValidWaterWorldZ=z=>Number.isInteger(z/16);
vm.runInContext(extract('waterfallFindRoutedCentreline')+'\n'+extract('waterfallPlanRoutedCandidate'),ctx,{timeout:10000});
let counts={successful:0,unreachable:0,blocked:0,turning:0,offset:0,axisX:0,axisY:0,visited:0,planned:0,planRejected:0};
function run(path,opts={}){wet=new Map();blocked=new Set();base=new Map();const start=path[0],end=path[path.length-1];const ux=start.x-(path[1].x-start.x),uy=start.y-(path[1].y-start.y);const lx=end.x+(end.x-path[path.length-2].x),ly=end.y+(end.y-path[path.length-2].y);
 wet.set(key(ux,uy),320);wet.set(key(lx,ly),256);
 const guide=path.map(p=>({x:p.x,y:p.y}));
 for(const p of opts.block||[])blocked.add(key(p.x,p.y));
 const c={upper:{z:320},lower:{z:256},guideTiles:guide,upperContact:[{x:ux,y:uy}],lowerContact:[{x:lx,y:ly}]};
 const r=ctx.waterfallFindRoutedCentreline(c);
 if(opts.expectFail){assert.strictEqual(r,null,'Expected no route');counts.unreachable++;return}
 assert(r&&r.path.length,'Expected routed path');counts.successful++;counts.visited+=r.iterations;
 assert.deepStrictEqual([r.path[0].x,r.path[0].y],[start.x,start.y]);
 assert.deepStrictEqual([r.path[r.path.length-1].x,r.path[r.path.length-1].y],[end.x,end.y]);
 assert.strictEqual(r.upperZ,320);assert.strictEqual(r.lowerZ,256);
 const seen=new Set();for(let i=0;i<r.path.length;i++){const p=r.path[i];assert(!blocked.has(key(p.x,p.y)));assert(!seen.has(key(p.x,p.y)),'route loop');seen.add(key(p.x,p.y));if(i){const q=r.path[i-1];assert.strictEqual(Math.abs(p.x-q.x)+Math.abs(p.y-q.y),1,'non-cardinal route step')}}
 const planned=ctx.waterfallPlanRoutedCandidate({...c,geometry:{upperMouth:{width:1},lowerMouth:{width:1},offset:opts.offset||0}},r);
 if(planned.valid){counts.planned++;assert(planned.routed);assert(planned.allTiles.length>0);assert(planned.steps>=1);assert(planned.dropTiles.length>0)}else counts.planRejected++;
 if(opts.mustTurn){assert(r.turns>0,'Expected a bend');counts.turning++}
 if(opts.offset)counts.offset++;
}
// Two axes, straight and offset channels. The route is drawn through dry tiles.
for(const axis of ['x','y'])for(const len of [4,6,9,13])for(const offset of [-3,-2,-1,0,1,2,3]){
 const path=[];const sx=40,sy=40;for(let i=0;i<len;i++)path.push(axis==='x'?{x:sx+i,y:sy}:{x:sx,y:sy+i});
 // Offset the second half via a short perpendicular bend, maintaining 4-connectedness.
 if(offset){const pivot=path[Math.floor(len/2)-1],after=path.slice(Math.floor(len/2));path.length=Math.floor(len/2);for(let j=1;j<=Math.abs(offset);j++)path.push(axis==='x'?{x:pivot.x,y:pivot.y+Math.sign(offset)*j}:{x:pivot.x+Math.sign(offset)*j,y:pivot.y});for(const p of after)path.push(axis==='x'?{x:p.x,y:p.y+offset}:{x:p.x+offset,y:p.y})}
 run(path,{mustTurn:offset!==0,offset:offset!==0});axis==='x'?counts.axisX++:counts.axisY++;
}
// A dry guide that is entirely obstructed cannot produce a path.
for(let i=0;i<8;i++){const path=Array.from({length:6},(_,j)=>({x:40+j,y:40}));const block=[];for(let x=38;x<=48;x++)for(let y=38;y<=42;y++)block.push({x,y});run(path,{block,expectFail:true});counts.blocked++}
assert(counts.successful>=50);
console.log('PASS routed-centreline production algorithm');console.log(JSON.stringify(counts,null,2));
