# Supporting Diagnostic Tools — Requirements

This document defines the desired capabilities of **development support tools** used to build and validate Water Wizard. It does not track their implementation status or assign work. GitHub Issues and the Water Wizard Development Project handle those activities.

## 1. Purpose and lifecycle

**TOOL-01.** Diagnostic tools should answer specific engineering questions, collect reproducible evidence, or help create tests. They are not required components of the eventual end-user Water Wizard plugin.

**TOOL-02.** Supporting tools may be archived or retired once their purpose has been fulfilled. Retain valuable test fixtures and automated regression checks.

## 2. Park Object Inventory Probe (POIP)

POIP (`tools/poip/poip.js`) is a standalone development tool used to catalog OpenRCT2 scenery objects and capture/test multi-tile scenery arrangements for future Water Wizard landscaping recipes. It is not part of the final Water Wizard plugin.

**POIP-01 — Stable object identity.** Capture loaded OpenRCT2 scenery objects using full stable object identifiers (`identifier`/`id`); never catalog an unstable park-local object index alone.

**POIP-02 — Tile picking and region capture.** Allow users to pick individual scenery tiles or capture multi-tile rectangular scenery arrangements with live footprint highlighting.

**POIP-03 — Object and placement capture.** Capture scenery identity, user descriptions, object properties, relative tile offsets, world Z elevations, orientations/directions, colors, and water-facing reference sides so arrangements can be reproduced accurately.

**POIP-04 — Persistent catalog and arrangement library.** Persist cataloged objects and named arrangements in OpenRCT2 `sharedStorage` with edit/delete support and duplicate prevention.

**POIP-05 — Arrangement placement and rotation testing.** Support live footprint preview and interactive in-game placement of saved arrangements with orientation rotation relative to water-facing side so recipes can be verified visually in OpenRCT2.

**POIP-06 — Export.** Provide machine-readable, selectable JSON exports suitable for engineering analysis and Water Wizard landscaping recipe authoring.

**POIP-07 — Scenery fidelity.** Distinguish original scenery objects from recolorable variants (including Fidwell/DKSO collections); preserve attributes needed to reproduce their appearance.

**POIP-08 — Diagnostics.** Log placement rotations, elevation migrations, and errors cleanly to assist recipe debugging without interfering with Water Wizard operation.

## 3. Other diagnostic utilities

**DIAG-01.** Focused probes may inspect object placement, scripting APIs, terrain actions, performance, or game state to resolve specific engineering questions.

**DIAG-02.** Each probe should have a clear purpose, understandable output, and minimal impact on the park being examined.

**DIAG-03.** Experimental tooling must remain independent of normal Water Wizard operation and must not silently modify user parks outside explicit user-initiated placement/test actions.

## 4. Engineering conventions

POIP lives at `tools/poip/poip.js` (deployed locally as `poip.js` in OpenRCT2's plugin directory). POIP versions use three digits after the decimal (e.g. `v0.021`). Detailed conventions live in `docs/DEVELOPMENT_STANDARDS.md`.

Development status and retirement decisions belong in GitHub Issues, not in this requirements document.
