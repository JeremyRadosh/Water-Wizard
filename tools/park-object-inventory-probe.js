/* Park Object Inventory Probe v0.4 — disposable OpenRCT2 diagnostic plugin.
 * Inventory scans are read-only; optional support-limits toggle only on explicit user click.
 * Log output: OpenRCT2 plugin console; copy lines beginning [POIP].
 */
var POIP_VERSION='0.4';
var POIP_CATEGORIES=['ride','small_scenery','large_scenery','wall','banner','scenery_group','path','path_addition','footpath_surface','footpath_railings','terrain_surface','terrain_edge','water'];
var poipData={},poipCategory=0,poipPage=0,poipStatus='Not scanned',poipWindow=null;
var POIP_PAGE=10;
var poipBrush=2,poipMode=0,poipSelection={},poipStroke={},poipPainting=false,poipToolActive=false;
var poipSelectedInventory=null,poipSelectedRows=[],poipSelectedPage=0,poipSelectionStatus='No tiles selected';
var POIP_BRUSH_LABELS=['1 x 1','2 x 2','3 x 3'];
function poipSelectionCount(){return Object.keys(poipSelection).length;}
function poipSelectionKey(x,y){return x+','+y;}
function poipCoords(event){
    var p=event&&event.mapCoords;
    if(!p||typeof p.x!=='number'||typeof p.y!=='number')return null;
    var x=Math.floor(p.x/32),y=Math.floor(p.y/32);
    if(x<0||y<0||x>=map.size.x||y>=map.size.y)return null;
    return {x:x,y:y};
}
function poipPaint(event){
    var p=poipCoords(event);if(!p)return;
    var n=poipBrush+1,offset=Math.floor(n/2);
    for(var dy=0;dy<n;dy++)for(var dx=0;dx<n;dx++){
        var x=p.x+dx-offset,y=p.y+dy-offset;
        if(x<0||y<0||x>=map.size.x||y>=map.size.y)continue;
        var key=poipSelectionKey(x,y);
        if(poipStroke[key])continue;
        poipStroke[key]=true;
        if(poipMode===0)poipSelection[key]={x:x,y:y};else delete poipSelection[key];
    }
    poipSelectionStatus=poipSelectionCount()+' tiles selected';
    poipRefreshSelection();
}
function poipStartTool(){
    try{
        if(typeof ui.activateTool!=='function')throw Error('ui.activateTool unavailable');
        ui.activateTool({id:'poip-selection',cursor:'cross_hair',
            onStart:function(){poipToolActive=true;poipRefreshSelection();},
            onDown:function(e){poipPainting=true;poipStroke={};poipPaint(e);},
            onMove:function(e){if(poipPainting&&e&&e.isDown!==false)poipPaint(e);},
            onUp:function(){poipPainting=false;poipStroke={};},
            onFinish:function(){poipToolActive=false;poipPainting=false;poipRefreshSelection();}
        });
        poipToolActive=true;poipSelectionStatus='Paint tiles on map';
    }catch(e){poipSelectionStatus='Tool error: '+String(e);poipLog(poipSelectionStatus);}
    poipRefreshSelection();
}
function poipStopTool(){
    try{if(typeof ui.cancelTool==='function')ui.cancelTool();}catch(e){poipLog('Cancel tool: '+e);}
    poipToolActive=false;poipPainting=false;poipRefreshSelection();
}
function poipClearSelection(){poipSelection={};poipStroke={};poipSelectedInventory=null;poipSelectedRows=[];poipSelectionStatus='Selection cleared';poipRefreshSelection();}
function poipGetElementField(e,k){try{return e[k];}catch(err){return undefined;}}
function poipElementRecord(e){
    var fields=['type','baseHeight','clearanceHeight','baseZ','clearanceZ','direction','quadrant','occupiedQuadrants',
        'primaryColour','secondaryColour','tertiaryColour','slope','waterHeight','surfaceStyle','edgeStyle',
        'surfaceQualifier','edgeQualifier','qualifier','object','objectIndex','ride','rideId','trackType',
        'sequence','sequenceIndex','trackSequence','isGhost','isHidden','flags','age','bannerIndex','ownership'];
    var r={};for(var i=0;i<fields.length;i++){
        var v=poipGetElementField(e,fields[i]);
        if(v!==undefined&&v!==null&&typeof v!=='function'&&typeof v!=='object')r[fields[i]]=v;
    }
    return r;
}
function poipRideInfo(id){
    var result={rideId:id,rideName:null,trackitecture:false};
    try{var ride=map.getRide(id);if(ride){result.rideName=String(ride.name||'');result.trackitecture=result.rideName.charAt(0)==='_';
        var t=poipGet(ride,'type');if(t!==undefined)result.rideType=t;
    }}catch(e){result.lookupError=String(e);}
    return result;
}
function poipResolveQualifier(e,r){
    if(r.qualifier)return;
    var category=String(r.type||'');
    var index=r.objectIndex;
    if(index===undefined&&typeof r.object==='number')index=r.object;
    if(index!==undefined&&index!==null){
        try{
            var d=poipData[category],entries=d&&d.entries;
            if(!entries&&typeof objectManager!=='undefined'&&objectManager.getAllObjects){
                var objs=objectManager.getAllObjects(category);
                if(objs){for(var k=0;k<objs.length;k++)if(objs[k]&&Number(poipGet(objs[k],'index'))===Number(index)){
                    var q=poipGet(objs[k],'identifier');if(typeof q==='string')r.qualifier=q;break;
                }}
            }else if(entries){for(var j=0;j<entries.length;j++)if(Number(entries[j].fields.index)===Number(index)){
                r.qualifier=entries[j].fields.identifier;break;
            }}
        }catch(ex){}
    }
    if(r.qualifier)return;
    try{var obj=e.object;if(obj&&typeof obj==='object'){
        var id=poipGet(obj,'identifier');if(typeof id==='string')r.qualifier=id;
        var name=poipGet(obj,'name');if(typeof name==='string')r.objectName=name;
    }}catch(err){}
}
function poipCaptureSelection(){
    var keys=Object.keys(poipSelection);
    if(!keys.length){poipSelectionStatus='Paint a selection first';poipRefreshSelection();return;}
    var tiles=[],counts={},objects={},rides={},errors=[],included=0,excluded=0;
    keys.sort(function(a,b){var A=poipSelection[a],B=poipSelection[b];return A.y-B.y||A.x-B.x;});
    for(var k=0;k<keys.length;k++){
        var pos=poipSelection[keys[k]],tile;
        try{tile=map.getTile(pos.x,pos.y);}catch(e){errors.push(keys[k]+': '+e);continue;}
        if(!tile){errors.push(keys[k]+': no tile');continue;}
        var elements=[];
        for(var i=0;i<tile.numElements;i++){
            var e;try{e=tile.getElement(i);}catch(err){errors.push(keys[k]+' element '+i+': '+err);continue;}
            if(!e)continue;
            var r=poipElementRecord(e);poipResolveQualifier(e,r);
            if(r.type==='track'){
                var rid=r.rideId!==undefined?r.rideId:r.ride;
                if(rid===undefined){excluded++;continue;}
                var info=rides[String(rid)];if(!info){info=poipRideInfo(rid);rides[String(rid)]=info;}
                if(!info.trackitecture){excluded++;continue;}
                r.rideName=info.rideName;
            }
            elements.push(r);included++;
            var typ=String(r.type||'unknown');counts[typ]=(counts[typ]||0)+1;
            if(typ!=='surface'){
                var ident=r.qualifier||('['+typ+':unresolved]');
                var key=typ+'|'+ident;
                if(!objects[key])objects[key]={type:typ,identifier:ident,count:0,example:{x:pos.x,y:pos.y}};
                objects[key].count++;
            }
        }
        tiles.push({x:pos.x,y:pos.y,elements:elements});
    }
    var list=Object.keys(objects).map(function(k){return objects[k];});
    list.sort(function(a,b){return b.count-a.count||a.identifier.localeCompare(b.identifier);});
    poipSelectedInventory={format:'POIP-selection-v1',probeVersion:POIP_VERSION,brushDefault:'3 x 3',
        selectionMode:'freeform',selectedTiles:keys.length,capturedTiles:tiles.length,
        elementCount:included,excludedOrdinaryRideTrack:excluded,elementTypes:counts,
        objects:list,rides:rides,tiles:tiles,errors:errors};
    poipSelectedRows=list;poipSelectedPage=0;
    poipSelectionStatus='Captured '+tiles.length+' tiles, '+included+' elements, '+list.length+' object entries; excluded '+excluded+' ordinary track elements';
    poipLog('SELECTION '+poipSelectionStatus);poipRefreshSelection();
}
function poipExportSelection(){
    if(!poipSelectedInventory){poipSelectionStatus='Capture selection first';poipRefreshSelection();return;}
    try{
        var store=context.sharedStorage;
        if(!store||typeof store.set!=='function')throw Error('sharedStorage.set unavailable');
        var json=JSON.stringify(poipSelectedInventory),chunkSize=32000,n=Math.ceil(json.length/chunkSize);
        for(var i=0;i<n;i++)store.set('poip.selection.part.'+i,json.slice(i*chunkSize,(i+1)*chunkSize));
        store.set('poip.selection.manifest',JSON.stringify({format:'POIP-selection-v1',parts:n,length:json.length,version:POIP_VERSION}));
        poipSelectionStatus='Exported selection: '+json.length+' chars in '+n+' parts';poipLog(poipSelectionStatus);
    }catch(e){poipSelectionStatus='Selection export failed: '+String(e);poipLog(poipSelectionStatus);}
    poipRefreshSelection();
}
function poipRefreshSelection(){
    var w=ui.getWindow('poip-selection-window');if(!w)return;
    w.findWidget('selstatus').text=poipSelectionStatus;
    w.findWidget('brush').selectedIndex=poipBrush;
    w.findWidget('mode').selectedIndex=poipMode;
    w.findWidget('tool').text=poipToolActive?'Stop painting':'Paint selection';
    var max=Math.max(1,Math.ceil(poipSelectedRows.length/8));
    if(poipSelectedPage>=max)poipSelectedPage=max-1;
    w.findWidget('selpage').text='Page '+(poipSelectedPage+1)+' / '+max;
    for(var i=0;i<8;i++){
        var e=poipSelectedRows[poipSelectedPage*8+i];
        var label=e?e.count+' x '+e.identifier:'';
        w.findWidget('selitem'+i).text=label.length>76?label.slice(0,73)+'...':label;
    }
}
function poipOpenSelection(){
    var old=ui.getWindow('poip-selection-window');if(old){old.bringToFront();return;}
    var widgets=[
        {type:'label',name:'selstatus',x:12,y:24,width:530,height:18,text:poipSelectionStatus},
        {type:'label',x:12,y:51,width:67,height:20,text:'Brush size:'},
        {type:'dropdown',name:'brush',x:81,y:46,width:110,height:24,items:POIP_BRUSH_LABELS,selectedIndex:poipBrush,onChange:function(i){poipBrush=i;poipRefreshSelection();}},
        {type:'label',x:207,y:51,width:45,height:20,text:'Mode:'},
        {type:'dropdown',name:'mode',x:255,y:46,width:100,height:24,items:['Add','Erase'],selectedIndex:poipMode,onChange:function(i){poipMode=i;poipRefreshSelection();}},
        {type:'button',name:'tool',x:12,y:79,width:130,height:25,text:'Paint selection',onClick:function(){if(poipToolActive)poipStopTool();else poipStartTool();}},
        {type:'button',x:150,y:79,width:100,height:25,text:'Clear all',onClick:poipClearSelection},
        {type:'button',x:258,y:79,width:130,height:25,text:'Capture inventory',onClick:poipCaptureSelection},
        {type:'button',x:395,y:79,width:153,height:25,text:'Export to storage',onClick:poipExportSelection},
        {type:'label',x:12,y:115,width:535,height:18,text:'Capture includes terrain, scenery, and underscore-prefixed ride track.'},
        {type:'label',x:12,y:135,width:535,height:18,text:'Export writes poip.selection.* into plugin.store.json; park is unchanged.'},
        {type:'button',x:12,y:161,width:60,height:24,text:'< Prev',onClick:function(){poipSelectedPage=Math.max(0,poipSelectedPage-1);poipRefreshSelection();}},
        {type:'button',x:80,y:161,width:60,height:24,text:'Next >',onClick:function(){poipSelectedPage++;poipRefreshSelection();}},
        {type:'label',name:'selpage',x:155,y:166,width:145,height:18,text:'Page 1 / 1'}
    ];
    for(var i=0;i<8;i++)widgets.push({type:'label',name:'selitem'+i,x:16,y:196+i*21,width:530,height:19,text:''});
    ui.openWindow({classification:'poip-selection-window',title:'POIP Selection Inventory v'+POIP_VERSION,
        width:560,height:390,widgets:widgets,onClose:function(){if(poipToolActive)poipStopTool();}});
    poipRefreshSelection();
}

// Capability probe: only read documented-looking properties; never guess game actions.
var poipSupportStatus='Not checked';
function poipSupportRead(){
    var out={};
    try{
        out.parkPresent=(typeof park!=='undefined');
        out.parkGetFlag=(out.parkPresent&&typeof park.getFlag==='function');
        out.parkSetFlag=(out.parkPresent&&typeof park.setFlag==='function');
        if(out.parkGetFlag){
            try{var v=park.getFlag('disableSupportLimits');out.flagValue=v;out.flagReadOk=typeof v==='boolean';}
            catch(e){out.flagReadError=String(e);}
        }
        if(out.parkPresent){
            for(var i=0,keys=['disableSupportLimits','cheats'];i<keys.length;i++){
                var k=keys[i];try{var v=park[k];out['park.'+k+'.type']=typeof v;
                    if(typeof v==='boolean')out['park.'+k+'.value']=v;
                }catch(e){out['park.'+k+'.error']=String(e);}
            }
        }
        if(typeof context!=='undefined'){
            out.executeActionAvailable=typeof context.executeAction==='function';
            out.queryActionAvailable=typeof context.queryAction==='function';
        }
    }catch(e){out.probeError=String(e);}
    return out;
}
function poipSupportCheck(){
    var info=poipSupportRead();
    poipLog('SUPPORT LIMITS CAPABILITY '+JSON.stringify(info));
    if(info.flagReadOk)poipSupportStatus='Disable Support Limits: '+(info.flagValue?'ENABLED':'disabled')+' (park.getFlag)';
    else poipSupportStatus='Setting not readable through tested API; see [POIP] console log';
    poipRefreshSupport();
}
function poipSupportEnable(){
    var info=poipSupportRead();
    if(!info.flagReadOk){poipSupportStatus='Cannot safely enable: current state not readable';poipLog('SUPPORT LIMITS ENABLE skipped: '+JSON.stringify(info));poipRefreshSupport();return;}
    if(info.flagValue===true){poipSupportStatus='Disable Support Limits already enabled';poipRefreshSupport();return;}
    if(!info.parkSetFlag){poipSupportStatus='Cannot enable: park.setFlag unavailable';poipLog('SUPPORT LIMITS ENABLE unavailable: '+JSON.stringify(info));poipRefreshSupport();return;}
    try{
        park.setFlag('disableSupportLimits',true);
        var after=poipSupportRead();
        poipLog('SUPPORT LIMITS ENABLE RESULT '+JSON.stringify(after));
        poipSupportStatus=after.flagReadOk&&after.flagValue===true?'Disable Support Limits ENABLED':'Enable attempted; could not verify state';
    }catch(e){poipSupportStatus='Enable failed: '+String(e);poipLog('SUPPORT LIMITS ENABLE ERROR '+String(e));}
    poipRefreshSupport();
}
function poipRefreshSupport(){
    var w=ui.getWindow('poip-support-window');if(w)w.findWidget('supportstatus').text=poipSupportStatus;
}
function poipOpenSupport(){
    var w=ui.getWindow('poip-support-window');if(w){w.bringToFront();return;}
    ui.openWindow({classification:'poip-support-window',title:'POIP Support Limits Diagnostic v'+POIP_VERSION,
        width:530,height:157,widgets:[
        {type:'label',name:'supportstatus',x:12,y:24,width:505,height:24,text:poipSupportStatus},
        {type:'button',x:12,y:57,width:140,height:27,text:'Check setting',onClick:poipSupportCheck},
        {type:'button',x:163,y:57,width:160,height:27,text:'Try enabling',onClick:poipSupportEnable},
        {type:'label',x:12,y:99,width:505,height:18,text:'Try enabling only uses park.setFlag if the current value is readable.'},
        {type:'label',x:12,y:117,width:505,height:18,text:'Results logged to console as [POIP] SUPPORT LIMITS.'}
    ]});
    poipSupportCheck();
}
function poipLog(s){console.log('[POIP] '+s);}
function poipStr(v){if(v===undefined)return '<undefined>';if(v===null)return '<null>';try{return JSON.stringify(v);}catch(e){return String(v);}}
function poipGet(obj,key){try{return obj[key];}catch(e){return '<error: '+String(e)+'>';}}
function poipFields(obj){
    var keys=['identifier','index','name','type','rideType','category','categories','sceneryGroup','sceneryGroups','group','primaryColour','secondaryColour','tertiaryColour','colour1','colour2','colour3','hasPrimaryColour','hasSecondaryColour','hasTertiaryColour','isRecolourable','recolourable','flags'];
    var out={};for(var i=0;i<keys.length;i++){var v=poipGet(obj,keys[i]);if(v!==undefined&&typeof v!=='function')out[keys[i]]=v;}
    return out;
}
function poipScan(){
    poipData={};var total=0,errors=0;
    for(var i=0;i<POIP_CATEGORIES.length;i++){
        var category=POIP_CATEGORIES[i],list=null,source='',error='';
        try{if(typeof objectManager!=='undefined'&&objectManager&&typeof objectManager.getAllObjects==='function'){
            list=objectManager.getAllObjects(category);source='objectManager';}}
        catch(e){error='objectManager: '+String(e);}
        if((!list||typeof list.length!=='number')&&typeof context!=='undefined'&&typeof context.getAllObjects==='function'){
            try{list=context.getAllObjects(category);source='context';error='';}
            catch(e2){error+=(error?' / ':'')+'context: '+String(e2);}
        }
        var entries=[];
        if(list&&typeof list.length==='number'){
            for(var j=0;j<list.length;j++){
                if(!list[j])continue;
                var fields=poipFields(list[j]);
                // Do not invent identifiers for empty object slots.
                entries.push({slot:j,fields:fields});
            }
        }else if(!error)error='No enumerable list returned';
        poipData[category]={entries:entries,source:source,error:error};
        total+=entries.length;if(error)errors++;
    }
    poipStatus='Scanned '+total+' loaded entries; '+errors+' categories unavailable';poipPage=0;
    poipLog('SCAN '+poipStatus);poipRefresh();
}
function poipEntryName(entry){var f=entry.fields;return String(f.identifier||f.name||'<no identifier>');}
function poipExport(){
    if(!poipData[POIP_CATEGORIES[0]]){poipStatus='Scan park first';poipRefresh();return;}
    // Store compact chunks to avoid oversized single storage values.
    try{
        if(typeof context==='undefined'||!context.sharedStorage||typeof context.sharedStorage.set!=='function'){
            poipStatus='Export unavailable: context.sharedStorage.set is missing';poipRefresh();return;
        }
        var report={format:'POIP-inventory-v1',probeVersion:POIP_VERSION,categories:poipData};
        var json=JSON.stringify(report),chunkSize=32000,count=Math.ceil(json.length/chunkSize);
        var storage=context.sharedStorage;
        // Write chunks first, manifest last so incomplete exports cannot look complete.
        for(var i=0;i<count;i++)storage.set('poip.inventory.part.'+i,json.slice(i*chunkSize,(i+1)*chunkSize));
        storage.set('poip.inventory.manifest',JSON.stringify({format:'POIP-inventory-v1',parts:count,length:json.length,version:POIP_VERSION}));
        poipStatus='Exported '+json.length+' characters in '+count+' parts to shared storage';
        poipLog(poipStatus);
    }catch(e){poipStatus='Export failed: '+String(e);poipLog(poipStatus);}
    poipRefresh();
}
function poipRefresh(){
    var w=ui.getWindow('poip-window');if(!w)return;
    var cat=POIP_CATEGORIES[poipCategory],d=poipData[cat],entries=d?d.entries:[],max=Math.max(1,Math.ceil(entries.length/POIP_PAGE));
    if(poipPage>=max)poipPage=max-1;
    w.findWidget('status').text=poipStatus;
    w.findWidget('category').items=POIP_CATEGORIES.map(function(c){var a=poipData[c];return c+(a?' ('+a.entries.length+')':'');});
    w.findWidget('category').selectedIndex=poipCategory;
    w.findWidget('page').text='Page '+(poipPage+1)+' / '+max+(d&&d.error?'  [category unavailable]':'');
    for(var i=0;i<POIP_PAGE;i++){
        var e=entries[poipPage*POIP_PAGE+i];
        var label=e?'['+(e.fields.index===undefined?e.slot:e.fields.index)+'] '+poipEntryName(e):'';
        if(label.length>78)label=label.slice(0,75)+'...';
        w.findWidget('item'+i).text=label;
    }
}
function poipOpen(){
    var old=ui.getWindow('poip-window');if(old){old.bringToFront();return;}
    var widgets=[
        {type:'label',name:'status',x:12,y:24,width:530,height:15,text:poipStatus},
        {type:'button',name:'scan',x:12,y:45,width:112,height:24,text:'Scan park',onClick:poipScan},
        {type:'button',name:'export',x:130,y:45,width:225,height:24,text:'Export to plugin.store.json',onClick:poipExport},
        {type:'label',name:'note',x:12,y:77,width:530,height:14,text:'Read-only scan. Export saves JSON chunks in OpenRCT2 shared storage.'},
        {type:'dropdown',name:'category',x:12,y:101,width:275,height:24,items:POIP_CATEGORIES,selectedIndex:poipCategory,onChange:function(i){poipCategory=i;poipPage=0;poipRefresh();}},
        {type:'button',name:'prev',x:304,y:101,width:56,height:24,text:'< Prev',onClick:function(){poipPage=Math.max(0,poipPage-1);poipRefresh();}},
        {type:'button',name:'next',x:367,y:101,width:56,height:24,text:'Next >',onClick:function(){poipPage++;poipRefresh();}},
        {type:'label',name:'page',x:432,y:105,width:115,height:18,text:'Page 1 / 1'}
    ];
    for(var i=0;i<POIP_PAGE;i++)widgets.push({type:'label',name:'item'+i,x:15,y:134+i*21,width:528,height:20,text:''});
    ui.openWindow({classification:'poip-window',title:'Park Object Inventory Probe v'+POIP_VERSION,width:560,height:365,widgets:widgets});
    poipRefresh();
}
registerPlugin({name:'Park Object Inventory Probe',version:POIP_VERSION,authors:['OpenAI'],type:'local',licence:'MIT',targetApiVersion:114,main:function(){
    if(typeof ui==='undefined')return;
    ui.registerMenuItem('Park Object Inventory Probe',poipOpen);
    ui.registerMenuItem('POIP Selection Inventory',poipOpenSelection);
    ui.registerMenuItem('POIP Support Limits Diagnostic',poipOpenSupport);
    poipLog('Ready. Open from Map menu. No park changes will be made.');
}});
