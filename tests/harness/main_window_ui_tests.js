// Main-window UI regression — node tests/harness/main_window_ui_tests.js
// Inspects the actual v0.9099 UI construction without requiring OpenRCT2.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../src/water-wizard.js'),'utf8');
assert.doesNotThrow(()=>new Function(src));
assert.match(src,/var PLUGIN_VERSION = "0\.9099"/);
assert.match(src,/var PLUGIN_NAME = "Water Wizard"/);
assert(!src.includes('River & Waterfall Builder'),'Old user-facing branding must be gone');
const windows=[];
const mockUI={getWindow:()=>null,openWindow:(config)=>windows.push(config)};
const version=new Function('ui','registerPlugin',src+
    '\nopenMainWindow();activeTab="info";openMainWindow();return PLUGIN_VERSION;')(mockUI,()=>{});
assert.equal(version,'0.9099');
assert.equal(windows.length,2);
const river=windows[0],info=windows[1];
assert.equal(river.title,'Water Wizard');
assert.equal(info.title,'Water Wizard');
assert.equal(river.height,396);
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
console.log('v0.9099 main-window UI and silent Save Log checks passed');
