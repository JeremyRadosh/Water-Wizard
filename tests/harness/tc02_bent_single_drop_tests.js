#!/usr/bin/env node
'use strict';
// Regresses TC02 #3 (304 -> 288 Z): an offset mouth needs a continuous
// *bent* waterfall lip. The old v0.9070 straight-only validator rejected it.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
const start=src.indexOf('    function coherentSingleDropFaceV09070(faces){');
const end=src.indexOf('    function buildLowerShoreSingle(){',start);
assert.ok(start>0&&end>start,'production single-drop safety checker missing');
const extracted=src.slice(start,end);
const context=vm.createContext({key:(x,y)=>x+','+y,Math,Number,Object,Array});
vm.runInContext(extracted,context,{timeout:5000});
const test=faces=>context.coherentSingleDropFaceV09070(faces);
const f=(x,y,...edges)=>({x,y,edges,edge:edges[0]});
const cases=[
 ['straight',true,[f(4,5,0),f(4,6,0),f(4,7,0),f(4,8,0)]],
 ['TC02 bent lip',true,[f(5,5,0),f(5,6,0),f(5,7,0,1),f(6,7,1),f(7,7,1)]],
 ['reverse corner',true,[f(5,5,2),f(5,6,2,1),f(4,6,1)]],
 ['other corner',true,[f(3,3,3),f(4,3,3,2),f(4,4,2),f(4,5,2)]],
 ['fragmented',false,[f(5,5,0),f(5,6,0),f(6,6,2)]],
 ['opposite edges',false,[f(5,5,0,2)]],
 ['branching T',false,[f(5,5,3),f(4,4,1),f(5,4,0)]],
 ['closed loop',false,[f(5,5,3,0),f(6,5,3,2),f(6,6,2,1),f(5,6,1,0)]],
 ['duplicate tile',false,[f(5,5,0),f(5,5,0)]],
 ['triple edges',false,[f(5,5,0,1,2)]],
 ['bad direction',false,[f(5,5,4)]],
 ['empty',false,[]]
];
for(const [label,want,faces] of cases){
    assert.equal(test(faces),want,label);
    assert.equal(test(faces.slice().reverse()),want,label+' reversed');
    for(let delta=1;delta<=5;delta++){
        const shifted=faces.map(x=>f(x.x+11*delta,x.y+7*delta,...x.edges));
        assert.equal(test(shifted),want,label+' shifted '+delta);
    }
}
assert.ok(cases[1][2].some(f=>f.edges.length===2),
    'TC02-like fixture does not actually contain a corner');
console.log('PASS connected single-drop waterfall lips: '+cases.length+' safety cases, '+(cases.length*7)+' order/translation checks');
