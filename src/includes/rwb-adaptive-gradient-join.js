/* v0.9071: Continuous-height waterway construction across original inclined terrain.
 * A single shared-corner solve handles dry flat sections, original sloped riverbed,
 * and submerged lake-mouth transition. It never creates hard terrain seams.
 * This route is only attempted for a painted natural ramp between existing
 * waterbodies of different elevations; other generation paths are unchanged.
 */
function rwbAdaptiveGradientJoinPlanV09071(sections,lakes,allowed,paintedTiles){
    if(!generateWater||!sections||sections.length<2||!lakes||lakes.length<2||!allowed||
       !paintedTiles||!paintedTiles.length||selectedBankType!=='gentle_slope'||
       typeof network==='undefined'||network.mode!=='none')return null;
    if(sections.some(function(s){return s.spill;}))return null;
    var key=function(x,y){return x+','+y;},coords=[[0,0],[0,1],[1,1],[1,0]],
        dirs=[[1,0],[-1,0],[0,1],[0,-1]],painted={},dry={},wetLevels={},slopes=0,
        i,j,c,id,p,s,t,found=0;
    for(i=0;i<lakes.length;i++)wetLevels[lakes[i].waterZ]=true;
    if(Object.keys(wetLevels).length<2)return null;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);painted[id]=true;s=getSurface(p.x,p.y);
        if(!s)return null;
        if(!s.waterHeight){dry[id]=true;if(s.slope&15)slopes++;}
    }
    if(slopes<2)return null; // The old independent planner works for ordinary cliff-only junctions.
    function fail(reason){return {attempted:true,error:reason};}
    var akeys=Object.keys(allowed);
    if(akeys.length>2400)return fail('selected natural-ramp area is above the safe limit');
    var cells={},members={},parent={},old={},byVertex={},adj={},fixed={},core={},ids=[],
        oldWet={},readKeys={};
    function node(x,y,c){return key(x,y)+':'+c;}
    function find(n){var a=n;while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a];}return a;}
    function unite(a,b){var aa=find(a),bb=find(b);if(aa!==bb)parent[bb]=aa;}
    function addEdge(a,b){if(a===b)return;adj[a][b]=true;adj[b][a]=true;}
    for(i=0;i<akeys.length;i++){
        var xy=akeys[i].split(',').map(Number);
        for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){
            var x=xy[0]+dx,y=xy[1]+dy,k=key(x,y);
            if(readKeys[k]||x<0||y<0||x>=map.size.x||y>=map.size.y)continue;
            readKeys[k]=true;s=getSurface(x,y);if(!s)continue;
            cells[k]={x:x,y:y,b:s.baseHeight,m:s.slope,w:s.waterHeight};
            for(c=0;c<4;c++){
                var n=node(x,y,c),v=key(x+coords[c][0],y+coords[c][1]);
                parent[n]=n;old[n]=rwbWJCorner(s.baseHeight,s.slope,c);
                if(!byVertex[v])byVertex[v]=[];byVertex[v].push(n);
            }
        }
    }
    var all=Object.keys(cells);
    // Equal corners share a physical height. Existing 2-unit seams may not worsen;
    // large original cliffs stay separate, with their existing face direction kept.
    var verts=Object.keys(byVertex);
    for(i=0;i<verts.length;i++){
        var vv=byVertex[verts[i]];
        for(j=0;j<vv.length;j++)for(var q=0;q<j;q++)
            if(old[vv[j]]===old[vv[q]])unite(vv[j],vv[q]);
    }
    var nkeys=Object.keys(parent),original={};
    for(i=0;i<nkeys.length;i++){
        var root=find(nkeys[i]);if(!members[root])members[root]=[];
        members[root].push(nkeys[i]);original[root]=old[nkeys[i]];
    }
    ids=Object.keys(members);
    for(i=0;i<ids.length;i++)adj[ids[i]]={};
    for(i=0;i<all.length;i++){
        t=cells[all[i]];var cn=[];
        for(c=0;c<4;c++)cn.push(find(node(t.x,t.y,c)));
        if(!allowed[all[i]]||(t.m&16))for(c=0;c<4;c++)fixed[cn[c]]=true;
        if(dry[all[i]])for(c=0;c<4;c++)core[cn[c]]=true;
        if(!(t.m&16))for(c=0;c<4;c++)for(j=0;j<c;j++)addEdge(cn[c],cn[j]);
    }
    for(i=0;i<verts.length;i++){
        vv=byVertex[verts[i]];
        for(j=0;j<vv.length;j++)for(q=0;q<j;q++){
            var va=find(vv[j]),vb=find(vv[q]);
            if(va!==vb&&Math.abs(old[vv[j]]-old[vv[q]])<=2)addEdge(va,vb);
        }
    }
    // Min-plus distance transform of the desired riverbed cut. The competing
    // max-plus transform from unchanged boundary anchors limits the depth where
    // a cliff or original hillside leaves insufficient bank space.
    var U={},L={},queue=[],inside={},head=0,lowered=0,cut=riverDepth*2;
    for(i=0;i<ids.length;i++){
        id=ids[i];U[id]=original[id]-(core[id]?cut:0);L[id]=-99999;
        if(U[id]<2)return fail('riverbed would pass below minimum land height at '+id);
        queue.push(id);inside[id]=true;
    }
    while(head<queue.length){
        id=queue[head++];inside[id]=false;
        var ne=Object.keys(adj[id]);for(j=0;j<ne.length;j++){
            var nxt=ne[j],h=U[id]+2;
            if(U[nxt]>h){U[nxt]=h;if(!inside[nxt]){queue.push(nxt);inside[nxt]=true;}}
        }
        if(queue.length>250000)return fail('upper terrain field failed to converge');
    }
    queue=[];inside={};head=0;
    for(i=0;i<ids.length;i++)if(fixed[ids[i]]){
        id=ids[i];L[id]=original[id];queue.push(id);inside[id]=true;
    }
    while(head<queue.length){
        id=queue[head++];inside[id]=false;
        ne=Object.keys(adj[id]);for(j=0;j<ne.length;j++){
            nxt=ne[j];h=L[id]-2;
            if(L[nxt]<h){L[nxt]=h;if(!inside[nxt]){queue.push(nxt);inside[nxt]=true;}}
        }
        if(queue.length>250000)return fail('boundary anchor field failed to converge');
    }
    var H={},fixedCount=0,shallow=0;
    for(i=0;i<ids.length;i++){
        id=ids[i];H[id]=Math.max(L[id],U[id]);
        if(H[id]<2||H[id]>original[id])return fail('unsafe terrain height '+id);
        if(fixed[id]){fixedCount++;if(H[id]!==original[id])return fail('original hillside/boundary anchor would change '+id);}
        if(core[id]&&original[id]-H[id]<cut)shallow++;
    }
    var shape={},edits=[],changes=[],waters=[],anchors=[],countWet=0,countNewWet=0,
        stats={bed:Object.keys(dry).length,zones:0,fullEdges:0,fullNonCliffBefore:0,
               fullNonCliffAfter:0,originalCliffs:0,adaptive:1,slopedBed:slopes,depthClamped:shallow},
        legal={0:true,1:true,2:true,3:true,4:true,6:true,7:true,8:true,9:true,11:true,12:true,13:true,14:true};
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];var heights=[];
        for(c=0;c<4;c++)heights.push(H[find(node(t.x,t.y,c))]);
        // Solver vertices use physical map corners, while OpenRCT2's native
        // slope-mask bits are rotated by 180 degrees. Use the established
        // production encoder, never a physical corner bitmask directly.
        var minimum=Math.min.apply(null,heights),maximum=Math.max.apply(null,heights);
        var encoded=rwbRiverFastProfileFromCornersV09023(heights);
        if(!encoded && !(t.m&16))return fail('unrepresentable physical slope at '+id+' '+heights.join(','));
        var nb=(t.m&16)?t.b:encoded.base,nm=(t.m&16)?t.m:encoded.slope,nw=t.w;
        for(c=0;c<4;c++)if(rwbWJCorner(nb,nm,c)!==heights[c])
            return fail('physical slope encoding mismatch at '+id+' corner '+c);
        if(!t.w&&dry[id]){
            nw=t.b*8+(waterLevel-riverDepth)*16;
            // A painted shore joining an existing lake inherits that lake's
            // actual surface rather than creating a spurious lower pool.
            for(j=0;j<4;j++){
                var near=cells[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(near&&near.w>nw)nw=near.w;
            }
            // Where original hillside anchors prevent a lower cut, postpone
            // the water-level drop rather than carving a deep unsupported bank.
            // The supported level is at or below the original ground contour.
            var supportedZ=Math.ceil(maximum*8/16)*16;
            if(supportedZ>nw)nw=supportedZ;
            if(!isValidWaterWorldZ(nw))return fail('illegal river water height at '+id+' Z='+nw);
            if(nb*8>=nw)return fail('shallower safe bank cannot hold water at '+id+'; depth limited by hillside');
            if(maximum*8>nw)return fail('new wet tile would expose a broken corner at '+id);
            countNewWet++;
        }
        shape[id]={x:t.x,y:t.y,b:nb,m:nm,w:nw,h:heights};
        anchors.push({x:t.x,y:t.y,b:t.b,m:t.m,w:t.w});
        if(nb!==t.b||nm!==t.m||nw!==t.w){
            if(!allowed[id])return fail('terrain changed outside authorized selection at '+id);
            var mt=map.getTile(t.x,t.y),sf=getSurface(t.x,t.y);
            if(!riverIsOwnedSurface(sf)||!mt||!mt.elements||mt.elements.length!==1||mt.elements[0].type!=='surface'||
               typeof map.getAllEntitiesOnTile!=='function'||map.getAllEntitiesOnTile('litter',{x:t.x,y:t.y}).length)
                return fail('occupied or unowned terrain at '+id);
            if(t.w&&nw!==t.w)return fail('existing lake water modified '+id);
            var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,newBase:nb,newSlope:nm,newWater:nw};
            edits.push(edit);if(nb!==t.b||nm!==t.m)changes.push(edit);
            if(nw!==t.w)waters.push(edit);
        }
        if(nw)countWet++;
    }
    // v0.9073: The painted centreline is NOT the whole river. Flood shaped
    // bank slopes at their matching terrace without altering original lakes.
    var editById={},bankWaterCount=0,isolatedPoolRepairs=0;
    for(i=0;i<edits.length;i++)editById[key(edits[i].x,edits[i].y)]=edits[i];
    function adoptWater(k,z){
        var oldCell=cells[k],now=shape[k];
        if(!oldCell||!now||!allowed[k]||oldCell.w||!isValidWaterWorldZ(z)||now.b*8>=z)
            return false;
        if(now.w===z)return true;
        if(now.w&&z<now.w)return false;
        var tile=map.getTile(now.x,now.y),sf=getSurface(now.x,now.y);
        if(!riverIsOwnedSurface(sf)||!tile||!tile.elements||tile.elements.length!==1||
           tile.elements[0].type!=='surface'||typeof map.getAllEntitiesOnTile!=='function'||
           map.getAllEntitiesOnTile('litter',{x:now.x,y:now.y}).length)return false;
        var change=editById[k];
        if(!change){
            change={x:now.x,y:now.y,oldBase:oldCell.b,oldSlope:oldCell.m,
                oldWater:oldCell.w,newBase:now.b,newSlope:now.m,newWater:z};
            editById[k]=change;edits.push(change);
        }else change.newWater=z;
        now.w=z;
        return true;
    }
    // No isolated one-tile lower pool surrounded by higher wet cells. Such
    // a pool produced TC07's spurious four-sided waterfall at tile 129,57.
    for(var ipass=0;ipass<3;ipass++){
        var promotions=[];
        for(i=0;i<paintedTiles.length;i++){
            p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
            if(!t||cells[id].w||!t.w)continue;
            var neighbors=[],allHigher=true;
            for(j=0;j<4;j++){
                var nbTile=shape[key(p.x+dirs[j][0],p.y+dirs[j][1])];
                if(!nbTile||!nbTile.w){allHigher=false;continue;}
                neighbors.push(nbTile.w);
                if(nbTile.w<=t.w)allHigher=false;
            }
            if(neighbors.length>=3&&allHigher){
                var level=Math.min.apply(null,neighbors);
                if(Math.max.apply(null,t.h)*8<=level)promotions.push({id:id,z:level});
            }
        }
        if(!promotions.length)break;
        for(i=0;i<promotions.length;i++)
            if(adoptWater(promotions[i].id,promotions[i].z))isolatedPoolRepairs++;
    }
    // Bounded multi-source propagation across bank rings. Local source
    // distance takes priority; ties prefer original ground elevation.
    // Never carry high water out across the adjacent lower waterfall tier.
    var bfs=[],best={},headB=0;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
        if(t&&t.w)bfs.push({x:p.x,y:p.y,z:t.w,d:0});
    }
    while(headB<bfs.length){
        var state=bfs[headB++];
        if(state.d>=riverDepth)continue;
        for(j=0;j<4;j++){
            var xx=state.x+dirs[j][0],yy=state.y+dirs[j][1],bid=key(xx,yy);
            var originalBank=cells[bid],bshape=shape[bid];
            if(!allowed[bid]||painted[bid]||!originalBank||originalBank.w||!bshape||
               (bshape.m&16)||bshape.b*8>=state.z)continue;
            var nd=state.d+1,oldBias=Math.abs(originalBank.b*8-state.z),
                oldChoice=best[bid];
            if(oldChoice && (oldChoice.d<nd || (oldChoice.d===nd &&
               (oldChoice.bias<oldBias || (oldChoice.bias===oldBias&&oldChoice.z>=state.z)))))continue;
            best[bid]={d:nd,bias:oldBias,z:state.z};
            bfs.push({x:xx,y:yy,z:state.z,d:nd});
            if(bfs.length>12000)return fail('water bank propagation exceeded safe bound');
        }
    }
    var bankKeys=Object.keys(best).sort(function(a,b){return best[a].d-best[b].d;});
    for(i=0;i<bankKeys.length;i++){
        id=bankKeys[i];
        if(adoptWater(id,best[id].z))bankWaterCount++;
    }
    // v0.9074: Choose optional flooded bank terraces by minimum cut.
    // A bank filled from multiple water tiers must not project sideways over
    // a lower river reach with no visible bank or supported waterfall face.
    // Original lakes and painted bed tiles are immutable in this stage.
    var taperTrim=0,taperRiskBefore=0,taperNodes=0;
    var dropCoords=[],taperZone={},taperRadius=riverDepth+2;
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];if(!t||!t.w)continue;
        for(j=0;j<4;j++){
            var other=shape[key(p.x+dirs[j][0],p.y+dirs[j][1])];
            if(other&&painted[key(other.x,other.y)]&&other.w&&other.w!==t.w){
                dropCoords.push({x:p.x,y:p.y});break;
            }
        }
    }
    if(dropCoords.length){
        for(i=0;i<dropCoords.length;i++){
            p=dropCoords[i];
            for(var tx=-taperRadius;tx<=taperRadius;tx++){
                var lim=taperRadius-Math.abs(tx);
                for(var ty=-lim;ty<=lim;ty++){
                    id=key(p.x+tx,p.y+ty);
                    if(shape[id]&&allowed[id])taperZone[id]=true;
                }
            }
        }
        var optional=[],optId={},riskIds=Object.keys(taperZone);
        for(i=0;i<riskIds.length;i++){
            id=riskIds[i];t=shape[id];
            if(t.w&&!cells[id].w&&!painted[id]){
                optId[id]=optional.length;optional.push(id);
            }
        }
        taperNodes=optional.length;
        if(optional.length>300)return fail('waterfall bank taper exceeded 300 optional tiles');
        if(optional.length){
            var NN=optional.length+2,source=optional.length,sink=source+1,
                graph=[],level=[],next=[],INF=1000000;
            for(i=0;i<NN;i++)graph[i]=[];
            function flowEdge(u,v,capacity){
                var a={to:v,rev:graph[v].length,cap:capacity},
                    b={to:u,rev:graph[u].length,cap:0};
                graph[u].push(a);graph[v].push(b);
            }
            for(i=0;i<optional.length;i++){
                id=optional[i];t=shape[id];var close=false;
                for(j=0;j<4;j++)if(painted[key(t.x+dirs[j][0],t.y+dirs[j][1])])close=true;
                flowEdge(source,i,close?3:2);
            }
            function insideFalls(pt){
                return !!(painted[key(pt.x,pt.y)]||
                    (allowed[key(pt.x-1,pt.y)]&&allowed[key(pt.x+1,pt.y)]&&
                     allowed[key(pt.x,pt.y-1)]&&allowed[key(pt.x,pt.y+1)]));
            }
            var bankFacePairs=[[[3,0],[2,1]],[[0,3],[1,2]],
                               [[1,0],[2,3]],[[0,1],[3,2]]];
            for(i=0;i<riskIds.length;i++){
                id=riskIds[i];t=shape[id];if(!t.w||cells[id].w)continue;
                var aIndex=optId[id];
                for(j=0;j<4;j++){
                    var nid=key(t.x+dirs[j][0],t.y+dirs[j][1]),neighbor=shape[nid];
                    if(!neighbor)continue; // outside-highlight banks are fixed boundaries
                    var bIndex=optId[nid],ep=bankFacePairs[j],
                        dryLow=Math.min(neighbor.h[ep[0][1]],neighbor.h[ep[1][1]])*8,
                        dryHigh=Math.max(neighbor.h[ep[0][1]],neighbor.h[ep[1][1]])*8,
                        riskPenalty=dryHigh<t.w?180:18,
                        adjustableA=aIndex!==undefined,adjustableB=bIndex!==undefined,
                        dressed=t.w>neighbor.w&&neighbor.w>0&&insideFalls(t)&&insideFalls(neighbor);
                    if(neighbor.w>0&&neighbor.w<t.w&&!dressed){
                        taperRiskBefore++;
                        if(adjustableA)flowEdge(aIndex,sink,riskPenalty);
                        continue;
                    }
                    if(dryLow>=t.w)continue;
                    if(neighbor.w>0&&!adjustableB&&neighbor.w>=t.w)continue;
                    taperRiskBefore++;
                    if(adjustableA&&adjustableB)flowEdge(aIndex,bIndex,riskPenalty);
                    else if(adjustableA)flowEdge(aIndex,sink,riskPenalty);
                    else if(adjustableB)flowEdge(source,bIndex,riskPenalty);
                }
            }
            function levels(){
                var q=[source],head=0;level=[];
                for(var n=0;n<NN;n++)level[n]=-1;
                level[source]=0;
                while(head<q.length){
                    var at=q[head++];
                    for(var ei=0;ei<graph[at].length;ei++){
                        var e=graph[at][ei];
                        if(e.cap>0&&level[e.to]<0){level[e.to]=level[at]+1;q.push(e.to);}
                    }
                }
                return level[sink]>=0;
            }
            function augment(at,amount){
                if(at===sink)return amount;
                for(;next[at]<graph[at].length;next[at]++){
                    var e=graph[at][next[at]];
                    if(e.cap<=0||level[e.to]!==level[at]+1)continue;
                    var take=augment(e.to,Math.min(amount,e.cap));
                    if(take){e.cap-=take;graph[e.to][e.rev].cap+=take;return take;}
                }
                return 0;
            }
            var phase=0;
            while(levels()){
                if(++phase>NN)return fail('waterfall bank taper failed to converge');
                next=[];for(i=0;i<NN;i++)next[i]=0;
                while(augment(source,INF)){}
            }
            var reachable={},q=[source],head=0;reachable[source]=true;
            while(head<q.length){
                var at=q[head++];
                for(j=0;j<graph[at].length;j++){
                    var e=graph[at][j];
                    if(e.cap>0&&!reachable[e.to]){reachable[e.to]=true;q.push(e.to);}
                }
            }
            for(i=0;i<optional.length;i++)if(!reachable[i]){
                id=optional[i];
                if(shape[id].w){shape[id].w=0;editById[id].newWater=0;taperTrim++;bankWaterCount--;}
            }
        }
    }
    stats.taperDropSeeds=dropCoords.length;
    stats.taperOptionalBanks=taperNodes;
    stats.taperTrim=taperTrim;
    stats.taperRiskBefore=taperRiskBefore;
    // Restore original-height dry shore crests where the original terrain
    // already supported the pool edge. All physical shared vertices rise
    // together. Optional bank-water cells may become dry shore; painted
    // riverbed water and original lakes may not.
    var crestRestores=0,crestCandidates=0,crestRaisedVertices=0,crestDriedBankTiles=0;
    var shorePairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    function raiseShoreAt(x,y,edge,z){
        var dryId=key(x,y),dryCell=cells[dryId],required=z/8;
        if(!dryCell||!allowed[dryId]||dryCell.w||shape[dryId].w||
           !Number.isInteger(required)||required<2)return false;
        var proposed={},pending=[],head=0,n,root,h0,nn,h1,pair=shorePairs[edge];
        for(var q=0;q<2;q++){
            var cn=find(node(x,y,pair[q][1]));
            if(H[cn]<required){proposed[cn]=required;pending.push(cn);}
        }
        if(!pending.length)return false;
        while(head<pending.length){
            n=pending[head++];h0=proposed[n]===undefined?H[n]:proposed[n];
            if(h0>original[n]||fixed[n])return false;
            var near=Object.keys(adj[n]);
            for(var ni=0;ni<near.length;ni++){
                nn=near[ni];h1=proposed[nn]===undefined?H[nn]:proposed[nn];
                if(h1<h0-2){
                    if(fixed[nn]||h0-2>original[nn])return false;
                    proposed[nn]=h0-2;pending.push(nn);
                }
            }
            if(pending.length>6000)return false;
        }
        var touched={},roots=Object.keys(proposed);
        for(var rr=0;rr<roots.length;rr++){
            var mlist=members[roots[rr]];
            for(var mi=0;mi<mlist.length;mi++){
                var tileKey=mlist[mi].slice(0,mlist[mi].lastIndexOf(':'));
                touched[tileKey]=true;
            }
        }
        var adjustments=[];
        for(var tid in touched){
            var oldTile=cells[tid],wet=shape[tid],hh=[];
            if(!oldTile||!wet||!allowed[tid]||(oldTile.m&16))return false;
            for(var cor=0;cor<4;cor++){
                n=find(node(oldTile.x,oldTile.y,cor));
                hh.push(proposed[n]===undefined?H[n]:proposed[n]);
            }
            var profile=rwbRiverFastProfileFromCornersV09023(hh);
            if(!profile)return false;
            var nextWater=wet.w;
            if(wet.w&&(profile.base*8>=wet.w||Math.max.apply(null,hh)*8>wet.w)){
                if(painted[tid]||cells[tid].w)return false;
                nextWater=0;
            }
            adjustments.push({id:tid,h:hh,b:profile.base,m:profile.slope,w:nextWater});
        }
        for(rr=0;rr<roots.length;rr++)H[roots[rr]]=proposed[roots[rr]];
        for(rr=0;rr<adjustments.length;rr++){
            var change=adjustments[rr],cell=shape[change.id];
            if(cell.w&&!change.w){crestDriedBankTiles++;bankWaterCount--;}
            cell.h=change.h;cell.b=change.b;cell.m=change.m;cell.w=change.w;
        }
        crestRaisedVertices+=roots.length;
        return true;
    }
    var wetBankKeys=bankKeys.filter(function(k){return shape[k]&&shape[k].w;});
    wetBankKeys.sort(function(a,b){return shape[b].w-shape[a].w;});
    for(var wi=0;wi<wetBankKeys.length;wi++){
        id=wetBankKeys[wi];t=shape[id];if(!t.w)continue;
        for(j=0;j<4;j++){
            var nx=t.x+dirs[j][0],ny=t.y+dirs[j][1],nid=key(nx,ny),ns=shape[nid];
            if(!ns||ns.w||!allowed[nid])continue;
            var pair=shorePairs[j],edgeLow=Math.min(ns.h[pair[0][1]],ns.h[pair[1][1]])*8;
            if(edgeLow>=t.w)continue;
            var oldDry=cells[nid],
                old0=rwbWJCorner(oldDry.b,oldDry.m,pair[0][1])*8,
                old1=rwbWJCorner(oldDry.b,oldDry.m,pair[1][1])*8;
            if(Math.min(old0,old1)<t.w)continue;
            crestCandidates++;
            if(raiseShoreAt(nx,ny,j,t.w))crestRestores++;
        }
    }
    stats.restoredDryShoreEdges=crestRestores;
    stats.crestDriedBankTiles=crestDriedBankTiles;
    stats.crestCandidates=crestCandidates;
    stats.raisedShoreVertices=crestRaisedVertices;
    // OpenRCT2 exposes water along a half-supported shoreline even when
    // one bank corner touches the waterline. At identified waterfall lips
    // make a one-height-step DRY rock endcap, preserving every water tile.
    var waterlineCaps=0,capCliffKeys={},capCliffCount=0;
    var capPairs=[[[3,0],[2,1]],[[0,3],[1,2]],[[1,0],[2,3]],[[0,1],[3,2]]];
    function capEdgeId(ax,ay,bx,by){
        var a=key(ax,ay),b=key(bx,by);return a<b?a+'|'+b:b+'|'+a;
    }
    function closeWaterline(wet,dry,dir){
        var candidateH=null,candidateB=0,candidateM=0,candidateEdges=[],
            bestScore=Infinity,pairs=capPairs[dir],target=wet.w/8;
        if(!allowed[key(dry.x,dry.y)]||cells[key(dry.x,dry.y)].w||dry.w||
           !taperZone[key(wet.x,wet.y)])return false;
        // Only raise dry ground, by at most one native height step.
        for(var base=Math.max(2,dry.b-2);base<=dry.b+2;base+=2)
          for(var mask in legal){
            if(!legal[mask])continue;
            var slope=Number(mask),hh=[],good=true,score=0;
            for(var cc=0;cc<4;cc++){
                var val=rwbWJCorner(base,slope,cc),delta=val-dry.h[cc];
                if(delta<0||delta>2){good=false;break;}
                hh.push(val);score+=delta;
            }
            if(!good||Math.min(hh[pairs[0][1]],hh[pairs[1][1]])<target)continue;
            var edgeKeys=[];
            for(var j=0;j<4;j++){
                var neighbor=shape[key(dry.x+dirs[j][0],dry.y+dirs[j][1])];
                if(!neighbor)continue;
                var cp=capPairs[j],before=0,after=0;
                for(var c=0;c<2;c++){
                    var a=cp[c][0],b=cp[c][1];
                    before=Math.max(before,Math.abs(dry.h[a]-neighbor.h[b]));
                    after=Math.max(after,Math.abs(hh[a]-neighbor.h[b]));
                }
                if(after>before){
                    // Intentionally expose only a short ROCK face beside
                    // water at the fall; never introduce dry/dry cliffs.
                    if(!neighbor.w||after>2){good=false;break;}
                    edgeKeys.push(capEdgeId(dry.x,dry.y,neighbor.x,neighbor.y));
                    score+=4;
                }
            }
            if(!good||!edgeKeys.length)continue;
            if(score<bestScore){bestScore=score;candidateH=hh;
                candidateB=base;candidateM=slope;candidateEdges=edgeKeys;}
          }
        if(!candidateH)return false;
        dry.h=candidateH;dry.b=candidateB;dry.m=candidateM;
        for(var i=0;i<candidateEdges.length;i++){
            if(!capCliffKeys[candidateEdges[i]])capCliffCount++;
            capCliffKeys[candidateEdges[i]]=true;
        }
        return true;
    }
    for(i=0;i<all.length;i++){
        id=all[i];t=shape[id];if(!t.w||cells[id].w||!taperZone[id])continue;
        for(j=0;j<4;j++){
            var bank=shape[key(t.x+dirs[j][0],t.y+dirs[j][1])];
            if(!bank||bank.w)continue;
            var pair=capPairs[j];
            if(Math.min(bank.h[pair[0][1]],bank.h[pair[1][1]])*8>=t.w)continue;
            if(closeWaterline(t,bank,j))waterlineCaps++;
        }
    }
    stats.waterlineCaps=waterlineCaps;stats.waterlineCapCliffs=capCliffCount;
    // An exposed wet bank lip must NOT face dry ground lower than its
    // waterline. Such an edge appears as an invisible dam/one-tile sheet.
    var trimmedBankWater=0,sidePairs=[[[3,0],[2,1]],[[0,3],[1,2]],
        [[1,0],[2,3]],[[0,1],[3,2]]];
    for(var shorelinePass=0;shorelinePass<riverDepth+4;shorelinePass++){
        var toTrim=[];
        for(i=0;i<bankKeys.length;i++){
            id=bankKeys[i];t=shape[id];if(!t||!t.w||taperZone[id])continue;
            for(j=0;j<4;j++){
                var ns=shape[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(!ns||ns.w)continue;
                var pair=sidePairs[j],dryMax=Math.max(ns.h[pair[0][1]],ns.h[pair[1][1]])*8;
                if(dryMax<t.w){toTrim.push(id);break;}
            }
        }
        if(!toTrim.length)break;
        for(i=0;i<toTrim.length;i++){
            id=toTrim[i];if(!shape[id].w)continue;
            shape[id].w=0;editById[id].newWater=0;trimmedBankWater++;bankWaterCount--;
        }
    }
    // Independent final-waterline check (terrain planning is already complete).
    // A sloped shoreline is supported if at least one adjacent dry corner
    // reaches the water surface. A full two-corner exposure is an invisible lip.
    var openPoolEdges=0,unscenedWaterSteps=0,partialDryBanks=0;
    for(i=0;dropCoords.length&&i<riskIds.length;i++){
        id=riskIds[i];t=shape[id];if(!t||!t.w||cells[id].w)continue;
        for(j=0;j<4;j++){
            var nextId=key(t.x+dirs[j][0],t.y+dirs[j][1]),nextTile=shape[nextId];
            if(!nextTile||nextTile.w>=t.w)continue;
            var cp=bankFacePairs[j],lowEdge=Math.min(nextTile.h[cp[0][1]],nextTile.h[cp[1][1]])*8,
                highEdge=Math.max(nextTile.h[cp[0][1]],nextTile.h[cp[1][1]])*8;
            if(!nextTile.w){
                if(highEdge<t.w)openPoolEdges++;
                else if(lowEdge<t.w)partialDryBanks++;
            }else if(!((painted[id]||
                        (allowed[key(t.x-1,t.y)]&&allowed[key(t.x+1,t.y)]&&
                         allowed[key(t.x,t.y-1)]&&allowed[key(t.x,t.y+1)]))&&
                       (painted[nextId]||
                        (allowed[key(nextTile.x-1,nextTile.y)]&&allowed[key(nextTile.x+1,nextTile.y)]&&
                         allowed[key(nextTile.x,nextTile.y-1)]&&allowed[key(nextTile.x,nextTile.y+1)])))){
                unscenedWaterSteps++;
            }
        }
    }
    stats.invisiblePoolEdges=openPoolEdges;
    stats.undressedWaterStepEdges=unscenedWaterSteps;
    stats.partialSlopeShorelines=partialDryBanks;
    if(openPoolEdges||unscenedWaterSteps||partialDryBanks)
        return fail('unsafe cascade waterline ('+openPoolEdges+' unsupported dry edges, '+
                    unscenedWaterSteps+' undressed water steps); no terrain or water changed');
    // Rebuild all edits: the shore crest can change terrain on tiles that
    // were previously unchanged and can dry optional water-bank tiles.
    edits=[];changes=[];waters=[];
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];var now=shape[id];
        if(t.b===now.b&&t.m===now.m&&t.w===now.w)continue;
        if(!allowed[id]||(t.w&&t.w!==now.w))
            return fail('unsafe bank-crest modification '+id);
        var edit={x:t.x,y:t.y,oldBase:t.b,oldSlope:t.m,oldWater:t.w,
                  newBase:now.b,newSlope:now.m,newWater:now.w};
        edits.push(edit);
        if(t.b!==now.b||t.m!==now.m)changes.push(edit);
        if(t.w!==now.w)waters.push(edit);
    }
    countNewWet=waters.length;
    stats.bankWater=bankWaterCount;stats.trimmedBankWater=trimmedBankWater;
    stats.isolatedPoolRepairs=isolatedPoolRepairs;
    // Preflight EVERY touched physical edge, including the unchanged collar.
    // Geometry may improve old imperfect banks, but never create worse seams.
    var edgePairs=[[[3,0],[2,1]],[[1,0],[2,3]]];
    function gap(a,b,pairs){return Math.max(Math.abs(a.h[pairs[0][0]]-b.h[pairs[0][1]]),
                                         Math.abs(a.h[pairs[1][0]]-b.h[pairs[1][1]]));}
    function oldShape(t){var hh=[];for(var cc=0;cc<4;cc++)hh.push(rwbWJCorner(t.b,t.m,cc));return {h:hh};}
    for(i=0;i<all.length;i++){
        id=all[i];t=cells[id];if(!allowed[id])continue;
        for(j=0;j<2;j++){
            var n=cells[key(t.x+(j===0?1:0),t.y+(j===1?1:0))];if(!n)continue;
            var before=gap(oldShape(t),oldShape(n),edgePairs[j]),after=gap(shape[id],shape[key(n.x,n.y)],edgePairs[j]);
            if(after>before&&!(after<=2&&capCliffKeys[capEdgeId(t.x,t.y,n.x,n.y)]))return fail('new cliff/seam '+id+' to '+key(n.x,n.y)+' '+before+' -> '+after);
            if(before>=4){
                var originalA=oldShape(t).h,originalB=oldShape(n).h,
                    newA=shape[id].h,newB=shape[key(n.x,n.y)].h;
                for(var ec=0;ec<2;ec++){
                    var pa=edgePairs[j][ec],oldDifference=originalA[pa[0]]-originalB[pa[1]],
                        newDifference=newA[pa[0]]-newB[pa[1]];
                    if(Math.abs(oldDifference)>=4&&oldDifference*newDifference<0&&Math.abs(newDifference)>2)
                        return fail('original cliff direction changed at '+id+' -> '+key(n.x,n.y));
                }
                stats.originalCliffs++;
            }else{stats.fullEdges++;stats.fullNonCliffBefore+=before;stats.fullNonCliffAfter+=after;}
        }
    }
    // Re-group the resulting river water by physical connectivity and elevation
    // so the established waterfall detector sees the actual new cascades.
    var selectedWet={},wetGroups=[],seen={},tiers={},newTierPairs={};
    for(i=0;i<paintedTiles.length;i++){
        p=paintedTiles[i];id=key(p.x,p.y);t=shape[id];
        if(!t||!t.w)return fail('painted riverbed left disconnected/dry '+id);
        selectedWet[id]=t;tiers[t.w]=true;
    }
    var wetIds=Object.keys(selectedWet);
    for(i=0;i<wetIds.length;i++){
        id=wetIds[i];if(seen[id])continue;
        var start=selectedWet[id],group=[start],hidx=0,bed=[];seen[id]=true;
        while(hidx<group.length){
            t=group[hidx++];bed.push({x:t.x,y:t.y});
            for(j=0;j<4;j++){
                n=selectedWet[key(t.x+dirs[j][0],t.y+dirs[j][1])];
                if(!n)continue;
                var nk=key(n.x,n.y);
                if(n.w!==start.w){newTierPairs[Math.max(n.w,start.w)+'|'+Math.min(n.w,start.w)]=true;continue;}
                if(!seen[nk]){seen[nk]=true;group.push(n);}
            }
        }
        wetGroups.push({tiles:bed,banks:[],z:(start.w-(waterLevel-riverDepth)*16)/8,waterZ:start.w});
    }
    stats.zones=Object.keys(tiers).length;stats.directPairs=Object.keys(newTierPairs).length;
    if(!stats.directPairs||!edits.length||!countNewWet)return fail('no connected waterfall transition with buildable water');
    log('ADAPTIVE GRADIENT JOIN v0.9075 PREFLIGHT: '+stats.slopedBed+' sloped painted cells; '+
        edits.length+' authorized edits ('+changes.length+' terrain, '+waters.length+' new water), '+
        fixedCount+' original boundary vertices held, '+shallow+' depth-limited vertices; '+
        'bank-water='+bankWaterCount+', waterfall taper removed='+taperTrim+', rock caps='+waterlineCaps+', capped cliff edges='+capCliffCount+', crest edges restored='+crestRestores+', submerged bank dried='+crestDriedBankTiles+', exposed pool edges='+openPoolEdges+', partial dry slopes='+partialDryBanks+', isolated pools repaired='+isolatedPoolRepairs+'; '+
        stats.fullEdges+' shared-edge audits, discrepancy '+stats.fullNonCliffBefore+' -> '+
        stats.fullNonCliffAfter+'; '+stats.zones+' water levels / '+stats.directPairs+' direct transitions.');
    return {mode:'terrace_join',adaptive:1,changes:changes,waters:waters,authorizedMask:allowed,
        edits:edits,anchors:anchors,sections:wetGroups,stats:stats};
}
