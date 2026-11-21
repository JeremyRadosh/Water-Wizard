// Guarded churn terrain tests. Run: node tests/harness/churn_shoreline_tests.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/water-wizard.js','utf8');
const begin=source.indexOf('function waterfallChurnSubmergeTile(');
const end=source.indexOf('function waterfallChurnAtBase(',begin);
assert(begin>=0&&end>begin,'churn terrain guard must exist');
const tile=(baseHeight,slope,waterHeight)=>({baseHeight,slope,waterHeight});
function test(center,neighbors,expected,description){
  const surfaces=new Map([['5,5',center]]);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    if(!dx&&!dy)continue;
    surfaces.set((5+dx)+','+(5+dy),neighbors(dx,dy));
  }
  const logs=[];
  const sandbox={
    getSurface:(x,y)=>surfaces.get(x+','+y)||null,
    rwbWJCorner:(b,m,c)=>b+((m&(1<<c))?2:0),
    getTileCornerVertexKey:(t,c)=>[
      t.x+','+t.y,t.x+','+(t.y+1),(t.x+1)+','+(t.y+1),(t.x+1)+','+t.y
    ][c],
    log:x=>logs.push(x)
  };
  vm.createContext(sandbox);
  vm.runInContext(source.slice(begin,end),sandbox);
  const originalWater=center.waterHeight;
  assert.equal(sandbox.waterfallChurnSubmergeTile(5,5,originalWater),expected,description);
  assert.equal(center.waterHeight,originalWater,'water level must remain unchanged');
  return logs;
}
test(tile(10,1,96),()=>tile(10,0,96),true,'one protruding corner should flatten safely');
test(tile(10,1,96),()=>tile(14,0,96),true,'reconcile adjacent shoreline corners');
test(tile(10,1,96),()=>tile(18,0,96),true,'submerge wet lip without altering unsafe steep bank');
test(tile(10,0,96),()=>tile(10,0,96),true,'already submerged stays unchanged');
test(tile(10,1,0),()=>tile(10,0,0),false,'dry land must not be reshaped');
assert(!source.includes('if(terminalUsed[lk]||positions[t.key])continue;'), 'terminal candidates must not be limited to one per lip');
assert(source.includes('if(positions[t.key])continue;'), 'terminal candidate deduplication must remain');
console.log('Churn shoreline terrain tests passed');
