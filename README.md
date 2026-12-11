# Water Wizard

Water Wizard is an OpenRCT2 plugin that helps construct rivers and waterfalls, including terrain sculpting, water placement, waterfall layout and optional visual churn.

## Current code

- **Development baseline:** v0.9114 on `develop` (promoted via PR #28; includes landscaping width/halo controls, Forest and Tropical Beach options, numeric `+/-` steppers, and dropdown single-select UI).
- **Experimental branch:** `experimental` is used for iterative work and in-game test builds (also hosts the standalone `tools/poip/poip.js` development tool). It is not automatically a released version.
- **Stable branch:** `main` remains on the older v0.9080 code until a separately approved release promotion.
- **Historical rollback:** `backups/river-waterfall-builder-v0.867.js` is preserved unchanged.

The production plugin source is `src/water-wizard.js`. To test locally, copy `src/water-wizard.js` directly into OpenRCT2's plugin directory and check version information in the plugin before running a saved test case.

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
