# Supporting OpenRCT2 plugin tools

These standalone development tools are retained in source control for historical reference. Retirement means **do not use for current development or park modification without an explicit decision to reactivate**. Retirement does not delete or change the original source.

| File | Status | Purpose |
| --- | --- | --- |
| `park-object-inventory-probe.js` | **Unclassified / presumed active** | Park-object inventory and diagnostic capture; review status separately |
| `rwb-unified-candidate-preview.js` | **Retired** | Experimental terrain-patch preview/applier targeting the historical `Flatland_lake_test_results.park` after v0.9008; not a Water Wizard release |
| `waterfall-churn-ride-prototype.js` | **Retired** | Standalone River Rapids track-placement prototype for waterfall churn; not the production waterfall builder |

## Archive policy

- Preserve the original source files and Git history.
- Do not package retired tools with production Water Wizard releases.
- Do not run retired terrain-changing prototypes on valuable parks.
- A tool may be reactivated only by an explicit project decision, with current compatibility and safety checks.

The supporting-tools requirements are documented in `docs/SUPPORTING_TOOLS_REQUIREMENTS.md`. This inventory records tool status; it does not imply their functionality has been incorporated into the production plugin.
