#!/usr/bin/env python3
"""Export real PARK surface arrays in compact form for JavaScript plugin planner VM."""
import argparse, json, pathlib
from rwb_regression import load_park

def export(park_path: pathlib.Path, output: pathlib.Path):
    terrain=load_park(park_path)
    d={"width":terrain['width'],"height":terrain['height'],"baseHeight":terrain['bh'].ravel().tolist(),"slope":terrain['slope'].ravel().tolist(),"waterHeight":(terrain['water']*16).ravel().tolist()}
    output.write_text(json.dumps(d,separators=(',',':')))
    return d

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--park',type=pathlib.Path,required=True);a.add_argument('--output',type=pathlib.Path,required=True)
    args=a.parse_args();export(args.park,args.output);print(args.output)