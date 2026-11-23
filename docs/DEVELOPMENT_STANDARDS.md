# Water Wizard — Development Standards

> **Status:** Initial working draft (2026-11-20). Review and refine as source code and regression assets are added. This document records established agreements and distinguishes proposed standards that require confirmation.

## Source of truth

- The GitHub repository is authoritative for code, development standards, relevant technical design notes, and enduring requirements. A standalone architecture document is optional, not a prerequisite for current development.
- GitHub Issues are authoritative for bugs, planned features, investigations, and verification tasks. Do not maintain a duplicate backlog Markdown list.
- One GitHub Projects board tracks Water Wizard and supporting tools (including Park Object Inventory Probe, or POIP).
- Conversation memory is supplementary. Review relevant repository documents and open Issues before changes.
- Explicitly mark unverified historical details as needing confirmation rather than treating them as established facts.

## Naming and versioning

- The main product is **Water Wizard**; its plugin source filename is `water-wizard.js`.
- The diagnostic tool is **Park Object Inventory Probe (POIP)**; its single source filename in release ZIPs is `park-object-inventory-probe.js`.
- **POIP versions use three digits after the decimal point:** `v0.001`, `v0.002`, …, `v0.005`. Do not abbreviate as `v0.5`.
- POIP's ZIP filename includes its version, for example `park-object-inventory-probe-v0.005.zip`; the JavaScript filename *inside* does not.
- Version values must agree across source header, version constant, plugin UI/version label, changelog, and release ZIP name.
- **Water Wizard version numbering:** preserve the latest verified source version, then document its established convention separately; do not infer a release sequence from the POIP convention.

## Build and delivery

- Provide a ZIP containing the single unversioned `.js` plugin file for each user-testable plugin build, unless the user requests a different form.
- Keep version identifiers in metadata/header and archive filename, not in the internal JavaScript filename.
- Before distributing: inspect ZIP members; verify filename conventions, version consistency, and JavaScript syntax. Report exactly what was and wasn't tested.
- Do not claim to have tested code in OpenRCT2 unless it was actually executed there. Offline checks are not substitutes for in-game testing.

## Changes and regression discipline

- Review established requirements and relevant Issues before implementing.
- Record the intended behavior, reproduction steps, and acceptance criteria for defects and changes.
- Preserve known-good rollback builds; do not silently replace a rollback designation.
- Run available offline regression checks for terrain/water behavior, including independent clean-state runs for spatially overlapping test scenarios.
- Distinguish **new development/change in behavior** from **verification-only testing** in Issues and planning.
- User-reported bugs with accompanying evidence authorize investigation and implementation without repeated permission requests; deliver a testable ZIP when a concrete fix is ready.
- Track results as verified, failed, or untested. Do not promote an experimental build to last-known-good without explicit confirmation.

## Project workflow

- Use one project board for main plugin and supporting tools.
- Suggested board states (to configure/verify): **Backlog → Ready → In Progress → Testing → Done**, with **Blocked** as a special state if supported.
- Suggested issue classification: component (Water Wizard, POIP, Testing Infrastructure, Documentation) and work type (Bug, Feature, Investigation, Verification).
- Every PR targeting `main` must include meaningful updates to both root `CHANGELOG.md` and `README.md` reflecting the accepted release. The `Main promotion documentation` CI workflow automatically checks that both files changed. The author updates the content before merge; CI does not generate release claims. Keep `main` unchanged without explicit owner acceptance.
- The support tools may be retired when no longer necessary, but retain automated tests that protect against regressions.

## Release checklist

- [ ] Read current requirements, development standards, relevant technical notes, and Issues.
- [ ] Confirm scope, version increment, and rollback base.
- [ ] Implement and run syntax/static checks.
- [ ] Run applicable offline regression tests and record results.
- [ ] Inspect ZIP structure and check all version strings.
- [ ] Before any merge to `main`, update both root `CHANGELOG.md` and `README.md` with verified information and pass the main-promotion documentation check.
- [ ] Record any required in-game testing as **pending** until the user confirms it.
- [ ] Link release, commit, and relevant Issues.

## To confirm during repository initialization

1. Import the actual latest-known-good Water Wizard and POIP sources before enforcing automatic version checks.
2. Verify the Water Wizard version numbering scheme against its code and prior release history.
3. Establish a CI validation script for archive members, source syntax, and version agreement.
4. Confirm GitHub Projects integration: issue creation access does not automatically imply board-management access.
