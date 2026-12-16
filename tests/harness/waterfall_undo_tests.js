#!/usr/bin/env node
'use strict';

// Regression tests for Per-Waterfall Undo (v0.9142, RWR-11d).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function extract(start, end) {
    const a = source.indexOf(start);
    const b = source.indexOf(end, a + start.length);
    assert(a >= 0 && b > a, 'Missing slice: ' + start + ' -> ' + end);
    return source.slice(a, b);
}

const helpersSlice =
    extract('function waterfallActionOK(r)', 'function handleMainWindowTabChange(win)') + '\n' +
    extract('function waterfallUndoRecordSurfaceV09142(', 'function waterfallPreviewOpen()') + '\n' +
    extract('function waterfallChurnSubmergeTile(', 'function waterfallWizardBuild(');

function createScenario(opts) {
    const options = opts || {};
    const surfaces = new Map();
    const elements = new Map();
    const actionOrder = [];
    const removedWalls = [];
    const removedTracks = [];
    const demolishedRides = [];
    const logs = [];
    let previewReopened = 0;

    function key(x, y) { return x + ',' + y; }
    function setSurface(x, y, baseHeight, slope, waterHeight, surfaceStyle, edgeStyle) {
        surfaces.set(key(x, y), {
            baseHeight,
            slope: slope || 0,
            waterHeight: waterHeight || 0,
            surfaceStyle: surfaceStyle || 0,
            edgeStyle: edgeStyle || 0
        });
        if (!elements.has(key(x, y))) elements.set(key(x, y), []);
    }

    for (let x = 0; x < 12; x++) {
        for (let y = 0; y < 12; y++) {
            setSurface(x, y, 20, 0, 0, 1, 2);
        }
    }

    // Pre-existing dry hillside & lake tiles
    setSurface(5, 5, 16, 0, 144, 3, 4);
    setSurface(5, 6, 16, 1, 144, 3, 4); // protruding corner (16+2=18===waterBase) for churn submerge test
    setSurface(6, 5, 22, 0, 0, 1, 2);
    setSurface(6, 6, 22, 0, 0, 1, 2);

    // Pre-existing non-waterfall wall and a pre-existing waterfall wall that was skipped (`already++`)
    elements.get(key(6, 5)).push({ type: 'wall', object: 99, baseZ: 176, direction: 1 });
    elements.get(key(6, 6)).push({ type: 'wall', object: 7, baseZ: 144, direction: 0 });

    const rides = {};
    if (options.rideId !== undefined && options.rideId !== null) {
        rides[options.rideId] = { id: options.rideId, type: 24, name: '_waterfall_churn_river_rapids' };
    }
    if (options.otherWaterfallChurnTrack) {
        elements.get(key(2, 2)).push({ type: 'track', ride: options.rideId, trackType: 113 });
    }

    const candidates = [
        {
            upper: { z: 192 },
            lower: { z: 144 },
            geometry: { axis: 'x' },
            tiles: [{ x: 6, y: 5 }, { x: 6, y: 6 }],
            stepPlan: { valid: true, allTiles: [{ x: 6, y: 5 }, { x: 6, y: 6 }], warnings: [] },
            builtTilesV09141: [{ x: 6, y: 5 }, { x: 6, y: 6 }],
            invalidPlanLogged: true,
            undoRecordV09142: null
        },
        {
            upper: { z: 192 },
            lower: { z: 144 },
            geometry: { axis: 'x' },
            tiles: [{ x: 6, y: 5 }, { x: 6, y: 6 }],
            stepPlan: { valid: false, allTiles: [], warnings: ['no dry tiles touch both river water levels | Upper seeds=0'] },
            invalidPlanLogged: true
        }
    ];
    const selections = [
        { steps: 2, poolExtra: 1, naturalizeMode: 'high', churnEnabled: false, state: 'built', churnPending: false },
        { steps: 0, poolExtra: 0, naturalizeMode: 'off', churnEnabled: true, state: 'covered' }
    ];

    const sandbox = {
        waterfallWizardIndex: 0,
        waterfallWizardSelections: selections,
        riverWaterfallCandidates: candidates,
        waterfallWizardStarting: false,
        waterfallWizardBusy: false,
        waterfallBuildBusy: false,
        waterfallWizardBatchActive: false,
        generationInProgress: false,
        waterfallWizardUndoing: false,
        statusText: '',
        riverWorkActive: false,
        objectManager: { getAllObjects: () => [] },
        getSurface: (x, y) => surfaces.get(key(x, y)) || null,
        rwbWJCorner: (b, m, c) => b + ((m & (1 << c)) ? 2 : 0),
        getTileCornerVertexKey: (t, c) => [
            t.x + ',' + t.y, t.x + ',' + (t.y + 1), (t.x + 1) + ',' + (t.y + 1), (t.x + 1) + ',' + t.y
        ][c],
        waterfallPreviewOpen() { previewReopened++; },
        waterfallWizardProgress() {},
        waterfallWizardSetControlsBusy() {},
        riverWorkShow() { sandbox.riverWorkActive = true; },
        riverWorkClose() { sandbox.riverWorkActive = false; },
        refreshWindow() {},
        log: msg => logs.push(msg),
        context: {
            setTimeout(fn) { fn(); },
            executeAction(name, args, cb) {
                actionOrder.push(name);
                if (name === 'trackremove') {
                    const tx = args.x / 32, ty = args.y / 32;
                    const arr = elements.get(key(tx, ty)) || [];
                    const idx = arr.findIndex(e => e.type === 'track' && e.trackType === args.trackType);
                    if (idx >= 0) {
                        arr.splice(idx, 1);
                        removedTracks.push({ tx, ty, z: args.z, direction: args.direction });
                        cb({ error: 0 });
                    } else {
                        cb({ error: 1 });
                    }
                    return;
                }
                if (name === 'ridedemolish') {
                    delete rides[args.ride];
                    demolishedRides.push(args.ride);
                    cb({ error: 0 });
                    return;
                }
                if (name === 'wallremove') {
                    const tx = args.x / 32, ty = args.y / 32;
                    const arr = elements.get(key(tx, ty)) || [];
                    const idx = arr.findIndex(e => e.type === 'wall' && e.baseZ === args.z && e.direction === args.direction);
                    if (idx >= 0) {
                        arr.splice(idx, 1);
                        removedWalls.push({ tx, ty, z: args.z, direction: args.direction });
                        cb({ error: 0 });
                    } else {
                        cb({ error: 1 });
                    }
                    return;
                }
                cb({ error: 0 });
            }
        },
        map: {
            size: { x: 12, y: 12 },
            getRide: id => rides[id] || null,
            getTile(x, y) {
                const es = elements.get(key(x, y));
                if (!es) return null;
                return { numElements: es.length, elements: es, getElement: i => es[i] };
            }
        }
    };

    vm.createContext(sandbox);
    vm.runInContext(helpersSlice, sandbox);

    return {
        sandbox,
        surfaces,
        elements,
        rides,
        candidates,
        selections,
        actionOrder,
        removedWalls,
        removedTracks,
        demolishedRides,
        logs,
        getPreviewReopened: () => previewReopened,
        setSurface
    };
}

// Test 1: First-capture wins & churn submerge records pre-submerge terrain without overwriting earlier waterfall snapshot
{
    const s = createScenario({ rideId: 5 });
    const rec = { surfaces: {}, surfaceList: [], walls: [], churnTracks: [], churnRideId: 5 };

    // Initial waterfall snapshot on 6,5 (base=22, slope=0, water=0, surfaceStyle=1, edgeStyle=2)
    s.sandbox.waterfallUndoRecordSurfaceV09142(rec, 6, 5, 22, 0, 0, 1, 2);
    // Subsequent duplicate snapshot attempt with altered values MUST NOT overwrite
    s.sandbox.waterfallUndoRecordSurfaceV09142(rec, 6, 5, 16, 4, 144, 9, 9);
    assert.equal(rec.surfaceList.length, 1);
    assert.equal(rec.surfaces['6,5'].baseHeight, 22);
    assert.equal(rec.surfaces['6,5'].slope, 0);
    assert.equal(rec.surfaces['6,5'].waterHeight, 0);
    assert.equal(rec.surfaces['6,5'].surfaceStyle, 1);

    // Prepare churn submerge test on wet tile (5,6) (base=16, slope=1, water=144)
    const submerged = s.sandbox.waterfallChurnSubmergeTile(5, 6, 144, rec);
    assert.equal(submerged, true, 'churn submerge succeeds');
    assert.equal(s.surfaces.get('5,6').baseHeight, 16, 'submerge keeps safe flat base');
    assert.equal(s.surfaces.get('5,6').slope, 0, 'submerge flattens slope');
    assert.ok(rec.surfaces['5,6'], 'churn submerge recorded original pre-submerge snapshot');
    assert.equal(rec.surfaces['5,6'].slope, 1, 'recorded original slope before flatten');

    // Dry tile submerge failure must not add polluted snapshot
    const failedSubmerge = s.sandbox.waterfallChurnSubmergeTile(6, 6, 144, rec);
    assert.equal(failedSubmerge, false);
    assert.equal(rec.surfaces['6,6'], undefined, 'failed submerge must not record surface snapshot');
}

// Test 2: Full Undo execution order, wall preservation, ride demolish when last churn track removed, and uncovered downstream candidate
{
    const s = createScenario({ rideId: 5, otherWaterfallChurnTrack: false });
    const rec = { surfaces: {}, surfaceList: [], walls: [], churnTracks: [], churnRideId: 5 };

    // Record pre-build dry waterfall tiles (6,5) and (6,6), then mutate map as if waterfall was built
    s.sandbox.waterfallUndoRecordSurfaceV09142(rec, 6, 5, 22, 0, 0, 1, 2);
    s.sandbox.waterfallUndoRecordSurfaceV09142(rec, 6, 6, 22, 0, 0, 1, 2);
    s.setSurface(6, 5, 14, 0, 160, 7, 8);
    s.setSurface(6, 6, 12, 0, 144, 7, 8);

    // Record churn submerge on (5,6)
    assert.equal(s.sandbox.waterfallChurnSubmergeTile(5, 6, 144, rec), true);

    // Place newly built waterfall wall on (6,5) (distinct from pre-existing wall obj=99 dir=1)
    s.elements.get('6,5').push({ type: 'wall', object: 7, baseZ: 144, direction: 0 });
    rec.walls.push({ tx: 6, ty: 5, x: 192, y: 160, z: 144, direction: 0, object: 7 });

    // Place newly built churn track on (5,6)
    s.elements.get('5,6').push({ type: 'track', ride: 5, trackType: 113 });
    rec.churnTracks.push({ tx: 5, ty: 6, x: 160, y: 192, z: 128, direction: 1, trackType: 113, sequence: 0, rideId: 5 });

    s.candidates[0].undoRecordV09142 = rec;
    s.sandbox.waterfallWizardUndo();

    // Verify strict action order: trackremove -> ridedemolish -> wallremove
    assert.deepEqual(s.actionOrder, ['trackremove', 'ridedemolish', 'wallremove']);
    assert.equal(s.removedTracks.length, 1);
    assert.equal(s.demolishedRides.length, 1);
    assert.equal(s.rides[5], undefined, 'empty churn ride demolished');

    // Newly built wall removed; pre-existing walls preserved
    assert.equal(s.removedWalls.length, 1);
    assert.equal(s.elements.get('6,5').length, 1);
    assert.equal(s.elements.get('6,5')[0].object, 99, 'unrelated pre-existing wall preserved');
    assert.equal(s.elements.get('6,6').length, 1);
    assert.equal(s.elements.get('6,6')[0].object, 7, 'skipped already-present waterfall wall preserved');

    // Surfaces restored (including style & churn-submerged neighbor)
    assert.deepEqual(s.surfaces.get('6,5'), { baseHeight: 22, slope: 0, waterHeight: 0, surfaceStyle: 1, edgeStyle: 2 });
    assert.deepEqual(s.surfaces.get('6,6'), { baseHeight: 22, slope: 0, waterHeight: 0, surfaceStyle: 1, edgeStyle: 2 });
    assert.deepEqual(s.surfaces.get('5,6'), { baseHeight: 16, slope: 1, waterHeight: 144, surfaceStyle: 3, edgeStyle: 4 });

    // Candidate 0 reset to pending with preserved settings, Candidate 1 uncovered back to pending
    assert.equal(s.selections[0].state, 'pending');
    assert.equal(s.selections[0].steps, 2, 'drops choice preserved for tweak/rebuild');
    assert.equal(s.selections[0].poolExtra, 1, 'pool width preserved for tweak/rebuild');
    assert.equal(s.selections[0].naturalizeMode, 'high', 'naturalize choice preserved for tweak/rebuild');
    assert.equal(s.selections[0].churnEnabled, false, 'churn choice preserved for tweak/rebuild');
    assert.equal(s.candidates[0].builtTilesV09141, null);
    assert.equal(s.candidates[0].undoRecordV09142, null);
    assert.equal(s.candidates[0].stepPlan, null);
    assert.equal(s.candidates[0].invalidPlanLogged, false);
    assert.equal(s.selections[1].state, 'pending', 'previously covered waterfall uncovered');
    assert.equal(s.sandbox.waterfallWizardIndex, 0, 'wizard remains on undone waterfall');
    assert.equal(s.sandbox.waterfallWizardBusy, false);
    assert.equal(s.sandbox.waterfallBuildBusy, false);
    assert.equal(s.sandbox.waterfallWizardUndoing, false);
    assert.equal(s.getPreviewReopened(), 1);
    assert.ok(s.logs.some(l => l.includes('WATERFALL 1 UNDONE:')));
}

// Test 3: Churn ride MUST NOT be demolished if another waterfall still has churn tracks on the map
{
    const s = createScenario({ rideId: 5, otherWaterfallChurnTrack: true });
    const rec = {
        surfaces: {},
        surfaceList: [],
        walls: [],
        churnTracks: [{ tx: 5, ty: 6, x: 160, y: 192, z: 128, direction: 1, trackType: 113, sequence: 0, rideId: 5 }],
        churnRideId: 5
    };
    s.elements.get('5,6').push({ type: 'track', ride: 5, trackType: 113 });
    s.candidates[0].undoRecordV09142 = rec;
    s.sandbox.waterfallWizardUndo();

    assert.deepEqual(s.actionOrder, ['trackremove'], 'ridedemolish skipped while another waterfall owns churn tracks');
    assert.ok(s.rides[5], 'shared churn ride kept alive');
    assert.equal(s.elements.get('2,2').length, 1, 'other waterfall churn track untouched');
}

// Test 4: Guards block undo when churnPending or not built or missing record
{
    const s = createScenario({ rideId: 5 });
    s.candidates[0].undoRecordV09142 = { surfaces: {}, surfaceList: [], walls: [], churnTracks: [], churnRideId: null };
    s.selections[0].churnPending = true;
    assert.equal(s.sandbox.waterfallUndoCanUndoV09142(0), false);
    s.sandbox.waterfallWizardUndo();
    assert.equal(s.getPreviewReopened(), 0, 'blocked while churnPending');

    s.selections[0].churnPending = false;
    s.selections[0].state = 'pending';
    assert.equal(s.sandbox.waterfallUndoCanUndoV09142(0), false);
    s.sandbox.waterfallWizardUndo();
    assert.equal(s.getPreviewReopened(), 0, 'blocked when pending');

    s.selections[0].state = 'built';
    s.candidates[0].undoRecordV09142 = null;
    assert.equal(s.sandbox.waterfallUndoCanUndoV09142(0), false);
    s.sandbox.waterfallWizardUndo();
    assert.equal(s.getPreviewReopened(), 0, 'blocked when undoRecord missing');
}

// Test 5: waterfallChurnAtBase respects per-waterfall churnEnabledOverride even when global default differs
{
    const s = createScenario({ rideId: 5 });
    s.sandbox.waterfallChurnEnabled = true;
    let res1 = null;
    s.sandbox.waterfallChurnAtBase({ stages: [] }, {}, r => { res1 = r; }, null, false);
    assert.equal(res1, 'disabled', 'per-waterfall churnEnabled=false must override global churnEnabled=true');

    s.sandbox.waterfallChurnEnabled = false;
    let res2 = null;
    s.sandbox.waterfallChurnAtBase({ stages: [] }, {}, r => { res2 = r; }, null, true);
    assert.equal(res2, 'no falling faces', 'per-waterfall churnEnabled=true must override global churnEnabled=false');
}

console.log('PASS: waterfall_undo_tests');
