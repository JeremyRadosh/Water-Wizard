#!/usr/bin/env python3
"""Verify immutable, user-accepted OpenRCT2 PARK baselines and compare new results.

Usage:
  python tests/baselines/verify.py --verify
  python tests/baselines/verify.py --compare TC04 candidate-result.park
  python tests/baselines/verify.py --propose NewCase input.park accepted-result.park

Propose prints a snapshot; it does NOT register acceptance. A developer must
obtain explicit visual acceptance and commit approved result PARK + manifest.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import pathlib
import struct
import subprocess
import sys

import numpy as np

ROOT=pathlib.Path(__file__).resolve().parents[2]
LAB=ROOT/'tests'/'legacy-park-lab'
sys.path.insert(0,str(LAB))
from rwb_regression import load_park

def digest_surface(park):
    arrays=np.stack((park['bh'],park['slope'],park['water']),axis=-1)
    return hashlib.sha256(arrays.astype('<i2',copy=False).tobytes()).hexdigest()

def scenery_records(path):
    raw=path.read_bytes()
    magic,target,minimum,count,expected,codec,compressed=struct.unpack_from('<4IQIQ',raw,0)
    if magic!=0x4B524150:raise ValueError('Not a PARK file')
    chunks={cid:(off,ln) for cid,off,ln in
            (struct.unpack_from('<IQQ',raw,64+20*i) for i in range(count))}
    payload=raw[64+count*20:]
    if codec==2:
        payload=subprocess.check_output(['zstd','-q','-d','--stdout'],input=payload)
    elif codec==1:
        import gzip
        payload=gzip.decompress(payload)
    elif codec!=0:
        raise ValueError('Unsupported PARK compression')
    start,size=chunks[0x30]
    data=np.frombuffer(payload[start+12:start+size],dtype=np.uint8).reshape(-1,16)
    ending=np.flatnonzero((data[:,1]&0x80)!=0)
    indices=np.flatnonzero((data[:,0]&0x3c)!=0)
    tile_ids=np.searchsorted(ending,indices,'left')
    # Object geometry/identity only: ignore park metadata, age, animation, etc.
    records=[]
    for i,tile in zip(indices,tile_ids):
        e=data[i]
        records.append((int(tile%1001),int(tile//1001),int(e[0]&0x3c),
            int(e[0]&0x03),int(e[2]),int(e[3]),int(e[4]),int(e[5])))
    return sorted(records)

def snapshot(source,result):
    initial=load_park(source);final=load_park(result)
    if (initial['width'],initial['height'])!=(final['width'],final['height']):
        raise ValueError('Different park dimensions')
    edited=(initial['bh']!=final['bh'])|(initial['slope']!=final['slope'])|(initial['water']!=final['water'])
    wet=final['water']>0
    levels,counts=np.unique(final['water'][wet],return_counts=True)
    objects=scenery_records(result)
    return dict(terrainSha256=digest_surface(final),
        scenerySha256=hashlib.sha256(json.dumps(objects,separators=(',',':')).encode()).hexdigest(),
        originalResultFileSha256=hashlib.sha256(result.read_bytes()).hexdigest(),
        changedSurfaceTiles=int(edited.sum()),wetTiles=int(wet.sum()),
        sceneryElements=len(objects),
        waterHistogram={str(int(k)):int(n) for k,n in zip(levels,counts)})

def compare(reference,candidate):
    a=load_park(reference);b=load_park(candidate)
    if (a['width'],a['height'])!=(b['width'],b['height']):
        raise ValueError('Candidate park dimensions differ from accepted baseline')
    masks={key:(a[key]!=b[key]) for key in ('bh','slope','water')}
    all_diff=masks['bh']|masks['slope']|masks['water']
    yx=np.argwhere(all_diff)
    results={k:int(mask.sum()) for k,mask in masks.items()}
    results['differentSurfaceTiles']=int(all_diff.sum())
    results['acceptedScenery']=len(scenery_records(reference))
    results['candidateScenery']=len(scenery_records(candidate))
    results['sceneryMatched']=scenery_records(reference)==scenery_records(candidate)
    results['firstMismatches']=[]
    for y,x in yx[:30]:
        results['firstMismatches'].append(dict(x=int(x),y=int(y),
          accepted=[int(a[k][y,x]) for k in ('bh','slope','water')],
          candidate=[int(b[k][y,x]) for k in ('bh','slope','water')]))
    return results

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    g=parser.add_mutually_exclusive_group(required=True)
    g.add_argument('--verify',action='store_true',help='Verify all committed accepted park snapshots')
    g.add_argument('--compare',nargs=2,metavar=('CASE','RESULT_PARK'))
    g.add_argument('--propose',nargs=3,metavar=('CASE','ORIGINAL_PARK','ACCEPTED_RESULT'))
    args=parser.parse_args()
    manifest=json.loads((ROOT/'tests/baselines/accepted.json').read_text())
    if args.propose:
        case,original,result=args.propose
        source=pathlib.Path(original);saved=pathlib.Path(result)
        data={'case':case,'sourcePark':str(source),'resultPark':str(saved),**snapshot(source,saved)}
        print(json.dumps(data,indent=2))
        print('NOT REGISTERED: obtain user visual acceptance before adding to tests/baselines/accepted.json')
        return 0
    if args.compare:
        case,path=args.compare
        if case not in manifest['cases']:raise ValueError('No accepted baseline for '+case)
        entry=manifest['cases'][case];reference=ROOT/entry['resultPark']
        differences=compare(reference,pathlib.Path(path))
        print(json.dumps({'case':case,'candidate':path,'comparison':differences},indent=2))
        return 0 if differences['differentSurfaceTiles']==0 and differences['sceneryMatched'] else 1
    failed=0
    for case,entry in manifest['cases'].items():
        a=ROOT/entry['sourcePark'];b=ROOT/entry['resultPark']
        actual=snapshot(a,b)
        errors={key:(entry.get(key),v) for key,v in actual.items() if entry.get(key)!=v}
        if errors:
            failed+=1;print('FAIL '+case+': '+json.dumps(errors))
        else:
            print('PASS '+case+': '+str(actual['changedSurfaceTiles'])+
                  ' edited surfaces, '+str(actual['wetTiles'])+
                  ' wet surfaces, '+str(actual['sceneryElements'])+
                  ' scenery elements; accepted terrain+scenery digests unchanged')
    return 1 if failed else 0

if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,OSError,KeyError) as exc:
        print('ERROR: '+str(exc),file=sys.stderr);sys.exit(2)
