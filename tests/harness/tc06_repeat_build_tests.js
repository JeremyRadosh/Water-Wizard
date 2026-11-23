// TC06 replay guards — run with Node: node tests/harness/tc06_repeat_build_tests.js
// Evaluates the actual v0.9103 helper extracted from the plugin source.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../src/water-wizard.js'), 'utf8');
assert.doesNotThrow(() => new Function(src));
assert.match(src, /var PLUGIN_VERSION = "0\.9103"/);
const first = src.indexOf('var rwbCompletedRouteProofV09093=null;');
const last = src.indexOf('function riverBuildFromWorkflow(precomputedBumps){', first);
assert(first >= 0 && last > first, 'Replay proof helper must exist');
const helper = src.slice(first, last);
const land = {
    '1,1': {baseHeight:14,slope:0,waterHeight:96},
    '1,2': {baseHeight:12,slope:4,waterHeight:112},
    '2,2': {baseHeight:10,slope:0,waterHeight:0}
};
const allowed = {'1,1':true, '1,2':true, '2,2':true};
let route = 'TC06';
const probe = new Function('getSurface','waterfallGetAuthorizedFootprint','map',
    'riverPathSignature','log', `
    var waterLevel=2,generateWater=true,selectedBankType='gentle_slope';
    ${helper}
    return {capture:rwbCaptureCompletedRouteV09093,replay:rwbIsCompletedRouteReplayV09093};
`)(
    (x,y)=>land[x+','+y], ()=>allowed, {size:{x:150,y:150}},
    ()=>route, ()=>{}
);
assert.equal(probe.replay(),false,'Never assume an unproven route is built');
assert.equal(probe.capture(),true);
assert.equal(probe.replay(),true,'Unchanged completed route is a no-op');
land['1,2'].baseHeight=16;
assert.equal(probe.replay(),false,'Edited terrain must invalidate replay');
land['1,2'].baseHeight=12;
assert.equal(probe.replay(),true);
land['1,1'].waterHeight=112;
assert.equal(probe.replay(),false,'Edited water must invalidate replay');
land['1,1'].waterHeight=96;
route='Other route';
assert.equal(probe.replay(),false,'Different path must not be skipped');
route='TC06';
assert.equal(probe.replay(),true);
delete land['2,2'];
assert.equal(probe.replay(),false,'Missing tiles must invalidate proof');
const build=src.indexOf('function riverBuildFromWorkflow(precomputedBumps){');
assert(src.indexOf('rwbIsCompletedRouteReplayV09093()',build) <
    src.indexOf('rwbHybridBuildSerialV09077++;',build),
    'Replay guard must run before starting a hybrid transaction');
assert(src.includes('if(builtCount>0&&builtCount===riverWaterfallCandidates.length&&'),
    'Completed waterfall candidates may establish proof, including hybrid transactions');
assert(src.includes('dismissCompletedRiverPreview();'),
    'Completed replay must clear highlighted preview');

const doneStart=src.indexOf('var builtCount=waterfallWizardSelections.filter(',src.indexOf('WATERFALL WIZARD DONE:')-900);
const doneEnd=src.indexOf('// Done is a silent return to the main Water Wizard page',doneStart);
assert(doneStart>0&&doneEnd>doneStart,'Wizard success-path source available');
const wizardSuccess=src.slice(doneStart,doneEnd);
let proofCount=0, partial=true, approved=true, messages=[];
const runSuccess=new Function('waterfallWizardSelections','riverWaterfallCandidates',
    'rwbCaptureCompletedRouteV09093','log','getPartial','setPartial','getApproved','setApproved',
    `var rwbTC05PartialSessionV09036=getPartial();
       var rwbTC05PartialApprovedV09036=getApproved();
       ${wizardSuccess}
       setPartial(rwbTC05PartialSessionV09036);
       setApproved(rwbTC05PartialApprovedV09036);`);
const executeWizard=(states)=>runSuccess(
    states.map(state=>({state})),states.map(()=>({})),
    ()=>{proofCount++;return true;},message=>messages.push(message),
    ()=>partial,v=>{partial=v},()=>approved,v=>{approved=v}
);
executeWizard(['built','built','built','built']);
assert.equal(proofCount,1,'Hybrid completed TC06 must capture replay proof');
assert.equal(partial,false,'Completed wizard must clear stale hybrid flag');
assert.equal(approved,false,'Completed wizard must clear partial approval');
partial=true;approved=true;
executeWizard(['built','pending','built','built']);
assert.equal(proofCount,1,'Incomplete wizard must not capture replay proof');
assert.equal(partial,true,'Incomplete wizard preserves partial review');
assert(src.includes("rwbShowAlreadyBuiltV09094();"),'Replay must visibly notify user');
assert(src.includes("riverShowBuildFailureV09090('The river could not be built safely.');"),'Water-join preflight failure must notify user');
const failure=src.indexOf("statusText='Water-join preflight stopped: '+wjPlan.error");
assert(src.indexOf('dismissCompletedRiverPreview();',failure)>failure && src.indexOf('dismissCompletedRiverPreview();',failure)<failure+450,'Preflight abort must clear highlight');
console.log('TC06 hybrid completion and friendly UI checks passed');

