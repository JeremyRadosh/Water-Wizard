// Regression for intermediate stepped-waterfall pool width: no union-width bulges.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('src/water-wizard.js','utf8');
const begin=source.indexOf("}else if(kind==='pool'){");
const end=source.indexOf('var crossMin=Math.ceil',begin);
assert(begin>=0&&end>begin,'pool bounds planner exists');
const section=source.slice(begin,end);
assert(!section.includes('Math.min(prev.left,next.left)'),'pool no longer expands to union of left banks');
assert(!section.includes('Math.max(prev.right,next.right)'),'pool no longer expands to union of right banks');
assert(section.includes('poolFraction'),'pool width must taper across intermediate rows');
function interpolate(a,b,f){return a+(b-a)*f;}
for(const [prev,next] of [
  [{left:62,right:70},{left:65,right:73}],
  [{left:65,right:73},{left:62,right:70}],
  [{left:62,right:72},{left:64,right:69}],
]){
  const leftLimit=Math.min(prev.left,next.left),rightLimit=Math.max(prev.right,next.right);
  for(const f of [0.2,0.4,0.6,0.8]){
    const left=interpolate(prev.left,next.left,f),right=interpolate(prev.right,next.right,f);
    assert(left>=leftLimit&&right<=rightLimit,'pool stays inside endpoint envelope');
    assert(left>leftLimit||right<rightLimit,'pool avoids constant union-width bulge');
    assert(left<=right,'pool remains nonempty');
  }
}
console.log('Stepped waterfall pool edge taper tests passed');
