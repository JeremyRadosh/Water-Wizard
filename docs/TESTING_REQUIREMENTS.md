# Regression Testing and Acceptance Requirements

This document defines **how Water Wizard behavior is validated**. It does not record current test status, test runs, or open defects. Those belong in GitHub Issues, CI results, and test reports.

## 1. Testing Principles

### TEST-01 — Reproducibility

- **TEST-01.01** — Water Wizard's testing tools must support reproducible construction scenarios by preserving the test park, selected construction areas, relevant construction settings, waterfall configurations, and expected results.
- **TEST-01.02** — Testing tools must allow users to save and reload named test cases, including river selections and individual waterfall step counts and pool-width settings.
- **TEST-01.03** — Loaded test-case settings must remain adjustable before construction.

### TEST-02 — Independent Verification

- **TEST-02.01** — Automated regression tests must independently evaluate the terrain and water geometry produced by Water Wizard against established construction requirements and terrain invariants.
- **TEST-02.02** — Tests must not rely solely on hard-coded expected results derived from previously successful construction scenarios.
- **TEST-02.03** — The testing framework must support new, previously unseen terrain configurations to verify that construction algorithms generalize beyond known test cases.

### TEST-03 — Offline First and Testing Environment Preservation

- **TEST-03.01** — Water Wizard development must prioritize automated offline regression testing to identify and correct defects before requiring manual in-game testing.
- **TEST-03.02** — The testing framework must execute applicable regression scenarios automatically against proposed code changes.
- **TEST-03.03** — The testing framework must evaluate terrain geometry, water continuity, preservation of existing terrain and water, and other applicable construction requirements.
- **TEST-03.04** — The testing framework must report individual test results, including failures and diagnostic information.
- **TEST-03.05** — The testing framework must distinguish between simulated or independently calculated results and tests executed using the actual OpenRCT2 game engine.
- **TEST-03.06** — Manual in-game testing should be reserved primarily for visual verification, functionality that cannot be reliably tested offline, and final acceptance.
- **TEST-03.07** — The automated regression testing environment must be maintained as a permanent, version-controlled component of the Water Wizard repository, including harness source code, scenario definitions, baseline test parks, test settings, and documentation necessary to reproduce test executions.
- **TEST-03.08** — Changes to the testing framework must be committed to GitHub.
- **TEST-03.09** — Test results must identify the plugin version, testing framework revision, and baseline data used.

### TEST-04 — Test Isolation

- **TEST-04.01** — Each automated regression test must execute independently, ensuring that changes made during one test cannot influence the results of another.
- **TEST-04.02** — The testing framework must support running multiple independent test cases in a single automated test session.

### TEST-05 — Clear Test Outcomes

- **TEST-05.01** — The automated testing framework must produce a test execution report identifying the outcome of each test as **PASS, FAIL, BLOCKED, or NOT RUN**.
- **TEST-05.02** — For each test, the report must include sufficient diagnostic information to explain failures and support troubleshooting.
- **TEST-05.03** — Each test execution report must identify the plugin version, testing framework revision, and test configuration used.
- **TEST-05.04** — Test results and defect tracking must be maintained separately from the requirements documents.

## 2. Terrain and Water Invariants

### TEST-06 — Terrain Geometry Integrity

- **TEST-06.01** — The automated testing framework must verify that terrain generated or modified by Water Wizard maintains geometrically valid connections between adjacent tiles.
- **TEST-06.02** — Validation must detect incompatible shared-edge elevations, misaligned corners, unintended gaps, spikes, and other terrain discontinuities.
- **TEST-06.03** — Terrain validation must account for intentional elevation changes, including cliffs and waterfalls, without incorrectly identifying valid geometry as defective.

### TEST-07 — Terrain and Water Continuity

- **TEST-07.01** — The automated testing framework must verify that Water Wizard creates continuous and correctly connected terrain and water features.
- **TEST-07.02** — Validation must confirm that riverbeds, riverbanks, waterfall pools, and connections to existing bodies of water form the intended geometry without unintended gaps, barriers, or disconnected sections.
- **TEST-07.03** — The framework must distinguish intentional elevation changes and water-level transitions from construction defects.

### TEST-08 — Existing Water Preservation

- **TEST-08.01** — Existing water levels remain unchanged unless the construction operation explicitly requires modifying them.
- **TEST-08.02** — Terrain beneath existing water can be modified to establish proper connections between waterways.
- **TEST-08.03** — Modifications to submerged terrain do not unintentionally drain, raise, or disconnect existing bodies of water.
- **TEST-08.04** — Water-level preservation is validated independently of terrain geometry.

### TEST-09 — Protection of Unrelated Terrain and Scenery

- **TEST-09.01** — Construction operations do not modify terrain outside the authorized construction footprint.
- **TEST-09.02** — Existing scenery, rides, paths, and other map elements are preserved unless their modification is explicitly authorized.
- **TEST-09.03** — Construction operations do not unintentionally modify existing water outside the intended construction area.
- **TEST-09.04** — Any modifications extending beyond the original user selection are permitted only when explicitly authorized by the user.
- **TEST-09.05** — The testing framework detects and reports unauthorized modifications by comparing the map state before and after construction.

### TEST-10 — Construction Configuration Coverage

- **TEST-10.01** — Validate construction across straight, curved, diagonal, and branching waterways.
- **TEST-10.02** — Validate waterways with varying widths, depths, and water levels.
- **TEST-10.03** — Validate construction involving different terrain elevations, including slopes, cliffs, and elevation transitions.
- **TEST-10.04** — Validate connections between waterways with different widths, alignments, and lateral offsets.
- **TEST-10.05** — Validate construction at map boundaries and near existing map features.
- **TEST-10.06** — Include combinations of these configurations to detect defects that may not appear when each condition is tested independently.
- **TEST-10.07** — Include previously unseen configurations to verify that construction algorithms generalize beyond established regression scenarios.

## 3. Regression Scenario Coverage

### TEST-11 — River and Lake Connection Testing

- **TEST-11.01** — Validate connections between rivers and existing bodies of water at the same elevation.
- **TEST-11.02** — Validate connections between rivers and existing bodies of water at different elevations, including appropriate waterfall construction.
- **TEST-11.03** — Validate connections involving straight, curved, diagonal, and irregular shoreline configurations.
- **TEST-11.04** — Verify that riverbeds and banks transition smoothly into existing shorelines without unintended barriers, gaps, or terrain discontinuities.
- **TEST-11.05** — Verify that existing water levels are preserved and that underwater terrain is correctly reshaped where necessary.
- **TEST-11.06** — Validate connections involving multiple existing bodies of water and combinations of different elevations.
- **TEST-11.07** — Maintain regression coverage for previously identified river/lake connection defects without relying exclusively on their original test configurations.

### TEST-12 — Cliff and Elevation Transition Testing

- **TEST-12.01** — Validate river and waterfall construction across cliffs, steep slopes, and abrupt terrain elevation changes.
- **TEST-12.02** — Validate transitions between flat terrain regions at different elevations.
- **TEST-12.03** — Verify that construction correctly identifies and accommodates existing terrain boundaries without unintentionally altering surrounding landforms.
- **TEST-12.04** — Validate construction where elevation changes occur at different angles, orientations, and positions relative to the selected waterway.
- **TEST-12.05** — Verify that terrain transitions maintain valid shared-edge and corner geometry, including intentional vertical cliff faces.
- **TEST-12.06** — Include irregular and previously unseen cliff configurations to verify that construction algorithms generalize beyond established regression scenarios.
- **TEST-12.07** — Maintain regression coverage for previously identified cliff-transition defects without relying exclusively on their original test configurations.

### TEST-13 — Waterfall Construction Testing

- **TEST-13.01** — Validate singular and stepped waterfall construction across varied height differences and available horizontal distances.
- **TEST-13.02** — Validate waterfalls with narrow horizontal runs, multiple pools, and unequal drop heights.
- **TEST-13.03** — Validate laterally offset and unequal-width river mouths without forcing alignment.
- **TEST-13.04** — Verify placement and stacking of waterfall scenery objects at appropriate elevations.
- **TEST-13.05** — Verify continuity of source water, intermediate pools, and downstream water while preserving existing water levels unless authorized.
- **TEST-13.06** — Include previously unseen waterfall arrangements and retain regression coverage for known defects.

### TEST-14 — Decorations and Effects Testing

- **TEST-14.01** — Verify the identity, placement, elevation, orientation, and coloring of decorative scenery objects.
- **TEST-14.02** — Verify that decoration placement respects applicable support and occupancy constraints.
- **TEST-14.03** — Validate optional waterfall churn and mist effects when enabled.
- **TEST-14.04** — Verify that optional effects do not unintentionally alter correct terrain, water, rides, or unrelated scenery.

## 4. Release Acceptance

### TEST-15 — Release Validation

- **TEST-15.01** — Each testable release must pass available syntax and static checks.
- **TEST-15.02** — Each testable release must pass all applicable automated regression checks or explicitly document any unresolved failures and limitations.
- **TEST-15.03** — Outstanding manual or in-game verification must be clearly identified; offline simulations must not be represented as in-game execution.

### TEST-16 — Rollback and Promotion

- **TEST-16.01** — Preserve known-good rollback artifacts independently of ongoing development.
- **TEST-16.02** — Do not promote an experimental build as an accepted release without documented acceptance evidence.
- **TEST-16.03** — Record the plugin version and supporting test evidence for each accepted release.

### TEST-17 — Regression Test Retention

- **TEST-17.01** — Retain automated regression tests for corrected defects after one-off diagnostic tools have been retired.
- **TEST-17.02** — Keep retained tests reproducible and executable as the plugin and testing framework evolve.
- **TEST-17.03** — Update or replace obsolete tests only with documented justification, preserving coverage of the underlying requirement.

## 5. Traceability

- **TEST-18.01** — Tests must reference applicable product requirement identifiers and associated GitHub Issues when relevant.
- **TEST-18.02** — Individual run results, screenshots, logs, and defect status must be tracked as project artifacts and Issues, not as changes to this requirements document.
