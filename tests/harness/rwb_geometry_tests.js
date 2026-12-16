#!/usr/bin/env node
// Run: node rwb_geometry_tests.js path/to/river-waterfall-builder.js
// Extracts production function bodies, not reimplementations.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'river-waterfall-builder.js','utf8');
function extract(name){
 const re=new RegExp('function\\s+'+name+'\\s*\\('),m=re.exec(source);
 assert(m,'Missing production function '+name);
 let i=source.indexOf('{',m.index),start=i,depth=0,mode='code';
 for(;i<source.length;i++){
  const c=source[i],n=source[i+1];
  if(mode==='line'){if(c==='\n')mode='code';continue;}
  if(mode==='block'){if(c==='*'&&n==='/'){mode='code';i++;}continue;}
  if(mode==='single'||mode==='double'||mode==='template'){
   if(c==='\\'){i++;continue;}
   if(c===(mode==='single'?"'":mode==='double'?'"':'`'))mode='code';continue;
  }
  if(c==='/'&&n==='/'){mode='line';i++;continue;}
  if(c==='/'&&n==='*'){mode='block';i++;continue;}
  if(c==="'"){mode='single';continue;}
  if(c==='"'){mode='double';continue;}
  if(c==='`'){mode='template';continue;}
  if(c==='{')depth++;
  if(c==='}'&&!--depth && i>=start)return source.slice(m.index,i+1);
 }
 throw Error('Unterminated function '+name);
}
const names=['rwbWJRotateSlope','rwbWJCorner','rwbRiverFastProfileFromCornersV09023','getTileCornerVertexKey','distancePointToSegment','rwbRasterGeometryV09033','rwbRasterSegmentV09033'];
const context=vm.createContext({Math, isFinite, MAP_EDGE_MARGIN:1, getMapSize:()=>({x:128,y:128}),clamp:(x,a,b)=>Math.max(a,Math.min(b,x))});
vm.runInContext(names.map(extract).join('\n'),context,{timeout:5000});
let counts={profileRoundtrip:0,invalidProfile:0,sharedVertex:0,raster:0};
for(let base=2;base<=50;base+=2)for(let slope=0;slope<32;slope++){
 const corners=[0,1,2,3].map(i=>context.rwbWJCorner(base,slope,i));
 const profile=context.rwbRiverFastProfileFromCornersV09023(corners);
 if(profile){
  assert.deepStrictEqual([0,1,2,3].map(i=>context.rwbWJCorner(profile.base,profile.slope,i)),corners);
  counts.profileRoundtrip++;
 }else counts.invalidProfile++;
}
for(const a of [[4,4,6,6],[4,6,4,6],[4,4,4,8],[6,4,6,4]]){
 const p=context.rwbRiverFastProfileFromCornersV09023(a);
 if(a[0]===4&&a[1]===6&&a[2]===4&&a[3]===6){
  assert(p,'Opposite-corner valley is a valid OpenRCT2 slope');
  assert.deepStrictEqual([0,1,2,3].map(i=>context.rwbWJCorner(p.base,p.slope,i)),a);
 }
}
for(let x=2;x<20;x++)for(let y=2;y<20;y++){
 const v=[0,1,2,3].map(c=>context.getTileCornerVertexKey({x,y},c));
 assert.strictEqual(v[1],context.getTileCornerVertexKey({x,y:y+1},0));
 assert.strictEqual(v[2],context.getTileCornerVertexKey({x:x+1,y:y+1},0));
 assert.strictEqual(v[3],context.getTileCornerVertexKey({x:x+1,y},0));
 counts.sharedVertex++;
}
// Compare optimized raster mask against a brute-force distance predicate for varied geometry.
const lines=[[[10,10],[20,10]],[[10,10],[10,20]],[[10,10],[20,20]],[[10,20],[20,10]],[[10.5,10],[15,11],[20,20]],[[2,2],[2,2]],[[90,95],[112,110]]];
for(const coords of lines)for(const width of [1,2,3,4,6,10]){
 const line=coords.map(([x,y])=>({x,y}));
 const g=context.rwbRasterGeometryV09033(line,width);
 for(let i=1;i<line.length;i++)context.rwbRasterSegmentV09033(g);
 for(let y=g.minY;y<=g.maxY;y++)for(let x=g.minX;x<=g.maxX;x++){
  let expected=false;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   if(context.distancePointToSegment(x+.5,y+.5,a.x,a.y,b.x,b.y)<width/2+.0001)expected=true;
  }
  assert.strictEqual(Boolean(g.rows[y]&&g.rows[y][x]),expected,`Raster mismatch ${x},${y} width ${width}`);
  counts.raster++;
 }
}
console.log('PASS: production geometry extraction + deterministic offline tests');
console.log(JSON.stringify(counts,null,2));
