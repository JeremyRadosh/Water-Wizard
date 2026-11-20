# Supporting Diagnostic Tools — Requirements

This document defines the desired capabilities of **development support tools** used to build and validate Water Wizard. It does not track their implementation status or assign work. GitHub Issues and the Water Wizard Development Project handle those activities.

## 1. Purpose and lifecycle

**TOOL-01.** Diagnostic tools should answer specific engineering questions, collect reproducible evidence, or help create tests. They are not required components of the eventual end-user Water Wizard plugin.

**TOOL-02.** Supporting tools may be archived or retired once their purpose has been fulfilled. Retain valuable test fixtures and automated regression checks.

## 2. Park Object Inventory Probe (POIP)

**POIP-01 — Inventory.** Enumerate relevant loaded OpenRCT2 objects and preserve full stable object identifiers; distinguish identifiers from park-specific object-slot indices.

**POIP-02 — Region selection.** Allow users to paint and erase a selected map region over multiple strokes with configurable 1×1, 2×2, and 3×3 brushes, clear the selection, and inspect the selected footprint.

**POIP-03 — Object capture.** Capture selected-region scenery identity and placement, including tile position, elevation, rotation/direction, colors, and other useful properties when exposed by the API.

**POIP-04 — Terrain and water capture.** Record terrain shape, relevant corner/surface properties, and water elevations so captured examples can be understood in context.

**POIP-05 — Trackitecture filtering.** Capture ride-track data for deliberately named trackitecture rides whose names begin with an underscore; do not include ordinary guest rides by default.

**POIP-06 — Export.** Provide machine-readable, reproducible exports suitable for engineering analysis and eventual scenery recipe generation, with enough metadata to interpret the data correctly.

**POIP-07 — Scenery fidelity.** Distinguish original scenery objects from recolorable variants (including Fidwell/DKSO collections); preserve the attributes needed to reproduce their appearance.

**POIP-08 — Game settings diagnostics.** When needed, inspect relevant OpenRCT2 API settings using their actual scripting properties, including `cheats.disableSupportLimits`, without confusing the UI's negated wording with the underlying property.

## 3. Other diagnostic utilities

**DIAG-01.** Focused probes may inspect object placement, scripting APIs, terrain actions, performance, or game state to resolve specific engineering questions.

**DIAG-02.** Each probe should have a clear purpose, understandable output, and minimal impact on the park being examined.

**DIAG-03.** Experimental tooling should not silently modify user parks or become a dependency for normal Water Wizard operation.

## 4. Engineering conventions

Diagnostic plugin deliverables use stable, unversioned JavaScript filenames inside versioned ZIP archives. POIP versions use three digits after the decimal (e.g. `v0.005`). Detailed packaging, verification, and release procedures live in `docs/DEVELOPMENT_STANDARDS.md`.

Development status and retirement decisions belong in GitHub Issues, not in this requirements document.
