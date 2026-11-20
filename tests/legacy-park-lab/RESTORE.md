# Historical real-PARK regression lab (v2)

This is an archived **v0.9008** OpenRCT2 terrain regression environment, not a test of the current v0.9068 plugin. It preserves the original park fixtures, saved selections, Python audit, and historical JavaScript planner.

## Reproduce from a fresh clone

Requires Python 3, Node.js, `zstd` CLI, and NumPy. From this directory:

```sh
python -m pip install -r requirements.txt
python restore_assets.py
python -m unittest -v test_rwb_regression.py
python rwb_regression.py --baseline Flatland_lake_test.park --candidate Flatland_lake_test_results.park --json audit.json --report audit.txt
python run_replay.py --baseline Flatland_lake_test.park --plugin river-waterfall-builder.js
```

**Expected results:** Six Python self-tests pass. The historical candidate audit reports FAIL for river/lake joins, intentionally demonstrating that the known defective saved park is detected. The historical plugin planner replay is a projection, not OpenRCT2 engine execution; some scenarios intentionally fail. Never treat this as a test of the current source.

Assets are committed as gzip-compressed base64 UTF-8 files (`*.gz.b64`) because the connected GitHub contents writer only accepts UTF-8 text. `restore_assets.py` restores exact binary `.park` files and the historical JavaScript source and verifies their SHA-256 checksums. The original v2 README documents technical limitations.

All cases run from independent in-memory baselines. Outputs (`audit.json`, `audit.txt`, `replay_outputs/`) are generated and should not be committed as acceptance evidence.