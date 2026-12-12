// Regression test for Fidwell colorable waterfall wall resolution and dynamic water-palette colour (Issue #41).
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pluginPath = process.argv[2] || path.join(__dirname, '../../src/water-wizard.js');
const source = fs.readFileSync(pluginPath, 'utf8');

// 1. Source-level invariant: wallplace must never pass hardcoded Bordeaux red (26)
assert(!source.includes('primaryColour:26'), 'wallplace must not hardcode Bordeaux red (26)');
assert(source.includes('primaryColour:WATERFALL_WALL_PRIMARY_COLOUR'),
    'wallplace must use WATERFALL_WALL_PRIMARY_COLOUR');

function loadWithWalls(walls) {
    const sandbox = {
        objectManager: { getAllObjects(kind) { return kind === 'wall' ? walls : []; } },
        ui: { getWindow() { return null; }, registerMenuItem() {} },
        context: { sharedStorage: { get() {}, set() {} }, setInterval() {} },
        registerPlugin() {},
        console: { log() {} }
    };
    vm.createContext(sandbox);
    new vm.Script(source, { filename: pluginPath }).runInContext(sandbox, { timeout: 10000 });
    return sandbox;
}

// 2. Verify dynamic water colour constants (OpenRCT2 10 = Light water, 9 = Dark water)
{
    const ctx = loadWithWalls([
        { index: 3, identifier: 'rct2.scenery_wall.wallwf32' },
        { index: 7, identifier: 'fidwell.v1.scenery_wall.wallwf32' }
    ]);
    assert.equal(ctx.WATERFALL_WALL_PRIMARY_COLOUR, 10, 'Primary colour must be Light water (10)');
    assert.equal(ctx.WATERFALL_WALL_SECONDARY_COLOUR, 9, 'Secondary colour must be Dark water (9)');
    const resolved = vm.runInContext('waterfallResolveObject()', ctx);
    assert.equal(resolved.identifier, 'fidwell.v1.scenery_wall.wallwf32');
    assert.equal(resolved.index, 7);
    assert.equal(resolved.colorable, true);
}

// 3. Verify non-v1 fidwell waterfall identifier is also recognized before stock fallback
{
    const ctx = loadWithWalls([
        { index: 2, identifier: 'rct2.scenery_wall.wallwf32' },
        { index: 5, identifier: 'fidwell.scenery_wall.wallwf32' }
    ]);
    const resolved = vm.runInContext('waterfallResolveObject()', ctx);
    assert.equal(resolved.identifier, 'fidwell.scenery_wall.wallwf32');
    assert.equal(resolved.index, 5);
    assert.equal(resolved.colorable, true);
}

// 4. Verify fallback to stock RCT2 waterfall when no Fidwell variant is loaded
{
    const ctx = loadWithWalls([{ index: 4, identifier: 'rct2.scenery_wall.wallwf32' }]);
    const resolved = vm.runInContext('waterfallResolveObject()', ctx);
    assert.equal(resolved.identifier, 'rct2.scenery_wall.wallwf32');
    assert.equal(resolved.index, 4);
    assert.equal(resolved.colorable, false);
}

// 5. Verify clear error when no waterfall wall object is loaded
{
    const ctx = loadWithWalls([{ index: 0, identifier: 'rct2.scenery_wall.wallbr32' }]);
    const resolved = vm.runInContext('waterfallResolveObject()', ctx);
    assert(resolved.error && resolved.error.includes('wallwf32'), 'Missing waterfall object must return error');
}

console.log('PASS: Fidwell waterfall wall colour (Light water=10 / Dark water=9) and object resolution verified');
