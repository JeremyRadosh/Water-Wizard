# Branching and release policy

## Purpose

Keep Water Wizard's accepted code reliable while allowing rapid, isolated development and frequent test builds. This policy is the agreed workflow; documenting it does not itself enable GitHub branch protection.

## BRANCH — Branch management

- **BRANCH-01.01:** Maintain one permanent branch, `main`, as the latest version explicitly accepted by the project owner after in-game OpenRCT2 testing.
- **BRANCH-01.02:** Create temporary branches from `main` for feature development, bug fixes, and experiments; use descriptive names such as `feature/waterfall-churn` and `fix/lake-joins`.
- **BRANCH-01.03:** Do not maintain permanent `prod`, `test`, `dev`, or `release` branches.
- **BRANCH-01.04:** Keep experimental or unaccepted plugin changes off `main`.
- **BRANCH-01.05:** Delete temporary branches after their changes are accepted and merged; preserve commit and pull-request history.

## TEST — Verification and approval

- **BRANCH-02.01:** Propose changes to `main` using pull requests.
- **BRANCH-02.02:** Run applicable automated regression tests before a change is eligible for acceptance. Failed required checks block promotion.
- **BRANCH-02.03:** Provide a testable ZIP for in-game review whenever the change requires OpenRCT2 acceptance.
- **BRANCH-02.04:** Require explicit project-owner approval following in-game testing before merging plugin changes to `main`. Automated test success alone is insufficient.
- **BRANCH-02.05:** Distinguish clearly between *ready for testing* and *accepted for release*.
- **BRANCH-02.06:** Never automatically merge a plugin change solely because automated checks pass.
- **BRANCH-02.07:** Documentation and test-infrastructure updates may be reviewed independently of plugin releases; they must not implicitly promote unaccepted plugin code.

## RELEASE — Versions and rollback

- **BRANCH-03.01:** Create immutable version tags on `main` for accepted releases; do not use long-lived release branches.
- **BRANCH-03.02:** Associate each accepted tag with its release ZIP containing the single unversioned JavaScript filename, with the version recorded in source metadata.
- **BRANCH-03.03:** Allow multiple experimental/test builds from one temporary branch without tagging or promoting them as accepted releases.
- **BRANCH-03.04:** Retain prior accepted tags and the designated known-good rollback for recovery.
- **BRANCH-03.05:** Never infer that a version is accepted solely because it has passed automated tests or has been packaged.

## ENFORCEMENT — GitHub configuration

- **BRANCH-04.01:** Configure protection/rulesets for `main` to require pull requests and applicable CI status checks, where supported by repository settings and plan.
- **BRANCH-04.02:** Disable automatic merge for plugin changes; human acceptance remains a separate project decision.
- **BRANCH-04.03:** Do not claim repository settings enforce this policy until those settings have been configured and verified.
- **BRANCH-04.04:** Where GitHub cannot technically require the owner's in-game sign-off, record that sign-off explicitly in the pull request before merging.

## Standard workflow

- **BRANCH-05.01:** Branch from accepted `main`.
- **BRANCH-05.02:** Develop and iterate on the temporary branch.
- **BRANCH-05.03:** Run offline tests and capture results.
- **BRANCH-05.04:** Supply the test build for OpenRCT2 review, as applicable.
- **BRANCH-05.05:** Obtain explicit acceptance, then merge into `main`.
- **BRANCH-05.06:** Tag and package the accepted release.
- **BRANCH-05.07:** Delete the merged temporary branch.

## Current-state note

This document defines the policy. It does not retroactively establish acceptance of any existing development build, create release tags, or confirm branch-protection settings. The v0.867 rollback designation remains unchanged unless explicitly updated.
