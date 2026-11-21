const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('src/water-wizard.js','utf8');new Function(src);
const a=src.indexOf('    function dropBankExposure(plan){'),b=src.indexOf('    var result=null;',a);
assert(a>=0&&b>a);
const make=new Function('getSurface','axis','sign','waterOffsetForEdges','TERRAIN_BASE_STEP_Z','WATER_SURFACE_STEP_Z','waterfallGetWaterCorridor','riverIsOwnedTile',src.slice(a,b)+';return dropBankExposure;');
const plan={rows:[{type:'drop',stageIndex:0,along:3,left:4,right:7,tiles:[4,5,6,7].map(y=>({x:3,y}))}],stages:[{type:'drop',index:1,fromZ:96}]};
const corridor=()=>Object.fromEntries([4,5,6,7].map(y=>['3,'+y,true]));
function risk(bankSlope){return make((x,y)=>({baseHeight:10,slope:y===3?bankSlope:0,waterHeight:0}),'x',1,0,8,16,corridor,()=>true)(plan);}
assert(risk(12)<risk(0),'bank raised on its water-facing corners must score safer');
assert(risk(3)===risk(0),'raising only far-side corners must not conceal an exposed water-facing edge');
console.log('Waterfall-facing bank slope corner regression passed');
