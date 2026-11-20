# Test Environment Restoration Verification — 2026-11-20

## Scope

The repository now contains:

- Current v0.9068 production plugin under `src/`.
- Four current-version Node.js function-level harnesses under `tests/harness/`.
- Six binary saved-park fixtures under `tests/fixtures/`.
- Recovered historical real-PARK regression lab under `tests/legacy-park-lab/`: Python parser/auditor, six self-tests, saved test-case settings, baseline and known-defective results park, historical v0.9008 JavaScript planner, Node projection replay, dependency list, and restoration instructions.
- GitHub Actions workflow for the four Node harnesses and historical real-PARK lab.

## Verification performed

1. Fetched and checked all **17 historical lab file Git blob SHA-1 identifiers** against the prepared restoration sources; all matched.
2. Created a separate empty restoration directory populated only with the 17 GitHub-verified file bytes (including the GitHub text writer's trailing-newline normalization). Did not copy the original raw parks or historical plugin into that directory.
3. Ran `python restore_assets.py`: both original parks and the historical v0.9008 plugin were regenerated from versioned gzip/base64 assets and **all three SHA-256 checksums matched**.
4. Ran `python -m unittest discover -v -p test_rwb_regression.py`: **6 tests passed**.
5. Ran `python run_replay.py --baseline Flatland_lake_test.park --plugin river-waterfall-builder.js`: process completed successfully. Its RJTC01 and RJTC02 planner projections are intentionally incomplete/failed; RJTC03 passed.
6. Ran the real-PARK baseline-vs-result audit: overall **FAIL** as expected for the known-defective historical result park (RJTC01 and RJTC02 fail geometry checks; RJTC03 passes).
7. Independently ran the four Node harnesses against the recovered original v0.9068 source: all passed (geometry, straight waterfall, routed waterfall, topology).

## Important limitations

- The clean-directory restoration reproduces the **GitHub-verified file bytes** and historical tests; it was not a network `git clone` because this runtime cannot resolve github.com directly. GitHub file contents and hashes were verified through the connected GitHub integration.
- The Node harnesses were run against the recovered original v0.9068 source before the comment-only cleanup. The checked-in cleaned source is not claimed to have been exercised by that local run. GitHub Actions is configured to run the checked-in current source.
- The historical lab reproduces **v0.9008**, not current v0.9068 park construction. It is a valuable real-PARK invariant and negative-control suite, not an end-to-end OpenRCT2 engine test.
- GitHub Actions workflow was committed; **a successful hosted Actions run has not yet been confirmed**.
- Other historical parks and saved test configurations may exist outside the recovered v2 lab; this report establishes reproducibility of the **archived** suite, not exhaustive recovery of every past experiment.

## Restoration instructions

See [current Node harness instructions](README.md) and [historical real-PARK lab instructions](legacy-park-lab/RESTORE.md). The historical lab's expected negative-control failures must not be mistaken for restoration failures.
