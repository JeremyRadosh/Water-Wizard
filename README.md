# Water Wizard source backup

- `src/water-wizard.js`: v0.9069, Issue #3 test build.
- `backups/river-waterfall-builder-v0.867.js`: v0.867, established last-good rollback.

Each file was extracted unchanged from its corresponding original ZIP. Keep v0.867 immutable.

To commit from a local clone of the repository, copy these two directories into the repository root, then run:

```sh
git add src/water-wizard.js backups/river-waterfall-builder-v0.867.js
git commit -m "Back up Water Wizard v0.9068 and rollback v0.867"
git push
```
