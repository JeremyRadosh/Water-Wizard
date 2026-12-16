'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'src/water-wizard.js','utf8');
function extract(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'missing function boundaries '+start);
  return source.slice(a,b);
}
const versionMatch=source.match(/var PLUGIN_VERSION = "(\d+\.\d+)";/);
assert(versionMatch,'PLUGIN_VERSION constant missing or malformed');
assert(source.split(/\r?\n/,1)[0].includes('v'+versionMatch[1]),'Header version must match PLUGIN_VERSION');
assert(!source.includes('waterfallPreviewMode'));
assert(!source.includes('Build waterfall & next'));
assert(!source.includes("'Ready to build'"));
assert(source.includes('The highlighted area is too small to contain the river.'));
assert(source.includes('Should the Water Wizard allow water spillover?'));
assert(!source.includes("text:'Preserve land / Skip'"));
assert(!source.includes("text:'Cancel river build'"));
assert(source.includes("width:428,height:145,colours:[7,7,7]"));
assert((source.match(/width:120,height:26,text:/g)||[]).length===3);
assert(source.includes("width:120,height:26,text:'Yes'"));
assert(source.includes("width:120,height:26,text:'No'"));
assert(source.includes("width:120,height:26,text:'Cancel'"));

// Verify a previously built waterfall uses its successful plan without
// rerunning geometry against the newly wet construction footprint.
const builtPlan={valid:true,steps:4,allTiles:[{x:60,y:65}],warnings:[]};
const builtCtx={
  waterfallWizardIndex:0,
  waterfallWizardSelections:[{state:'built',steps:4,poolExtra:0}],
  riverWaterfallCandidates:[{stepPlan:builtPlan}]
};
vm.createContext(builtCtx);
vm.runInContext(extract('function waterfallWizardPlan(){',
  'function waterfallValidateSourceFedFaces(candidate,plan){'),builtCtx);
assert.strictEqual(builtCtx.waterfallWizardPlan(),builtPlan,
  'successful built plan is reused even if original dry terrain is now wet');

const wizard=extract('function waterfallWizardNavigate(delta){','function rwbWaterfallPreviouslyBuiltV09040(index){');
const uiSource=extract('function waterfallPreviewOpen(){','function waterfallBlendUnderwaterNewBeds(changed) {');
assert(!uiSource.includes("text:'All'"));
assert(!uiSource.includes("text:'Drops'"));
assert(!uiSource.includes("text:'Pools'"));
assert(uiSource.includes("text:'Build All'"));
assert(uiSource.includes("text:'<< Previous'"));
assert(uiSource.includes("text:'Next >>'"));
assert(uiSource.includes("text:'Undo'"));
assert(uiSource.includes("text:'Done'"));
assert(!uiSource.includes("text:'Close'"));
assert(!uiSource.includes('Waterfall construction complete!'));
assert(uiSource.includes("log('WATERFALL WIZARD DONE: '"));
assert(uiSource.includes('riverWorkClose();'));
assert(uiSource.includes("statusText='';"));
assert(uiSource.includes("onClose:function(){"));
assert(uiSource.includes("onUpdate:function(){"));
assert(uiSource.includes("waterfallWizardRefreshClosing=true;"));
assert(uiSource.includes("waterfallWizardLastPosition"));
assert(uiSource.includes("waterfallWizardDone"));
assert(uiSource.includes("textAlign:'centred'"));
assert(uiSource.includes("name:'waterfallDropCount',x:80,y:52"));
assert(uiSource.includes("name:'waterfallDropFrame'"));
assert(!uiSource.includes("image:'arrow_up'"));
assert(!uiSource.includes("image:'arrow_down'"));
assert(uiSource.includes("text:'- Fewer drops'"));
assert(uiSource.includes("text:'+ More drops'"));
assert(uiSource.includes("title:'Waterfall Construction ('"));
assert(uiSource.includes("text:'Build Waterfall '"));
assert(uiSource.includes("text:'Create '"));
assert(!uiSource.includes("River connection"));
assert(!uiSource.includes("Auto / max"));
assert(!uiSource.includes("text:'Skip'"));
assert(!uiSource.includes("Save waterfall settings to test case"));
assert(!source.includes("waterfallWizardSetSkipped"));
assert(!uiSource.includes('colour:actionButtonColour'));
assert(uiSource.includes('colours:[7,7,7]'));
assert(!uiSource.includes('colour:3'),'native waterfall buttons have no unsupported color override');
assert(!uiSource.includes('waterfallFewerArrow'));
assert(!uiSource.includes('waterfallMoreArrow'));
assert(uiSource.includes("height:300"));
assert(uiSource.includes("y:200,width:105,height:24"));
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

// Single-waterfall Build stays on the built waterfall rather than auto-advancing to Next
const singleOpenBefore=openCount;
ctx.waterfallWizardIndex=0;
selections[0].state='pending';
selections[1].state='pending';
ctx.waterfallWizardBatchActive=false;
ctx.waterfallWizardNext('built');
assert.equal(selections[0].state,'built');
assert.equal(ctx.waterfallWizardIndex,0,'single Build stays on current waterfall so user can inspect or Undo right away');
assert.equal(openCount,singleOpenBefore+1,'Build refreshes current waterfall popup');

const previewState={
  waterfallWizardIndex:0,waterfallWizardSelections:[{steps:0,poolExtra:0,state:'pending'}],
  riverWaterfallCandidates:[{upper:{z:320},lower:{z:304},geometry:{axis:'x'},
    stepPlan:{valid:true,heightLevels:1,span:2,steps:1,maxSteps:1,
      overlapWidth:2,warnings:[],allTiles:[],dropTiles:[],poolTiles:[]}}],
  waterfallWizardBusy:false,waterfallWizardStarting:false,waterfallBuildBusy:false,
  waterfallWizardBatchActive:false,waterfallTerrainFaultLocked:false,
  waterfallWizardDone:false,waterfallWizardRefreshClosing:false,
  waterfallWizardLastPosition:null,waterfallPreviewWindowClass:'test-waterfall',
  waterfallWizardPlan(){return hlCtx.riverWaterfallCandidates[hlCtx.waterfallWizardIndex].stepPlan;},
  rwbWaterfallPreviouslyBuiltV09040(){return null;},
  waterfallPreviewRefresh(){},riverWorkflowChildPositionV09020(){return {x:22,y:35};},
  riverWorkflowRememberV09006(){},log(){},waterfallWizardSetSteps(){},
  waterfallWizardUndo(){},waterfallWizardBuild(){},waterfallWizardBuildAll(){},
  waterfallWizardNavigate(){},waterfallWizardFinish(){},
  ui:{current:null,tileSelection:{range:null,tiles:[]},
    getWindow(){return this.current;},
    openWindow(desc){
      const current={x:desc.x||22,y:desc.y||35,desc,
        close(){if(this===previewState.ui.current)previewState.ui.current=null;desc.onClose();}};
      this.current=current;return current;
    }}
};
previewState.context={setTimeout(callback){callback();}};
previewState.riverWorkActive=false;
vm.createContext(previewState);
vm.runInContext(uiSource,previewState);
previewState.waterfallPreviewOpen();
assert.equal(previewState.ui.current.desc.title,'Waterfall Construction (1 of 1)');
assert.equal(previewState.ui.current.desc.widgets.filter(x=>x.type==='label'&&x.textAlign==='centred').length,1);
assert.equal(previewState.ui.current.desc.widgets.filter(x=>x.image==='arrow_up'||x.image==='arrow_down').length,0);
assert(previewState.ui.current.desc.widgets.some(x=>x.text==='<< Previous'));
assert(previewState.ui.current.desc.widgets.some(x=>x.text==='Next >>'));
const firstWindow=previewState.ui.current;
firstWindow.close();
assert(previewState.ui.current&&previewState.ui.current!==firstWindow,
  'native title-bar close restores the active wizard');
const reopened=previewState.ui.current;
previewState.waterfallWizardDone=true;
reopened.close();
assert.equal(previewState.ui.current,null,'Done permits the wizard to close');

// Verify Undo button enable/disable states in Waterfall Construction popup
previewState.waterfallWizardDone=false;
previewState.waterfallWizardSelections=[{steps:1,poolExtra:0,naturalizeMode:'low',churnEnabled:false,state:'pending'}];
previewState.waterfallPreviewOpen();
let undoBtn=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallUndoAction');
assert.equal(undoBtn.isDisabled,true,'Undo disabled while waterfall is pending');

// Verify Pool width, Naturalize, and Waterfall churn controls appear and mutate only the current waterfall
const pwDropdown=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallPoolWidthPopupDropdown');
const natDropdown=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallNaturalizePopupDropdown');
const churnBox=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallChurnPopupOption');
assert(pwDropdown&&pwDropdown.type==='dropdown','Pool width dropdown present on waterfall popup');
assert(natDropdown&&natDropdown.type==='dropdown','Naturalize dropdown present on waterfall popup');
assert(churnBox&&churnBox.type==='checkbox','Waterfall churn checkbox present on waterfall popup');
assert.equal(natDropdown.selectedIndex,1,'Naturalize reflects per-waterfall setting (low)');
assert.equal(churnBox.isChecked,false,'Churn checkbox reflects per-waterfall setting (false)');
natDropdown.onChange(2);
assert.equal(previewState.waterfallWizardSelections[0].naturalizeMode,'high','Popup Naturalize updates candidate only');
churnBox.onChange(true);
assert.equal(previewState.waterfallWizardSelections[0].churnEnabled,true,'Popup Churn updates candidate only');

previewState.waterfallWizardSelections=[{steps:1,poolExtra:0,naturalizeMode:'off',churnEnabled:true,state:'built',churnPending:true}];
previewState.riverWaterfallCandidates[0].undoRecordV09142={surfaces:{},surfaceList:[],walls:[],churnTracks:[],churnRideId:null};
previewState.waterfallPreviewOpen();
undoBtn=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallUndoAction');
assert.equal(undoBtn.isDisabled,true,'Undo disabled while churn decoration is still running');
assert.equal(previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallNaturalizePopupDropdown').isDisabled,true,'Naturalize disabled when built');
assert.equal(previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallChurnPopupOption').isDisabled,true,'Churn disabled when built');

previewState.waterfallWizardSelections=[{steps:1,poolExtra:0,naturalizeMode:'off',churnEnabled:true,state:'built',churnPending:false}];
let confirmCalls=0;
previewState.waterfallWizardUndoConfirmV09147=function(){confirmCalls++;};
previewState.waterfallPreviewOpen();
undoBtn=previewState.ui.current.desc.widgets.find(w=>w.name==='waterfallUndoAction');
assert.equal(undoBtn.isDisabled,false,'Undo enabled once waterfall is built and churn finished');
undoBtn.onClick();
assert.equal(confirmCalls,1,'Undo button invokes waterfall confirmation dialog when available');
let directUndoCalls=0;
previewState.waterfallWizardUndo=function(){directUndoCalls++;};
delete previewState.waterfallWizardUndoConfirmV09147;
undoBtn.onClick();
assert.equal(directUndoCalls,1,'Undo button falls back to waterfallWizardUndo in isolated slice');

// Verify waterfallPreviewRefresh highlights pending waterfalls and clears highlight when built (restored on Undo)
const refreshSlice=extract('function waterfallPreviewRefresh(){','function waterfallWizardSetSteps(');
const hlCtx={
  TILE_SIZE:32,
  waterfallWizardIndex:0,
  waterfallWizardSelections:[{state:'pending'}],
  riverWaterfallCandidates:[{tiles:[{x:4,y:5}],stepPlan:{valid:true,allTiles:[{x:4,y:5},{x:4,y:6}],warnings:[]}}],
  waterfallWizardPlan(){return hlCtx.riverWaterfallCandidates[hlCtx.waterfallWizardIndex].stepPlan;},
  ui:{tileSelection:{range:null,tiles:[]}},
  log(){}
};
vm.createContext(hlCtx);
vm.runInContext(refreshSlice,hlCtx);
hlCtx.waterfallPreviewRefresh();
assert.equal(hlCtx.ui.tileSelection.tiles.length,2,'pending waterfall highlights its planned tiles');
hlCtx.waterfallWizardSelections[0].state='built';
hlCtx.waterfallPreviewRefresh();
assert.equal(hlCtx.ui.tileSelection.tiles.length,0,'built waterfall clears highlight for unobstructed inspection');
hlCtx.waterfallWizardSelections[0].state='pending';
hlCtx.waterfallPreviewRefresh();
assert.equal(hlCtx.ui.tileSelection.tiles.length,2,'undone waterfall restores highlight cleanly');

// Verify Build All does not abort when waterfallWizardBuildCore completes synchronously (e.g. 0-terrain direct wet cliff with existing walls)
assert(source.includes('perf.dispatched=true;\n    waterfallWizardBusy=true;waterfallBuildBusy=true;') ||
  source.includes('perf.dispatched=true;\r\n    waterfallWizardBusy=true;waterfallBuildBusy=true;'),
  'waterfallWizardBuildCore must mark perf.dispatched=true when terrain/wall phase starts');
const buildFnSlice=extract('function waterfallWizardBuild(){','function waterfallWizardBuildCore(');
const timerQueue=[];
const batchSyncCandidates=[
  {upper:{z:320},lower:{z:288},geometry:{axis:'x'},stepPlan:{valid:true,heightLevels:2,span:2,steps:1,maxSteps:2,overlapWidth:2,warnings:[],allTiles:[{x:10,y:1}],dropTiles:[],poolTiles:[]}},
  {upper:{z:288},lower:{z:256},geometry:{axis:'x'},stepPlan:{valid:true,heightLevels:2,span:2,steps:1,maxSteps:2,overlapWidth:2,warnings:[],allTiles:[{x:20,y:1}],dropTiles:[],poolTiles:[]}},
  {upper:{z:288},lower:{z:256},geometry:{axis:'x'},stepPlan:{valid:true,heightLevels:2,span:2,steps:1,maxSteps:2,overlapWidth:2,warnings:[],allTiles:[{x:22,y:1}],dropTiles:[],poolTiles:[]}},
  {upper:{z:256},lower:{z:224},geometry:{axis:'x'},stepPlan:{valid:true,heightLevels:2,span:2,steps:1,maxSteps:2,overlapWidth:2,warnings:[],allTiles:[{x:30,y:1}],dropTiles:[],poolTiles:[]}}
];
const batchSyncSelections=batchSyncCandidates.map(()=>({steps:1,poolExtra:0,state:'pending',churnEnabled:true}));
const batchSyncLogs=[],batchBuiltOrder=[];
let batchPreflightShouldFail=false;
const batchSyncCtx={
  riverWaterfallCandidates:batchSyncCandidates,
  waterfallWizardSelections:batchSyncSelections,
  waterfallWizardIndex:0,
  waterfallWizardStarting:false,
  waterfallWizardBusy:false,
  waterfallBuildBusy:false,
  generationInProgress:false,
  waterfallTerrainFaultLocked:false,
  waterfallWizardBatchActive:false,
  waterfallWizardBatchQueue:[],
  waterfallTestCaseActive:false,
  riverWorkPhase:'',
  statusText:'',
  riverCloseConfirmDialogV09147(){},
  waterfallWizardSetControlsBusy(){},
  riverWorkShow(){},
  riverWorkClose(){},
  waterfallWizardProgress(){},
  waterfallPreviewOpen(){},
  refreshWindow(){},
  riverNotifyErrorV09145(){},
  log(s){batchSyncLogs.push(s);},
  context:{setTimeout(fn){timerQueue.push(fn);}},
  waterfallWizardBuildCore(perf){
    if(batchPreflightShouldFail)return;
    perf.dispatched=true;
    batchSyncCtx.waterfallWizardBusy=true;
    batchSyncCtx.waterfallBuildBusy=true;
    const builtIdx=batchSyncCtx.waterfallWizardIndex;
    batchBuiltOrder.push(builtIdx);
    // Candidate 2 completes synchronously (0 terrain + all existing walls) and queues async churn -> BatchContinue
    batchSyncCtx.waterfallWizardBusy=false;
    batchSyncCtx.waterfallBuildBusy=false;
    batchSyncCtx.waterfallWizardNext('built');
    timerQueue.push(()=>{batchSyncCtx.waterfallWizardBatchContinue();});
  }
};
vm.createContext(batchSyncCtx);
vm.runInContext(wizard+'\n'+buildFnSlice,batchSyncCtx);
batchSyncCtx.waterfallWizardBuildAll();
while(timerQueue.length){
  const fn=timerQueue.shift();
  fn();
}
assert.deepEqual(batchBuiltOrder,[0,1,2,3],'Build All must complete all 4 waterfalls even when #3 finishes synchronously');
assert(batchSyncSelections.every(s=>s.state==='built'),'All 4 waterfalls must transition to built');
assert.equal(batchSyncCtx.waterfallWizardBatchActive,false,'Build All finishes cleanly after last waterfall');
assert(!batchSyncLogs.some(l=>l.includes('waterfall preflight did not start terrain construction')),
  'Synchronous completion must NOT trigger preflight failure abort');

// Genuine preflight failure BEFORE perf.dispatched=true must still stop Build All
batchPreflightShouldFail=true;
batchSyncSelections[3].state='pending';
batchSyncCtx.waterfallWizardIndex=3;
batchSyncCtx.waterfallWizardBuildAll();
while(timerQueue.length){
  const fn=timerQueue.shift();
  fn();
}
assert.equal(batchSyncSelections[3].state,'pending','Blocked preflight must leave waterfall pending');
assert.equal(batchSyncCtx.waterfallWizardBatchActive,false,'Blocked preflight must stop Build All');
assert(batchSyncLogs.some(l=>l.includes('waterfall preflight did not start terrain construction')),
  'Genuine preflight failure must still abort Build All cleanly');

// Verify riverSpillWizard highlights both the exposed section and a visible surrounding perimeter, and centers viewport
const spillSlice=extract('var riverSpillWizardWindowClass=','function rwbWJRotateSlope(');
const scrollCalls=[];
const spillCtx={
  TILE_SIZE:32,
  TERRAIN_BASE_STEP_Z:8,
  isInsideMap:(x,y)=>x>=0&&y>=0&&x<150&&y<150,
  getSurface:(x,y)=>({baseHeight:18,slope:0,waterHeight:0,hasOwnership:true}),
  riverIsOwnedSurface:s=>!!(s&&s.hasOwnership),
  riverWorkClose(){},
  refreshPathPreview(){},
  riverWorkflowRememberV09006(){},
  riverWorkflowPlaceV09006:desc=>desc,
  log(){},
  ui:{
    tileSelection:{range:null,tiles:[]},
    mainViewport:{scrollTo(pos){scrollCalls.push(pos);}},
    getWindow(){return null;},
    openWindow(desc){return {close(){},desc};}
  }
};
vm.createContext(spillCtx);
vm.runInContext(spillSlice,spillCtx);
spillCtx.riverSpillWizard({
  spillCandidates:[{
    key:'18:115,130:2',sectionNumber:6,z:18,
    tiles:[{x:115,y:130},{x:116,y:130}],
    edgeTiles:[{x:115,y:130},{x:116,y:130}],
    reason:'cliff edge'
  }]
},()=>{},()=>{});
assert(spillCtx.ui.tileSelection.tiles.length>2,
  'Spillover highlight must expand beyond 2 cliff tiles so it is clearly visible around cliffs');
assert(spillCtx.ui.tileSelection.tiles.some(p=>p.x===115*32&&p.y===130*32),'Spillover highlight includes section tiles');
assert(spillCtx.ui.tileSelection.tiles.some(p=>p.x===114*32&&p.y===131*32),'Spillover highlight includes surrounding rim perimeter');
assert.equal(scrollCalls.length,1,'Spillover prompt must center mainViewport on the affected cliff area');
assert.deepEqual(scrollCalls[0],{x:Math.round(115.5*32+16),y:130*32+16,z:18*8});

console.log('PASS: v0.9154 Build All sync fix + visible spillover highlight & viewport scroll + Per-waterfall settings + Undo gating verified');
