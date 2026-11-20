#!/usr/bin/env python3
"""Repeatable offline OpenRCT2 River & Waterfall Builder terrain audit.

Reads the actual PARK surface-element bytes (not screenshots), compares their
baseHeight, slope, and waterHeight, and evaluates seam continuity. A solver can
produce a sparse terrain patch JSON; the patch is applied in memory to the real
baseline, allowing iterative candidate testing without launching OpenRCT2.

Requires numpy and the 'zstd' executable for the supplied .park files.
This is *not* a faithful emulation of OpenRCT2 GameActions or UI behavior.
"""
from __future__ import annotations
import argparse
import collections
import copy
import json
import pathlib
import struct
import subprocess
import sys
from typing import Any

import numpy as np

CHUNK_TILES = 0x30
PARK_MAGIC = 0x4B524150
MAX_MAP = 1001


def load_park(path: pathlib.Path) -> dict[str, Any]:
    data = path.read_bytes()
    if len(data) < 64:
        raise ValueError(f"Not an OpenRCT2 PARK file: {path}")
    magic, target, minimum, chunks_count, length_expected, codec, length_compressed = struct.unpack_from('<4IQIQ', data, 0)
    if magic != PARK_MAGIC:
        raise ValueError(f"Invalid PARK magic in {path}")
    if len(data) < 64 + 20 * chunks_count:
        raise ValueError(f"Truncated chunk directory: {path}")
    chunk_list = [struct.unpack_from('<IQQ', data, 64 + 20 * i) for i in range(chunks_count)]
    compressed = data[64 + 20 * chunks_count:]
    if codec == 2:
        try:
            payload = subprocess.check_output(['zstd', '-q', '-d', '--stdout'], input=compressed)
        except FileNotFoundError as exc:
            raise RuntimeError('zstd executable missing; install zstd to decode PARK files') from exc
    elif codec == 1:
        import gzip
        payload = gzip.decompress(compressed)
    elif codec == 0:
        payload = compressed
    else:
        raise ValueError(f"Unsupported PARK compression {codec}")
    if len(payload) != length_expected:
        raise ValueError(f"Decompressed PARK size mismatch: {len(payload)} != {length_expected}")
    offsets = {cid:(off, ln) for cid,off,ln in chunk_list}
    if CHUNK_TILES not in offsets:
        raise ValueError('PARK has no tile map chunk 0x30')
    start, size = offsets[CHUNK_TILES]
    if start + size > len(payload):
        raise ValueError('Tile chunk outside decompressed PARK data')
    width, height, element_count = struct.unpack_from('<III', payload, start)
    if not (0 < width <= MAX_MAP and 0 < height <= MAX_MAP):
        raise ValueError(f'Unsupported map dimensions {width}x{height}')
    tile_bytes = payload[start+12:start+size]
    if len(tile_bytes) != element_count * 16:
        raise ValueError('Tile element count does not match chunk size')
    element_bytes = np.frombuffer(tile_bytes, dtype=np.uint8).reshape(-1,16)
    tile_ends = np.flatnonzero((element_bytes[:,1] & 0x80) != 0)
    if len(tile_ends) != MAX_MAP * MAX_MAP:
        raise ValueError('Unsupported PARK tile element layout: expected 1001x1001 tile endings')
    tile_starts = np.empty(MAX_MAP * MAX_MAP, dtype=np.int32)
    tile_starts[0] = 0
    tile_starts[1:] = tile_ends[:-1] + 1
    surface_indexes = tile_starts.reshape(MAX_MAP, MAX_MAP)[:height, :width]
    surface = element_bytes[surface_indexes]
    if np.any((surface[:,:,0] & 0x3C) != 0):
        raise ValueError('Surface is not first tile element for all tiles; cannot safely audit this park')
    return dict(width=width,height=height,
                bh=surface[:,:,2].astype(np.int16).copy(),
                slope=surface[:,:,5].copy(),
                water=surface[:,:,6].astype(np.int16).copy(),
                park_format=target)


def clone_map(a:dict[str,Any])->dict[str,Any]:
    return {k:(v.copy() if isinstance(v,np.ndarray) else v) for k,v in a.items()}


def load_terrain_json(path:pathlib.Path)->dict[str,Any]:
    data=json.loads(path.read_text())
    if isinstance(data,dict) and 'terrain' in data:
        data=data['terrain']
    if not all(k in data for k in ('bh','slope','water')):
        raise ValueError('Terrain JSON must contain bh, slope and water arrays')
    result={k:np.array(data[k],dtype=np.int16) for k in ('bh','slope','water')}
    shape=result['bh'].shape
    if any(x.shape!=shape for x in result.values()):
        raise ValueError('Terrain arrays do not have identical shapes')
    result.update(width=shape[1],height=shape[0])
    return result


def patch_map(baseline:dict[str,Any],patch_path:pathlib.Path)->dict[str,Any]:
    j=json.loads(patch_path.read_text())
    entries=j.get('tiles',j.get('patches',[])) if isinstance(j,dict) else j
    if not isinstance(entries,list):
        raise ValueError('Patch must contain a list named tiles or patches')
    out=clone_map(baseline)
    seen=set()
    for t in entries:
        x,y=t.get('x'),t.get('y')
        if not isinstance(x,int) or not isinstance(y,int) or not (0<=x<out['width'] and 0<=y<out['height']):
            raise ValueError(f'Out-of-bounds or non-integer patch coordinate: ({x},{y})')
        if (x,y) in seen:
            raise ValueError(f'Duplicate patch coordinate ({x},{y})')
        seen.add((x,y))
        if not any(k in t for k in ('baseHeight','slope','waterHeight')):
            raise ValueError(f'No terrain fields for tile ({x},{y})')
        for key,field,maxval in (('baseHeight','bh',255),('slope','slope',31),('waterHeight','water',255)):
            if key in t:
                v=t[key]
                if not isinstance(v,int) or not (0<=v<=maxval):
                    raise ValueError(f'Invalid {key}={v} at ({x},{y})')
                out[field][y,x]=v
    return out


def corners(terrain):
    """Physical corners [NW,SW,SE,NE] with tested 180° slope bit conversion.
    Only standard (non-steep) terrain is modeled. Steep bits are rejected below.
    """
    bh=terrain['bh'];s=terrain['slope'];
    h=np.empty((terrain['height'],terrain['width'],4),dtype=np.int16)
    for c in range(4):
        h[:,:,c]=bh+2*((s & (1<<((c+2)%4)))!=0)
    return h


def edge_gaps(h):
    return (
      np.maximum(np.abs(h[:,:-1,3]-h[:,1:,0]),np.abs(h[:,:-1,2]-h[:,1:,1])),
      np.maximum(np.abs(h[:-1,:,1]-h[1:,:,0]),np.abs(h[:-1,:,2]-h[1:,:,3]))
    )



def shared_vertex_gaps(h, x0, y0, x1, y1):
    """At each interior grid vertex, measure the max-minus-min of four physical
    tile corners meeting there (not the number of sloping tiles).  This is an
    exact terrain-seam measure for standard OpenRCT2 surface slopes.
    Returned grid covers vertices x=x0+1..x1, y=y0+1..y1.
    """
    four = (h[y0:y1, x0:x1, 2],       # NW tile's southeast corner
            h[y0:y1, x0+1:x1+1, 1], # NE tile's southwest corner
            h[y0+1:y1+1, x0:x1, 3], # SW tile's northeast corner
            h[y0+1:y1+1, x0+1:x1+1, 0]) # SE tile's northwest corner
    return np.maximum.reduce(four) - np.minimum.reduce(four)


def smoothness_metrics(before, after, changed_tiles, x0, y0, x1, y1):
    """Comparable scores for both the full zone and vertices touching edits.

    Note: an intentional waterfall cliff must be described with an explicit
    location-based exception before an automated 'perfect seams' threshold
    can be applied to its drop face.
    """
    before_v=shared_vertex_gaps(before,x0,y0,x1,y1)
    after_v=shared_vertex_gaps(after,x0,y0,x1,y1)
    touched=np.logical_or.reduce((
      changed_tiles[y0:y1,x0:x1],
      changed_tiles[y0:y1,x0+1:x1+1],
      changed_tiles[y0+1:y1+1,x0:x1],
      changed_tiles[y0+1:y1+1,x0+1:x1+1]))
    def stats(g, select):
        values=g[select]
        n=int(values.size)
        return {
          'vertices':n,
          'misaligned':int(np.count_nonzero(values)),
          'misalignedPct':round(100*int(np.count_nonzero(values))/n,3) if n else 0.0,
          'alignedPct':round(100*int(np.count_nonzero(values==0))/n,3) if n else 100.0,
          'severeGapOver2':int(np.count_nonzero(values>2)),
          'maximumGap':int(np.max(values)) if n else 0,
          'rmsGap':round(float(np.sqrt(np.mean(values.astype(float)**2))),3) if n else 0.0,
        }
    all_vertices=np.ones(before_v.shape,dtype=np.bool_)
    return {
      'fullRegion':{'before':stats(before_v,all_vertices),'after':stats(after_v,all_vertices)},
      'affectedVertices':{'before':stats(before_v,touched),'after':stats(after_v,touched)},
      'newlyMisaligned':int(np.count_nonzero((before_v==0)&(after_v>0))),
      'worsened':int(np.count_nonzero(after_v>before_v)),
      'newSevere':int(np.count_nonzero((before_v<=2)&(after_v>2))),
      'gapUnits':'OpenRCT2 surface baseHeight units; 2 equals one ordinary slope step',
    }


def components(mask):
    """Four-connected component sizes without scipy."""
    seen=np.zeros(mask.shape,dtype=np.bool_)
    H,W=mask.shape; sizes=[]
    for y,x in np.argwhere(mask):
        if seen[y,x]:continue
        seen[y,x]=True
        queue=collections.deque([(int(y),int(x))]);count=0
        while queue:
            cy,cx=queue.popleft();count+=1
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                ny,nx=cy+dy,cx+dx
                if 0<=ny<H and 0<=nx<W and mask[ny,nx] and not seen[ny,nx]:
                    seen[ny,nx]=True;queue.append((ny,nx))
        sizes.append(count)
    return sorted(sizes,reverse=True)


def audit_case(baseline,candidate,name,spec):
    x0,y0,x1,y1=spec['zone']; H,W=baseline['bh'].shape
    if not (0<=x0<=x1<W and 0<=y0<=y1<H):
        raise ValueError(f'{name}: invalid analysis zone {spec["zone"]}')
    tile_region=(slice(y0,y1+1),slice(x0,x1+1))
    change=np.logical_or.reduce([baseline[k]!=candidate[k] for k in ('bh','slope','water')])
    changed=int(np.count_nonzero(change[tile_region]))
    originally_wet=baseline['water'][tile_region]>0
    original_levels_modified=int(np.count_nonzero(originally_wet & (baseline['water'][tile_region]!=candidate['water'][tile_region])))
    steep_mask=((baseline['slope'][tile_region]|candidate['slope'][tile_region])&0x10)!=0
    steep_count=int(np.count_nonzero(steep_mask))
    if steep_count:
        raise ValueError(f'{name} includes {steep_count} steep-slope tiles; standard-corner model is not valid')
    baseline_corners=corners(baseline);candidate_corners=corners(candidate)
    before_edges=edge_gaps(baseline_corners);after_edges=edge_gaps(candidate_corners)
    smoothness=smoothness_metrics(baseline_corners,candidate_corners,change,x0,y0,x1,y1)
    gap_before=[];gap_after=[];records=[]
    for d,((pre,post)) in enumerate(zip(before_edges,after_edges)):
        p=pre[y0:y1+1,x0:x1] if d==0 else pre[y0:y1,x0:x1+1]
        q=post[y0:y1+1,x0:x1] if d==0 else post[y0:y1,x0:x1+1]
        gap_before.append(p);gap_after.append(q)
        for y,x in np.argwhere((q>2)&(q>p)):
            records.append({'from':[int(x+x0),int(y+y0)],'to':[int(x+x0+(d==0)),int(y+y0+(d==1))],
                            'old':int(p[y,x]),'new':int(q[y,x])})
    records=sorted(records,key=lambda r:(-r['new'],-(r['new']-r['old']),r['from']))
    flat_b=np.concatenate([p.ravel() for p in gap_before]);flat_a=np.concatenate([p.ravel() for p in gap_after])
    water_counts={}
    for level,expected_components in spec.get('targetWaterComponents',{}).items():
        lev=int(level)
        first=components(baseline['water'][tile_region]==lev)
        last=components(candidate['water'][tile_region]==lev)
        water_counts[level]={'before':first,'candidate':last,'expectedComponents':expected_components,'ok':len(last)==expected_components}
    # Valid flood constraints: original wet tiles keep levels; the minimum terrain
    # must remain below its water height. Shared-corner surface check is separate.
    before_floor=baseline['bh'][tile_region]*8
    candidate_floor=candidate['bh'][tile_region]*8
    candidate_water=candidate['water'][tile_region]*16
    exposed=((candidate['water'][tile_region]>0)&(candidate_floor>=candidate_water))
    before_exposed=((baseline['water'][tile_region]>0)&(before_floor>=baseline['water'][tile_region]*16))
    newly_exposed=int(np.count_nonzero(exposed & ~before_exposed))
    checks={
      'originalWaterLevelsPreserved':original_levels_modified==0,
      'noNewMisalignedSharedVertices':smoothness['newlyMisaligned']==0,
      'noNewSevereSharedEdgeGaps':not bool(np.any((flat_b<=2)&(flat_a>2))),
      'noExistingSharedEdgeGapWorsened':not bool(np.any(flat_a>flat_b)),
      'noNewWaterExposedByBaseHeight':newly_exposed==0,
      'requiredWaterConnectivity':all(v['ok'] for v in water_counts.values())
    }
    # RJTC02 intentional drops may have legitimate breaks; allow an explicit
    # authored exception list in spec once the exact waterfall footprint is known.
    return {'name':name,'savedName':spec['savedName'],'zone':spec['zone'],
            'changedTiles':changed,
            'changedBaseHeight':int(np.count_nonzero(baseline['bh'][tile_region]!=candidate['bh'][tile_region])),
            'changedSlope':int(np.count_nonzero(baseline['slope'][tile_region]!=candidate['slope'][tile_region])),
            'originalWetWaterLevelChanges':original_levels_modified,
            'newlyExposedWetTiles':newly_exposed,
            'severeSharedEdgesBefore':int(np.count_nonzero(flat_b>2)),
            'severeSharedEdgesAfter':int(np.count_nonzero(flat_a>2)),
            'newSevereSharedEdges':int(np.count_nonzero((flat_b<=2)&(flat_a>2))),
            'allWorsenedSharedEdges':int(np.count_nonzero(flat_a>flat_b)),
            'worstSharedEdgeGap':int(np.max(flat_a)) if len(flat_a) else 0,
            'smoothness':smoothness,
            'waterConnectivity':water_counts,'checks':checks,'worstNewSevereEdges':records[:12]}


def audit_all(baseline,candidate,spec,only_cases):
    if (baseline['height'],baseline['width'])!=(candidate['height'],candidate['width']):
        raise ValueError('Map dimensions do not match')
    cases={k:v for k,v in spec['cases'].items() if not only_cases or k in only_cases}
    if not cases:
        raise ValueError('No matching cases')
    zone=np.zeros((baseline['height'],baseline['width']),dtype=np.bool_)
    # A results park may contain *all* three cases even when only one is being audited.
    # Treat all named case zones as legitimate, while scoring only selected cases.
    for k,v in spec['cases'].items():
        x0,y0,x1,y1=v['zone'];zone[y0:y1+1,x0:x1+1]=True
    changes=np.logical_or.reduce([baseline[k]!=candidate[k] for k in ('bh','slope','water')])
    outside=int(np.count_nonzero(changes&~zone))
    results={k:audit_case(baseline,candidate,k,v) for k,v in cases.items()}
    return {'baselineMap':[baseline['width'],baseline['height']],
            'analysisCases':list(cases), 'results':results,
            'allChecksPass':all(all(v['checks'].values()) for v in results.values()) and outside==0,
            'changesOutsideKnownCaseZones':outside,
            'notes':['Offline byte-level terrain audit; not an OpenRCT2 engine simulation',
                     'A deliberate waterfall cliff needs an explicit edge exception rather than an implicit global exemption',
                     'Analysis zones are calibrated to the supplied test park; rerun after editing them for different parks']}


def format_report(j):
    out=['RIVER & WATERFALL BUILDER — OFFLINE REAL-PARK REGRESSION','',
         f"Map: {j['baselineMap'][0]} x {j['baselineMap'][1]}",
         f"Changed tiles outside all known test areas: {j['changesOutsideKnownCaseZones']}",
         f"Overall: {'PASS' if j['allChecksPass'] else 'FAIL'}",'']
    for name,r in j['results'].items():
        out.extend([f"[{name}] ({r['savedName']}) — {'PASS' if all(r['checks'].values()) else 'FAIL'}",
                    f"  Changed tiles: {r['changedTiles']} (base: {r['changedBaseHeight']}, slope: {r['changedSlope']})",
                    f"  Shared edges with severe gaps: {r['severeSharedEdgesBefore']} -> {r['severeSharedEdgesAfter']}",
                    f"  Full-zone misaligned vertices: {r['smoothness']['fullRegion']['before']['misalignedPct']:.3f}% -> {r['smoothness']['fullRegion']['after']['misalignedPct']:.3f}% ({r['smoothness']['fullRegion']['after']['misaligned']} / {r['smoothness']['fullRegion']['after']['vertices']})",
                    f"  Affected-area misaligned vertices: {r['smoothness']['affectedVertices']['before']['misalignedPct']:.3f}% -> {r['smoothness']['affectedVertices']['after']['misalignedPct']:.3f}% ({r['smoothness']['affectedVertices']['after']['misaligned']} / {r['smoothness']['affectedVertices']['after']['vertices']})",
                    f"  Vertex gap RMS: {r['smoothness']['fullRegion']['before']['rmsGap']} -> {r['smoothness']['fullRegion']['after']['rmsGap']}; maximum gap {r['smoothness']['fullRegion']['after']['maximumGap']}; newly misaligned {r['smoothness']['newlyMisaligned']}",
                    f"  NEW severe gaps: {r['newSevereSharedEdges']}; worsened edges (any size): {r['allWorsenedSharedEdges']}",
                    f"  Original wet-water level changes: {r['originalWetWaterLevelChanges']}; newly exposed flooded tiles: {r['newlyExposedWetTiles']}"])
        for level,v in r['waterConnectivity'].items():
            out.append(f"  Water level {level}: components {len(v['before'])} -> {len(v['candidate'])}, expected {v['expectedComponents']}; {'PASS' if v['ok'] else 'FAIL'}")
        for key,passed in r['checks'].items():out.append(f"  {'PASS' if passed else 'FAIL'} {key}")
        if r['worstNewSevereEdges']:
            out.append('  Worst new severe edges:')
            for rec in r['worstNewSevereEdges'][:6]:out.append(f"     {tuple(rec['from'])} -> {tuple(rec['to'])}: gap {rec['old']} -> {rec['new']}")
        out.append('')
    out+=['NOTES:']+[f" - {v}" for v in j['notes']]
    return '\n'.join(out)+'\n'


def main(argv=None):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline',type=pathlib.Path,default=pathlib.Path('Flatland_lake_test.park'))
    g=parser.add_mutually_exclusive_group(required=True)
    g.add_argument('--candidate',type=pathlib.Path,help='After construction .park file OR terrain JSON with bh/slope/water arrays')
    g.add_argument('--patch',type=pathlib.Path,help='Sparse candidate patch JSON; applied to baseline in memory')
    parser.add_argument('--cases',type=pathlib.Path,default=pathlib.Path('rjtc_test_cases.json'))
    parser.add_argument('--case',action='append',choices=['RJTC01','RJTC02','RJTC03'],help='Limit audit to one case; repeat to select more')
    parser.add_argument('--json',type=pathlib.Path,help='Write structured machine-readable report')
    parser.add_argument('--report',type=pathlib.Path,help='Write text report')
    parser.add_argument('--strict',action='store_true',help='Return exit code 1 if any check fails')
    args=parser.parse_args(argv)
    baseline=load_park(args.baseline)
    if args.candidate:
        candidate=(load_park(args.candidate) if args.candidate.suffix.lower()=='.park' else load_terrain_json(args.candidate))
    else:
        candidate=patch_map(baseline,args.patch)
    spec=json.loads(args.cases.read_text())
    report=audit_all(baseline,candidate,spec,args.case)
    msg=format_report(report)
    print(msg,end='')
    if args.json:args.json.write_text(json.dumps(report,indent=2)+'\n')
    if args.report:args.report.write_text(msg)
    return 1 if args.strict and not report['allChecksPass'] else 0


if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,RuntimeError,OSError,KeyError) as e:
        print(f'ERROR: {e}',file=sys.stderr);sys.exit(2)