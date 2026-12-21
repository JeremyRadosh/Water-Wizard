# Changelog

Only verified development and release milestones are listed. A version being present on `develop` or `experimental` does **not** mean it was released from `main`.

## main branch

### v0.9162 — December 21, 2026 (Beta Release on `main`)
- Second beta promotion to `main` covering `v0.9157` through `v0.9162`, explicitly approved by the project owner after in-game OpenRCT2 testing (`Plugin API v127`).
- Updated [README.md](README.md) with 6 static OpenRCT2 screenshots (`docs/media/*.PNG`, replacing animated GIFs), absolute GitHub URLs for external plugin directory rendering (`openrct2plugins.org`), clarified **Disable Clearance Checks** setup note, and refreshed walkthrough copy for public beta.
- **Highlight Riverbed Only Toggle (`v0.9162`, Closes #126, PR #127):**
  - Added a **Highlight riverbed only** checkbox inside **Build Waterway** below **Draw Mode** (`previewBedOnly` persisted in `UserPreferences.v1`) so users can switch live between full bed + banks/edge highlighting and riverbed-only highlighting to spot unselected gaps inside wide channels and lakes.
- **Enclosed Sunken Divot Normalization (`v0.9161`, Closes #124, PR #125):**
  - Extended enclosed riverbed normalization to level sunken interior ground pockets alongside bumps (`ENCLOSED DIVOT DETECTION`), preventing dry cutouts or dropped tiles inside flat sections.
- **Point-to-Point Draw Mode (`v0.9160`, Closes #121, PR #122):**
  - Added a **Draw Mode** selector (**Freehand Drag** vs. **Point-to-Point**) allowing players to click straight-line corners with a live preview segment (double-click last tile to complete), seamlessly compatible with **Erase** and **Riverwalk Auto-straighten**.
- **Shared Wizard Window Position (`v0.9159`, Closes #119, PR #120):**
  - Unified remembered screen coordinates (`(x, y)`) between **Waterfall Construction** and **Boardwalk Construction** popups so both wizards open cleanly in the same spot.
- **Waterfall & Path Reliability Fixes (`v0.9157`–`v0.9158`, Closes #112, PR #113, PR #117):**
  - Prevented phantom leapfrog waterfalls caused by stray painted-path centerline recovery (`v0.9158`).
  - Added automatic contour-following topological waterfall fallback when straight waterfall planning cliff-prunes tiles along diagonal hillsides, eliminating jutting blocks and exposed water edges (`v0.9157`).
- **Verification:**
  - All `48` offline regression harnesses, ESLint static analysis (`0` new errors), historical park lab replays, `TC04` baseline checksum verification, `main-release-docs` guard, and dynamic `v0.9162` version check pass cleanly.

### v0.9156 — December 16, 2026 (Beta Release on `main`)
- First beta-ready promotion to `main` from `v0.9080` through `v0.9156`, explicitly approved by the project owner after in-game OpenRCT2 testing (`Plugin API v127`).
- Published official `v0.9156` GitHub Release with downloadable `water-wizard.js` asset, repository topics (`openrct2`, `openrct2-plugin`, `rct2`, `javascript`), and player-first showcase [README.md](README.md).
- **Configurable Selection Erase, Continue Drawing & Unified Undo (`v0.9155`–`v0.9156`, PR #107 / PR #108, Closes #106):**
  - Added riverbed-driven **Erase** tool with configurable **Eraser Size** spinner (`1x1`–`8x8`, persisted in `UserPreferences.v1`); temporarily displays only surviving riverbed tiles while erasing so trimmed waterways cleanly re-wrap banks, Riverwalk walkways/end caps, waterfalls, and decorative edges.
  - Updated **Select River Path** to keep existing drawn strokes until **Clear** or build completion, and updated **Undo** to revert both draw and erase actions in LIFO order.
- **Unified Shoreline Styles & Scenery (`v0.9123`–`v0.9154`):**
  - Consolidated shoreline controls into **Grassy**, **Forest**, **Rocky Shore**, **Riverwalk**, and **Tropical Beach** (retired standalone Cliffs style).
  - Added unified `1`–`5` visual **Trees** & **Shrubs & Rocks** object pickers across Grassy, Forest, Rocky Shore, and Tropical Beach with custom color slots, overall tree/shrub density controls, `1`–`5` per-item relative frequency weights, non-colorable preview preservation, and clustered trees.
- **Riverwalk Canals, Boardwalks & Furniture (`v0.9125`–`v0.9139`):**
  - Added **Riverwalk** canal walls, visual Wall/Path/Fence pickers with fence color pickers, configurable **Auto-straighten** (`Strong`/`Medium`/`Low`/`Off`), interactive **Boardwalk Construction** wizard (per-side/end-cap placement), and **Bin** / **Light** / **Bench** spaced placement.
- **Waterfall Wizard, Safety & UI Upgrades (`v0.9081`–`v0.9154`):**
  - Compact OpenRCT2-native 2-tab UI with spinners, popup critical alerts, and **Auto-save settings**.
  - Interactive **Waterfall Construction** wizard with per-waterfall **Naturalize** (`Off`/`Low`/`High`), **Pool width** (`Natural`/`+1`/`+2`), **Waterfall churn**, custom colorable waterfall support, per-waterfall Undo, Option A dry-cliff rim containment, and highlighted spillover prompts with camera centering.
  - **Undo River** full-build rollback (Terrain, Water, Waterfalls, Paths, Furniture & Scenery) for up to 3 builds with visual picker and overlap guard.
- **Verification & Notes:**
  - All 41 offline regression harnesses, ESLint static analysis (`0` new errors), historical real-park replays, TC04 baseline checksum verification, and dynamic `v0.9156` version checks pass cleanly.
  - Requires **Disable Clearance Checks** enabled in OpenRCT2 Cheats when building waterfalls, boardwalks, or shore scenery; optimized direct surface updates target single-player builds.

### v0.9080 — Previous stable branch source
- Previous `main` baseline prior to the `v0.9156` beta promotion.

## [Unreleased] — develop

- *(No unreleased changes yet beyond `v0.9162`.)*

## Earlier development milestones (promoted into `main`)

### v0.9114 — earlier development baseline (PR #28)
- Promoted `experimental` to `develop` through [PR #28](../../pull/28).
- Added configurable landscaping edge width with live highlight preview and Forest/Sandy outer halo painting, Tropical Beach naming, numeric `+/-` steppers, dropdown single-select UI controls, and wider side-by-side controls.

### v0.9098 — November 23, 2026 (earlier development baseline)
- Promoted the accepted `v0.9098` `experimental` branch to `develop` through [PR #25](../../pull/25).
- In-game regression acceptance recorded for TC04, TC06, TC07 and TC08, including varied TC08 waterfall drop configurations. Closed defects [#16](../../issues/16), [#17](../../issues/17), [#9](../../issues/9) and [#23](../../issues/23).

### v0.9094 — November 22, 2026 (earlier development baseline)
- Accepted TC06 repeat-build behavior and visible completion/failure messaging; promoted through [PR #21](../../pull/21).

## Preserved rollback

- **v0.867:** historical known-good rollback retained at `backups/river-waterfall-builder-v0.867.js`. Not replaced by later releases.

Future `main` promotions must update this file and the root README as part of their pull request. Date entries and acceptance claims must be grounded in actual release evidence.
