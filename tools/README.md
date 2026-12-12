# Supporting OpenRCT2 plugin tools

These standalone development tools are maintained separately from the end-user Water Wizard plugin. Retirement means **do not use for current development or park modification without an explicit decision to reactivate**.

| File | Status | Purpose |
| --- | --- | --- |
| `poip/poip.js` *(on `experimental`)* | **Active development tool** | Park Object Inventory Probe (POIP): scenery cataloging and arrangement capture/placement helper for future Water Wizard landscaping recipes; not part of the Water Wizard plugin |
| `check-main-promotion-docs.js` | **Active CI helper** | Verifies that `main` promotion PRs update root `README.md` and `CHANGELOG.md` |
| `rwb-unified-candidate-preview.js` | **Retired** | Experimental terrain-patch preview/applier targeting historical `Flatland_lake_test_results.park` after v0.9008; not a Water Wizard release |
| `waterfall-churn-ride-prototype.js` | **Retired** | Standalone River Rapids track-placement prototype for waterfall churn; not the production waterfall builder |

The legacy `park-object-inventory-probe.js` (v0.4) prototype was removed from the working tree after `poip/poip.js` superseded it; its history remains in Git.

## Archive policy

- Preserve retired tool history in Git.
- Keep supporting tools out of the production Water Wizard plugin (`src/water-wizard.js`).
- Do not run retired terrain-changing prototypes on valuable parks.
- A retired tool may be reactivated only by an explicit project decision, with current compatibility and safety checks.

Supporting-tools requirements are documented in `docs/SUPPORTING_TOOLS_REQUIREMENTS.md`.
