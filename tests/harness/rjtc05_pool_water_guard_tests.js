#!/usr/bin/env node
'use strict';
// RJTC05 in-game defect: a single pool tile (59,65) looked dry after the
// shore-anchored waterfall and optional terminal-notch River Rapids churn.
// Simulate native trackplace draining adjacent water, verify restoration,
// and protect this decorative-only side tile on shore-anchored waterfalls.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const data=JSON.parse(fs.readFileSync('tests/fixtures/rjtc05_pool_hole.json','utf8'));
const a=src.indexOf('function waterfallChurnAtBase('),b=src.indexOf('function waterfallWizardBuild(',a);
assert.ok(a>0&&b>a,'expected production churn implementation');
const churn=src.slice(a,b);
assert.ok(churn.includes('CHURN WATER PRESERVED AFTER TRACK'),'missing native track water verification');
assert.ok(churn.includes('CHURN SHORE TERMINAL NOTCH OMITTED'),'missing shore-mouth terminal notch protection');
assert.ok(src.includes("w.oldWater>0 && w.oldWater!==w.newWater"),
    'waterfall terrain preflight must protect previously wet pool tiles');
assert.equal(data.diagnostic.terminalNotch.x,59);
assert.equal(data.diagnostic.terminalNotch.y,65);
function scenario(shoreAnchored){
    const cells=new Map(),tileElements=new Map(),logs=[],placements=[];
    function tile(x,y,water=272,base=30,slope=0){
        const key=x+','+y;cells.set(key,{baseHeight:base,slope,waterHeight:water});
        tileElements.set(key,[]);
    }
    for(let x=56;x<=64;x++)for(let y=62;y<=71;y++)tile(x,y,272,30,0);
    for(const [x,y] of [[59,64],[60,64],[61,64]])cells.get(x+','+y).waterHeight=288;
    // One originally dry shoreline tile must NEVER be flooded by the repair.
    cells.get('58,65').waterHeight=0;
    for(const [x,y] of [[59,66],[60,67],[61,68]]){
        tileElements.get(x+','+y).push({type:'wall',object:17,baseZ:272});
    }
    const priorWater=new Map([...cells].map(([k,s])=>[k,s.waterHeight]));
    const map={
      rides:[{id:0,type:24,name:'_waterfall_churn_river_rapids'}],
      getRide(id){return {id,colourSchemes:[{main:54,additional:54,supports:54}]};},
      getTile(x,y){
        const es=tileElements.get(x+','+y);
        if(!es)return null;
        return {numElements:es.length,elements:es,getElement(index){return es[index];}};
      }
    };
    let drained=false;
    const context={
       queryAction(name,args,callback){callback({error:0});},
       executeAction(name,args,callback){
          if(name==='trackplace'){
             const x=args.x/32,y=args.y/32;
             placements.push([x,y]);
             tileElements.get(x+','+y).push({type:'track',ride:0,trackType:113});
             if(!drained&&x===59&&y===66){
                 // Emulates a successful native game action that zeroes a
                 // surface's waterHeight on and beside the track tile.
                 drained=true;
                 cells.get('59,66').waterHeight=0;
                 cells.get('60,66').waterHeight=0;
             }
          }
          callback({error:0});
       }
    };
    const vmContext={
      map,context,cheats:{disableClearanceChecks:true,allowSpecialColourSchemes:true},
      waterfallChurnEnabled:true,
      WATERFALL_SCENERY_HEIGHT:32,
      RWB_CHURN_NAME:'_waterfall_churn_river_rapids',
      RWB_CHURN_RIDE_TYPE:24,RWB_CHURN_TRACK_TYPE:113,RWB_CHURN_INVISIBLE:54,
      waterfallResolveObject:()=>({index:17}),
      waterfallChurnSubmergeTile:()=>true,
      getSurface:(x,y)=>cells.get(x+','+y)||null,
      isInsideMap:(x,y)=>x>=0&&y>=0&&x<150&&y<150,
      log:msg=>logs.push(msg)
    };
    vm.createContext(vmContext);
    vm.runInContext(churn,vmContext,{timeout:5000});
    const plan={shoreAnchored,stages:[{type:'drop',fromZ:288,toZ:272,
       tiles:[{x:59,y:66,edges:[3]},{x:60,y:67,edges:[3]},{x:61,y:68,edges:[3]}]}]};
    const candidate={geometry:{axis:'x',lowerMouth:{long:61},upperMouth:{long:59}}};
    let result=null;
    vmContext.waterfallChurnAtBase(plan,candidate,r=>{result=r;});
    assert.ok(result,'churn must call completion callback');
    assert.ok(placements.length>=3,'actual waterfall faces must retain decorative churn');
    for(const [key,z] of priorWater){
        assert.equal(cells.get(key).waterHeight,z,
          'RJTC05 water invariant failed at '+key+' for shoreAnchored='+shoreAnchored);
    }
    assert.ok(logs.some(x=>x.includes('CHURN TERMINAL NOTCH candidate 59,65')),
       'the RJTC05 terminal-notch hazard was not reproduced: '+logs.join(' | '));
    assert.ok(logs.some(x=>x.includes('CHURN WATER PRESERVED AFTER TRACK')),
       'native trackplace drainage was not noticed and repaired');
    const gotNotch=placements.some(([x,y])=>x===59&&y===65);
    assert.equal(gotNotch,!shoreAnchored,
       'optional terminal notch improperly '+(shoreAnchored?'placed on protected shore':'removed from ordinary fall'));
    if(shoreAnchored)assert.ok(logs.some(x=>x.includes('CHURN SHORE TERMINAL NOTCH OMITTED 59,65')));
    assert.ok(!logs.some(x=>x.includes('CHURN WATER INVARIANT FAILED')));
    return {shoreAnchored,placed:placements.length,terminalNotch:gotNotch,
       preservedWet:priorWater.size,drainRepaired:true,summary:result};
}
const results=[scenario(true),scenario(false)];
console.log('PASS RJTC05 shore-anchored terminal-notch isolation and post-trackplace water invariants');
console.log(JSON.stringify(results,null,2));
