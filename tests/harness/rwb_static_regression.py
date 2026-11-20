#!/usr/bin/env python3
"""Conservative source/packaging regression checks for RWB (not an OpenRCT2 simulator)."""
import argparse,collections,re,subprocess,sys,zipfile,tempfile,pathlib

def check(path):
    errors=[]; results=[]
    with zipfile.ZipFile(path) as z:
        names=z.namelist()
        if names!=['river-waterfall-builder.js']: errors.append(f'ZIP entries: {names}')
        source=z.read('river-waterfall-builder.js').decode('utf-8')
    m=re.search(r'\bvar\s+PLUGIN_VERSION\s*=\s*"([^"]+)"',source)
    if not m: errors.append('Missing version constant')
    else:
        version=m.group(1)
        if f'v{version}' not in source[:200]: errors.append('Header version differs')
        if f'v{version}' not in path.name: errors.append('ZIP filename differs from version')
        results.append('Version/header/ZIP consistency')
    with tempfile.TemporaryDirectory() as d:
        js=pathlib.Path(d)/'plugin.js';js.write_text(source)
        p=subprocess.run(['node','--check',str(js)],capture_output=True,text=True)
        if p.returncode: errors.append('JavaScript syntax: '+p.stderr.strip())
        else: results.append('JavaScript syntax')
    funcs=re.findall(r'^function\s+([\w$]+)\s*\(',source,re.M)
    duplicates=[k for k,v in collections.Counter(funcs).items() if v>1]
    if duplicates: errors.append('Duplicate top-level function names: '+str(duplicates))
    else: results.append(f'{len(funcs)} unique top-level function declarations')
    start=source.find('function waterfallChurnAtBase(')
    end=source.find('\nfunction ',start+1)
    if start<0: errors.append('Churn implementation missing')
    else:
        churn=source[start:end if end>0 else None]
        markers=['CHURN TERMINAL NOTCH SCAN','CHURN CANDIDATE PLAN','p.direction=','p.z=','context.queryAction("trackplace"']
        offsets=[churn.find(m) for m in markers]
        if -1 in offsets or offsets!=sorted(offsets): errors.append('Churn candidate finalization order changed: '+str(offsets))
        else: results.append('Terminal candidates precede direction, Z, and trackplace')
        for marker in ['actualLipKeys','touchesWaterfallScenery(p)','CHURN SCENERY ADJACENCY','CHURN FINAL BOUNDARY REJECT','CHURN SECOND ROW']:
            if marker not in churn: errors.append('Churn safety/feature marker missing: '+marker)
        if 'CHURN WALL FOOT SCAN' in churn: errors.append('Rejected broad churn wall scan reintroduced')
        else: results.append('Churn containment guards and tall-drop extension present')
    print(path.name)
    for r in results: print(' PASS',r)
    for e in errors: print(' FAIL',e)
    print('Summary:',len(results),'checks passed;',len(errors),'failures')
    return not errors
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('zip');args=a.parse_args()
    sys.exit(0 if check(pathlib.Path(args.zip)) else 1)