# Changelog

Only verified development and release milestones are listed. A version being present on `develop` or `experimental` does **not** mean it was released from `main`.

## [Unreleased] — develop

### v0.9114 — development baseline (PR #28)
- Promoted `experimental` to `develop` through [PR #28](../../pull/28).
- Adds configurable landscaping edge width with live highlight preview and Forest/Sandy outer halo painting, Tropical Beach naming, numeric `+/-` steppers, dropdown single-select UI controls, and wider side-by-side controls.
- *Note:* `main` release acceptance remains separate; `main` is still at v0.9080.

### v0.9098 — November 23, 2026 (earlier development baseline)
- Promoted the accepted v0.9098 `experimental` branch to `develop` through [PR #25](../../pull/25).
- In-game regression acceptance recorded for TC04, TC06, TC07 and TC08, including varied TC08 waterfall drop configurations. Closed defects [#16](../../issues/16), [#17](../../issues/17), [#9](../../issues/9) and [#23](../../issues/23).
- Includes compact Water Wizard main-window work and stepped-waterfall bank/face-placement changes developed in v0.9095–v0.9098.
- Corrected an obsolete version assertion in an automated regression; offline tests, static analysis, historical-PARK tests and test-build checks all passed for the promotion candidate.

### v0.9094 — November 22, 2026 (earlier development baseline)
- Accepted TC06 repeat-build behavior and visible completion/failure messaging; promoted through [PR #21](../../pull/21).

## main branch

### v0.9080 — Previous stable branch source
- `main` remained at v0.9080 when v0.9098 was promoted to `develop`. No claim of a new `main` release is made here.

## Preserved rollback

- **v0.867:** historical known-good rollback retained at `backups/river-waterfall-builder-v0.867.js`. Not replaced by the later development promotion.

Future `main` promotions must update this file and the root README as part of their pull request. Date entries and acceptance claims must be grounded in actual release evidence.
