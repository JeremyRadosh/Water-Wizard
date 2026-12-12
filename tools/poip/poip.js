// POIP — Park Object Inventory Probe v0.021
// Independent scenery catalog for future Water Wizard landscaping recipes.
var POIP_CLASS="poip-catalog-window", POIP_TOOL="poip-pick-scenery";
var POIP_KEY="poip.scenery.catalog.v1";
var poipPage=0, poipEditingKey=null, poipEntries=[], poipCandidates=[], poipSelected=0, poipDescription="", poipStatus="Click Pick Scenery, then click a scenery tile.";
var poipKinds={small_scenery:"small_scenery",large_scenery:"large_scenery",wall:"wall",footpath_addition:"footpath_addition"};
function poipRead(){
    try{
        var raw=context.sharedStorage.get(POIP_KEY);
        var data=raw?JSON.parse(raw):[];
        poipEntries=Array.isArray(data)?data.filter(function(x){return x&&x.identifier&&x.type;}):[];
    }catch(e){poipEntries=[];poipStatus="Catalog load failed: "+String(e);}
}
function poipSave(){
    try{context.sharedStorage.set(POIP_KEY,JSON.stringify(poipEntries));return true;}
    catch(e){poipStatus="Catalog save failed: "+String(e);return false;}
}
function poipObject(type,index){
    try{return objectManager.getObject(type,index);}catch(e){return null;}
}
function poipSafe(o,k){
    try{var v=o[k];return (typeof v==="string"||typeof v==="number"||typeof v==="boolean")?v:null;}
    catch(e){return null;}
}
function poipSnapshot(e,x,y){
    var obj=poipObject(e.type,e.object);
    var identifier=obj&&(poipSafe(obj,"identifier")||poipSafe(obj,"id"));
    if(!identifier)return null; // Never catalog an unstable park-local index alone.
    var props={};
    ["name","identifier","id","type","height","flags","price","removalPrice","isRotatable","isStackable","isWaterOnly","hasPrimaryColour","hasSecondaryColour","hasTertiaryColour"].forEach(function(k){
        var v=obj?poipSafe(obj,k):null;if(v!==null)props[k]=v;
    });
    var placement={tileX:x,tileY:y,objectIndex:e.object};
    ["baseHeight","clearanceHeight","direction","primaryColour","secondaryColour","tertiaryColour","isGhost"].forEach(function(k){
        var v=poipSafe(e,k);if(v!==null)placement[k]=v;
    });
    return {type:e.type,identifier:String(identifier),name:String(props.name||identifier),properties:props,sample:placement};
}
function poipPickAt(coords){
    if(!coords||!isFinite(coords.x)||!isFinite(coords.y)){poipStatus="No valid tile coordinates. Try another tile.";poipRefresh();return;}
    var x=Math.floor(coords.x/32),y=Math.floor(coords.y/32),tile;
    try{tile=map.getTile(x,y);}catch(e){tile=null;}
    if(!tile){poipStatus="No tile found at the clicked location.";poipRefresh();return;}
    var found=[],seen={};
    for(var i=0;i<tile.numElements;i++){
        var e=tile.elements[i];if(!poipKinds[e.type])continue;
        var snapshot=poipSnapshot(e,x,y);if(!snapshot)continue;
        var key=snapshot.type+"|"+snapshot.identifier+"|"+snapshot.sample.baseHeight+"|"+snapshot.sample.direction;
        if(!seen[key]){seen[key]=true;found.push(snapshot);}
    }
    poipCandidates=found;poipSelected=0;poipDescription="";poipEditingKey=null;
    poipStatus=found.length?found.length+" scenery object(s) found. Select one and enter a description.":"No identifiable scenery on this tile.";
    poipOpen(true);
}
function poipStartPick(){
    try{
        ui.activateTool({id:POIP_TOOL,cursor:"cross_hair",filter:["terrain","scenery"],
            onDown:function(e){poipPickAt(e.mapCoords);}});
        poipStatus="Click a tile containing scenery.";
    }catch(e){poipStatus="Could not start picker: "+String(e);}
    poipRefresh();
}

function poipFind(key){
    for(var i=0;i<poipEntries.length;i++)
        if(poipEntries[i].type+"|"+poipEntries[i].identifier===key)return i;
    return -1;
}
function poipAdd(){
    var candidate=poipCandidates[poipSelected],description=poipDescription.trim();
    if(!candidate){poipStatus="Pick a scenery object first.";poipRefresh();return;}
    if(!description){poipStatus="Enter a description before saving.";poipRefresh();return;}
    var key=candidate.type+"|"+candidate.identifier,existing=poipFind(key);
    if(existing>=0&&poipEditingKey!==key){
        poipStatus="Already cataloged. Use its Edit button to change the description.";
        poipOpen(true);return;
    }
    var entry={schema:1,key:key,type:candidate.type,identifier:candidate.identifier,
        name:candidate.name,description:description,properties:candidate.properties,
        sample:candidate.sample};
    var next=poipEntries.slice();
    if(existing>=0)next[existing]=entry;else next.push(entry);
    var previous=poipEntries;poipEntries=next;
    if(!poipSave()){poipEntries=previous;poipRefresh();return;}
    poipEditingKey=null;poipDescription="";
    poipStatus=(existing>=0?"Updated ":"Added ")+entry.name+".";
    poipPage=Math.floor((existing>=0?existing:next.length-1)/6);
    poipOpen(true);
}
function poipEdit(key){
    var index=poipFind(key);if(index<0)return;
    var entry=poipEntries[index];
    poipCandidates=[{type:entry.type,identifier:entry.identifier,name:entry.name,
        properties:entry.properties,sample:entry.sample}];
    poipSelected=0;poipEditingKey=key;poipDescription=entry.description||"";
    poipStatus="Editing "+entry.identifier+". Save changes below.";
    poipOpen(true);
}
function poipDelete(key){
    var index=poipFind(key);if(index<0)return;
    var entry=poipEntries[index];
    var old=ui.getWindow("poip-confirm-delete");if(old)old.close();
    ui.openWindow({classification:"poip-confirm-delete",title:"Confirm Catalog Deletion",
        width:460,height:142,colours:[7,7,7],widgets:[
            {type:"label",x:12,y:36,width:436,height:18,text:"Delete this catalog entry?"},
            {type:"label",x:12,y:58,width:436,height:18,text:entry.identifier},
            {type:"button",x:12,y:94,width:208,height:24,text:"Cancel",
                onClick:function(){ui.getWindow("poip-confirm-delete").close();}},
            {type:"button",x:234,y:94,width:214,height:24,text:"Delete Entry",
                onClick:function(){
                    var win=ui.getWindow("poip-confirm-delete");if(win)win.close();
                    var current=poipFind(key);if(current<0)return;
                    var previous=poipEntries;
                    poipEntries=poipEntries.filter(function(e){return e.type+"|"+e.identifier!==key;});
                    if(!poipSave()){poipEntries=previous;poipOpen(true);return;}
                    if(poipEditingKey===key){poipEditingKey=null;poipCandidates=[];poipDescription="";}
                    poipPage=Math.min(poipPage,Math.max(0,Math.ceil(poipEntries.length/6)-1));
                    poipStatus="Deleted "+entry.identifier+" from catalog.";
                    poipOpen(true);
                }}
        ]});
}
function poipRefresh(){
    var w=ui.getWindow(POIP_CLASS);if(!w)return;
    var status=w.findWidget("poipStatus");if(status)status.text=poipStatus;
    var count=w.findWidget("poipCount");if(count)count.text="Catalog: "+poipEntries.length+" objects";
}

function poipOpen(reopen){
    var old=ui.getWindow(POIP_CLASS);
    var previousPosition=old?{x:old.x,y:old.y}:null;
    if(old){if(!reopen){old.bringToFront();return;}old.close();}
    var names=poipCandidates.map(function(x){return x.name+" ["+x.type+"] "+x.identifier;});
    var current=poipCandidates[poipSelected];
    var pageSize=6,pages=Math.max(1,Math.ceil(poipEntries.length/pageSize));
    poipPage=Math.max(0,Math.min(poipPage,pages-1));
    var widgets=[
        {type:"label",x:12,y:30,width:676,height:18,name:"poipStatus",text:poipStatus},
        {type:"button",x:12,y:53,width:142,height:24,text:"Pick Scenery",onClick:poipStartPick},
        {type:"button",x:160,y:53,width:180,height:24,text:"Arrangement Library",onClick:function(){poipArrOpen(false);}},
        {type:"label",x:350,y:59,width:330,height:18,name:"poipCount",text:"Catalog: "+poipEntries.length+" unique objects"},
        {type:"label",x:12,y:88,width:670,height:16,text:"Selected scenery object:"},
        {type:"dropdown",x:12,y:106,width:676,height:22,items:names.length?names:["No object selected"],
            selectedIndex:names.length?poipSelected:0,
            onChange:function(i){if(i>=0&&i<poipCandidates.length){poipSelected=i;poipEditingKey=null;poipDescription="";poipOpen(true);}}},
        {type:"label",x:12,y:137,width:670,height:16,text:"Description (your user-friendly name):"},
        {type:"textbox",x:12,y:155,width:676,height:24,text:poipDescription,
            onChange:function(t){poipDescription=t;}},
        {type:"button",x:12,y:188,width:676,height:24,
            text:poipEditingKey?"Save Edited Description":"Add to Inventory",
            onClick:poipAdd,isDisabled:!current},
        {type:"groupbox",x:12,y:225,width:676,height:254,text:"Saved Inventory"},
        {type:"label",x:23,y:243,width:192,height:18,text:"User-friendly name"},
        {type:"label",x:227,y:243,width:300,height:18,text:"Unique identifier"},
        {type:"label",x:23,y:271,width:630,height:18,
            text:poipEntries.length?"":"No scenery cataloged yet. Pick an object to begin."},
        {type:"button",x:12,y:490,width:104,height:24,text:"< Previous",
            isDisabled:poipPage===0,onClick:function(){poipPage--;poipOpen(true);}},
        {type:"label",x:267,y:494,width:165,height:18,textAlign:"centred",
            text:"Page "+(poipPage+1)+" of "+pages},
        {type:"button",x:584,y:490,width:104,height:24,text:"Next >",
            isDisabled:poipPage>=pages-1,onClick:function(){poipPage++;poipOpen(true);}}
    ];
    for(var i=0;i<pageSize;i++){
        var index=poipPage*pageSize+i;
        if(index>=poipEntries.length)break;
        (function(entry){
            var y=264+i*34,key=entry.type+"|"+entry.identifier;
            widgets.push({type:"label",x:23,y:y+5,width:192,height:18,
                text:entry.description||entry.name||"(unnamed)"});
            widgets.push({type:"label",x:227,y:y+5,width:300,height:18,text:entry.identifier});
            widgets.push({type:"button",x:532,y:y,width:70,height:23,text:"Edit",
                onClick:function(){poipEdit(key);}});
            widgets.push({type:"button",x:608,y:y,width:70,height:23,text:"Delete",
                onClick:function(){poipDelete(key);}});
        })(poipEntries[index]);
    }
    var options={classification:POIP_CLASS,title:"Park Object Inventory Probe v0.021",
        width:700,height:548,colours:[7,7,7],widgets:widgets};
    if(previousPosition&&isFinite(previousPosition.x)&&isFinite(previousPosition.y)){
        options.x=previousPosition.x;options.y=previousPosition.y;
    }
    ui.openWindow(options);
}

// Arrangement Library v1: separate persistent data; the existing object inventory is untouched.
var POIP_ARR_KEY="poip.scenery.arrangements.v1",POIP_ARR_CLASS="poip-arrangements";
var poipArrangements=[],poipArrPage=0,poipArrSelection=null,poipArrName="",poipArrDescription="";
var poipArrRandom=false,poipArrElevation=1,poipArrWaterSide=0,poipArrTargetSide=0,poipArrStatus="Drag a rectangle to capture scenery.";
var poipArrDraft=null,poipArrDrag=null,poipArrPreviewKey=null,poipArrLastDirections={},poipArrLastHover=null;
var POIP_LOG_KEY="poip.diagnostics.v1",poipLogLines=[],poipArrBusy=false;
function poipLog(event,detail){
    var line={at:new Date().toISOString(),event:event,detail:detail||{}};
    poipLogLines.push(line);if(poipLogLines.length>200)poipLogLines.shift();
    try{context.sharedStorage.set(POIP_LOG_KEY,JSON.stringify(poipLogLines));}catch(e){}
}
function poipSaveLog(){
    try{context.sharedStorage.set(POIP_LOG_KEY,JSON.stringify(poipLogLines));
        poipArrStatus="Diagnostic log saved to plugin.store.json (key "+POIP_LOG_KEY+").";
    }catch(e){poipArrStatus="Log save failed: "+String(e);}
    poipArrRefresh();
}
function poipArrHighlight(a,b){
    try{
        if(!a||!b){ui.tileSelection.range=null;ui.tileSelection.tiles=[];return;}
        ui.tileSelection.tiles=[];
        ui.tileSelection.range={leftTop:{x:Math.min(a.x,b.x)*32,y:Math.min(a.y,b.y)*32},
            rightBottom:{x:Math.max(a.x,b.x)*32,y:Math.max(a.y,b.y)*32}};
    }catch(e){poipLog("highlight.error",{message:String(e)});}
}
function poipArrRead(){
    try{
        var raw=context.sharedStorage.get(POIP_ARR_KEY),data=raw?JSON.parse(raw):[];
        poipArrangements=Array.isArray(data)?data.filter(function(a){return a&&a.id&&Array.isArray(a.objects);}):[];
    }catch(e){poipArrangements=[];poipArrStatus="Arrangement load failed: "+String(e);}
}
function poipArrSave(next){
    try{context.sharedStorage.set(POIP_ARR_KEY,JSON.stringify(next));poipArrangements=next;return true;}
    catch(e){poipArrStatus="Arrangement save failed: "+String(e);return false;}
}
function poipArrCoords(c){
    if(!c||!isFinite(c.x)||!isFinite(c.y))return null;
    return {x:Math.floor(c.x/32),y:Math.floor(c.y/32)};
}
function poipArrGround(tile){
    for(var i=0;i<tile.numElements;i++){
        var e=tile.elements[i];if(e.type==="surface")return Number(e.baseZ!==undefined?e.baseZ:e.baseHeight*8)||0;
    }
    return null;
}
function poipArrCapture(a,b){
    var x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);
    if((x1-x0+1)*(y1-y0+1)>1024){poipArrStatus="Selection exceeds 1024 tiles. Select a smaller area.";poipArrOpen(true);return;}
    var objects=[],terrain=[],skipped=0;
    for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){
        var tile;try{tile=map.getTile(x,y);}catch(e){tile=null;}
        if(!tile)continue;
        var ground=poipArrGround(tile);terrain.push({dx:x-x0,dy:y-y0,height:ground});
        for(var i=0;i<tile.numElements;i++){
            var el=tile.elements[i];if(!poipKinds[el.type])continue;
            var snap=poipSnapshot(el,x,y);if(!snap){skipped++;continue;}
            var placement={};
            ["baseHeight","baseZ","clearanceHeight","clearanceZ","direction","quadrant","occupiedQuadrants","primaryColour","secondaryColour","tertiaryColour"].forEach(function(k){
                var v=poipSafe(el,k);if(v!==null)placement[k]=v;
            });
            objects.push({type:snap.type,identifier:snap.identifier,dx:x-x0,dy:y-y0,
                placement:placement,sourceGround:ground,
                groundOffset:ground===null?null:Number(placement.baseZ!==undefined?placement.baseZ:placement.baseHeight*8)-ground});
        }
    }
    poipArrDraft={schema:2,width:x1-x0+1,height:y1-y0+1,objects:objects,terrain:terrain,
        sourceOrigin:{x:x0,y:y0},sourceGround:terrain.length?terrain[0].height:null};
    poipArrSelection=null;poipArrName="";poipArrDescription="";poipArrRandom=false;poipArrElevation=1;poipArrWaterSide=0;
    poipLog("capture",{width:x1-x0+1,height:y1-y0+1,objects:objects.length,skipped:skipped});
    poipArrStatus="Captured "+objects.length+" objects across "+(x1-x0+1)+" x "+(y1-y0+1)+" tiles"+
        (skipped?"; "+skipped+" unidentified objects skipped.":".");
    poipArrOpen(true);
}
function poipArrStartCapture(){
    poipArrDrag=null;poipArrHighlight(null,null);
    try{
        ui.activateTool({id:"poip-arr-capture",cursor:"cross_hair",filter:["terrain"],
            onDown:function(e){poipArrDrag=poipArrCoords(e.mapCoords);poipArrHighlight(poipArrDrag,poipArrDrag);},
            onMove:function(e){if(poipArrDrag&&e.isDown){var p=poipArrCoords(e.mapCoords);if(p)poipArrHighlight(poipArrDrag,p);}},
            onUp:function(e){
                if(!poipArrDrag)return;
                var start=poipArrDrag;poipArrDrag=null;
                var end=poipArrCoords(e.mapCoords)||start;
                poipArrHighlight(start,end);poipArrCapture(start,end);
            },onFinish:function(){poipArrDrag=null;}});
        poipArrStatus="Drag from one corner to the opposite corner of the arrangement.";
    }catch(e){poipArrStatus="Capture tool failed: "+String(e);}
    poipArrRefresh();
}
function poipArrFind(id){
    for(var i=0;i<poipArrangements.length;i++)if(poipArrangements[i].id===id)return i;
    return -1;
}
function poipArrStore(){
    var name=poipArrName.trim();
    if(!name){poipArrStatus="Enter an arrangement name.";poipArrRefresh();return;}
    if(!poipArrDraft&&!poipArrSelection){poipArrStatus="Capture an arrangement first.";poipArrRefresh();return;}
    var existing=poipArrSelection?poipArrFind(poipArrSelection):-1;
    var old=existing>=0?poipArrangements[existing]:null;
    var data=poipArrDraft||old;
    if(!data)return;
    var entry={schema:data.schema||1,id:old?old.id:"arr-"+Date.now()+"-"+Math.floor(Math.random()*100000),
        name:name,description:poipArrDescription,randomize:poipArrRandom,waterSide:poipArrWaterSide,
        elevationMode:poipArrElevation===0?"relative":"terrain",
        width:data.width,height:data.height,objects:data.objects,terrain:data.terrain,
        sourceOrigin:data.sourceOrigin,sourceGround:data.sourceGround};
    var next=poipArrangements.slice();
    if(existing>=0)next[existing]=entry;else next.push(entry);
    if(!poipArrSave(next)){poipArrRefresh();return;}
    poipArrDraft=null;poipArrSelection=null;
    poipArrStatus=(old?"Updated ":"Saved ")+entry.name+" ("+entry.objects.length+" objects).";
    poipArrPage=Math.floor((existing>=0?existing:next.length-1)/5);
    poipArrOpen(true);
}
function poipArrEdit(id){
    var i=poipArrFind(id);if(i<0)return;
    var a=poipArrangements[i];
    poipArrSelection=id;poipArrDraft=null;poipArrName=a.name;poipArrDescription=a.description||"";
    poipArrRandom=!!a.randomize;poipArrElevation=a.elevationMode==="relative"?0:1;
    poipArrWaterSide=Number(a.waterSide)||0;
    poipArrStatus="Editing metadata for "+a.name+". To change objects, recapture.";
    poipArrOpen(true);
}
function poipArrDelete(id){
    var i=poipArrFind(id);if(i<0)return;
    var a=poipArrangements[i],win=ui.getWindow("poip-arr-delete");if(win)win.close();
    ui.openWindow({classification:"poip-arr-delete",title:"Confirm Arrangement Deletion",width:430,height:140,
        colours:[7,7,7],widgets:[
        {type:"label",x:12,y:35,width:405,height:18,text:"Delete arrangement: "+a.name+"?"},
        {type:"button",x:12,y:86,width:190,height:24,text:"Cancel",onClick:function(){var w=ui.getWindow("poip-arr-delete");if(w)w.close();}},
        {type:"button",x:220,y:86,width:198,height:24,text:"Delete Arrangement",onClick:function(){
            var w=ui.getWindow("poip-arr-delete");if(w)w.close();
            if(!poipArrSave(poipArrangements.filter(function(e){return e.id!==id;}))){poipArrRefresh();return;}
            if(poipArrSelection===id)poipArrSelection=null;
            poipArrStatus="Deleted "+a.name+".";poipArrOpen(true);
        }}]});
}
function poipArrObjectIndex(type,identifier){
    // Resolve park-local indices from stable object identifiers, never from saved source indices.
    for(var i=0;i<4096;i++){
        var obj=poipObject(type,i);if(!obj)continue;
        if(String(poipSafe(obj,"identifier")||poipSafe(obj,"id"))===identifier)return i;
    }
    return -1;
}
// Directions: North (0), East (1), South (2), West (3).
// Rotate the entire arrangement footprint around its rectangular bounds.
function poipArrTurn(a){
    return ((poipArrTargetSide-(Number(a.waterSide)||0))%4+4)%4;
}
function poipArrRotated(a,o){
    var turns=poipArrTurn(a),x=o.dx,y=o.dy,w=a.width,h=a.height;
    for(var k=0;k<turns;k++){var nextX=h-1-y;y=x;x=nextX;var oldW=w;w=h;h=oldW;}
    return {dx:x,dy:y,turns:turns};
}
function poipArrPreviewAt(coords){
    if(poipArrBusy)return;
    var a=poipArrangements[poipArrFind(poipArrPreviewKey)],p=poipArrCoords(coords);
    if(!a||!p)return;
    var origin;try{origin=map.getTile(p.x,p.y);}catch(e){origin=null;}
    if(!origin){poipArrStatus="Invalid destination.";poipArrRefresh();return;}
    var originHeight=poipArrGround(origin),legacy=a.schema!==2;
    var sourceHeight=Number(a.sourceGround)*(legacy?8:1);
    if(originHeight===null||a.sourceGround===null){poipArrStatus="Cannot resolve terrain height.";poipArrRefresh();return;}
    var actions=[],problems=[];
    for(var i=0;i<a.objects.length;i++){
        var o=a.objects[i],rot=poipArrRotated(a,o),x=p.x+rot.dx,y=p.y+rot.dy,tile;
        try{tile=map.getTile(x,y);}catch(e){tile=null;}
        if(!tile){problems.push("Out-of-map tile");continue;}
        var ground=poipArrGround(tile),index=poipArrObjectIndex(o.type,o.identifier);
        if(index<0){problems.push("Missing object "+o.identifier);continue;}
        if(o.type!=="small_scenery"){
            problems.push("Placement not yet supported for "+o.type);continue;
        }
        var objectZ=Number(legacy?o.placement.baseHeight*8:
            (o.placement.baseZ!==undefined?o.placement.baseZ:o.placement.baseHeight*8));
        var offset=Number(o.groundOffset)*(legacy?8:1);
        var z=a.elevationMode==="relative"?
            objectZ+originHeight-sourceHeight:
            (ground===null?NaN:ground+offset);
        if(!isFinite(z)){problems.push("Unknown elevation for "+o.identifier);continue;}
        var direction=((Number(o.placement.direction)||0)+rot.turns)%4;
        if(a.randomize){
            // Never repeat the previous direction for the same arrangement/object.
            // This guarantees an observable direction change for asymmetric scenery.
            var rotationKey=a.id+"|"+i;
            var previous=poipArrLastDirections[rotationKey];
            if(previous===undefined)previous=direction;
            direction=(previous+1+Math.floor(Math.random()*3))%4;
            poipArrLastDirections[rotationKey]=direction;
        }
        var args={x:x*32,y:y*32,z:z,object:index,direction:direction,
            quadrant:o.placement.quadrant===undefined?0:o.placement.quadrant,
            primaryColour:o.placement.primaryColour===undefined?0:o.placement.primaryColour,
            secondaryColour:o.placement.secondaryColour===undefined?0:o.placement.secondaryColour,
            tertiaryColour:o.placement.tertiaryColour===undefined?0:o.placement.tertiaryColour};
        actions.push({name:"smallsceneryplace",args:args,identifier:o.identifier});
    }
    poipLog("place.request",{arrangement:a.name,waterSide:a.waterSide||0,targetSide:poipArrTargetSide,turns:poipArrTurn(a),randomize:!!a.randomize,schema:a.schema,origin:p,objects:a.objects.length,actions:actions.length,problems:problems,rotations:actions.map(function(action){return {identifier:action.identifier,direction:action.args.direction};}),firstAction:actions.length?actions[0]:null});
    if(problems.length){
        poipArrStatus="Placement stopped: "+problems[0]+(problems.length>1?" (+"+(problems.length-1)+" more)":"");
        poipArrRefresh();return;
    }
    if(!actions.length){poipArrStatus="Arrangement has no placeable scenery.";poipArrRefresh();return;}
    poipArrBusy=true;
    // OpenRCT2 queryAction/executeAction deliver results through callbacks.
    // Validate all actions first, then place sequentially and record any error.
    function fail(stage,index,result){
        poipArrBusy=false;
        var detail={stage:stage,index:index,identifier:actions[index]&&actions[index].identifier,
            action:actions[index]&&actions[index].args,result:result};
        poipLog("place.failure",detail);
        poipArrStatus="Placement "+stage+" failed at object "+(index+1)+": "+
            String(result&&((result.errorMessage||result.errorTitle)||result.error)||"Unknown error")+
            ". See saved diagnostic log.";
        poipArrRefresh();
    }
    function query(index){
        if(index>=actions.length){execute(0);return;}
        try{context.queryAction(actions[index].name,actions[index].args,function(result){
            if(result&&result.error){fail("validation",index,result);return;}
            query(index+1);
        });}catch(e){fail("validation",index,{errorMessage:String(e)});}
    }
    function execute(index){
        if(index>=actions.length){
            poipArrBusy=false;poipArrHighlight(null,null);
            poipLog("place.success",{arrangement:a.name,placed:index});
            poipArrStatus="Placed "+index+" objects ("+(a.randomize?"random rotations ON":"saved rotations")+"). Click elsewhere to repeat, or Place to rearm.";poipArrRefresh();return;
        }
        try{context.executeAction(actions[index].name,actions[index].args,function(result){
            if(result&&result.error){fail("execution",index,result);return;}
            execute(index+1);
        });}catch(e){fail("execution",index,{errorMessage:String(e)});}
    }
    query(0);
}
function poipArrPreviewHighlight(coords){
    var a=poipArrangements[poipArrFind(poipArrPreviewKey)],p=poipArrCoords(coords);
    if(!a||!p){poipArrHighlight(null,null);return;}
    poipArrLastHover=coords;
    // Highlight the actual tiles containing saved scenery, not an oversized bounding rectangle.
    var seen={},tiles=[];
    for(var i=0;i<a.objects.length;i++){
        var o=a.objects[i],rot=poipArrRotated(a,o),x=p.x+rot.dx,y=p.y+rot.dy,key=x+","+y;
        if(seen[key])continue;
        seen[key]=true;
        try{if(!map.getTile(x,y))continue;}catch(e){continue;}
        tiles.push({x:x*32,y:y*32});
    }
    try{ui.tileSelection.range=null;ui.tileSelection.tiles=tiles;}
    catch(e){poipLog("preview.highlight.error",{message:String(e)});}
}
function poipArrLogToolFinish(){poipLog("place.tool.finished",{arrangementId:poipArrPreviewKey,targetSide:poipArrTargetSide});}
function poipArrStartPreview(id){
    if(poipArrFind(id)<0)return;
    poipArrPreviewKey=id;poipArrHighlight(null,null);
    try{
        ui.activateTool({id:"poip-arr-preview",cursor:"cross_hair",filter:["terrain"],
            onMove:function(e){poipArrPreviewHighlight(e.mapCoords);},
            onDown:function(e){poipArrPreviewHighlight(e.mapCoords);poipArrPreviewAt(e.mapCoords);},
            onFinish:function(){poipArrHighlight(null,null);poipArrLogToolFinish();}});
        var selected=poipArrangements[poipArrFind(id)];
        poipLog("place.tool.armed",{arrangementId:id,targetSide:poipArrTargetSide});
        poipArrStatus="Placement armed: "+(selected.randomize?"random rotations ON":"saved rotations")+". Click park to place; use Place again to rearm.";
    }catch(e){poipArrStatus="Placement tool failed: "+String(e);}
    poipArrRefresh();
}
function poipArrRefresh(){
    var w=ui.getWindow(POIP_ARR_CLASS);if(!w)return;
    var status=w.findWidget("arrStatus");if(status)status.text=poipArrStatus;
}
function poipArrOpen(reopen){
    var old=ui.getWindow(POIP_ARR_CLASS);
    var previousPosition=old?{x:old.x,y:old.y}:null;
    if(old){if(!reopen){old.bringToFront();return;}old.close();}
    var pages=Math.max(1,Math.ceil(poipArrangements.length/5));
    poipArrPage=Math.max(0,Math.min(poipArrPage,pages-1));
    var widgets=[
        {type:"label",name:"arrStatus",x:12,y:30,width:676,height:36,text:poipArrStatus},
        {type:"button",x:12,y:66,width:180,height:24,text:"Capture Rectangle",onClick:poipArrStartCapture},
        {type:"button",x:550,y:66,width:138,height:24,text:"Save Log",onClick:poipSaveLog},
        {type:"label",x:204,y:70,width:336,height:18,text:poipArrDraft?"Captured: "+poipArrDraft.objects.length+" scenery objects":"Arrangements: "+poipArrangements.length},
        {type:"label",x:12,y:104,width:100,height:18,text:"Name:"},
        {type:"textbox",x:112,y:100,width:576,height:24,text:poipArrName,onChange:function(t){poipArrName=t;}},
        {type:"label",x:12,y:139,width:100,height:18,text:"Description:"},
        {type:"textbox",x:112,y:135,width:576,height:24,text:poipArrDescription,onChange:function(t){poipArrDescription=t;}},
        {type:"checkbox",x:12,y:171,width:260,height:22,text:"Randomize object rotations",isChecked:poipArrRandom,
            onChange:function(v){poipArrRandom=v;}},
        {type:"label",x:290,y:175,width:110,height:18,text:"Elevation mode:"},
        {type:"dropdown",x:400,y:170,width:288,height:24,items:["Fixed relative heights","Follow terrain"],selectedIndex:poipArrElevation,
            onChange:function(v){poipArrElevation=v;}},
        {type:"label",x:12,y:209,width:116,height:18,text:"Saved water side:"},
        {type:"dropdown",x:130,y:204,width:170,height:24,items:["North","East","South","West"],selectedIndex:poipArrWaterSide,
            onChange:function(v){poipArrWaterSide=v;}},
        {type:"label",x:318,y:209,width:162,height:18,text:"Placement water side:"},
        {type:"dropdown",x:484,y:204,width:204,height:24,items:["North","East","South","West"],selectedIndex:poipArrTargetSide,
            onChange:function(v){poipArrTargetSide=v;poipArrStatus="Destination water side: "+["North","East","South","West"][v]+". Click Place to arm or rearm placement.";poipArrHighlight(null,null);poipArrRefresh();}},
        {type:"button",x:12,y:238,width:676,height:24,text:poipArrSelection?"Save Arrangement Details":"Save Captured Arrangement",
            isDisabled:!poipArrDraft&&!poipArrSelection,onClick:poipArrStore},
        {type:"groupbox",x:12,y:276,width:676,height:246,text:"Saved Arrangements"},
        {type:"label",x:24,y:296,width:310,height:18,text:"Name"},
        {type:"label",x:332,y:296,width:95,height:18,text:"Objects"},
        {type:"button",x:12,y:533,width:110,height:24,text:"< Previous",isDisabled:poipArrPage===0,
            onClick:function(){poipArrPage--;poipArrOpen(true);}},
        {type:"label",x:270,y:537,width:170,height:18,text:"Page "+(poipArrPage+1)+" of "+pages},
        {type:"button",x:578,y:533,width:110,height:24,text:"Next >",isDisabled:poipArrPage>=pages-1,
            onClick:function(){poipArrPage++;poipArrOpen(true);}}
    ];
    for(var i=0;i<5;i++){
        var a=poipArrangements[poipArrPage*5+i];if(!a)break;
        (function(entry,y){
            widgets.push({type:"label",x:24,y:y+4,width:300,height:18,text:entry.name});
            widgets.push({type:"label",x:332,y:y+4,width:90,height:18,text:String(entry.objects.length)});
            widgets.push({type:"button",x:424,y:y,width:72,height:23,text:"Place",onClick:function(){poipArrStartPreview(entry.id);}});
            widgets.push({type:"button",x:502,y:y,width:82,height:23,text:"Edit",onClick:function(){poipArrEdit(entry.id);}});
            widgets.push({type:"button",x:590,y:y,width:88,height:23,text:"Delete",onClick:function(){poipArrDelete(entry.id);}});
        })(a,317+i*38);
    }
    var options={classification:POIP_ARR_CLASS,title:"POIP Arrangement Library v0.021",
        width:700,height:592,colours:[7,7,7],widgets:widgets};
    if(previousPosition&&isFinite(previousPosition.x)&&isFinite(previousPosition.y)){
        options.x=previousPosition.x;options.y=previousPosition.y;
    }
    ui.openWindow(options);
}

registerPlugin({name:"Park Object Inventory Probe",version:"0.021",authors:["OpenAI"],type:"local",
    licence:"MIT",targetApiVersion:114,main:function(){
        if(typeof ui==="undefined")return;
        poipRead();poipArrRead();try{var prior=context.sharedStorage.get(POIP_LOG_KEY);poipLogLines=prior?JSON.parse(prior):[];if(!Array.isArray(poipLogLines))poipLogLines=[];}catch(e){poipLogLines=[];}ui.registerMenuItem("Park Object Inventory Probe",function(){poipOpen(false);});
        ui.registerMenuItem("POIP Arrangement Library",function(){poipArrOpen(false);});
    }});
