# Implementation Plan: Public pages read from Supabase

Spec: [`docs/SPEC-supabase-services.md`](../docs/SPEC-supabase-services.md) · Task list: [`tasks/todo-supabase-services.md`](todo-supabase-services.md)

## Overview
Switch the 7 remaining public data sources from `public/data/*.json` to Supabase queries, one data
source per task. Each task changes the model, the data access and every consumer of that model
together, so the build stays green and each page can be checked on its own.

Done already: `SisterProjectsService` → `ProjectsService` (file `projects.service.ts`), build passing.

## Architecture Decisions
- **Vertical slice = one table.** Model → service/loader → components that use the model. Switching a
  model to `Tables<'x'>` breaks its consumers at compile time, so they must change in the same task.
- **Services keep `Observable` signatures** (`from(query).pipe(map(...))`), matching `PartnersService`
  and `AdminDataService`. Components keep `.subscribe()`.
- **Tools / Organizations use `resource({ loader })`.** The loader calls the Supabase client and throws
  on `error`; templates keep their loading / error / empty branches.
- **Filters in the query, not in JS.** `.eq` / `.order` / `.limit` / `.maybeSingle`.
- **Explicit `is_published` filter on news and resources**, because an authenticated admin can read
  drafts through RLS.
- **SSR double fetch accepted.** No TransferState.
- **`public/data/*.json` stay on disk.**
- **Verification is build + browser check against local Supabase.** No new unit tests.

## Dependency Graph
```
Supabase client (exists) ── database.types.ts (exists)
        │
        ├── Partner ─── PartnersService ─── members.component            (T1)
        ├── SisterProject ─── ProjectsService ─── projects page, project-card   (T2)
        ├── Event ─── EventsService ─── home, events-teaser              (T3)
        ├── NewsItem ─── NewsService ─── home, news-teaser, news, news-card,
        │                                 archive, news-detail           (T4)
        ├── Resource ─── ResourcesService ─── resources.component        (T5)
        ├── Tool ─── tools.ts (resource)                                 (T6)
        └── Organization ─── organizations.ts (resource)                 (T7)
```
The slices don't depend on each other. They only share `models/index.ts`, so they run one after another.
Order: the small, known pattern first (T1), then the slices with field renames (T2), then the slice with the most consumers (T4) early in Phase 2.

## Task List

### Phase 1: Services with simple ordering
- [x] Task 1: Partners: restore `sort_order` ordering and remove leftover JSON code
- [x] Task 2: Projects: `ProjectsService` + `SisterProject` from types + field renames
- [x] Task 3: Events: `EventsService` + `Event` from types

### Checkpoint A
- [ ] `npm run build` clean; Members, Projects and Home (events) match today's content

### Phase 2: Published content
- [x] Task 4: News: `NewsService` (published, latest, archived, by id) + `NewsItem` from types
- [x] Task 5: Resources: `ResourcesService` + `Resource` from types + `belongs_to_project`

### Checkpoint B
- [ ] Build clean; News, News detail, Archive, Home (news) and Resources match; drafts hidden when logged in as admin

### Phase 3: Pages with `httpResource`
- [x] Task 6: Tools: `resource()` + Supabase, `Tool` from types
- [ ] Task 7: Organizations: `resource()` + Supabase, `Organization` from types

### Checkpoint C: Complete
- [ ] `grep -rn "'/data/" src` is empty; no `/data/*.json` requests in the Network tab
- [ ] All spec Success Criteria checked; review with the user

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Optional fields become `string \| null` and break strict template / `@Input` types | Med | Fix in the same slice; prefer `@if (x)` guards over non-null assertions. The build is the gate. |
| `resource()` loaders and SSR: the server render must wait for the loader | N/A (no server render: every route is served as a client shell) | Check the SSR HTML (view-source) for Tools/Organizations in T6. If it is empty, fall back to the service + `toSignal` pattern. |
| `getById` for an unknown or unpublished id now returns `null` instead of `undefined` | Low | Map `null` → `undefined` in the service so `news-detail` keeps its not-found branch. |
| Resources with `publish_date = null` must stay last | Low | `nullsFirst: false`; check visually in T5. |
| Admin session leaks drafts onto public pages | Med | Explicit `.eq('is_published', true)`; check at Checkpoint B while logged in. |
| Seed content differs from the JSON (seed was edited after the JSON) | Low | Compare against the seed, not the JSON; note any differences instead of "fixing" them. |

## Open Questions
None.
