# Implementation Plan: Truncated titles in admin tables

Spec: `docs/SPEC-admin-title-truncation.md` · Todo: `tasks/todo-admin-title-truncation.md`

## Overview
Give the title/name column of the three admin list tables a fixed width that truncates with `…`. Reuse the existing
`TruncateTitleDirective` so that only the truncated rows get a native tooltip.

## Architecture Decisions
- **Reuse `TruncateTitleDirective`:** it already handles "tooltip only when truncated" for the public cards.
  The check runs on hover, so it stays correct after a resize and is safe during SSR.
- **Put the width on an inner `<div>`, not the `<td>`:** without `table-fixed`, a width on a `td` is only a hint.
  Putting `truncate` on a block that has its own width (`w-80`) makes overflow and ellipsis work reliably, and that
  block also sets the column's width.
- **No shared table component:** the three tables differ, and adding a component for one cell would be more
  complexity than the change needs.

## Dependency Graph
```
TruncateTitleDirective (exists, unchanged)
    ├── admin-news.ts
    ├── admin-resources.ts
    └── admin-projects.ts
```
The three edits are independent. Do News first, check that the pattern works, then apply it to the other two.

## Task List
- [x] Task 1: News table: the title truncates and shows a tooltip
- [ ] Checkpoint A: build and browser check on News
- [ ] Task 2: Resources and Projects tables: apply the same pattern
- [ ] Checkpoint B: build and browser check on all three tables

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| At about 400px the table overflows horizontally | Low | The admin area is desktop-first. Note it and leave the layout as it is (out of scope). |
| Uncommitted edits in admin-news and admin-resources | Med | Make targeted edits on top of them and never revert them. |
| A `title` set by a hover sticks after the text changes (paging) | Low | Rows are re-created on each page (`track row.id`), and every new hover checks again. |

## Open Questions
- None. The width (`w-80`) and including Projects' Name are taken as accepted from the spec.
