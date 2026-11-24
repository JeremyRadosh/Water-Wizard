// Main-window UI regression — node tests/harness/main_window_ui_tests.js
// Inspects the actual v0.9107 UI construction without requiring OpenRCT2.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../src/water-wizard.js'),'utf8');
assert.doesNotThrow(()=>new Function(src));
assert.match(src,/var PLUGIN_VERSION = "0\.9107"/);
assert.match(src,/var PLUGIN_NAME = "Water Wizard"/);
assert(!src.includes('River & Waterfall Builder'),'Old user-facing branding must be gone');
const windows=[];
const mockUI={getWindow:()=>null,openWindow:(config)=>windows.push(config)};
const version=new Function('ui','registerPlugin',src+
    '\nopenMainWindow();activeTab="info";openMainWindow();return PLUGIN_VERSION;')(mockUI,()=>{});
assert.equal(version,'0.9107');
assert.equal(windows.length,2);
const river=windows[0],info=windows[1];
assert.equal(river.title,'Water Wizard');
assert.equal(info.title,'Water Wizard');
assert.equal(river.height,480);
assert.equal(info.height,314);
function get(text){return river.widgets.filter(w=>w.text===text)}
for(const group of ['Options','Create Waterway','River Bank Type','Landscaping'])
    assert.equal(get(group).length,1,'Required group: '+group);
for(const label of ['Riverbed Width:','River Depth:','Water Level:'])
    assert.equal(get(label).length,1,'Required label: '+label);
for(const obsolete of ['River/Waterfall Properties','River Creation','Status',
    'Diagnostics','Analysis Report','Construction Report','View Log','Error',
    'Clear Log','Previous Log Page','Next Log Page'])
    assert.equal(get(obsolete).length,0,'Removed main-window control: '+obsolete);
const saveLog=get('Save Log')[0];
const saveTest=get('Save Test Data')[0],loadTest=get('Load Test Data')[0];
assert(saveLog && typeof saveLog.onClick==='function','Save Log restored');
assert.equal(saveLog.y,saveTest.y,'Save Log beside Save Test Data');
assert.equal(saveLog.y,loadTest.y,'All three data/log actions share a row');
assert(saveTest.x+saveTest.width<=loadTest.x&&loadTest.x+loadTest.width<=saveLog.x,
    'No overlap between three buttons');
assert(src.includes('function riverSaveLogSnapshot('),'Snapshot handler preserved');
assert(src.includes("OpenAI.RiverWaterfallBuilder.DiagnosticLog"),'Original sharedStorage key preserved');
const total=river.widgets.find(w=>w.name==='totalWidthLabel');
assert(total&&total.text==='Total River Width: 8 tiles');
assert.equal(total.textAlign,'centred');
const border=river.widgets.find(w=>w.type==='groupbox'&&w.text===''&&w.x===27);
assert(border&&border.y<total.y&&border.y+border.height>=total.y+total.height,
    'Total width is displayed first inside its own rectangle');
const options=get('Options')[0];
assert(options.y<total.y && total.y<get('Riverbed Width:')[0].y);
assert(get('Create Waterway')[0].y>options.y+options.height);
const bank=get('River Bank Type')[0],landscape=get('Landscaping')[0],create=get('Create Waterway')[0];
for(const group of [bank,landscape]){
 assert(group.x>options.x&&group.x+group.width<options.x+options.width,
   'Options subgroup must fit horizontally inside Options: '+group.text);
 assert(group.y>options.y&&group.y+group.height<options.y+options.height,
   'Options subgroup must fit vertically inside Options: '+group.text);
}
assert(bank.x+bank.width<landscape.x,'Bank Type and Landscaping group boxes must be separate');
assert(options.y+options.height<create.y,'Create Waterway follows Options');
const saveSettings=get('Save Settings')[0];
for(const button of [saveTest,loadTest,saveLog])
 assert(button.y>create.y+create.height && button.y+button.height<saveSettings.y,
   'Debugging buttons must be between Create Waterway and Save Settings');
assert(saveSettings.y+saveSettings.height<river.height,'Save Settings fits inside window');
const optionsBank=['gentleSlopeOption','riverwalkOption','bankCliffsOption','beachOption'];
for(const name of optionsBank){
 const w=river.widgets.find(w=>w.name===name);
 assert(w&&w.x>bank.x&&w.x+w.width<bank.x+bank.width&&
  w.y>bank.y&&w.y+w.height<bank.y+bank.height,
  'Bank type choice inside its group: '+name);
}
const landscapeChoices=['landscapingNoneOption','lushVegetationOption','rockyShoreOption',
 'pathwaysWallsOption','sandyShoreOption','cliffsOption'];
for(const name of landscapeChoices){
 const w=river.widgets.find(w=>w.name===name);
 assert(w&&w.x>landscape.x&&w.x+w.width<landscape.x+landscape.width&&
  w.y>landscape.y&&w.y+w.height<landscape.y+landscape.height,
  'Landscaping choice inside group: '+name);
}
assert.equal(landscapeChoices.filter(n=>river.widgets.find(w=>w.name===n).isChecked).length,1,
 'Only one Landscaping option should be selected');
assert(river.widgets.find(w=>w.name==='landscapingNoneOption').isChecked,
 'None should be initially selected');
const choiceState=new Function('ui','registerPlugin',src+
 '\nsetLandscapingOption("lushVegetation",true);'+
 'var forest=Object.assign({},landscapingOptions);'+
 'setLandscapingOption("sandyShore",true);'+
 'var sand=Object.assign({},landscapingOptions);'+
 'setLandscapingOption("rockyShore",true);'+
 'var rocky=Object.assign({},landscapingOptions);'+
 'setLandscapingOption("rockyShore",false);'+
 'var unchanged=Object.assign({},landscapingOptions);'+
 'setLandscapingOption("none",true);'+
 'var none=Object.assign({},landscapingOptions);'+
 'return {forest:forest,sand:sand,rocky:rocky,unchanged:unchanged,none:none};'
)(mockUI,()=>{});
function checkedKeys(state){return Object.keys(state).filter(k=>state[k]);}
assert.deepEqual(checkedKeys(choiceState.forest),['lushVegetation']);
assert.deepEqual(checkedKeys(choiceState.sand),['sandyShore']);
assert.deepEqual(checkedKeys(choiceState.rocky),['rockyShore']);
assert.deepEqual(checkedKeys(choiceState.unchanged),['rockyShore'],
 'Unchecking active radio choice must leave selection unchanged');
assert.deepEqual(checkedKeys(choiceState.none),[],
 'None explicitly disables all terrain painting');
const labels=river.widgets.filter(w=>w.type==='label'&&w.text);
assert(labels.every(w=>w.y>=0&&w.y+w.height<river.height),'Labels fit the main window');
for(const w of river.widgets)
    assert(w.y>=0&&w.y+(w.height||0)<=river.height,'Widget fits: '+w.text);
assert.equal(info.widgets.find(w=>w.text==='Plugin Information').type,'groupbox');
assert(src.includes("function addDiagnostic(message,isError)"),'Keep console diagnostics');
assert(!src.includes('function riverShowLogPage('),'Remove paged log viewer');
assert(!src.includes('function showRiverConstructionReport('),'Remove report-only handler');
assert(!src.includes('function riverAuditStart('),'Remove report-only audit pass');
const store={},popups=[];
const executeSave=new Function('context','ui','registerPlugin','console',src+
    String.fromCharCode(10)+'addDiagnostic("SAVE_LOG_SILENT_REGRESSION",false);riverSaveLogSnapshot();');
executeSave({sharedStorage:{set(key,value){store[key]=value;}}},
    {getWindow(){return null;},showTextInput(cfg){popups.push(cfg);},
     showError(message){popups.push(message);}},()=>{},{log(){}});
assert.equal(popups.length,0,'Save Log must not open a dialog');
assert(Object.hasOwn(store,'OpenAI.RiverWaterfallBuilder.DiagnosticLog'),
    'Save Log writes to the existing JSON storage key');
assert(store['OpenAI.RiverWaterfallBuilder.DiagnosticLog'].includes('SAVE_LOG_SILENT_REGRESSION'),
    'Saved log must contain the entry');
console.log('v0.9107 main-window UI and silent Save Log checks passed');
