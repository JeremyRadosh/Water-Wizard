'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('src/water-wizard.js','utf8');
function segment(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert(i>=0&&j>i,'Missing production anchors '+a);return src.slice(i,j);}
const code=segment('function riverLandscapingExtrasV09108(', 'function riverPaintSandyTerrainV09099(')+
 segment('function riverForestObjectIndexV09102(id){','function generateRiver(');
function makeWorld(edgeWidth=0){
 const surfaces={},loaded=[
   {identifier:'rct2.terrain_surface.grass',index:0},
   {identifier:'rct2.terrain_surface.grass_clumps',index:6},
   {identifier:'rct2.terrain_surface.rock',index:9}];
 function put(x,y,water=0,style=0,owned=true){
  surfaces[x+','+y]={type:'surface',baseHeight:24,slope:0,waterHeight:water,edgeStyle:3,surfaceStyle:style,hasOwnership:owned};
 }
 const ctx={Number,landscapingWidth:edgeWidth,landscapingOptions:{lushVegetation:true,sandyShore:false},
   objectManager:{getAllObjects(type){assert.equal(type,'terrain_surface');return loaded;}},
   network:{mode:'none'},getSurface(x,y){return surfaces[x+','+y]||null;},
   map:{getTile(x,y){let s=surfaces[x+','+y];return s?{elements:[s]}:null;}},
   riverIsOwnedSurface(s){return s.hasOwnership;},addDiagnostic(){}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {put,surfaces,loaded,ctx};
}
const {put,surfaces,loaded,ctx}=makeWorld(0);
const bed=[],bank=[];
for(let x=1;x<=48;x++){
 put(x,5,16);bed.push({x,y:5});
 for(let y=6;y<=8;y++){put(x,y);bank.push({x,y});}
 put(x,9); // Flat ground outside structural riverbanks
}
put(60,60);put(61,61,16);put(3,4,0,0,false);
const r=ctx.riverPaintForestV09102(bed,bank,false);
assert(!r.error&&!r.skipped,JSON.stringify(r));
assert.equal(surfaces['3,5'].surfaceStyle,6,'Underwater bed must become dirty grass');
assert.equal(surfaces['1,6'].surfaceStyle===6||surfaces['1,6'].surfaceStyle===9,true,'First bank ring painted');
assert.equal(surfaces['1,7'].surfaceStyle===6||surfaces['1,7'].surfaceStyle===9,true,'Second bank ring painted');
assert.equal(surfaces['1,8'].surfaceStyle,6,'Third bank ring must be grassy dirt only');
assert.equal(surfaces['20,8'].surfaceStyle,6,'Rock must never enter third ring');
assert.equal(surfaces['1,9'].surfaceStyle,0,'Flat ground outside structural banks untouched when Edge=0');
assert.equal(surfaces['60,60'].surfaceStyle,0,'Outside river untouched');
assert.equal(surfaces['3,4'].surfaceStyle,0,'Unowned surface untouched');
assert.equal(surfaces['3,5'].waterHeight,16,'Water height preserved');
assert.equal(surfaces['3,5'].baseHeight,24,'Land height preserved');
assert.equal(surfaces['3,5'].edgeStyle,3,'Land edge texture preserved');
assert(r.rock>0,'Rock outcrop expected on long bank');
assert(r.patches>0,'At least one rock patch expected');
const outcrops=[];
for(let x=1;x<=48;x++)for(let y=6;y<=7;y++)
 if(surfaces[x+','+y].surfaceStyle===9)outcrops.push(x+','+y);
assert.equal(outcrops.length,r.rock,'Rock accounting must match actual painted cells');
assert(r.rock>=3&&r.rock<=r.patches*5,'3/5 tile rock patches only');
const again=ctx.riverPaintForestV09102(bed,bank,false);
assert.equal(again.painted,0,'Deterministic forest painting idempotent');
loaded.pop();
const absent=ctx.riverPaintForestV09102([{x:60,y:60}],[],false);
assert.match(absent.skipped,/both Dirt/);
assert.equal(surfaces['60,60'].surfaceStyle,0,'No partial change if Rock object missing');
loaded.push({identifier:'rct2.terrain_surface.rock',index:9});
put(80,80,16,0);put(81,80,16,0);put(82,80,0,0);
const join=ctx.riverPaintForestV09102(
 [{x:80,y:80,oldWater:0},{x:81,y:80,oldWater:16}],
 [{x:82,y:80,oldWater:0}],true);
assert.equal(surfaces['80,80'].surfaceStyle,6,'New join water painted');
assert.equal(surfaces['81,80'].surfaceStyle,0,'Pre-existing wet river preserved');
assert.equal(surfaces['82,80'].surfaceStyle,6,'New join bank painted');
assert(!join.error&&!join.skipped);
ctx.landscapingOptions.lushVegetation=false;
assert.equal(ctx.riverPaintForestV09102(bed,bank,false).skipped,'option disabled');
ctx.landscapingOptions.lushVegetation=true;ctx.network.mode='client';
assert.match(ctx.riverPaintForestV09102(bed,bank,false).skipped,/single-player/);
assert(src.includes('items:["Natural (Plain)","Forest",')&&src.includes('var options=["none","lushVegetation",'),'UI style dropdown must expose Forest mapped to lushVegetation');
assert(src.includes("for(var k in landscapingOptions)if(Object.prototype.hasOwnProperty.call(landscapingOptions,k))"),'Single-select landscaping normalization missing');
assert(src.includes("landscapingOptions[k]=(k===selected)"),'Only the chosen Landscaping option may remain selected');
assert(/if\(landscapingOptions\.lushVegetation\)\r?\n        return riverPaintForestV09102\(changes,waters,true\);/.test(src),'Join paint integration missing');
// v0.9104 + Edge=0 respect: retain straight-bank rock density while painting
// zero tiles outside structural banks when Edge=0 (and painting exactly Edge
// contiguous outer rings when Edge > 0).
const straight=makeWorld(0),longBed=[],longBank=[];
for(let x=1;x<=180;x++){
 straight.put(x,5,16);longBed.push({x,y:5});
 for(let y=6;y<=7;y++){straight.put(x,y);longBank.push({x,y});}
 straight.put(x,8); // Outside originally constructed bank footprint
 straight.put(x,9); // Outside originally constructed bank footprint
}
const regular=straight.ctx.riverPaintForestV09102(longBed,longBank,false);
assert.equal(regular.tips,0,'Straight shoreline is not a protrusion');
assert.equal(straight.surfaces['42,8'].surfaceStyle,0,
 'Edge=0 must NOT paint flat ground outside bank footprint');
assert.equal(straight.surfaces['42,9'].surfaceStyle,0,
 'Fourth ring outside bank footprint must retain original style');
const formerBudget=Math.floor(longBank.length/28);
assert(regular.patches>=Math.ceil(formerBudget*1.5),
 'Expected at least 50% more rocky outcrops with ample free shoreline');
assert.equal(regular.rock<=regular.patches*5,true,'Rock outcrops remain 3 or 5 cells');

// Edge=1 expands exactly one ring outside banks with grassy dirt and no rock.
const straightEdge1=makeWorld(1),e1Bed=[],e1Bank=[];
for(let x=1;x<=60;x++){
 straightEdge1.put(x,5,16);e1Bed.push({x,y:5});
 for(let y=6;y<=7;y++){straightEdge1.put(x,y);e1Bank.push({x,y});}
 straightEdge1.put(x,8);
 straightEdge1.put(x,9);
}
const rEdge1=straightEdge1.ctx.riverPaintForestV09102(e1Bed,e1Bank,false);
assert(!rEdge1.error&&!rEdge1.skipped);
for(let x=1;x<=60;x++){
 assert.equal(straightEdge1.surfaces[x+',8'].surfaceStyle,6,
  'Edge=1 outer ring must be grassy dirt with no rock');
 assert.equal(straightEdge1.surfaces[x+',9'].surfaceStyle,0,
  'Edge=1 must stop after 1 ring outside banks');
}

// A pointed dry peninsula with water along its top and both ends should
// receive guaranteed rock regardless of the random outcrop ranking.
const tip=makeWorld(),tipBed=[],tipBank=[];
for(let x=1;x<=80;x++){
 tip.put(x,4,16);tipBed.push({x,y:4});
 tip.put(x,5,x>=38&&x<=42?0:16);
 if(x>=38&&x<=42)tipBank.push({x,y:5});
 else tipBed.push({x,y:5});
 for(let y=6;y<=7;y++){tip.put(x,y);tipBank.push({x,y});}
}
const tipped=tip.ctx.riverPaintForestV09102(tipBed,tipBank,false);
assert(tipped.tips>=2,'Water-surrounded land peninsula should be detected as tip');
assert.equal(tipped.tipsSelected,Math.ceil(tipped.tips/2),
 'Exactly half (rounded up) of detected land tips should be selected for rock');
assert(tipped.tipsPainted<=tipped.tipsSelected,
 'Unselected tips must not get rock from either mandatory or random passes');
const leftRock=tip.surfaces['38,5'].surfaceStyle===9;
const rightRock=tip.surfaces['42,5'].surfaceStyle===9;
assert.notEqual(leftRock,rightRock,
 'One of the two peninsula tips should be rocky; the other should remain grassy');
assert.equal([tip.surfaces['38,5'].surfaceStyle,tip.surfaces['42,5'].surfaceStyle].sort().join(','),
 '6,9','Exactly one tip should be rock and the other dirty grass');
assert.equal(tip.surfaces['40,4'].surfaceStyle,6,'Water remains grassy');
assert.equal(tip.surfaces['38,5'].waterHeight,0,'Rock painting does not create water');

// Narrow bank with Edge=0 must stay strictly inside bank footprint (zero spill).
const narrowZero=makeWorld(0),nzBed=[],nzBank=[];
for(let x=1;x<=30;x++){
 narrowZero.put(x,5,16);nzBed.push({x,y:5});
 narrowZero.put(x,6);nzBank.push({x,y:6});
 narrowZero.put(x,7);
 narrowZero.put(x,8);
}
const nzRes=narrowZero.ctx.riverPaintForestV09102(nzBed,nzBank,false);
assert(!nzRes.error&&!nzRes.skipped);
for(let x=1;x<=30;x++){
 assert.notEqual(narrowZero.surfaces[x+',6'].surfaceStyle,0,'Bank ring painted with Edge=0');
 assert.equal(narrowZero.surfaces[x+',7'].surfaceStyle,0,'Outside bank must stay untouched when Edge=0');
 assert.equal(narrowZero.surfaces[x+',8'].surfaceStyle,0,'Farther outside bank must stay untouched when Edge=0');
}

// Narrow bank with Edge=2 fills two contiguous outer rings and respects ownership.
const narrow=makeWorld(2),narrowBed=[],narrowBank=[];
for(let x=1;x<=40;x++){
 narrow.put(x,5,16);narrowBed.push({x,y:5});
 narrow.put(x,6);narrowBank.push({x,y:6});
 narrow.put(x,7); // First Edge ring.
 narrow.put(x,8); // Second Edge ring.
 narrow.put(x,9); // Outside Edge=2, must remain untouched.
}
narrow.put(20,8,0,0,false); // Unowned tile must remain unchanged.
const filled=narrow.ctx.riverPaintForestV09102(narrowBed,narrowBank,false);
assert(!filled.error&&!filled.skipped,'Narrow bank with Edge=2 must paint successfully');
for(let x=1;x<=40;x++){
 const ring2=narrow.surfaces[x+',7'];
 const ring3=narrow.surfaces[x+',8'];
 assert.equal(ring2.surfaceStyle,6,
   'First Edge ring must be grassy dirt at x='+x);
 assert.equal(ring3.surfaceStyle,x===20?0:6,
   'Second Edge ring must be grassy dirt except unowned at x='+x);
 assert.equal(narrow.surfaces[x+',9'].surfaceStyle,0,
   'Row beyond Edge=2 must remain untouched at x='+x);
}
assert.equal(narrow.surfaces['20,8'].surfaceStyle,0,
 'Edge halo must not alter unowned tiles');
assert.equal(narrow.ctx.riverPaintForestV09102(narrowBed,narrowBank,false).painted,0,
 'Contiguous Edge halo paint must be idempotent');

// Uneven/nonrectangular bank with Edge=2 fills continuously without gaps.
const uneven=makeWorld(2),unevenBed=[],unevenBank=[];
for(let x=1;x<=30;x++){
 uneven.put(x,5,16);unevenBed.push({x,y:5});
 for(let y=6;y<=10;y++)uneven.put(x,y);
 unevenBank.push({x,y:6});
 if(x%2===0)unevenBank.push({x,y:7});
}
const irregular=uneven.ctx.riverPaintForestV09102(unevenBed,unevenBank,false);
assert(!irregular.error&&!irregular.skipped);
for(let x=1;x<=30;x++)for(let y=6;y<=8;y++)
 assert.notEqual(uneven.surfaces[x+','+y].surfaceStyle,0,
  'Irregular bank must have uninterrupted terrain color at '+x+','+y);
for(let x=1;x<=30;x++)assert.equal(uneven.surfaces[x+',10'].surfaceStyle,0);

console.log('PASS: Forest Edge=0 riverbank-only painting, Edge>0 contiguous halo, half-protrusion rock treatment, invariants, idempotence, water joins and option exclusivity');
