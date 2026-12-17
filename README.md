# Water Wizard

> Build realistic rivers, stepped waterfalls, canal-style Riverwalks, and themed shorelines directly inside OpenRCT2—complete with automated terrain sculpting, water placement, scenery scattering, and full build undo.

[![Latest Release](https://img.shields.io/badge/release-v0.9156%20(Beta)-0ea5e9)](https://github.com/JeremyRadosh/Water-Wizard/releases/latest)
[![Download Plugin](https://img.shields.io/badge/download-water--wizard.js-22c55e)](https://github.com/JeremyRadosh/Water-Wizard/releases/latest)
[![OpenRCT2 Plugin API](https://img.shields.io/badge/OpenRCT2%20API-v127-blue)](https://openrct2.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

<p align="center">
  <img src="docs/media/water-wizard-demo.gif" alt="Water Wizard building a Forest river with stepped waterfalls in OpenRCT2" width="700">
</p>
<p align="center">
  <em>Drawing a curving Forest river across tiered terrain, building two stepped waterfalls with the interactive Waterfall Construction wizard, and automatically landscaping the shoreline.</em>
</p>

---

## What It Does

- **Draw natural waterways anywhere on owned land:** Drag across flat valleys, hills, cliffs, or existing lakes/rivers and **Water Wizard** carves the riverbed, slopes the banks, fills the water, and blends joins cleanly.
- **Turn terrain drops into stepped waterfalls:** Interactive **Waterfall Construction** wizard lets you tune drop counts, **Naturalize** jaggedness, intermediate **Pool width**, waterfall wall color, and **Waterfall churn**.
- **Decorate shorelines or build full Riverwalk canals:** Pick from **Grassy**, **Forest**, **Rocky Shore**, **Tropical Beach**, or **Riverwalk** (canal walls, boardwalk paths, fences, bins, lights, and benches).
- **Safe experimentation:** Built-in dry-cliff rim protection, spillover prompts, multi-stroke editing with **Erase** (`1x1`–`8x8`), and one-click **Undo River** (reverts up to 3 builds completely).

---

## Installation

1. Download **`water-wizard.js`** from the [**Latest GitHub Release (`v0.9156`)**](https://github.com/JeremyRadosh/Water-Wizard/releases/latest).
2. Copy **`water-wizard.js`** into your OpenRCT2 `plugin/` directory:
   - **Windows:** `%USERPROFILE%\Documents\OpenRCT2\plugin\water-wizard.js`
   - **macOS:** `~/Library/Application Support/OpenRCT2/plugin/water-wizard.js`
   - **Linux:** `~/.config/OpenRCT2/plugin/water-wizard.js`
3. Open **OpenRCT2** (single-player / latest `develop` or Plugin API v127+ build) and launch **Water Wizard** from the **Map** toolbar menu.

> [!IMPORTANT]
> Enable **Disable Clearance Checks** in OpenRCT2's **Cheats** menu before building waterfalls, Riverwalk boardwalks, or shore scenery. Water Wizard will prompt you if clearance checks are turned off when needed.

---

## Features

### 1. Draw, Continue Drawing & Precision Erase

- Click **Select River Path** and drag across the map to sketch a river path. Clicking **Select River Path** again **preserves** your current selection so you can connect branches, extend strokes, or paint back over erased areas.
- Click **Erase** with the configurable **Eraser Size** spinner (**`1x1`–`8x8`**) to trim tiles directly from the riverbed—while erasing, the highlight isolates just the riverbed so trimming stays accurate, and banks, walkways, and edges automatically re-wrap around the trimmed shape.
- Click **Undo** to step backward through both draw strokes and erase actions in order, or **Clear** to reset the selection.

### 2. Five River Styles & Visual Scenery Pickers

| Style | Terrain & Bank | Scenery & Extras |
| :--- | :--- | :--- |
| **Grassy** | Sloped grass banks matching surrounding ground | Up to 5 Trees + 5 Shrubs/Rocks with density & weights |
| **Forest** | Dirt & grass clumps with convex rocky bank outcrops | Up to 5 Trees + 5 Shrubs/Rocks + clustered woodland scatter |
| **Rocky Shore** | Textured Rock banks & shoreline halo | Up to 5 Trees + 5 Shrubs/Rocks + rocky cluster scatter |
| **Tropical Beach** | Smooth Sand banks & sandy beach halo | Up to 5 Palms/Trees + 5 Shrubs/Rocks + beach clusters |
| **Riverwalk** | Vertical canal walls + ground-hugging boardwalks | Selectable Wall, Path, Fence (+ colors), Bins, Lights & Benches |

- All four natural styles share visual **1–5 Trees** and **1–5 Shrubs & Rocks** pickers with palette color pickers, separate overall **Density** (`Low` / `Medium` / `High`) dropdowns, **1–5** per-item relative frequency weights, and clustered tree placement.

### 3. Riverwalk Canals, Boardwalk Wizard & Path Furniture

- Configure **Canal Wall**, **Footpath**, and **Fence** (with fence color swatches) directly from visual preview pickers, plus **Auto-straighten** (`Strong`, `Medium`, `Low`, `Off`).
- After carving the canal, the **Boardwalk Construction** wizard highlights each left/right side and canal end cap one at a time so you can **Add**, **Skip**, or **Add All** walkways along exactly the edges you want.
- Automatically places spaced **Bins**, **Lights**, and **Benches** (configurable **Freq `1`–`10`**) along built boardwalks.

### 4. Stepped Waterfall Wizard & Shoreline Safety

- Detects elevation drops along your path (as well as river-into-lake/river mouth joins) and opens the interactive **Waterfall Construction** popup.
- Customize **Drops**, **Naturalize** (`Off`, `Low`, `High`), **Pool width** (`Natural`, `+1`, `+2`), **Waterfall churn**, and waterfall **color** per waterfall or as defaults.
- Includes **per-waterfall Undo**, dry-cliff rim protection (preventing exposed water edges over dry hillsides), and highlighted spillover confirmation prompts with automatic camera centering.

### 5. Full River Build Undo & Auto-Save Preferences

- **Undo River** cleanly reverts an entire completed river build—terrain heights, water, waterfalls, churn tracks, walls, footpaths, path additions, and trees/shrubs—for up to **3** recent builds, with an interactive multi-river selector when more than one river is on the undo stack.
- **Auto-save settings** remembers your River Dimensions, Style pickers, colors, Waterfall defaults, and **Eraser Size** between OpenRCT2 sessions.

---

## Beta Testing & Feedback

Water Wizard is currently in **public beta (`v0.9156`)**. If you run into an edge case or have suggestions:

- Report bugs or feature ideas on [**GitHub Issues**](https://github.com/JeremyRadosh/Water-Wizard/issues).
- Helpful bug reports include: a screenshot of the issue, what style/settings you used, and (if possible) the park save file.

---

## Repository, Development & Testing

- **Current code:** `v0.9156` on `main`; `v0.9157` on `develop` and `experimental`.
- **Historical rollback:** `backups/river-waterfall-builder-v0.867.js` is preserved unchanged.
- **Standalone companion tools:**
  - [tools/poip/poip.js](tools/poip/poip.js) — `POIP` park object & map inspector.
  - [tools/ww-tester/ww-tester.js](tools/ww-tester/ww-tester.js) — `Water Wizard Tester` for saving/replaying test cases and diagnostic logs.
- **Documentation & policies:**
  - [Product requirements](docs/REQUIREMENTS.md)
  - [Development standards](docs/DEVELOPMENT_STANDARDS.md)
  - [Branching and release policy](docs/BRANCHING_AND_RELEASE_POLICY.md)
  - [Testing requirements](docs/TESTING_REQUIREMENTS.md)
  - [Test harness and fixtures](tests/README.md)
  - [Release history](CHANGELOG.md)

`src/` contains plugin code; `tools/` contains developer utilities; `tests/` contains 42 offline regression harnesses, ESLint static analysis, PARK fixtures, and accepted TC04 baselines. CI checks do not replace in-game OpenRCT2 acceptance.

### Release Promotion Policy

Work is developed on `experimental` or short-lived branches and verified in-game before promotion to `develop`. Promotion into `main` requires explicit owner acceptance, passing CI checks, and updated **README.md** and **CHANGELOG.md** in the same pull request (enforced by `.github/workflows/main-release-docs.yml`).
