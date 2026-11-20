#!/usr/bin/env python3
"""One-command bridge: native PARK -> real JavaScript plugin planner -> audits.

The plugin's section and terrain operation calculations are real; land action
execution is a bounded virtual projection, NOT the OpenRCT2 game engine.
"""
from __future__ import annotations
import argparse, json, pathlib, subprocess, sys, tempfile, shutil
from rwb_regression import load_park,patch_map,audit_case,format_report
from export_park_terrain import export

HERE=pathlib.Path(__file__).resolve().parent

def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--plugin',type=pathlib.Path,default=HERE/'river-waterfall-builder.js')
    p.add_argument('--baseline',type=pathlib.Path,default=HERE/'Flatland_lake_test.park')
    p.add_argument('--cases',type=pathlib.Path,default=HERE/'rjtc_test_cases.json')
    p.add_argument('--out',type=pathlib.Path,default=HERE/'replay_outputs')
    p.add_argument('--case',choices=['RJTC01','RJTC02','RJTC03'])
    p.add_argument('--strict-projection',action='store_true')
    a=p.parse_args(argv)
    a.out.mkdir(parents=True,exist_ok=True)
    terrain_path=a.out/'baseline-terrain.json'
    export(a.baseline,terrain_path)
    replay_file=a.out/'plugin-actions.json'
    cmd=['node',str(HERE/'plugin_replay.js'),'--plugin',str(a.plugin),'--terrain',str(terrain_path),'--cases',str(a.cases),'--output',str(replay_file)]
    if a.case:cmd+=['--case',a.case]
    if a.strict_projection:cmd+=['--strict-projection']
    subprocess.run(cmd,check=True)
    root=load_park(a.baseline);spec=json.loads(a.cases.read_text())['cases']
    replay=json.loads(replay_file.read_text())
    results={}
    lines=['RIVER & WATERFALL BUILDER — REAL PLUGIN PLANNER REPLAY','',
           'Baseline: '+a.baseline.name,'Plugin source: '+a.plugin.name,
           'IMPORTANT: actual plugin geometry planner; projected terrain actions, NOT an engine replay.','']
    for name,step in replay['tests'].items():
        patch_path=a.out/f'{name}-projected-patch.json'
        patch_path.write_text(json.dumps({'tiles':step['tiles']},indent=2)+'\n')
        candidate=patch_map(root,patch_path)
        report=audit_case(root,candidate,name,spec[name]);results[name]=report
        r=report
        lines.extend([
          f'[{name}] original plugin v{step["pluginVersion"]}: '+('READY TO EVALUATE' if step['completeNormalActionProjection'] else 'UNVERIFIED ACTION MODEL'),
          f'  {step["paintedTiles"]} selected; {step["selectionPoints"]} path points; {len(step["planned"])} buildable dry sections',
          f'  Engine-action projection: {step["simulation"]["terrainActions"]} terrain actions; {step["simulation"]["unsupportedCornerActions"]} unsupported action(s)',
          f'  Projected terrain changes: {r["changedTiles"]}; severe new gaps: {r["newSevereSharedEdges"]}; worsened edges: {r["allWorsenedSharedEdges"]}',
          '  Original wet-water levels unchanged: '+str(r['checks']['originalWaterLevelsPreserved']),
          '  Required water connectivity: '+str(r['checks']['requiredWaterConnectivity']),
          '  VALIDATION: '+('PASS' if all(r['checks'].values()) and step['completeNormalActionProjection'] else 'FAIL / INCOMPLETE'),
          '',])
    (a.out/'replay-audit.txt').write_text('\n'.join(lines)+'\n')
    (a.out/'replay-audit.json').write_text(json.dumps({'mode':'plugin-section-planner-and-projected-normal-actions','cases':results},indent=2)+'\n')
    print('\n'.join(lines));return 0

if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,RuntimeError,OSError,KeyError,subprocess.CalledProcessError) as e:
        print('ERROR:',e,file=sys.stderr);sys.exit(2)