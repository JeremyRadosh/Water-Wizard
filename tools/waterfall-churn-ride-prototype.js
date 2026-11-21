/*
 * Waterfall Churn Ride Prototype v.9005
 * Allows overlapping scenery, paths, other rides, water and sloped tiles.
 * Requires disable clearance checks for overlap placement.
 * Standalone OpenRCT2 plugin; rectangle placement of River Rapids track type 113; invisible ride colours and optional 90-degree rotation.
 * Reuses the dedicated ride by exact name, or creates and names it after placing track.
 * Use on a disposable park copy.
 */
(function () {
    var NAME = "_waterfall_churn_river_rapids";
    var RIVER_RAPIDS = 24;
    var TRACK_TYPE = 113; // Screenshot Tile Inspector: River Rapids track piece ID 113
    var WINDOW = "waterfall-churn-ride-prototype";
    var busy = false;
    var rotate90 = false;
    var INVISIBLE = 54; // OpenRCT2 Colour enum: 52=umber, 53=beige, 54=invisible
    var status = "Ready. No changes made.";
    var lines = [];
    var attemptLog = [];

    function log(s) {
        status = s;
        lines.push(s);
        if (lines.length > 12) lines.shift();
        console.log("[Churn prototype] " + s);
        if (ui && ui.getWindow) {
            var w = ui.getWindow(WINDOW);
            if (w) {
                var t = w.findWidget("status");
                if (t) t.text = status.slice(0, 115);
                var h = w.findWidget("history");
                if (h) h.text = lines.slice(-5).join("\n").slice(0, 900);
            }
        }
    }

    function rideIsRapids(ride) {
        if (!ride) return false;
        var t = ride.type;
        return t === RIVER_RAPIDS || t === "river_rapids";
    }

    function findRide() {
        var rides = map.rides || [];
        for (var i = 0; i < rides.length; i++) {
            var ride = rides[i];
            if (ride && ride.name === NAME) {
                return { ride: ride, correctType: rideIsRapids(ride) };
            }
        }
        return null;
    }

    function chooseObject() {
        var objects = context.getAllObjects("ride") || [];
        for (var i = 0; i < objects.length; i++) {
            var o = objects[i];
            if (!o) continue;
            var types = o.rideType || o.type;
            if (typeof types === "string") types = [types];
            if (typeof types === "number") types = [types];
            if (!types || !types.length) continue;
            for (var j = 0; j < types.length; j++) {
                if (types[j] === RIVER_RAPIDS || types[j] === "river_rapids") {
                    return { index: o.index !== undefined ? o.index : i, object: o };
                }
            }
        }
        return null;
    }

    function isSuccess(result) {
        return result && (result.error === 0 || result.error === "none");
    }

    function scan() {
        var found = findRide();
        if (found) {
            log(found.correctType
                ? "Found dedicated River Rapids ride #" + found.ride.id + ". No changes made."
                : "Name collision: " + NAME + " exists but is NOT River Rapids. No changes made.");
        } else {
            var obj = chooseObject();
            log(obj
                ? "No dedicated ride found. River Rapids object slot " + obj.index + " available."
                : "No dedicated ride found. No loaded River Rapids vehicle object detected.");
        }
    }

    function findCandidate() {
        // Avoid occupied, sloped, wet or edge tiles; use the surface's actual world Z.
        var size = map.size;
        for (var y = 5; y < size.y - 5; y++) {
            for (var x = 5; x < size.x - 5; x++) {
                var tile = map.getTile(x, y);
                if (!tile || !tile.elements) continue;
                var surface = null;
                var occupied = false;
                for (var j = 0; j < tile.elements.length; j++) {
                    var el = tile.elements[j];
                    if (el.type === "surface") surface = el;
                    else occupied = true;
                }
                if (!surface || occupied || surface.slope !== 0 ||
                    (surface.waterHeight && surface.waterHeight > 0)) continue;
                return { x: x, y: y, z: surface.baseHeight };
            }
        }
        return null;
    }

    var TOOL = "waterfall-churn-select";
    var start = null, selection = null;
    var MAX_TILES = 64; // Experimental safety cap.

    function coords(e) {
        if (!e || !e.mapCoords) return null;
        return { x: Math.floor(e.mapCoords.x / 32), y: Math.floor(e.mapCoords.y / 32) };
    }
    function setSelection(a, b) {
        if (!a || !b) return;
        selection = { x1: Math.min(a.x, b.x), y1: Math.min(a.y, b.y),
                      x2: Math.max(a.x, b.x), y2: Math.max(a.y, b.y) };
        // OpenRCT2 expects world-coordinate rectangle.
        ui.tileSelection.range = { leftTop: {x: selection.x1 * 32, y: selection.y1 * 32},
                                   rightBottom: {x: selection.x2 * 32, y: selection.y2 * 32} };
    }
    function selectRectangle() {
        if (busy) return;
        start = null;
        log("Drag a rectangle on the map, then click Place selected track.");
        ui.activateTool({
            id: TOOL, cursor: "cross_hair", filter: ["terrain"],
            onDown: function (e) { start = coords(e); if (start) setSelection(start, start); },
            onMove: function (e) { if (start && e.isDown) { var p = coords(e); if (p) setSelection(start, p); } },
            onUp: function (e) {
                if (!start) return;
                var p = coords(e);
                if (p) setSelection(start, p);
                start = null;
                if (selection) log("Selected (" + selection.x1 + "," + selection.y1 + ") to (" + selection.x2 + "," + selection.y2 + ").");
            }
        });
    }
    function waterfallBaseNear(x,y) {
        // Inspect the selected tile and its four immediate neighbors. The
        // object's name is intentionally matched, not an assumed object slot.
        var best=null;
        for (var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++) {
            if (Math.abs(dx)+Math.abs(dy)>1) continue;
            var xx=x+dx,yy=y+dy;
            if(xx<0||yy<0||xx>=map.size.x||yy>=map.size.y) continue;
            var tile=map.getTile(xx,yy);
            if(!tile||!tile.elements) continue;
            for(var k=0;k<tile.elements.length;k++) {
                var e=tile.elements[k];
                if(e.type!=="small_scenery" && e.type!=="large_scenery") continue;
                var name="";
                try {
                    var ob=context.getObject(e.type,e.object);
                    if(ob) name=String(ob.name||ob.identifier||ob.id||"");
                }catch(err){}
                if(name.toLowerCase().indexOf("waterfall")<0) continue;
                var z=e.baseHeight;
                if(best===null||z<best) best=z;
            }
        }
        return best;
    }
    function targetHeight(x,y,surface) {
        // OpenRCT2 scripting waterHeight is ALREADY world Z.
        // baseHeight of surface/scenery is in 8-world-unit steps.
        if(surface.waterHeight>0) return {worldZ:Math.max(0,surface.waterHeight-16),source:"water surface minus 2 height units"};
        var base=waterfallBaseNear(x,y);
        if(base!==null) return {worldZ:Math.max(0,base*8-16),source:"waterfall base minus 2 height units"};
        return {worldZ:surface.baseHeight*8,source:"ground fallback"};
    }
    function buildCandidates() {
        if (!selection) { log("Select a rectangle first."); return null; }
        var w = selection.x2 - selection.x1 + 1, h = selection.y2 - selection.y1 + 1;
        if (w * h > MAX_TILES) { log("STOP: " + (w*h) + " tiles exceeds " + MAX_TILES + "-tile test limit."); return null; }
        var out = [], size = map.size;
        for (var y = selection.y1; y <= selection.y2; y++) for (var x = selection.x1; x <= selection.x2; x++) {
            if (x < 2 || y < 2 || x >= size.x-2 || y >= size.y-2) { out.push({x:x,y:y,skip:"map edge"}); continue; }
            var tile = map.getTile(x,y), surface = null;
            if (!tile || !tile.elements) { out.push({x:x,y:y,skip:"no tile"}); continue; }
            for (var j=0;j<tile.elements.length;j++) {
                if (tile.elements[j].type === "surface") { surface=tile.elements[j]; break; }
            }
            if (!surface) { out.push({x:x,y:y,skip:"missing surface"}); continue; }
            // Clearance is deliberately NOT pre-filtered here: waterfall scenery,
            // other track, water, slopes, and paths are all permitted candidates.
            // The engine's trackplace query is authoritative for placement feasibility.
            var target=targetHeight(x,y,surface);
            out.push({x:x,y:y,worldZ:target.worldZ,heightSource:target.source});

        }
        return out;
    }
    function trackExists(x,y,rideId) {
        var t=map.getTile(x,y);
        if (!t || !t.elements) return false;
        for (var i=0;i<t.elements.length;i++) if (t.elements[i].type === "track" && t.elements[i].ride === rideId && t.elements[i].trackType === TRACK_TYPE) return true;
        // Some API versions expose track type as trackType; verify ride presence even if omitted.
        for (var k=0;k<t.elements.length;k++) if (t.elements[k].type === "track" && t.elements[k].ride === rideId) return true;
        return false;
    }
    function ensureSpecialColours() {
        try {
            if (typeof cheats === "undefined") { log("STOP: OpenRCT2 global cheats API unavailable."); return false; }
            if (!cheats.allowSpecialColourSchemes) {
                cheats.allowSpecialColourSchemes = true;
                log("Enabled Allow special colour schemes.");
            } else log("Special colour schemes already enabled.");
            return !!cheats.allowSpecialColourSchemes;
        } catch (e) { log("STOP: Cannot enable special colours: " + e); return false; }
    }

    function setInvisibleColours(rideId, done) {
        // Apply all four ride schemes, since pre-existing track can reference
        // a nonzero scheme. 0=main, 1=additional, 2=supports.
        var schemeIndex=0, typeIndex=0, types=[0,1,2];
        function next() {
            if(schemeIndex>=4) {
                var ride=map.getRide(rideId), schemes=ride && ride.colourSchemes;
                var valid=!!schemes;
                for(var k=0;k<4;k++) {
                    var c=schemes && schemes[k];
                    var ok=!!c && c.main===INVISIBLE && c.additional===INVISIBLE && c.supports===INVISIBLE;
                    log("Ride #"+rideId+" scheme "+k+": "+(c?(c.main+"/"+c.additional+"/"+c.supports):"unavailable")+(ok?" VERIFIED":" NOT VERIFIED"));
                    if(!ok) valid=false;
                }
                done(valid);
                return;
            }
            var currentScheme=schemeIndex, type=types[typeIndex++];
            if(typeIndex>=3) {typeIndex=0;schemeIndex++;}
            try {
                context.executeAction("ridesetappearance",{ride:rideId,type:type,value:INVISIBLE,index:currentScheme},function(r){
                    if(!isSuccess(r)) {
                        log("STOP: colour scheme "+currentScheme+" type "+type+" failed: "+JSON.stringify(r));
                        done(false);return;
                    }
                    next();
                });
            } catch(e) {log("STOP: colour action exception: "+e);done(false);}
        }
        next();
    }

    function runPlacement(rideId, tiles, isNew) {
        var index=0, placed=0, skipped=0, failed=0;
        attemptLog=[];
        function record(kind,t,reason) {
            var msg=kind+" ("+t.x+","+t.y+"): "+reason;
            attemptLog.push(msg);
            console.log("[Churn prototype detail] " + msg);
            if (kind!=="PLACED") log(msg);
        }
        var placementDirection = rotate90 ? 1 : 0;
        log("Placing type 113 with direction=" + placementDirection + ".");
        function finish() {
            busy=false;
            log("COMPLETE: placed="+placed+", skipped="+skipped+", failed="+failed+" on ride #"+rideId+".");
            // Ride creation/track placement may reset appearance. Reapply and verify
            // the dedicated ride colours after all track has been constructed.
            setInvisibleColours(rideId,function(ok){
                if(!ok) log("WARNING: invisible colours NOT verified; inspect ride appearance.");
            });
            console.log("[Churn prototype] ===== FULL PLACEMENT REPORT =====");
            for(var ri=0;ri<attemptLog.length;ri++) console.log("[Churn prototype report] " + attemptLog[ri]);
            console.log("[Churn prototype] ===== END REPORT =====");
            if (placed && isNew) context.executeAction("ridesetname",{ride:rideId,name:NAME},function(r){
                log(isSuccess(r) ? "Named dedicated ride #"+rideId+"." : "WARNING: ride naming failed: "+(r&&r.error));
            });
        }
        function next() {
            if (index >= tiles.length) { finish(); return; }
            var t=tiles[index++];
            if (t.skip) { skipped++; record("SKIPPED",t,t.skip); next(); return; }
            if (trackExists(t.x,t.y,rideId)) { skipped++; record("SKIPPED",t,"dedicated ride track already exists (duplicate protection)"); next(); return; }
            var args={x:t.x*32,y:t.y*32,z:t.worldZ,direction:placementDirection,ride:rideId,
                trackType:TRACK_TYPE,rideType:RIVER_RAPIDS,brakeSpeed:0,colour:0,
                seatRotation:0,trackPlaceFlags:0,isFromTrackDesign:false};
            log("Query "+index+"/"+tiles.length+" at ("+t.x+","+t.y+") worldZ="+t.worldZ+" ("+t.heightSource+")...");
            try { context.queryAction("trackplace",args,function(q){
                if (!isSuccess(q)) { failed++; record("REJECTED",t,"worldZ="+t.worldZ+" "+JSON.stringify(q)); next(); return; }
                try { context.executeAction("trackplace",args,function(r){
                    if (isSuccess(r) && trackExists(t.x,t.y,rideId)) {
                        placed++;
                        var el=null, es=map.getTile(t.x,t.y).elements;
                        for(var a=0;a<es.length;a++) if(es[a].type==="track" && es[a].ride===rideId && es[a].trackType===TRACK_TYPE && es[a].baseZ===t.worldZ) {el=es[a];break;}
                        record("PLACED",t,"track 113 at worldZ="+t.worldZ+" ("+t.heightSource+"), direction="+placementDirection+", element scheme="+(el?el.colourScheme:"unverified"));
                    }
                    else { failed++; record("FAILED",t,"worldZ="+t.worldZ+" "+JSON.stringify(r)); }
                    next();
                }); } catch(ex){ failed++; record("EXECUTE EXCEPTION",t,String(ex)); next(); }
            }); } catch(ex){ failed++; record("QUERY EXCEPTION",t,String(ex)); next(); }
        }
        next();
    }
    function create() {
        if (busy) return;
        var tiles=buildCandidates(); if (!tiles) return;
        var found=findRide();
        if (found && !found.correctType) { log("STOP: dedicated name belongs to a different ride type."); return; }
        if (!ensureSpecialColours()) return;
        if (!cheats.disableClearanceChecks) {
            log("STOP: Disable clearance checks must be enabled for overlapping placements.");
            return;
        }
        busy=true;
        if (found) {
            log("Reusing dedicated ride #"+found.ride.id+".");
            setInvisibleColours(found.ride.id, function(ok) { if (!ok) {busy=false;return;} runPlacement(found.ride.id,tiles,false); });
            return;
        }
        var obj=chooseObject();
        if (!obj) { busy=false; log("STOP: River Rapids ride object not loaded."); return; }
        var valid=0; for (var i=0;i<tiles.length;i++) if (!tiles[i].skip) valid++;
        if (!valid) { busy=false; for(var ii=0;ii<tiles.length;ii++) log("SKIPPED ("+tiles[ii].x+","+tiles[ii].y+"): "+tiles[ii].skip); log("STOP: no clear flat dry tiles in selection."); return; }
        var args={rideType:RIVER_RAPIDS,rideObject:obj.index,entranceObject:0,
                  colour1:0,colour2:0,inspectionInterval:2};
        log("Creating dedicated River Rapids ride...");
        context.queryAction("ridecreate",args,function(q){
            if (!isSuccess(q)) {busy=false;log("Ride query rejected: "+(q&&(q.errorMessage||q.error)));return;}
            context.executeAction("ridecreate",args,function(r){
                if (!isSuccess(r)) {busy=false;log("Ride creation failed: "+(r&&(r.errorMessage||r.error)));return;}
                var id=r.ride===undefined?r.rideId:r.ride;
                if (id===undefined || id===null) {busy=false;log("STOP: no ride ID returned.");return;}
                log("Created ride #"+id+"; placing selected track...");
                setInvisibleColours(id, function(ok) {
                    if (!ok) {busy=false;return;}
                    runPlacement(id,tiles,true);
                });
            });
        });
    }

    function openWindow() {
        var old=ui.getWindow(WINDOW); if(old){old.bringToFront();return;}
        ui.openWindow({
            classification:WINDOW,title:"Waterfall Churn - Ride Prototype v.9005",
            width:430,height:263,colours:[7,7,7],widgets:[
                {type:"label",x:12,y:23,width:405,height:14,text:"Dedicated ride: "+NAME},
                {type:"label",x:12,y:42,width:405,height:14,text:"Type 113; water height -2 units; all 4 schemes invisible; max 64."},
                {type:"button",x:12,y:65,width:125,height:24,text:"Select rectangle",onClick:selectRectangle},
                {type:"button",x:145,y:65,width:135,height:24,text:"Place selected track",onClick:create},
                {type:"button",x:288,y:65,width:130,height:24,text:"Scan ride / objects",onClick:scan},
                {type:"checkbox",name:"rotate",x:15,y:97,width:180,height:17,text:"Rotate 90 (direction 1)",isChecked:rotate90,onChange:function(v){rotate90=!!v;log("Track direction: " + (rotate90?1:0));}},
                {type:"groupbox",x:10,y:122,width:410,height:124,text:"Diagnostic log"},
                {type:"label",name:"status",x:20,y:141,width:392,height:17,text:status},
                {type:"label",name:"history",x:20,y:164,width:390,height:70,text:"No actions performed."}
            ]
        });
    }

    function main() {
        if (typeof ui === "undefined") return;
        ui.registerMenuItem("Waterfall Churn Ride Prototype", openWindow);
        console.log("[Churn prototype] Loaded v.9005; open from Map menu.");
    }

    registerPlugin({
        name: "Waterfall Churn Ride Prototype",
        version: "9003",
        authors: ["OpenAI"],
        type: "local",
        licence: "MIT",
        minApiVersion: 10,
        main: main
    });
}());
