# Water Wizard

> Build realistic rivers, stepped waterfalls, canal-style Riverwalks, and themed shorelines directly inside OpenRCT2—complete with automated terrain sculpting, water placement, scenery scattering, and full build undo.

[![Latest Release](https://img.shields.io/badge/release-v0.9173%20(Beta)-0ea5e9)](https://github.com/JeremyRadosh/Water-Wizard/releases/latest)
[![Download Plugin](https://img.shields.io/badge/download-water--wizard.js-22c55e)](https://github.com/JeremyRadosh/Water-Wizard/releases/latest)
[![OpenRCT2 Plugin API](https://img.shields.io/badge/OpenRCT2%20API-v127-blue)](https://openrct2.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](https://github.com/JeremyRadosh/Water-Wizard/blob/main/LICENSE)

<p align="center">
  <img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/hero-waterway.PNG" alt="Water Wizard compact window and Edit Style popup beside Grassy rivers and stepped waterfalls in OpenRCT2" width="760">
</p>
<p align="center">
  <em>Building Grassy waterways and stepped waterfalls alongside the modal <strong>Edit Style</strong> popup in OpenRCT2 (v0.9171).</em>
</p>

---

## What It Does

- **Draw natural waterways on owned land:** Sketch across flat terrain, hills, cliffs, or existing water using **Freehand Drag** or **Point-to-Point** mode; **Water Wizard** carves the riverbed, slopes the banks, fills water, and blends existing river/lake joins automatically.
- **Turn terrain drops into stepped waterfalls:** The interactive **Waterfall Construction** wizard lets you tune drop counts, **Naturalize** jaggedness, intermediate **Pool width**, waterfall wall color, and **Waterfall churn**, even along steep or diagonal hillsides.
- **Theme shorelines or save custom styles:** Choose built-in **Grassy**, **Forest**, **Rocky Shore**, **Tropical Beach**, **Riverwalk** (vertical canal walls, boardwalk paths, fences, bins, lights, and benches), or **`-none-`** (bare waterway with `Edge = 0` and no bank styling/scenery), or customize any editable style in the modal **Edit Style** popup and save your own variants with **Save As...**.
- **Edit safely without guesswork:** Toggle **Highlight riverbed only** to spot gaps inside wide rivers/lakes, trim paths with the configurable **Erase** (`1x1`–`8x8`) brush, review highlighted scenery conflicts and spillover warnings before terrain changes, or revert up to **3** entire rivers (including cleared pre-existing scenery) with **Undo River**.

---

## Installation

1. Download **`water-wizard.js`** from the [**Latest GitHub Release (`v0.9173`)**](https://github.com/JeremyRadosh/Water-Wizard/releases/latest).
2. Copy **`water-wizard.js`** into your OpenRCT2 `plugin/` directory:
   - **Windows:** `%USERPROFILE%\Documents\OpenRCT2\plugin\water-wizard.js`
   - **macOS:** `~/Library/Application Support/OpenRCT2/plugin/water-wizard.js`
   - **Linux:** `~/.config/OpenRCT2/plugin/water-wizard.js`
3. Open **OpenRCT2** (single-player / latest `develop` or Plugin API v127+) and launch **Water Wizard** from the **Map** toolbar menu.

> [!IMPORTANT]
> Enable **Disable Clearance Checks** in OpenRCT2's **Cheats** menu before building waterfalls, Riverwalk boardwalks, or shore scenery. Water Wizard alerts you with a popup prompt if **Disable Clearance Checks** is turned off.

---

## Features & Walkthrough

### 1. Flexible Path Drawing, Highlight Toggle & Precision Erase

- **Draw Mode (`Freehand Drag` vs. `Point-to-Point`):** Drag freehand curves across the map, or switch to **Point-to-Point** to click corners with a live straight-line preview (double-click the last tile to finish a chain).
- **Highlight riverbed only:** Toggle between previewing the full waterway footprint (riverbed + banks + edge, including any targeted diagonal bend relief corners, default) and highlighting only the riverbed water channel so missed interior gaps stand out clearly before you build.
- **Continue Drawing & Precision Erase (`1x1`–`8x8`):** Clicking **Select River Path** preserves your current strokes so you can extend branches or patch sections. Switch to **Erase** (`1x1`–`8x8`) to carve openings or trim sections cleanly—banks, boardwalks, and edges automatically re-wrap around the surviving bed.
- **Safe Scenery Overwrite Prompt & Highlight:** When your drawn footprint (riverbed, banks, and **Edge**) overlaps existing ground trees, shrubs, flowers, rocks, or ground fences, Water Wizard highlights only the conflicting tiles and prompts **Continue / Cancel** with exact counts—while leaving coasters, paths, large buildings, existing waterfalls, and elevated roofs intact.
- **LIFO Undo & Clear:** **Undo** steps backward across both draw strokes/segments and erase actions in order; **Clear** resets the current selection after confirmation.

<p align="center">
  <img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/draw-preview.PNG" alt="Highlight riverbed only mode showing the highlighted water channel grid before building" width="720">
</p>
<p align="center">
  <em>Using <strong>Highlight riverbed only</strong> to preview the exact water channel footprint before building.</em>
</p>

---

### 2. River Styles, Modal Edit Style Popup & Custom Styles

| Built-In Style | Terrain & Bank | Scenery & Extras |
| :--- | :--- | :--- |
| **-none-** | Bare sloped grass banks (`Edge = 0`, no bank painting) | Waterway only (no shore scenery; **Edit...** and **Delete** disabled) |
| **Grassy** | Sloped grass banks matching surrounding ground | Up to 5 Trees + 5 Shrubs/Rocks with density & weights |
| **Forest** | Dirt & grass clumps with convex rocky bank outcrops | Up to 5 Trees + 5 Shrubs/Rocks + clustered woodland scatter |
| **Rocky Shore** | Textured Rock banks & shoreline halo | Up to 5 Trees + 5 Shrubs/Rocks + rocky cluster scatter |
| **Tropical Beach** | Smooth Sand banks & sandy beach halo | Up to 5 Palms/Trees + 5 Shrubs/Rocks + beach clusters |
| **Riverwalk** | Vertical canal walls + ground-hugging boardwalks | Selectable Wall, Path, Fence (+ colors), Bins, Lights & Benches |

- **Streamlined Style Selector & Custom Styles:** Pick any style from the alphabetically sorted **Style** dropdown on the compact main window, click **Edit...** to tune its **Edge** width, **Auto-straighten**, or visual **1–5** object pickers inside the modal **Edit Style** popup, or use **Save As...** to create, rename, and delete your own custom variations (e.g., *Grassy Spring*, *Riverwalk 2*). Unsaved **Edit Style** changes cancel cleanly without altering saved styles, and built-in styles include **Reset Default**.
- Every natural style shares visual **1–5 Trees** and **1–5 Shrubs & Rocks** object pickers with palette color pickers, independent **Density** (`Low` / `Medium` / `High`) dropdowns, **1–5** relative per-item weights, and clustered placement.

<table>
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/style-tropical-beach.PNG" alt="Tropical Beach style shoreline with palm trees, sandy banks, and cascading waterfall lake" width="380"><br><em>Tropical Beach</em></td>
    <td align="center"><img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/style-rocky-shore.PNG" alt="Rocky Shore style shoreline with rock texture, conifers, and multi-drop waterfalls" width="380"><br><em>Rocky Shore</em></td>
  </tr>
</table>

---

### 3. Riverwalk Canals, Boardwalk Wizard & Path Furniture

- Configure **Canal Wall**, **Footpath**, and **Fence** (with primary/secondary/tertiary color swatches) from visual preview pickers, plus **Auto-straighten** (`Strong`, `Medium`, `Low`, `Off`).
- After carving a Riverwalk canal, the interactive **Boardwalk Construction** popup highlights each side and canal end cap one at a time so you can **Add**, **Skip**, or **Add All** walkways along just the edges you want.
- Automatically places spaced **Bins**, **Lights**, and **Benches** (configurable **Freq `1`–`10`**) along constructed boardwalks.

<p align="center">
  <img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/style-riverwalk-canal.PNG" alt="Riverwalk canal built with Point-to-Point draw mode, brick boardwalks, fences, lamps, benches, and bins" width="720">
</p>
<p align="center">
  <em>Zig-zag <strong>Riverwalk</strong> canal drawn with <strong>Point-to-Point</strong> mode, complete with double-wide boardwalks, fences, lamps, benches, and bins.</em>
</p>

---

### 4. Stepped Waterfall Wizard & Terrain Safety

- Automatically detects terrain drops and river/lake mouth joins, then opens the interactive **Waterfall Construction** popup (at the same screen location remembered across **Waterfall** and **Boardwalk** wizards).
- Customize drop count, **Naturalize** (`Off`, `Low`, `High`), **Pool width** (`Natural`, `+1`, `+2`), **Waterfall churn**, and waterfall **color** individually or via main-window defaults—with **per-waterfall Undo** built in.
- Handles steep/diagonal hillsides and 1-tile L-corner ridges cleanly with topological waterfall routing, keeps dry retaining banks above adjacent pool water heights, levels enclosed riverbed bumps and sunken divots safely, protects dry hillsides with cliff-rim checks, and highlights overflow/spillover areas with automatic camera centering before modifying outside land.

<p align="center">
  <img src="https://raw.githubusercontent.com/JeremyRadosh/Water-Wizard/main/docs/media/waterfall-wizard.PNG" alt="Waterfall Construction popup configuring a 2-drop waterfall with Wider (+1 tile/side) pool width and Low naturalize" width="720">
</p>
<p align="center">
  <em>The interactive <strong>Waterfall Construction</strong> popup previewing drop placement, <strong>Pool width</strong>, and <strong>Naturalize</strong> controls over highlighted terrain.</em>
</p>

---

### 5. Full River Build Undo & Auto-Save Preferences

- **Undo River** cleanly restores an entire built waterway—terrain heights, water, waterfalls, churn tracks, walls, footpaths, path additions, new trees/shrubs, and any pre-existing ground scenery removed during build—for up to **3** recent builds, with an interactive multi-river selector when more than one river is on the stack.
- **Auto-save settings** preserves your River Dimensions, active Style, custom style catalog, Draw Mode, Highlight toggle, Waterfall defaults, and **Eraser Size** between OpenRCT2 sessions (including an informational heads-up if a style uses custom scenery/path objects missing from the current park).

---

## Beta Testing & Feedback

Water Wizard is in active **public beta**. If you run into a layout edge case or have suggestions:

- Report bugs or feature requests on [**GitHub Issues**](https://github.com/JeremyRadosh/Water-Wizard/issues).
- Helpful reports include a screenshot of the result, the Style/settings used, and (if possible) the `.park` save file.

---

## Repository, Development & Testing

- **Branch versions:** `v0.9173` across `main`, `develop`, and `experimental`.
- **Historical rollback:** `backups/river-waterfall-builder-v0.867.js` is preserved unchanged.
- **Standalone companion tools:**
  - [tools/poip/poip.js](https://github.com/JeremyRadosh/Water-Wizard/blob/main/tools/poip/poip.js) — `POIP` park object & map inspector.
  - [tools/ww-tester/ww-tester.js](https://github.com/JeremyRadosh/Water-Wizard/blob/main/tools/ww-tester/ww-tester.js) — `Water Wizard Tester` for saving/replaying test cases and diagnostic logs.
- **Documentation & policies:**
  - [Product requirements](https://github.com/JeremyRadosh/Water-Wizard/blob/main/docs/REQUIREMENTS.md)
  - [Development standards](https://github.com/JeremyRadosh/Water-Wizard/blob/main/docs/DEVELOPMENT_STANDARDS.md)
  - [Branching and release policy](https://github.com/JeremyRadosh/Water-Wizard/blob/main/docs/BRANCHING_AND_RELEASE_POLICY.md)
  - [Testing requirements](https://github.com/JeremyRadosh/Water-Wizard/blob/main/docs/TESTING_REQUIREMENTS.md)
  - [Test harness and fixtures](https://github.com/JeremyRadosh/Water-Wizard/blob/main/tests/README.md)
  - [Release history](https://github.com/JeremyRadosh/Water-Wizard/blob/main/CHANGELOG.md)

`src/` contains plugin code; `tools/` contains developer utilities; `tests/` contains 52 offline regression harnesses, ESLint static analysis, `.park` fixtures, and accepted `TC04` baselines. Offline CI checks do not replace in-game OpenRCT2 acceptance.

### Release Promotion Policy

Work is developed on short-lived branches and `experimental`, verified in-game in OpenRCT2 before promotion to `develop`, and promoted into `main` only with explicit owner acceptance, passing CI checks, and updated **README.md** and **CHANGELOG.md** (enforced by `.github/workflows/main-release-docs.yml`).
