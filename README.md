# Water Wizard

Water Wizard is an OpenRCT2 plugin that builds rivers, stepped waterfalls, canal-style Riverwalks, and themed shorelines with terrain sculpting, water placement, scenic landscaping, and full build undo.

## Current release (`v0.9156` — Beta)

- **Main release (`main`):** **v0.9156** (owner in-game verified in OpenRCT2 `develop` / Plugin API v127; promoted from `develop`).
- **Standing branches (`develop` & `experimental`):** Both synced at **v0.9156**. (`experimental` also hosts iterative work and standalone developer utilities.)
- **Historical rollback:** `backups/river-waterfall-builder-v0.867.js` is preserved unchanged as the legacy rollback baseline.

## Quick installation & beta testing guide

1. Copy [src/water-wizard.js](src/water-wizard.js) into your OpenRCT2 `plugin/` folder (on Windows: `%USERPROFILE%\Documents\OpenRCT2\plugin\water-wizard.js`; on macOS/Linux: inside your OpenRCT2 user `plugin/` directory).
2. Before building waterfalls, Riverwalk boardwalks, or shore scenery, enable **Disable Clearance Checks** in OpenRCT2's **Cheats** menu (Water Wizard alerts you if clearance checks are off when needed).
3. Open **Water Wizard** from the in-game **Map** toolbar menu:
   - **River Dimensions:** Choose **Bed Width**, **Depth**, and **Water Level** (`Footprint` and `With edge` show total width).
   - **River Style:** Choose **Grassy**, **Forest**, **Rocky Shore**, **Riverwalk**, or **Tropical Beach** and set **Edge** width.
   - **Select River Path & Erase:** Click **Select River Path** and drag across the map to draw one or more strokes (clicking **Select River Path** again keeps your selection so you can continue adding strokes). Click **Erase** with the **Eraser Size** spinner (`1x1`–`8x8`) to trim tiles directly from the riverbed—banks, walkways, and shoreline edges automatically re-wrap around the trimmed shape. Use **Undo** to step back through both draw and erase actions, or **Clear** to start over.
   - **Build River & Wizards:** Click **Build River**, then use the interactive **Waterfall Construction** and **Boardwalk Construction** popups (if prompted) to configure drops, Naturalize (`Off`/`Low`/`High`), Pool width (`Natural`, `+1`, `+2`), Churn, waterfall color, or boardwalk sections.
   - **Undo River:** Reverts up to the last 3 completed river builds (terrain, water, waterfalls, walls, paths, furniture, and trees/shrubs).

## Key features in `v0.9156`

- **Five River Styles with unified visual scenery pickers:** Grassy, Forest, Rocky Shore, and Tropical Beach each support up to 5 custom **Trees** and 5 **Shrubs & Rocks** with visual previews, custom object recoloring, separate overall **Density** dropdowns, per-item relative frequency weights (`1`–`5`), and clustered tree placement.
- **Riverwalk canal & boardwalk builder:** Vertical canal retaining walls, selectable Wall/Path/Fence styles with fence color pickers, **Auto-straighten** (`Strong`, `Medium`, `Low`, `Off`), step-by-step **Boardwalk Construction** (left/right sides and end caps), and configurable **Bin**, **Light**, and **Bench** spacing (`Freq` `1`–`10`).
- **Integrated stepped waterfalls & shoreline safety:** Automatic stepped waterfall detection across terrain drops and river joins, per-waterfall and default **Naturalize** / **Pool width** / **Churn** controls, colorable waterfall wall support, per-waterfall Undo, dry-cliff rim protection, and visual spillover prompts with viewport camera centering.
- **Native 2-tab UI & persistence:** Compact OpenRCT2-native layout with **Auto-save settings** (remembering dimensions, style pickers, colors, densities, waterfall preferences, and eraser size).

## Standalone tools

- [tools/poip/poip.js](tools/poip/poip.js): Standalone OpenRCT2 companion plugin (`POIP`) for inspecting objects/maps during development.
- [tools/ww-tester/ww-tester.js](tools/ww-tester/ww-tester.js): Companion developer test-case manager (`Water Wizard Tester`) for saving, loading, and replaying test selections and diagnostic logs.

## Development and testing

- [Product requirements](docs/REQUIREMENTS.md)
- [Development standards](docs/DEVELOPMENT_STANDARDS.md)
- [Branching and release policy](docs/BRANCHING_AND_RELEASE_POLICY.md)
- [Testing requirements](docs/TESTING_REQUIREMENTS.md)
- [Test harness and fixtures](tests/README.md)
- [Release history](CHANGELOG.md)

`src/` contains plugin code; `tools/` contains diagnostic and developer utilities; `tests/` contains harnesses, PARK fixtures and accepted baselines. GitHub Actions runs offline regression, static-analysis, historical-park and dynamic version-consistency checks. CI checks do not replace in-game acceptance.

## Release promotion

Work is developed on `experimental` or short-lived branches and verified before promotion to `develop`. Promotion into `main` requires explicit owner acceptance, successful applicable checks, and an updated **README.md** and **CHANGELOG.md** in the same pull request. The `main` promotion workflow automatically checks that both documents are included; it does not generate unverified claims or merge code automatically.

See [GitHub Issues](../../issues) for the current backlog.
