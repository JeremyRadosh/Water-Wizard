'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
function extract(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'missing function boundaries '+start);
  return source.slice(a,b);
}
assert(source.includes('var PLUGIN_VERSION = "0.9083";'));
assert(!source.includes('waterfallPreviewMode'));
assert(!source.includes('Build waterfall & next'));
assert(!source.includes("'Ready to build'"));
const wizard=extract('function waterfallWizardNavigate(delta){','function rwbWaterfallPreviouslyBuiltV09040(index){');
const uiSource=extract('function waterfallPreviewOpen(){','function waterfallBlendUnderwaterNewBeds(changed) {');
assert(!uiSource.includes("text:'All'"));
assert(!uiSource.includes("text:'Drops'"));
assert(!uiSource.includes("text:'Pools'"));
assert(uiSource.includes("text:'Build All'"));
assert(uiSource.includes("text:'Previous'"));
assert(uiSource.includes("text:'Next'"));
assert(uiSource.includes("text:'Undo'"));
assert(uiSource.includes("text:'Done'"));
assert(!uiSource.includes("text:'Close'"));
assert(uiSource.includes("onClose:function(){"));
assert(uiSource.includes("onUpdate:function(){"));
assert(uiSource.includes("waterfallWizardRefreshClosing=true;"));
assert(uiSource.includes("waterfallWizardLastPosition"));
assert(uiSource.includes("waterfallWizardDone"));
assert(uiSource.includes("textAlign:'centred'"));
assert(uiSource.includes("name:'waterfallDropFrame'"));
assert(uiSource.includes("image:'arrow_up'"));
assert(uiSource.includes("image:'arrow_down'"));
assert(uiSource.includes("title:'Waterfall Construction ('"));
assert(uiSource.includes("text:'Build Waterfall '"));
assert(uiSource.includes("text:'Create '"));
assert(!uiSource.includes("River connection"));
assert(!uiSource.includes("Auto / max"));
assert(!uiSource.includes("text:'Skip'"));
assert(!uiSource.includes("Save waterfall settings to test case"));
assert(!source.includes("waterfallWizardSetSkipped"));
const blueButtons=(uiSource.match(/colour:actionButtonColour/g)||[]).length;
assert.equal(blueButtons,10,'all action buttons and arrow icons use sky-blue tertiary palette');
assert(uiSource.includes("colours:[7,7,8]"));
assert(uiSource.includes("height:248"));
assert(uiSource.includes("y:150,width:105,height:24"));
let dialog=null,openCount=0,buildCalls=[],logged=[];
const candidates=Array.from({length:4},(_,i)=>({
 upper:{z:400-i*16},lower:{z:384-i*16},geometry:{axis:'x'},
 stepPlan:{valid:true,heightLevels:2,span:2,steps:1,maxSteps:2,overlapWidth:2,
   warnings:[],allTiles:[{x:i,y:1}],dropTiles:[],poolTiles:[]}
}));
const selections=Array.from({length:4},()=>({steps:0,poolExtra:0,state:'pending'}));
const ctx={
  waterfallWizardIndex:0,waterfallWizardSelections:selections,
  riverWaterfallCandidates:candidates,waterfallWizardStarting:false,
  waterfallWizardBusy:false,waterfallBuildBusy:false,generationInProgress:false,
  waterfallTerrainFaultLocked:false,waterfallWizardBatchActive:false,
  waterfallWizardBatchQueue:[],waterfallTestCaseActive:false,
  waterfallPreviewOpen(){openCount++;},
  waterfallWizardBuild(){buildCalls.push(ctx.waterfallWizardIndex);},
  context:{setTimeout(fn){fn();}},
  ui:{showError(title,message){dialog=[title,message];}},
  log(s){logged.push(s);}
};
vm.createContext(ctx);vm.runInContext(wizard,ctx);
ctx.waterfallWizardNavigate(1);
assert.equal(ctx.waterfallWizardIndex,1,'Next navigates');
assert.equal(selections[0].state,'pending','Next does not skip');
ctx.waterfallWizardNavigate(-1);
assert.equal(ctx.waterfallWizardIndex,0,'Previous navigates');
// Navigation preserves unbuilt waterfalls without an explicit Skip control.
assert.equal(selections[0].state,'pending');
ctx.waterfallWizardNavigate(2);
selections[3].state='built';
ctx.waterfallWizardBuildAll();
assert.deepEqual(buildCalls,[2],'Build All starts at current pending waterfall');
assert.equal(ctx.waterfallWizardBatchActive,true);
assert.deepEqual(Array.from(ctx.waterfallWizardBatchQueue),[0,1],
  'Build All wraps to earlier pending waterfalls, excluding built ones');
ctx.waterfallWizardNext('built');
assert.equal(selections[2].state,'built','successful build records completion');
assert.equal(ctx.waterfallWizardIndex,2,'batch waits rather than navigating before churn');
ctx.waterfallWizardBatchContinue();
assert.deepEqual(buildCalls,[2,0],'batch advances to next pending');
ctx.waterfallWizardNext('built');
ctx.waterfallWizardBatchContinue();
assert.deepEqual(buildCalls,[2,0,1],'batch advances to final pending');
ctx.waterfallWizardNext('built');
ctx.waterfallWizardBatchContinue();
assert.equal(ctx.waterfallWizardBatchActive,false,'batch finishes');
assert.equal(ctx.waterfallWizardIndex,1,'batch stays open on final built waterfall');
assert.equal(selections[0].state,'built','all pending waterfalls built');
ctx.waterfallWizardUndoPlaceholder();
assert(dialog&&dialog[1].includes('not implemented'),'Undo shows no-op message');
assert.equal(dialog[0],'Undo Waterfall');
ctx.waterfallWizardIndex=0;
selections[0].state='pending';
ctx.waterfallWizardFinish();
assert.equal(ctx.waterfallWizardIndex,4,'Done ends the wizard, leaving pending waterfall unbuilt');
assert.equal(ctx.waterfallWizardDone,true,'only Done marks the workflow completed');
assert.equal(selections[0].state,'pending');
ctx.waterfallWizardDone=false;
ctx.waterfallWizardIndex=0;
ctx.waterfallWizardBuildAll();
assert.deepEqual(buildCalls,[2,0,1,0],'previously unbuilt waterfall now included');
ctx.waterfallWizardBatchStop('synthetic failure');
assert.equal(ctx.waterfallWizardBatchActive,false,'failure stops batch');
assert.equal(selections[0].state,'pending','failed job remains pending');
console.log('PASS: v0.9083 framed centred drops, native arrow buttons, new palette, Done-only completion, Build All and failure stop');
