// POIP — Point of Interest Picker v0.010
// Independent scenery catalog for future Water Wizard landscaping recipes.
var POIP_CLASS="poip-catalog-window", POIP_TOOL="poip-pick-scenery";
var POIP_KEY="poip.scenery.catalog.v1";
var poipEntries=[], poipCandidates=[], poipSelected=0, poipDescription="", poipStatus="Click Pick Scenery, then click a scenery tile.";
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
    poipCandidates=found;poipSelected=0;poipDescription="";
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
function poipAdd(){
    var candidate=poipCandidates[poipSelected],description=poipDescription.trim();
    if(!candidate){poipStatus="Pick a scenery object first.";poipRefresh();return;}
    if(!description){poipStatus="Enter a description before saving.";poipRefresh();return;}
    var key=candidate.type+"|"+candidate.identifier;
    var entry={schema:1,key:key,type:candidate.type,identifier:candidate.identifier,
        name:candidate.name,description:description,properties:candidate.properties,
        sample:candidate.sample};
    var existing=-1;
    for(var i=0;i<poipEntries.length;i++)if(poipEntries[i].key===key)existing=i;
    if(existing>=0)poipEntries[existing]=entry;else poipEntries.push(entry);
    if(poipSave())poipStatus="Saved "+entry.name+" ("+poipEntries.length+" catalog entries).";
    poipRefresh();
}
function poipExport(){
    // Storage remains the authoritative catalog; copyable JSON supports review
    // and sharing with Water Wizard without assuming filesystem permissions.
    var json=JSON.stringify({schema:1,source:"POIP",entries:poipEntries},null,2);
    var chunks=[],size=1800;
    for(var i=0;i<json.length;i+=size)chunks.push(json.slice(i,i+size));
    var page=0;
    function show(){
        var widgets=[{type:"label",x:12,y:35,width:460,height:18,text:"Catalog JSON, part "+(page+1)+" of "+chunks.length},
            {type:"textbox",x:12,y:58,width:460,height:24,text:chunks[page]}];
        if(page>0)widgets.push({type:"button",x:12,y:96,width:90,height:24,text:"Previous",onClick:function(){page--;ui.getWindow("poip-export").close();show();}});
        if(page<chunks.length-1)widgets.push({type:"button",x:110,y:96,width:90,height:24,text:"Next",onClick:function(){page++;ui.getWindow("poip-export").close();show();}});
        ui.openWindow({classification:"poip-export",title:"POIP Catalog JSON",width:490,height:145,colours:[7,7,7],widgets:widgets});
    }
    show();
}
function poipRefresh(){
    var w=ui.getWindow(POIP_CLASS);if(!w)return;
    var status=w.findWidget("poipStatus");if(status)status.text=poipStatus;
    var count=w.findWidget("poipCount");if(count)count.text="Catalog: "+poipEntries.length+" objects";
}
function poipOpen(reopen){
    var old=ui.getWindow(POIP_CLASS);
    if(old){if(!reopen){old.bringToFront();return;}old.close();}
    var names=poipCandidates.map(function(x){return x.name+" ["+x.type+"] "+x.identifier;});
    var current=poipCandidates[poipSelected];
    ui.openWindow({classification:POIP_CLASS,title:"POIP — Scenery Catalog",width:490,height:240,colours:[7,7,7],
        widgets:[
            {type:"label",x:12,y:30,width:465,height:18,name:"poipStatus",text:poipStatus},
            {type:"button",x:12,y:54,width:140,height:24,text:"Pick Scenery",onClick:poipStartPick},
            {type:"label",x:164,y:59,width:310,height:18,name:"poipCount",text:"Catalog: "+poipEntries.length+" objects"},
            {type:"label",x:12,y:88,width:460,height:16,text:"Object on selected tile:"},
            {type:"dropdown",x:12,y:106,width:465,height:22,items:names.length?names:["No object selected"],
                selectedIndex:names.length?poipSelected:0,
                onChange:function(i){if(i>=0&&i<poipCandidates.length){poipSelected=i;poipOpen(true);}}},
            {type:"label",x:12,y:137,width:460,height:16,text:"Your description (replaces existing description for the same object):"},
            {type:"textbox",x:12,y:155,width:465,height:24,text:poipDescription,
                onChange:function(t){poipDescription=t;}},
            {type:"button",x:12,y:192,width:220,height:24,text:"Save Object to Catalog",onClick:poipAdd,
                isDisabled:!current},
            {type:"button",x:245,y:192,width:232,height:24,text:"View / Export Catalog JSON",onClick:poipExport}
        ]});
}
registerPlugin({name:"POIP — Scenery Catalog",version:"0.010",authors:["OpenAI"],type:"local",
    licence:"MIT",targetApiVersion:114,main:function(){
        if(typeof ui==="undefined")return;
        poipRead();ui.registerMenuItem("POIP — Scenery Catalog",function(){poipOpen(false);});
    }});
