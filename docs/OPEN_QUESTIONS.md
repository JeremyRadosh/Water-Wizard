# Open Design Questions

This document collects **unresolved product/design decisions** that need discussion. It is separate from requirements and testing specifications. When a question is resolved, record the resulting requirement or architecture decision and track any implementation through GitHub Issues. Do not use this document for task status.

## Waterfall geometry

- How should Water Wizard connect upper and lower river mouths of unequal widths without moving either mouth?
- Which user controls should govern the number of drops, pool widths, and cascading versus pooled arrangements?
- What constraints, if any, should apply to automatic waterfall churn and mist placement?

## Landscape design

- How should exemplar scenery arrangements be adapted to rivers of different shapes and sizes while preserving intended colors and object variants?
- Which bank-style options need distinct geometry versus decorative scenery only?

## Source/release verification — not product design questions

The following facts belong in a versioned release history, not in the product requirements:

- **Historical last-good rollback:** v0.863, subsequently superseded by **v0.867** following acceptance of the underwater-ridge correction.
- **More recent development:** builds reached the **v0.9068** series.
- **Current exact latest source version and formally accepted rollback:** verify from the source/release artifacts and owner's acceptance record. Do not assert v0.9068 was accepted merely because it was built.

Once source history is imported, move the verified release facts to `CHANGELOG.md` or a dedicated release-history document and remove this temporary verification note.
