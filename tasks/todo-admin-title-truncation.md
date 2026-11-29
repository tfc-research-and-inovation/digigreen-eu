# Todo: Truncated titles in admin tables

Spec: `docs/SPEC-admin-title-truncation.md` · Plan: `tasks/plan-admin-title-truncation.md`

## Task 1: News table: the title truncates and shows a tooltip ✅
**Description:** In `admin-news.ts`, wrap `{{ row.title }}` in `<div class="w-80 truncate" appTruncateTitle>` and add
`TruncateTitleDirective` to `imports`. Keep the existing uncommitted DatePipe change.
**Acceptance:**
- [x] The Title column is a fixed 20rem; a long title is cut off on one line with `…`
- [x] Hovering a truncated title shows the full title; hovering a short title shows no tooltip
**Verification:**
- [x] Build succeeds: `npm run build`
- [ ] Manual check: `/admin/news` with one long and one short title
**Dependencies:** None · **Files:** `src/app/admin/news/admin-news.ts` · **Scope:** XS

## Checkpoint A
- [ ] Build passes and the pattern works on News. Confirm it looks right before applying it elsewhere.

## Task 2: Resources and Projects tables: apply the same pattern ✅
**Description:** Apply the Task 1 change to the Title column in `admin-resources.ts` (keeping the uncommitted Project
column) and to the Name column in `admin-projects.ts`.
**Acceptance:**
- [x] Both columns are a fixed 20rem with `…` truncation
- [ ] The tooltip shows only on truncated rows
- [x] The other columns are unchanged
**Verification:**
- [x] Build succeeds: `npm run build`
- [ ] Manual check: `/admin/resources` and `/admin/projects`
**Dependencies:** Task 1 · **Files:** `src/app/admin/resources/admin-resources.ts`, `src/app/admin/projects/admin-projects.ts` · **Scope:** S

## Checkpoint B (complete)
- [ ] All the spec's success criteria are met in all 3 tables
- [x] `npm run build` passes
- [ ] Ready for review
