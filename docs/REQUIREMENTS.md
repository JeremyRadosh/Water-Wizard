# Water Wizard — Product Requirements

## 1. Product Vision

Water Wizard is an integrated OpenRCT2 landscape-construction plugin that enables users to create realistic rivers, waterfalls, and associated natural scenery, and to connect these features to existing bodies of water.

The plugin automates complex terrain sculpting, water placement, and optional scenery construction while respecting the user's chosen geography, construction settings, and existing landscape.

Water Wizard should produce natural-looking results across varied terrain configurations without requiring users to perform extensive manual terraforming.

**Guiding principle:** Water Wizard should adapt its construction to the landscape, rather than unnecessarily forcing the landscape to conform to a predefined design.

## 2. Glossary of Terms

| Term | Definition |
|---|---|
| Riverbed | Terrain forming the bottom of a constructed river or channel. |
| Riverbank | Terrain transitioning between the riverbed and surrounding landscape. |
| Construction footprint | Complete highlighted area proposed for construction, including riverbed and banks. |
| Protected tile | A tile explicitly erased from the selection and excluded from construction processing. |
| Bed width | Configured width of the riverbed in tiles. |
| Depth | Vertical distance between the original surrounding terrain and the riverbed. |
| Water level | Height of water relative to the riverbed. A value of zero produces no water. |
| Total river width | Combined width of the riverbed and banks. |
| Spillover | Construction choice that brings water to the edge of a hill or ledge where a natural bank cannot form. |
| Preserve Land | Construction choice that retains the terrain boundary and contains water within it. |
| Waterfall drop | A descending section of a waterfall. |
| Intermediate pool | A relatively level water area between waterfall drops. |
| Waterfall churn | Visual turbulence or foaming associated with a waterfall drop. |
| Landscape style | A predefined appearance achieved using available terrain, objects, and visual effects. |

## 3. River & Waterfall Requirements (RWR)

### RWR-01 — Layout and Selection

- **RWR-01a:** Users must be able to paint river paths through multiple selection strokes, including straight sections, bends, diagonals, branches, and varying widths.
- **RWR-01b:** Users must be able to add to an existing selection.
- **RWR-01c:** Users must be able to erase selected tiles using configurable brush sizes:
  - ◦ 1 × 1 tiles.
  - ◦ 2 × 2 tiles.
  - ◦ 3 × 3 tiles.
- **RWR-01d:** Erased tiles, whether riverbed or bank tiles, must be excluded from all construction processing, including terrain sculpting, water generation, and scenery placement. This protection takes precedence over terrain smoothing and must persist when river settings change.
- **RWR-01e:** The highlighted selection must show the complete construction footprint, including riverbed and banks, and update automatically when geometry settings change without requiring users to redraw paths.
- **RWR-01f:** Users must be able to undo the last selection stroke or clear the entire selection before construction.

### RWR-02 — Construction Settings

- **RWR-02a:** Users must be able to configure **Bed Width**, with a minimum of one tile.
- **RWR-02b:** Users must be able to configure **Depth**, the vertical distance from original surrounding terrain to riverbed.
- **RWR-02c:** Users must be able to configure **Water Level**, ranging from zero to the selected depth.
  - ◦ A Water Level of zero must generate no water, allowing dry riverbeds or channels.
- **RWR-02d:** Water Wizard must calculate and display **Total River Width**, including the riverbed and banks needed to transition to surrounding terrain.
- **RWR-02e:** Users must be able to review and adjust construction settings until construction begins.
- **RWR-02f:** Water Wizard should retain the user's most recently selected settings for subsequent construction operations.

### RWR-03 — Terrain Construction

- **RWR-03a:** Riverbeds must be lowered to the configured depth and banks must transition naturally to surrounding terrain.
- **RWR-03b:** Water Wizard must produce natural-looking slopes and waterfalls appropriate to the selected terrain style, including straight sections, bends, diagonals, and branches.
- **RWR-03c:** Construction must preserve surrounding terrain outside the intended construction area.
- **RWR-03d:** Water Wizard must automatically remove isolated bumps, ridges, and similar terrain features entirely enclosed within the highlighted construction area, subject to protected-tile safeguards.
- **RWR-03e:** When a river is constructed on a hill or ledge where a natural bank cannot form, Water Wizard must prompt the user to select:
  - ◦ **Spillover:** Bring water to the edge of the hill or ledge, potentially creating an infinity-pool or waterfall effect.
  - ◦ **Preserve Land:** Preserve the existing terrain boundary and contain the water within it.

### RWR-04 — Water Continuity and Connections

- **RWR-04a:** Water Wizard must generate continuous watercourses within each selected waterway, maintaining the selected water level and avoiding unintended gaps or interruptions.
- **RWR-04b:** Water Wizard must support constructing multiple disconnected waterways in a single operation. Each disconnected selected area must be treated as an independent waterway; unselected terrain between them must not be automatically modified to connect them.
- **RWR-04c:** Water Wizard must accommodate varying terrain elevations and existing landscape features, adapting construction to the surrounding landscape while producing natural-looking results.
- **RWR-04d:** When connecting to any existing body of water, Water Wizard must preserve its water level and produce natural-looking transitions between riverbed, banks, and shoreline without unintended barriers, gaps, or abrupt terrain irregularities.
- **RWR-04e:** Water Wizard must permit reshaping submerged terrain as necessary to create natural-looking waterway connections while preserving existing water levels.
- **RWR-04f:** Where a water-level change requires a waterfall, Water Wizard must offer to construct one to create a natural-looking transition.
- **RWR-04g:** Connections must accommodate varied shoreline shapes, approach angles, bends, diagonals, and widths.

### RWR-05 — Construction Boundaries and Safeguards

- **RWR-05a:** Water Wizard must support construction up to map edges and alongside existing slopes and cliffs.
- **RWR-05b:** All highlighted land within the proposed construction footprint must be owned by the park. Construction must be prevented if any highlighted tile is not owned, and the user must be informed of the affected area.
- **RWR-05c:** Water Wizard must detect existing objects in the construction footprint and warn users of possible adverse effects before construction begins.
  - ◦ Warnings must identify affected objects and potential consequences, such as removal, burial, or interference with operation.
  - ◦ Users must be able to cancel or proceed where construction is permitted.
- **RWR-05d:** Construction must respect the selected area and protect terrain outside the intended footprint from unintended modification.

### RWR-06 — Construction Execution and Reliability

- **RWR-06a:** Water Wizard must construct the selected river and waterfall geometry according to user selections and settings.
- **RWR-06b:** Before construction, Water Wizard must validate the proposed operation and identify conditions that could prevent successful completion.
- **RWR-06c:** If construction fails or cannot be completed, Water Wizard must clearly report the problem and avoid leaving the landscape in an inconsistent state.

### RWR-07 — Undo Construction

- **RWR-07a:** Water Wizard must allow users to undo a completed construction operation, restoring affected terrain and water to their previous state.
- **RWR-07b:** Undo should also restore affected scenery and other objects, returning the landscape as closely as possible to its original condition.
- **RWR-07c:** Undo of completed construction must be distinct from undoing a pre-construction selection stroke.

### RWR-08 — Construction Progress and Feedback

- **RWR-08a:** Water Wizard must provide clear feedback while construction is underway so users can understand progress.
- **RWR-08b:** Water Wizard must indicate whether construction completed successfully or encountered problems.
- **RWR-08c:** Warnings and errors must help users understand what happened.

### RWR-09 — Construction Performance

- **RWR-09a:** Water Wizard must perform construction efficiently, including large and complex selections.
- **RWR-09b:** Construction should minimize unnecessary processing and maintain reasonable execution times as size and complexity increase.
- **RWR-09c:** During lengthy operations, Water Wizard should periodically yield processing time so other game operations can continue wherever technically feasible.
- **RWR-09d:** Before an operation expected to take significant time, Water Wizard must warn that construction may take a while.

### RWR-10 — Riverbank Styles

- **RWR-10a:** Water Wizard must support selectable riverbank styles, including:
  - ◦ **Gentle Slope:** Gradually sloping natural riverbanks.
  - ◦ **Cliffs:** Steep or vertical banks for dramatic terrain.
  - ◦ **Riverwalk:** Banks suitable for developed waterfronts.
  - ◦ **Beach:** Gently transitioning sandy shorelines.
- **RWR-10b:** Riverbank construction must adapt to the selected style and transition naturally to surrounding terrain.

### RWR-11 — Waterfall Workflow

- **RWR-11a:** Water Wizard must identify potential waterfalls during river construction and present each individually in a waterfall configuration pop-up.
- **RWR-11b:** The pop-up must display the proposed waterfall layout and the number of waterfalls identified.
- **RWR-11c:** Users must be able to adjust proposed waterfall steps using:
  - ◦ **Fewer:** Reduce the number of steps.
  - ◦ **More:** Increase the number of steps.
  - ◦ **Auto:** Restore the automatically calculated arrangement.
- **RWR-11d:** The pop-up must provide waterfall construction and navigation controls:
  - ◦ **Build:** Construct the current waterfall.
  - ◦ **Undo:** Undo construction of a waterfall.
  - ◦ **Previous:** Navigate to the preceding waterfall, when available.
  - ◦ **Next:** Navigate to the following waterfall, when available.
  - ◦ **Build All:** Construct the remaining waterfalls using their configured settings.
- **RWR-11e:** Users must be able to leave an individual waterfall unbuilt without preventing other waterfalls from being constructed.
- **RWR-11f:** Waterfall construction must provide progress feedback and prevent conflicting actions while underway.

### RWR-12 — Waterfall Options

- **RWR-12a:** Users must be able to configure each waterfall independently.
- **RWR-12b:** Users must be able to select the number of waterfall steps, from one to the maximum permitted by the terrain elevation difference.
- **RWR-12c:** Users must be able to configure the width of intermediate pools between drops.
- **RWR-12d:** Users must be able to enable or disable **Naturalize Waterfall**, producing irregular, natural-looking waterfall edges instead of uniformly straight drops.
- **RWR-12e:** Waterfall arrangements must adapt to available terrain while preserving the positions and horizontal offsets of connected waterways and accommodating different widths.
- **RWR-12f:** **Add Waterfall Churn** must be available as a setting on the main River page and enabled by default.
- **RWR-12g:** When churn is enabled, taller waterfall drops must receive more churn than shorter drops.

### RWR-13 — Visual Effects and Landscaping

- **RWR-13a:** Water Wizard must offer visual effects and optional landscaping that create natural-looking waterfall environments.
- **RWR-13b:** Supported waterfall visual effects should include:
  - ◦ **Falling Water:** Visible water descending between waterfall elevations.
  - ◦ **Waterfall Churn:** Turbulent, foaming water at waterfall drops.
  - ◦ **Waterfall Mist:** Spray or mist generated by falling water.
- **RWR-13c:** Supported waterfall landscaping options should include:
  - ◦ **Rocks and Boulders:** Natural-looking formations around drops and pools.
  - ◦ **Vegetation:** Trees, shrubs, and other suitable plants.
  - ◦ **Rocky Cliffs:** Decorative features enhancing steep terrain and waterfall edges.
- **RWR-13d:** Supported river landscaping options should include:
  - ◦ **Lush Vegetation:** Trees, shrubs, and plants appropriate to river environments.
  - ◦ **Rocky Shore:** Rocks and boulders along shorelines.
  - ◦ **Pathways and Walls:** Constructed waterfront features, including riverwalks.
  - ◦ **Sandy Shore:** Sand and beach-like decoration at the water's edge.
  - ◦ **Cliffs:** Rocky scenery and decoration for steep riverbanks.
- **RWR-13e:** Visual effects must adapt to the waterfall's dimensions and configuration.
- **RWR-13f:** Users must be able to control optional effects and enable or disable landscaping independently of terrain and water construction.
- **RWR-13g:** Landscaping must respect the selected construction area and existing landscape features.

### RWR-14 — Landscape Styles and Object Selection

- **RWR-14a:** Water Wizard must provide predefined landscape styles selectable for river and waterfall construction.
- **RWR-14b:** Water Wizard must use available OpenRCT2 construction and decoration capabilities to achieve the selected landscape style, including:
  - ◦ Scenery objects.
  - ◦ Ride track pieces.
  - ◦ Terrain surfaces and tile colors.
  - ◦ Other suitable objects and visual effects.
- **RWR-14c:** Water Wizard will use Fidwell/DKSO objects when available.
- **RWR-14d:** When preferred objects are unavailable, Water Wizard must select the best available alternatives.
- **RWR-14e:** Water Wizard requires OpenRCT2's `disableSupportLimits` setting to be enabled and must automatically enable it if not already set.
- **RWR-14f:** Users must be able to enable or disable optional landscaping independently of terrain and water construction.

### RWR-15 — Scenery Placement and Reliability

- **RWR-15a:** Water Wizard must place scenery and decorative objects in accordance with the selected landscape style.
- **RWR-15b:** If an object cannot be placed successfully, Water Wizard must:
  - ◦ Attempt to use a suitable alternative when available.
  - ◦ Inform the user of any placement failures.
  - ◦ Allow the user to undo the construction operation.
- **RWR-15c:** Scenery placement must not compromise underlying terrain or water construction.

### RWR-16 — Unified User Interface

- **RWR-16a:** Water Wizard must provide a consistent, integrated interface for river and waterfall construction.
- **RWR-16b:** The main interface must provide access to:
  - ◦ River selection and construction settings.
  - ◦ Waterfall settings.
  - ◦ Construction controls and progress information.
  - ◦ **About Water Wizard**, including version, release date, GitHub repository, author, and other relevant product information.
- **RWR-16c:** Individual waterfalls must be configurable through their own pop-up windows, as specified in RWR-11.
- **RWR-16d:** Moving between interface views must preserve selections, settings, and window positions.

## 4. Documentation and Development Boundaries

- These requirements describe desired product behavior, not implementation status or development tasks.
- GitHub Issues and the project board will track implementation and status after approval.
- Developer diagnostics, detailed performance measurements, Save/Load Test Case, and related test tools belong in `TESTING_REQUIREMENTS.md`, not this product document.
- Requirement identifiers should remain stable after publication; retired identifiers should not be reused for unrelated requirements.
