# Todo: Admin Events

Spec: `docs/SPEC-admin-events.md` · Plan: `tasks/plan-admin-events.md`

## Task 1: Events write policies (migration, local) ✅
**Description:** Let logged-in users insert and update events; apply to the local DB only.
**Acceptance:**
- [x] `supabase/migrations/20261203120000_admin_events_rls.sql`: `grant insert, update on public.events to authenticated` + policies "Admin insert events" / "Admin update events"
- [x] Applied locally with `npx supabase migration up` (all 5 earlier migrations were already applied; only this one was pending); no reset
- [x] Existing migrations untouched
**Verification:**
- [x] In a rolled-back transaction: `set local role authenticated` → insert + update succeed; `set local role anon` → insert/update fail
- [x] Event row count unchanged afterwards (7)
**Dependencies:** None · **Files:** `supabase/migrations/20261203120000_admin_events_rls.sql` · **Scope:** XS

## Task 2: Events list in the admin ✅ (code; your logged-in check pending)
**Description:** `/admin/events` list page, sorted by `event_date desc`, reachable from the sidemenu.
**Acceptance:**
- [x] `AdminTable` includes `'events'`; `page(table, page, orderBy = 'created_at')` orders by `orderBy` desc
- [x] `AdminEvents` mirrors `AdminProjects`: heading + Add button, columns title (truncated) · event_date (`dd-MM-yyyy`) · event_type · is_upcoming · Actions (Edit link, no-op Delete), Prev/Next paging, loading and error states
- [x] Route `events` (after `news`) and menu item "Events" (`fa-solid fa-calendar-days`) after News
**Verification:**
- [x] `npm run build`
- [ ] Logged in (you): Events menu item highlights; 7 events, latest date first; News/Resources/Projects still newest-created first
**Dependencies:** None (Task 1 only needed for Save) · **Files:** `admin/admin-data.service.ts`, `admin/events/admin-events.ts`, `admin/admin.routes.ts`, `admin/shell/admin-shell.ts` · **Scope:** M

## Task 3: Event create/edit form ✅ (code; your logged-in check pending)
**Description:** `/admin/events/:id` signal form, `new` creates a row; mirrors `AdminProjectEdit`.
**Acceptance:**
- [x] Fields: title, description (textarea), event_date (date), event_time, location, event_type, registration_url, url, is_upcoming (checkbox)
- [x] `NULLABLE = ['description', 'event_time', 'location', 'event_type', 'registration_url', 'url']`; `toModel` on load, `toPatch` on save
- [x] Save → insert/update then back to `/admin/events`; error → message under the form, stay; Cancel → back
- [x] Route `events/:id`
**Verification:**
- [x] `npm run build`
- [ ] Logged in (you): edit an event and save → list shows the change; add an event → appears in the list; `event_type = 'Party'` → DB check-constraint error shown on the form
**Dependencies:** Task 1, Task 2 · **Files:** `admin/events/admin-event-edit.ts`, `admin/admin.routes.ts` · **Scope:** S

## Checkpoint: Complete
- [x] `npm run build` clean
- [ ] Your browser check (Tasks 2 and 3) passed
- [ ] Spec success criteria ticked
- [ ] Reminder: push the migration to the remote before using Events in production
