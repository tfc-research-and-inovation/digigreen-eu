# Implementation Plan: Admin Events

Spec: [`docs/SPEC-admin-events.md`](../docs/SPEC-admin-events.md) · Task list: [`tasks/todo-admin-events.md`](todo-admin-events.md)

## Overview
Add an Events section to `/admin` that copies the Projects section: a guarded list page (sorted by
`event_date desc`) and a create/edit signal form, backed by a new RLS migration that lets
`authenticated` insert and update `events`.

## Architecture Decisions
- **Copy, don't abstract.** `admin-events.ts` / `admin-event-edit.ts` mirror the Projects pair
  (explicit columns and fields), as `SPEC-admin.md` decided for every section.
- **One shared change:** `AdminDataService.page(table, page, orderBy = 'created_at')`. Events pass
  `'event_date'`. Default keeps News/Resources/Projects identical.
- **Migration first.** Without the insert/update policies, Save fails with an RLS error, so the
  database slice goes before the form.
- **Migration verified in SQL.** `set local role authenticated` / `anon` inside a rolled-back
  transaction proves the policies without needing your password.
- **UI checks need your admin login.** `adminGuard` requires a real session; I can't sign in for you.
  I verify with the build, and you run the browser check at the checkpoint.

## Dependency Graph
```
migration (insert/update for authenticated) ─────────────────┐
                                                              ▼
AdminTable + page(orderBy) ──► AdminEvents list ──► AdminEventEdit form (create/edit + Save)
                 ▲                  ▲                         ▲
     admin.routes.ts (list route) ──┘    admin.routes.ts (:id route)
     admin-shell.ts (menu item)
```

## Task List

### Phase 1: Database
- [x] Task 1: Migration `<ts>_admin_events_rls.sql`, applied locally, verified in SQL

### Phase 2: Admin UI
- [x] Task 2: Events list (`page()` orderBy, `AdminTable`, list component, route, menu item)
- [x] Task 3: Event create/edit form (component + `:id` route)

### Checkpoint: Complete
- [x] `npm run build` clean
- [ ] You check, logged in: list order and paging, edit, create, DB error shown, other lists unchanged
- [ ] Spec success criteria ticked

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| `migration up` applies other pending migrations too | Low | Run `npx supabase migration list --local` first; only the new one should be pending. |
| Empty `event_date` on a new event sends `''` → Postgres date error | Low | Accepted, same as News `publish_date`: the DB error shows on the form. |
| `page()` change affects the other lists | Low | Default argument; check the News/Resources/Projects order at the checkpoint. |
| `is_upcoming` edits change the public Home page immediately | Expected | That is the purpose; noted in the checkpoint check. |
| Remote has no policy yet → Save fails in production | Med | Migration must be pushed to the remote before the admin uses Events there (your step). |

## Open Questions
None.
