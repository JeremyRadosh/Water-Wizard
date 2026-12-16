# Water Wizard — Development Standards

## Source of truth

- The GitHub repository is authoritative for code, development standards, relevant technical design notes, and enduring requirements. A standalone architecture document is optional, not a prerequisite for current development.
- GitHub Issues are authoritative for bugs, planned features, investigations, and verification tasks. Do not maintain a duplicate backlog Markdown list.
- One GitHub Projects board tracks Water Wizard and supporting tools (including Park Object Inventory Probe, or POIP).
- Conversation memory is supplementary. Review relevant repository documents and open Issues before changes.
- Explicitly mark unverified historical details as needing confirmation rather than treating them as established facts.

## Naming and versioning

- The main product is **Water Wizard**; its single-file plugin source is `src/water-wizard.js`.
- Supporting development tools live under `tools/` and are not part of the end-user Water Wizard plugin:
  - **Park Object Inventory Probe (POIP):** `tools/poip/poip.js` (deployed locally as `poip.js`).
  - **Water Wizard Tester:** `tools/ww-tester/ww-tester.js` (deployed locally as `ww-tester.js`).
- **Supporting tool versions (POIP, Water Wizard Tester) use three digits after the decimal point:** `v0.001`, `v0.002`, …, `v0.021`. Do not abbreviate (e.g., do not write `v0.21`).
- **Water Wizard versions** use four digits after the decimal point (e.g., `0.9117` / `v0.9117`).
- Version values must agree across source header, `PLUGIN_VERSION` constant, plugin UI/version label, and changelog entries.

## Build and delivery

- GitHub is the distribution and version-control channel; standalone ZIP packaging is retired.
- For local in-game testing, copy `src/water-wizard.js` (and supporting tools such as `tools/ww-tester/ww-tester.js` or `tools/poip/poip.js` when needed) directly into OpenRCT2's plugin directory (`Documents\OpenRCT2\plugin\`).
- Before handing off a build for in-game testing: verify JavaScript syntax (`node --check`), version consistency, and applicable offline regression/static-analysis checks. Report exactly what was and wasn't tested.
- Do not claim to have tested code in OpenRCT2 unless it was actually executed there. Offline checks are not substitutes for in-game testing.

## Changes and regression discipline

- **No scenario-specific hardcoding:** Never ship single-park coordinate stencils, hardcoded tile patches, or one-off workarounds tuned to a specific test park inside `src/water-wizard.js`. Fixes must be general across arbitrary parks.
- **Keep test and debug tooling separate from the plugin:** Keep end-user Water Wizard UI and code free of developer test buttons, debug tracers, and diagnostic viewers wherever possible; put developer test controls in standalone companion tools under `tools/` (such as Water Wizard Tester or POIP) or offline harnesses under `tests/`.
- Review established requirements and relevant Issues before implementing.
- Record the intended behavior, reproduction steps, and acceptance criteria for defects and changes.
- Preserve known-good rollback builds; do not silently replace a rollback designation.
- Run available offline regression checks for terrain/water behavior, including independent clean-state runs for spatially overlapping test scenarios.
- Distinguish **new development/change in behavior** from **verification-only testing** in Issues and planning.
- User-reported bugs with accompanying evidence authorize investigation and implementation without repeated permission requests; commit/deploy a testable build when a concrete fix is ready.
- Track results as verified, failed, or untested. Do not promote an experimental build to last-known-good without explicit confirmation.

## Project workflow

- Use one project board for main plugin and supporting tools.
- Board states: **Backlog → Ready → In Progress → Testing → Done**, with **Blocked** as a special state where supported.
- Issue classification: component (Water Wizard, POIP, Testing Infrastructure, Documentation) and work type (Bug, Feature, Investigation, Verification).
- Every PR targeting `main` must include meaningful updates to both root `CHANGELOG.md` and `README.md` reflecting the accepted release. The `Main promotion documentation` CI workflow automatically checks that both files changed. The author updates the content before merge; CI does not generate release claims. Keep `main` unchanged without explicit owner acceptance.
- Supporting tools may be retired when no longer necessary, while retaining automated tests that protect against regressions.

## Release checklist

- [ ] Read current requirements, development standards, relevant technical notes, and Issues.
- [ ] Confirm scope, version increment, and rollback base.
- [ ] Implement and run syntax/static checks.
- [ ] Run applicable offline regression tests and record results.
- [ ] Verify version strings agree across source header, constant, and UI.
- [ ] Before any merge to `main`, update both root `CHANGELOG.md` and `README.md` with verified information and pass the main-promotion documentation check.
- [ ] Record any required in-game testing as **pending** until the user confirms it.
- [ ] Link release tag, commit, and relevant Issues.
