// Offline regression tests for Waterfall Settings "Naturalize" (Off / Low / High) (Issue #70 / v0.9136):
// - Off retains exact straight waterfall plans
// - Low (max 1 tile) and High (up to 2 tiles) randomly indent/protrude interior waterfall tiles
//   while anchoring both outer ends and wrapping 90-degree side-drop walls cleanly
// - Multi-step waterfalls naturalize each drop step independently with non-empty pools and 0 stage jumps
// - 2-tile-wide waterfalls adjust 1 tile ONLY if it does not protrude past the adjacent ground slope
// - Tight 1-row slopes and 1-tile-wide rivers gracefully fall back to straight (never block the build)
// - Works on Riverwalk style as well (user choice) and persists via Auto-save / Save Now
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

function buildSandbox(W, H, initCell, sharedStore) {
    const store = sharedStore || {};
    const cells = new Array(W * H);
    const tileExtras = new Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = initCell(x, y);
            cells[y * W + x] = {
                type: 'surface',
                baseHeight: c.b,
                baseZ: c.b * 8,
                slope: c.s || 0,
                waterHeight: c.w || 0,
                surfaceStyle: 0,
                edgeStyle: 0,
                ownership: 32,
                hasOwnership: true
            };
            tileExtras[y * W + x] = [];
        }
    }
    const logs = [];
    const wallsPlaced = [];
    let wfWin = null;
    const map = {
        size: { x: W, y: H },
        rides: [],
        getTile(x, y) {
            if (x < 0 || y < 0 || x >= W || y >= H) return null;
            const elems = [cells[y * W + x]].concat(tileExtras[y * W + x]);
            return {
                numElements: elems.length,
                elements: elems,
                getElement(i) { return this.elements[i]; }
            };
        },
        getAllEntitiesOnTile() { return []; }
    };
    const sandbox = {
        map,
        network: { mode: 'none' },
        cheats: { disableClearanceChecks: true, disableSupportLimits: true, allowSpecialColourSchemes: true },
        park: { cash: 100000 },
        context: {
            setTimeout(f) { f(); return 1; },
            clearTimeout() {},
            setInterval() { return 1; },
            clearInterval() {},
            getRandom() { return 0.5; },
            sharedStorage: {
                get(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : undefined; },
                set(k, v) { store[k] = v; }
            },
            queryAction(n, a, cb) { if (cb) cb({ error: 0 }); },
            executeAction(action, args, cb) {
                if (action === 'landsetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) { c.baseHeight = args.height; c.baseZ = args.height * 8; c.slope = args.style; }
                } else if (action === 'watersetheight') {
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    const c = (tx >= 0 && ty >= 0 && tx < W && ty < H) ? cells[ty * W + tx] : null;
                    if (c) { c.waterHeight = args.height * 8; }
                } else if (action === 'wallplace') {
                    wallsPlaced.push(args);
                    const tx = Math.floor(args.x / 32), ty = Math.floor(args.y / 32);
                    if (tx >= 0 && ty >= 0 && tx < W && ty < H) {
                        tileExtras[ty * W + tx].push({
                            type: 'wall',
                            object: args.object,
                            baseZ: args.z || 0,
                            baseHeight: Math.floor((args.z || 0) / 8),
                            direction: args.edge
                        });
                    }
                }
                if (cb) cb({ error: 0 });
            }
        },
        ui: {
            tileSelection: { range: null, tiles: [] },
            tool: null,
            getWindow() { return null; },
            openWindow(cfg) {
                if (cfg.classification && cfg.classification.indexOf('waterfall') >= 0) wfWin = cfg;
                return { close() {}, bringToFront() {}, findWidget() { return null; } };
            },
            showError(t, m) { logs.push('SHOW_ERROR: ' + m); },
            registerMenuItem() {}
        },
        objectManager: {
            getAllObjects(kind) {
                if (kind === 'wall') return [
                    { index: 0, identifier: 'fidwell.v1.scenery_wall.wallwf32', name: 'Waterfall', baseImageId: 60001 }
                ];
                if (kind === 'terrain_edge') return [
                    { index: 0, identifier: 'rct2.terrain_edge.rock', name: 'Rock' },
                    { index: 2, identifier: 'rct1.terrain_edge.brick', name: 'Brick' }
                ];
                if (kind === 'footpath_surface') return [
                    { index: 0, identifier: 'rct2.footpath_surface.tarmac', name: 'Tarmac', flags: 0, baseImageId: 3001 }
                ];
                if (kind === 'footpath_railings') return [
                    { index: 0, identifier: 'rct2.footpath_railings.concrete', name: 'Concrete' }
                ];
                return [];
            }
        },
        registerPlugin() {},
        console: { log(...a) { logs.push(a.join(' ')); } }
    };
    const ctx = vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(ctx, { timeout: 25000 });
    return { ctx, cells, logs, wallsPlaced, store, getWfWin: () => wfWin };
}

function makeGentleHill(upperEndX, slopeLen, dropPerTile) {
    const lowBase = 14;
    const highBase = lowBase + slopeLen * dropPerTile;
    return (x) => {
        if (x <= upperEndX) return { b: highBase, s: 0 };
        const d = x - upperEndX;
        if (d <= slopeLen) return { b: highBase - d * dropPerTile, s: 12 };
        return { b: lowBase, s: 0 };
    };
}

function buildRiverWithHill(W, H, hillFn, opts) {
    const h = buildSandbox(W, H, hillFn);
    const pts = [];
    for (let x = opts.x0 || 8; x <= (opts.x1 || W - 10); x++) pts.push({ x, y: opts.y || 22 });
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = opts.width;
    h.ctx.riverDepth = opts.depth || 3;
    h.ctx.waterLevel = opts.waterLevel || 2;
    h.ctx.landscapingWidth = opts.edge || 0;
    h.ctx.generateWater = true;
    h.ctx.waterfallChurnEnabled = false;
    h.ctx.selectBankType(opts.bank || 'gentle_slope');
    h.ctx.setWaterfallNaturalizeMode(opts.naturalize);
    h.ctx.riverBuildWithFeedback();
    return h;
}

// 1. Off vs Low vs High on a 5-tile-wide gentle-slope hill waterfall:
//    - Off produces straight non-naturalized plan
//    - Low shifts interior columns by at most 1 tile, keeps outer ends anchored, wraps 90-degree walls
//    - High shifts interior columns by up to 2 tiles (including at least one +/-2 shift), keeps outer ends anchored
{
    const hill = makeGentleHill(20, 6, 2); // x<=20 b=26, x=21..26 sloped down to b=14, x>=27 b=14
    const hOff = buildRiverWithHill(55, 45, hill, { width: 5, naturalize: 'off' });
    assert.equal(hOff.ctx.riverWaterfallCandidates.length, 1);
    hOff.ctx.waterfallWizardSelections[0].steps = 1;
    const planOff = JSON.parse(JSON.stringify(hOff.ctx.waterfallWizardPlan()));
    assert.equal(planOff.valid, true);
    assert.equal(planOff.steps, 1);
    assert.equal(!!planOff.naturalized, false, 'Off must keep standard straight waterfall plan');
    const straightXs = new Set(planOff.dropTiles.map(t => t.x));
    assert.equal(straightXs.size, 1, 'Off single-drop must place all drop tiles in a single straight column');
    const baseDropX = [...straightXs][0];
    const dropYs = planOff.dropTiles.map(t => t.y).sort((a, b) => a - b);
    const minY = dropYs[0], maxY = dropYs[dropYs.length - 1];

    // Low mode
    const hLow = buildRiverWithHill(55, 45, hill, { width: 5, naturalize: 'low' });
    hLow.ctx.waterfallWizardSelections[0].steps = 1;
    hLow.ctx.waterfallWizardSelections[0].naturalizeSeed = 424242;
    const planLow = JSON.parse(JSON.stringify(hLow.ctx.waterfallWizardPlan()));
    assert.equal(planLow.valid, true, 'Low naturalize plan must be valid');
    assert.equal(planLow.naturalized, true, 'Low must naturalize wide waterfall');
    const lowByY = new Map();
    for (const t of planLow.dropTiles) {
        if (t.edges.includes(0)) lowByY.set(t.y, t.x); // front edge facing -x (upper river)
    }
    assert.equal(lowByY.get(minY), baseDropX, 'Low: north outer end must stay anchored');
    assert.equal(lowByY.get(maxY), baseDropX, 'Low: south outer end must stay anchored');
    let lowMaxAbs = 0, lowMoved = 0;
    for (const [y, x] of lowByY.entries()) {
        const diff = Math.abs(x - baseDropX);
        if (diff > lowMaxAbs) lowMaxAbs = diff;
        if (diff > 0) lowMoved++;
        assert(diff <= 1, `Low must never shift a column by more than 1 tile (y=${y}, diff=${diff})`);
    }
    assert(lowMoved >= 1 && lowMoved <= 3, `Low on 5-bed (9-wet) waterfall must place 1 cohesive 1-3 tile group (got ${lowMoved})`);
    assert(planLow.dropTiles.some(t => t.edges.includes(1) || t.edges.includes(3)),
        'Naturalized drop must include perpendicular 90-degree side-drop wall edges');

    // Execute full build on Low and confirm 0 errors + both front & side waterfall walls placed!
    hLow.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hLow.ctx.waterfallWizardSelections))[0].state, 'built', 'Low naturalized waterfall must build cleanly');
    const lowWallEdges = new Set(hLow.wallsPlaced.map(w => w.edge));
    assert(lowWallEdges.has(0) && (lowWallEdges.has(1) || lowWallEdges.has(3)),
        'Built Low waterfall must place both front (edge 0) and 90-degree side (edge 1/3) walls');

    // High mode
    const hHigh = buildRiverWithHill(55, 45, hill, { width: 5, naturalize: 'high' });
    hHigh.ctx.waterfallWizardSelections[0].steps = 1;
    hHigh.ctx.waterfallWizardSelections[0].naturalizeSeed = 987654;
    const planHigh = JSON.parse(JSON.stringify(hHigh.ctx.waterfallWizardPlan()));
    assert.equal(planHigh.valid, true, 'High naturalize plan must be valid');
    assert.equal(planHigh.naturalized, true, 'High must naturalize wide waterfall');
    const highByY = new Map();
    for (const t of planHigh.dropTiles) {
        if (t.edges.includes(0)) highByY.set(t.y, t.x);
    }
    assert.equal(highByY.get(minY), baseDropX, 'High: north outer end must stay anchored');
    assert.equal(highByY.get(maxY), baseDropX, 'High: south outer end must stay anchored');
    let highMaxAbs = 0, highMoved = 0;
    for (const [, x] of highByY.entries()) {
        const diff = Math.abs(x - baseDropX);
        if (diff > highMaxAbs) highMaxAbs = diff;
        if (diff > 0) highMoved++;
        assert(diff <= 2, `High must never shift a column by more than 2 tiles (diff=${diff})`);
    }
    assert.equal(highMaxAbs, 2, 'High should use a 2-tile offset when hillside room allows');
    assert(highMoved >= 1 && highMoved <= 3, `High on 5-bed (9-wet) waterfall must stay restrained (1-3 moved tiles in 1 cohesive group, got ${highMoved})`);

    // Verify across multiple seeds (on unbuilt hOff switched to Low) that contiguous group sizes of 1, 2, and 3
    // all occur naturally and that every shifted group has uniform depth across its contiguous tiles.
    hOff.ctx.setWaterfallNaturalizeMode('low');
    const seenGroupSizes = new Set();
    for (let seed = 101; seed <= 140; seed++) {
        hOff.ctx.waterfallWizardSelections[0].naturalizeSeed = seed;
        const pSeed = JSON.parse(JSON.stringify(hOff.ctx.waterfallWizardPlan()));
        const byY = new Map();
        for (const t of pSeed.dropTiles) if (t.edges.includes(0)) byY.set(t.y, t.x - baseDropX);
        let runLen = 0, runVal = 0;
        for (let y = minY; y <= maxY; y++) {
            const d = byY.get(y) || 0;
            if (d !== 0) {
                if (runLen === 0) { runVal = d; runLen = 1; }
                else { assert.equal(d, runVal, `Contiguous group must share uniform depth (seed=${seed})`); runLen++; }
            } else if (runLen > 0) {
                assert(runLen >= 1 && runLen <= 3, `Group size must be 1..3 (got ${runLen})`);
                seenGroupSizes.add(runLen);
                runLen = 0; runVal = 0;
            }
        }
    }
    assert(seenGroupSizes.has(1) && seenGroupSizes.has(2) && seenGroupSizes.has(3),
        `Wide waterfall must produce groups of 1, 2, and 3 across seeds (saw: ${[...seenGroupSizes].join(',')})`);
    hHigh.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hHigh.ctx.waterfallWizardSelections))[0].state, 'built', 'High naturalized waterfall must build cleanly');
}

// 2. Multi-step waterfall (2 drops down a tall hill): each step gets its own independent organic lip,
//    maintains a non-empty intermediate pool, 0 stage jumps, and builds cleanly!
{
    const tallHill = makeGentleHill(18, 9, 2); // 9-tile slope, 18 base units high
    const hMulti = buildRiverWithHill(60, 45, tallHill, { width: 5, naturalize: 'high' });
    hMulti.ctx.waterfallWizardSelections[0].naturalizeSeed = 515151;
    hMulti.ctx.waterfallWizardSelections[0].steps = 2;
    const planMulti = JSON.parse(JSON.stringify(hMulti.ctx.waterfallWizardPlan()));
    assert.equal(planMulti.valid, true, 'Multi-step High naturalized plan must be valid');
    assert.equal(planMulti.steps, 2);
    assert.equal(planMulti.naturalized, true);
    const dropStages = planMulti.stages.filter(s => s.type === 'drop');
    const poolStages = planMulti.stages.filter(s => s.type === 'pool');
    assert.equal(dropStages.length, 2, 'Must produce 2 drop stages');
    assert.equal(poolStages.length, 1 && poolStages[0].tiles.length > 0 ? 1 : 0, 'Intermediate pool must remain non-empty');
    for (const ds of dropStages) {
        const xs = new Set(ds.tiles.filter(t => t.edges.includes(0)).map(t => t.x));
        assert(xs.size >= 2, `Drop step ${ds.index} must have its own non-straight organic lip`);
    }
    hMulti.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hMulti.ctx.waterfallWizardSelections))[0].state, 'built', 'Multi-step naturalized waterfall must build cleanly');
}

// 3. 2-tile-wide waterfall:
//    - 3a: On a Riverwalk hill where row 1 flank slope holds upperWaterZ (edgeMinZ=144 >= 144),
//          exactly ONE of the two columns adjusts by +1 while the other stays anchored (0 exposed water edges!).
//    - 3b: On a 2-tile-wide waterfall where protruding would hang past a steep/low flank slope (edgeMinZ < upperWaterZ),
//          protrusion is blocked and the build STILL succeeds without blocking!
{
    // 3a: Riverwalk hill x<=24 b=20 (upperWaterZ=144), x=25 b=18 s=12 (corners [20,20,18,18] -> edgeMinZ=144 >= 144!),
    //     x=26 b=16 s=12 (edgeMinZ=128 < 144 -> +2 MUST be blocked!), x=27 b=14 s=12, x>=28 b=14.
    const hTwoOk = buildRiverWithHill(60, 40, (x) => {
        if (x <= 24) return { b: 20, s: 0 };
        if (x === 25) return { b: 18, s: 12 };
        if (x === 26) return { b: 16, s: 12 };
        if (x === 27) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    }, { width: 2, y: 20, bank: 'riverwalk', naturalize: 'high' });
    hTwoOk.ctx.waterfallWizardSelections[0].naturalizeSeed = 7777;
    const planTwoOk = JSON.parse(JSON.stringify(hTwoOk.ctx.waterfallWizardPlan()));
    assert.equal(planTwoOk.valid, true, '2-tile-wide Riverwalk waterfall must be valid');
    assert.equal(planTwoOk.naturalized, true, '2-tile-wide waterfall with bank-contained row 1 must adjust 1 tile');
    const frontTwo = planTwoOk.dropTiles.filter(t => t.edges.includes(0));
    assert.equal(frontTwo.length, 2, 'Both columns must have front drop faces');
    const xsTwo = frontTwo.map(t => t.x).sort((a, b) => a - b);
    assert.deepEqual(xsTwo, [25, 26], 'Exactly 1 tile adjusts +1 (to x=26) while other stays at x=25; +2 blocked by lower flank slope at x=26');
    hTwoOk.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hTwoOk.ctx.waterfallWizardSelections))[0].state, 'built', '2-tile-wide naturalized waterfall must build cleanly');

    // 3b: Flank ground outside the 2-tile canal drops below upperWaterZ (144) right at row 1 (x=25 flank b=16 s=12 -> edgeMinZ=128 < 144):
    //     Straight plan picks dropRow=1 (x=25, lowest exposure); indenting back is impossible (upper river),
    //     and protruding forward would expose water past the ground slope -> MUST stay straight and NEVER block build!
    const hTwoBlocked = buildRiverWithHill(60, 40, (x, y) => {
        if (x <= 24) return { b: 20, s: 0 };
        if (x === 25 && (y < 20 || y > 21)) return { b: 16, s: 12 }; // edgeMinZ = 128 < 144!
        if (x >= 26 && x <= 27 && (y < 20 || y > 21)) return { b: 14, s: 0 }; // edgeMinZ = 112 < 144!
        if (x === 25) return { b: 18, s: 12 };
        if (x === 26) return { b: 16, s: 12 };
        if (x === 27) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    }, { width: 2, y: 20, bank: 'riverwalk', naturalize: 'high' });
    const planTwoBlocked = JSON.parse(JSON.stringify(hTwoBlocked.ctx.waterfallWizardPlan()));
    assert.equal(planTwoBlocked.valid, true, 'Flank-blocked 2-tile waterfall must NEVER block the build');
    assert.equal(!!planTwoBlocked.naturalized, false, 'Must refuse to protrude past lower flank ground slope');
}

// 4. Tight 1-row hill and 1-tile-wide stream on High: never block the build!
{
    const hTight = buildRiverWithHill(50, 40, (x) => {
        if (x <= 24) return { b: 16, s: 0 };
        if (x === 25) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    }, { width: 4, y: 20, bank: 'riverwalk', naturalize: 'high' });
    const pTight = JSON.parse(JSON.stringify(hTight.ctx.waterfallWizardPlan()));
    assert.equal(pTight.valid, true, '1-row tight hill must never be blocked by High naturalize');
    assert.equal(!!pTight.naturalized, false, '1-row tight hill gracefully stays straight');

    const hNarrow1 = buildRiverWithHill(55, 40, (x) => {
        if (x <= 24) return { b: 20, s: 0 };
        if (x === 25) return { b: 18, s: 12 };
        if (x === 26) return { b: 16, s: 12 };
        if (x === 27) return { b: 14, s: 12 };
        return { b: 14, s: 0 };
    }, { width: 1, y: 20, bank: 'riverwalk', naturalize: 'high' });
    const pNarrow1 = JSON.parse(JSON.stringify(hNarrow1.ctx.waterfallWizardPlan()));
    assert.equal(pNarrow1.valid, true, '1-tile-wide stream must never be blocked by High naturalize');
    assert.equal(!!pNarrow1.naturalized, false, '1-tile-wide stream gracefully stays straight');
}

// 5. Persistence round-trip (Auto-save / Save Now -> loadUserSettings)
{
    const sharedStore = {};
    const h1 = buildSandbox(20, 20, () => ({ b: 14 }), sharedStore);
    h1.ctx.setWaterfallNaturalizeMode('high');
    assert.equal(h1.ctx.waterfallNaturalizeMode, 'high');
    const h2 = buildSandbox(20, 20, () => ({ b: 14 }), sharedStore);
    h2.ctx.loadUserSettings();
    assert.equal(h2.ctx.waterfallNaturalizeMode, 'high', 'loadUserSettings must restore saved waterfallNaturalizeMode');
}

// 6. Bent upper Riverwalk elbow right at hill crest (Issue #73 / Fidwell_test_05 geometry):
//    Upper canal jogs sideways at crest (wider upper opening than the 4-tile hillside channel).
//    Outer Drop 1 overhang tiles facing dry hillside MUST be trimmed cleanly on BOTH Off and Low!
for (const natMode of ['off', 'low']) {
    const hillElbow = makeGentleHill(20, 8, 2);
    const hElbow = buildSandbox(60, 45, hillElbow);
    const elbowPts = [];
    for (let x = 10; x <= 20; x++) elbowPts.push({ x, y: 24 });
    for (let y = 24; y >= 20; y--) elbowPts.push({ x: 20, y });
    for (let x = 21; x <= 42; x++) elbowPts.push({ x, y: 20 });
    hElbow.ctx.riverPoints = elbowPts;
    hElbow.ctx.riverStrokeStarts = [0];
    hElbow.ctx.riverWidth = 4;
    hElbow.ctx.riverDepth = 3;
    hElbow.ctx.waterLevel = 2;
    hElbow.ctx.landscapingWidth = 2;
    hElbow.ctx.generateWater = true;
    hElbow.ctx.waterfallChurnEnabled = false;
    hElbow.ctx.selectBankType('riverwalk');
    hElbow.ctx.setRiverwalkStraightenMode('medium');
    hElbow.ctx.setWaterfallNaturalizeMode(natMode);
    hElbow.ctx.riverBuildWithFeedback();

    assert.equal(hElbow.ctx.riverWaterfallCandidates.length, 1, `${natMode}: expected 1 waterfall candidate`);
    const pElbow = JSON.parse(JSON.stringify(hElbow.ctx.waterfallWizardPlan()));
    assert.equal(pElbow.valid, true, `${natMode}: bent-elbow waterfall plan must be valid`);
    // Every tile in Drop 1 (x=21) must sit within the 4-tile hillside channel y=19..22 (never overhanging into y>=23 dry hillside!)
    const drop1 = pElbow.stages.find(s => s.type === 'drop' && s.index === 1);
    assert(drop1 && drop1.tiles.length >= 4, `${natMode}: Drop 1 must exist`);
    for (const t of drop1.tiles) {
        assert(t.y >= 19 && t.y <= 22,
            `${natMode}: Drop 1 tile (${t.x},${t.y}) must not overhang sideways into dry hillside outside y=19..22`);
    }
    hElbow.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hElbow.ctx.waterfallWizardSelections))[0].state, 'built',
        `${natMode}: bent-elbow waterfall must build cleanly`);
    // Dry hillside at (21,23) and (21,24) must remain untouched dry ground (no dead-end waterfall notch!)
    assert.equal(hElbow.cells[23 * 60 + 21].waterHeight, 0, `${natMode}: dry hillside (21,23) must stay dry`);
    assert.equal(hElbow.cells[24 * 60 + 21].waterHeight, 0, `${natMode}: dry hillside (21,24) must stay dry`);
}

// 7. Diagonal multi-step hillside waterfall curving into an angled lower river (v0.9137 regression guard):
//    Lateral shift down a multi-step slope must NEVER cascade backward to squeeze drops into a 1-tile canyon.
for (const natMode of ['off', 'low']) {
    const diagHill = makeGentleHill(20, 12, 2); // 12-row slope x=21..32 dropping from b=38 to b=14
    const hDiag = buildSandbox(70, 55, diagHill);
    const diagPts = [];
    for (let x = 8; x <= 20; x++) diagPts.push({ x, y: 22 });
    // Diagonal descent across the 12-tile hillside, then continue diagonally into the lower valley
    for (let i = 1; i <= 18; i++) {
        diagPts.push({ x: 20 + i, y: 22 + Math.round(i * 0.45) });
    }
    for (let x = 39; x <= 58; x++) diagPts.push({ x, y: 30 });
    hDiag.ctx.riverPoints = diagPts;
    hDiag.ctx.riverStrokeStarts = [0];
    hDiag.ctx.riverWidth = 2; // Natural (Plain) width=2 -> ~6-tile wet channel
    hDiag.ctx.riverDepth = 3;
    hDiag.ctx.waterLevel = 2;
    hDiag.ctx.landscapingWidth = 0;
    hDiag.ctx.generateWater = true;
    hDiag.ctx.waterfallChurnEnabled = false;
    hDiag.ctx.selectBankType('natural');
    hDiag.ctx.setWaterfallNaturalizeMode(natMode);
    hDiag.ctx.riverBuildWithFeedback();

    assert.equal(hDiag.ctx.riverWaterfallCandidates.length, 1, `${natMode}: expected 1 diagonal waterfall candidate`);
    const pDiag = JSON.parse(JSON.stringify(hDiag.ctx.waterfallWizardPlan()));
    assert.equal(pDiag.valid, true, `${natMode}: diagonal waterfall plan must be valid`);
    assert(pDiag.steps >= 3, `${natMode}: expected >= 3 stepped drops on 12-tile diagonal hill (got ${pDiag.steps})`);
    const diagDrops = pDiag.stages.filter(s => s.type === 'drop');
    assert(diagDrops[0].tiles.length >= 4, `${natMode}: upper drop must keep wide opening (got ${diagDrops[0].tiles.length})`);
    for (const ds of diagDrops) {
        assert(ds.tiles.length >= 2,
            `${natMode}: Drop ${ds.index} must not collapse to 1 tile wide on diagonal hill (got ${ds.tiles.length})`);
    }
    assert(pDiag.allTiles.length >= 35,
        `${natMode}: diagonal waterfall footprint must remain full width (got ${pDiag.allTiles.length} tiles)`);
    hDiag.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hDiag.ctx.waterfallWizardSelections))[0].state, 'built',
        `${natMode}: diagonal multi-step waterfall must build cleanly`);
}

// 8. Multi-step waterfall whose intermediate pool widens beside an angled lower river:
//    Zero planned pool/drop tiles may sit directly 4-adjacent to lower existing water without a drop wall.
for (const natMode of ['off', 'low']) {
    const turnHill = makeGentleHill(20, 9, 2); // 9-row slope x=21..29 dropping from b=32 to b=14
    const hCliff = buildSandbox(65, 55, turnHill);
    const turnPts = [];
    for (let x = 8; x <= 28; x++) turnPts.push({ x, y: 22 });
    // Bend sideways across the foot of the slope so lower-river water wraps beside the final pool row
    for (let y = 23; y <= 40; y++) turnPts.push({ x: Math.min(35, 28 + Math.floor((y - 22) / 2)), y });
    hCliff.ctx.riverPoints = turnPts;
    hCliff.ctx.riverStrokeStarts = [0];
    hCliff.ctx.riverWidth = 2;
    hCliff.ctx.riverDepth = 3;
    hCliff.ctx.waterLevel = 2;
    hCliff.ctx.landscapingWidth = 0;
    hCliff.ctx.generateWater = true;
    hCliff.ctx.waterfallChurnEnabled = false;
    hCliff.ctx.selectBankType('natural');
    hCliff.ctx.setWaterfallNaturalizeMode(natMode);
    hCliff.ctx.riverBuildWithFeedback();

    assert(hCliff.ctx.riverWaterfallCandidates.length >= 1, `${natMode}: expected waterfall candidate`);
    const pCliff = JSON.parse(JSON.stringify(hCliff.ctx.waterfallWizardPlan()));
    assert.equal(pCliff.valid, true, `${natMode}: turn-at-foot waterfall plan must be valid`);
    const dirs4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const row of pCliff.rows) {
        const rz = row.type === 'drop' ? row.toZ : row.waterZ;
        for (const t of row.tiles) {
            for (const [dx, dy] of dirs4) {
                const nsf = hCliff.cells[(t.y + dy) * 65 + (t.x + dx)];
                if (nsf && nsf.waterHeight > 0) {
                    assert(nsf.waterHeight >= rz,
                        `${natMode}: ${row.type} tile (${t.x},${t.y}) z=${rz} must not abut lower existing water (${t.x + dx},${t.y + dy}) z=${nsf.waterHeight}`);
                }
            }
        }
    }
    hCliff.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(hCliff.ctx.waterfallWizardSelections))[0].state, 'built',
        `${natMode}: turn-at-foot waterfall must build cleanly`);
}

// 9. Widening multi-step waterfall with Naturalize across 20 seeds (Low and High):
//    Indenting an interior column beside a widening pool outer tile MUST NOT strand a disconnected 1x1 pool island!
{
    const wideHill = makeGentleHill(20, 9, 2); // 9-row slope x=21..29 dropping from b=32 to b=14
    const widePts = [];
    for (let x = 8; x <= 20; x++) widePts.push({ x, y: 22 });
    for (let i = 1; i <= 12; i++) widePts.push({ x: 20 + i, y: 22 + Math.floor(i / 4) });
    for (let x = 33; x <= 55; x++) widePts.push({ x, y: 25 });
    for (const natMode of ['low', 'high']) {
        const hWide = buildSandbox(65, 55, wideHill);
        hWide.ctx.riverPoints = widePts;
        hWide.ctx.riverStrokeStarts = [0];
        hWide.ctx.riverWidth = 2;
        hWide.ctx.riverDepth = 3;
        hWide.ctx.waterLevel = 2;
        hWide.ctx.landscapingWidth = 0;
        hWide.ctx.generateWater = true;
        hWide.ctx.waterfallChurnEnabled = false;
        hWide.ctx.selectBankType('natural');
        hWide.ctx.setWaterfallNaturalizeMode(natMode);
        hWide.ctx.riverBuildWithFeedback();
        assert(hWide.ctx.riverWaterfallCandidates.length >= 1, `${natMode}: expected widening candidate`);
        let natSeen = 0;
        for (let seed = 1; seed <= 20; seed++) {
            hWide.ctx.waterfallWizardSelections[0].naturalizeSeed = seed * 1009;
            const pWide = JSON.parse(JSON.stringify(hWide.ctx.waterfallWizardPlan()));
            assert.equal(pWide.valid, true, `${natMode} seed=${seed}: widening plan must remain valid`);
            if (pWide.naturalized) natSeen++;
            for (const st of pWide.stages) {
                if (st.type !== 'pool') continue;
                const stageCells = {};
                st.tiles.forEach(t => { stageCells[t.x + ',' + t.y] = t; });
                const upDrop = pWide.stages.find(s => s.type === 'drop' && s.index === st.index);
                if (upDrop) upDrop.tiles.forEach(t => { stageCells[t.x + ',' + t.y] = t; });
                const vis = {}, comps = [];
                for (const k of Object.keys(stageCells)) {
                    if (vis[k]) continue;
                    const q = [k]; vis[k] = true;
                    for (let qi = 0; qi < q.length; qi++) {
                        const pt = stageCells[q[qi]];
                        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                            const nk = (pt.x + dx) + ',' + (pt.y + dy);
                            if (stageCells[nk] && !vis[nk]) { vis[nk] = true; q.push(nk); }
                        }
                    }
                    comps.push(q);
                }
                assert.equal(comps.length, 1,
                    `${natMode} seed=${seed} stage=${st.index}: pool stage must stay a single 4-connected body (got ${comps.length} parts)`);
            }
        }
        assert(natSeen > 0, `${natMode}: connectivity filter must still allow valid naturalizations (saw ${natSeen})`);
        hWide.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
        assert.equal(JSON.parse(JSON.stringify(hWide.ctx.waterfallWizardSelections))[0].state, 'built',
            `${natMode}: widening naturalized waterfall must build cleanly`);
    }
}

// 10. Per-waterfall Naturalize & Pool width overrides work independently without changing global defaults or other candidates
{
    const hill = makeGentleHill(15, 7, 2);
    const pts = [];
    for (let x = 5; x <= 38; x++) pts.push({ x, y: 20 });
    const h = buildSandbox(50, 42, hill);
    h.ctx.riverPoints = pts;
    h.ctx.riverStrokeStarts = [0];
    h.ctx.riverWidth = 4;
    h.ctx.riverDepth = 3;
    h.ctx.waterLevel = 2;
    h.ctx.landscapingWidth = 0;
    h.ctx.generateWater = true;
    h.ctx.waterfallChurnEnabled = false;
    h.ctx.selectBankType('natural');
    h.ctx.setWaterfallNaturalizeMode('off');
    h.ctx.setWaterfallDefaultPoolExtra(1);
    h.ctx.riverBuildWithFeedback();
    assert(h.ctx.riverWaterfallCandidates.length >= 1, 'Expected candidate for per-waterfall settings check');

    const sel0 = JSON.parse(JSON.stringify(h.ctx.waterfallWizardSelections[0]));
    assert.equal(sel0.poolExtra, 1, 'Candidate inherits default Pool width from main page');
    assert.equal(sel0.naturalizeMode, 'off', 'Candidate inherits default Naturalize from main page');
    assert.equal(sel0.churnEnabled, false, 'Candidate inherits default Churn setting from main page');

    // Override only this candidate to Naturalize = High while main-page default stays Off
    h.ctx.waterfallWizardSelections[0].naturalizeMode = 'high';
    const natPlan = JSON.parse(JSON.stringify(h.ctx.waterfallWizardPlan()));
    assert.equal(natPlan.naturalizeMode, 'high', 'Per-waterfall Naturalize override applies even when main default is Off');
    assert.equal(h.ctx.waterfallNaturalizeMode, 'off', 'Global default remains unchanged by per-waterfall override');

    // Verify clicking Build with Disable Clearance Checks OFF surfaces a popup error dialog and leaves waterfall pending
    h.ctx.cheats.disableClearanceChecks = false;
    h.getWfWin().widgets.find(w => w.type === 'button' && w.text === 'Build').onClick();
    assert.equal(JSON.parse(JSON.stringify(h.ctx.waterfallWizardSelections))[0].state, 'pending',
        'Blocked build must leave waterfall pending');
    assert(h.logs.some(l => l.startsWith('SHOW_ERROR:') && l.includes('Disable Clearance Checks')),
        'Disable Clearance Checks off must show popup alert');
}

console.log('PASS: Waterfall Settings Naturalize (Off/Low/High), multi-step independence, 2-tile bank containment, 90-degree side walls, dead-end overhang trimming, diagonal waterfall preservation, elevated-cliff guard, widening pool connectivity, tight-hill fallback, per-waterfall independence, popup alerts, and persistence verified');
