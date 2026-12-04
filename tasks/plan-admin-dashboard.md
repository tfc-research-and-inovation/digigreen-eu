# Implementation Plan: Admin Dashboard

Spec: [`docs/SPEC-admin-dashboard.md`](../docs/SPEC-admin-dashboard.md) · Task list: [`tasks/todo-admin-dashboard.md`](todo-admin-dashboard.md)

## Overview
Replace the empty `/admin` placeholder with four read-only sections — Count tiles, Upcoming events,
Recently edited, Needs attention — backed by a new `DashboardDataService`. No DB, route or shell
changes.

## Architecture Decisions
- **Separate service, not `AdminDataService`.** Dashboard queries (counts, filters across tables)
  don't fit `page/getById/insert/update`; keeping them apart leaves the list/edit code untouched.
- **One `rxResource` per section.** A failing query only breaks its own section (spec criterion).
- **Pure helpers are exported and unit tested** (`todayIso`, `mergeRecent`, `timeAgo`). Supabase calls stay thin and are checked manually, as in the
  other admin sections.
- **Vertical slices.** Each task adds one section end-to-end (service method + template block), so
  the dashboard is usable after every task.
- **`today` passed in, not read inside queries.** Makes the date logic testable and consistent
  across sections within one page load.
- **Edit links reuse existing routes:** `/admin/{news|events|resources|projects}/:id`.
- **UI checks need your admin login.** I verify with `npm test` + `npm run build` and, where
  possible, SQL against the local DB; you do the browser check at the checkpoint.

## Dependency Graph
```
dashboard-data.service.ts (skeleton + todayIso)
   ├──► counts()          ──► Count tiles        (Task 1)
   ├──► upcomingEvents()  ──► Upcoming events    (Task 2)
   ├──► recent() + mergeRecent + timeAgo ──► Recently edited (Task 3)
   └──► attention()       ──► Needs attention    (Task 4)
```
Tasks 2–4 depend only on the Task 1 skeleton; they're independent of each other.

## Task List

### Phase 1: Foundation + first section
- [x] Task 1: Service skeleton, `todayIso`, `counts()`, Count tiles in the dashboard

### Phase 2: Remaining sections
- [x] Task 2: Upcoming events
- [x] Task 3: Recently edited (`mergeRecent`, `timeAgo` + unit tests)
- [x] Task 4: Needs attention (five checks)

### Checkpoint: Complete
- [x] `npm test` and `npm run build` pass
- [ ] You check, logged in: the five manual checks in the spec's Testing Strategy
- [ ] Spec success criteria ticked

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| ~15 small queries on page load | Low | Counts use `head: true`; lists are `limit 5`; local and remote are fast enough for an admin page. Revisit with an RPC only if it feels slow. |
| `null` vs `''` for image/logo fields | Med | Filter with `.or('image_url.is.null,image_url.eq.')` etc.; verify against seed data in SQL. |
| Browser timezone vs DB `date` for "today" | Low | Use local `YYYY-MM-DD` (spec); an event today counts as upcoming all day. |
| Needs attention gets long (no cap, by decision) | Low | Simple list; revisit if it becomes noisy. |
| Projects use `name`, others `title` | Low | Map to a common `{ section, id, label }` shape in the service. |

## Open Questions
None.
