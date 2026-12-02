# Spec: Admin Events

Extends [`SPEC-admin.md`](SPEC-admin.md). Same pattern as News, Resources and Projects.

## Objective
The admin can list, create and edit events in `/admin`, so events (and the Home page's "Upcoming
Events") can change without touching the database by hand.

### User stories
- In the sidemenu I click **Events** → a table of all events, latest `event_date` first, 10 per page,
  Prev / Next, with Edit and Delete icons (Delete does nothing, as in the other sections).
- **Add** opens `/admin/events/new` with an empty form; **Save** inserts the row and returns to the list.
- **Edit** opens `/admin/events/:id` with every non-system field prefilled; **Save** updates the row
  and returns to the list; **Cancel** returns without saving.
- A database error (e.g. an invalid `event_type`, a missing `event_date`) is shown under the form and
  the page stays open.

## Routes
| Path | Component |
|---|---|
| `/admin/events` | `AdminEvents` (list) |
| `/admin/events/:id` (`new` = create) | `AdminEventEdit` |

Both are children of the guarded `AdminShell` route in `admin.routes.ts`, after `news`.

## List columns
Order: `event_date desc` (latest/upcoming first). `AdminDataService.page()` gets an optional
`orderBy` argument (default `'created_at'`), so News, Resources and Projects are unchanged.

title (truncated with tooltip, `appTruncateTitle`), event_date (`date: 'dd-MM-yyyy'`, as in News),
event_type, is_upcoming, Actions.

## Edit form fields (all columns except `id`, `created_at`, `updated_at`)
| Field | Input | Nullable on save (`'' → null`) |
|---|---|---|
| title | `<input>` | no (required in DB) |
| description | `<textarea rows="5">` | yes |
| event_date | `<input type="date">` | no (required in DB) |
| event_time | `<input>` (free text, e.g. `16.30 - 17.45 CET`) | yes |
| location | `<input>` | yes |
| event_type | `<input>` (plain, like `resource_type`; DB check constraint validates) | yes |
| registration_url | `<input>` | yes |
| url | `<input>` | yes |
| is_upcoming | checkbox | no |

`is_upcoming` stays a manual flag (unchanged behaviour).

## Database
New migration `supabase/migrations/<ts>_admin_events_rls.sql`:
```sql
grant insert, update on public.events to authenticated;
create policy "Admin insert events" on public.events for insert to authenticated with check (true);
create policy "Admin update events" on public.events for update to authenticated using (true) with check (true);
```
No read policy is needed: `events` is already readable by `anon` and `authenticated` (all rows).
`anon` stays read-only. **Applied locally** with `npx supabase migration up` (no reset); the remote
is not touched.

## Tech Stack / Code Style
Angular 21 standalone, signal forms (`form`, `FormField`), `rxResource`, Tailwind, Font Awesome.
Copy the Projects files' structure:
```ts
const NULLABLE = ['description', 'event_time', 'location', 'event_type', 'registration_url', 'url'];

protected readonly model = signal({ title: '', description: '', event_date: '', /* … */ is_upcoming: false });
protected readonly f = form(this.model);
// save(): toPatch(model, NULLABLE) → isNew ? admin.insert('events', row) : admin.update('events', id, row)
```

## Project Structure (files touched)
```
supabase/migrations/<ts>_admin_events_rls.sql   → new
src/app/admin/admin-data.service.ts              → AdminTable += 'events'; page(table, page, orderBy = 'created_at')
src/app/admin/admin.routes.ts                    → 2 routes
src/app/admin/shell/admin-shell.ts               → menu item "Events" (fa-solid fa-calendar-days), after News
src/app/admin/events/admin-events.ts             → new (list)
src/app/admin/events/admin-event-edit.ts         → new (form)
```

## Commands
```bash
npx supabase migration up     # local only
npm run build
npm start                     # http://localhost:4200/admin
```

## Testing Strategy
No new unit tests (same as the other admin sections). Verification:
1. `npm run build` passes.
2. The migration applies locally; a logged-in admin can insert and update events and `anon` still can't.
3. Manually, logged in as admin: list shows 7 events, latest `event_date` first, with paging; edit one (e.g. toggle `is_upcoming`) → value
   changed and Home's Upcoming Events reflects it; add a new event → it appears in the list; an invalid
   `event_type` shows the DB error and stays on the form.

## Boundaries
- **Always:** follow the existing admin files line for line where possible; keep `toModel`/`toPatch`.
- **Ask first:** applying anything to the remote; changing the public events page/service; adding validation.
- **Never:** implement delete; change existing migrations; commit secrets.

## Success Criteria
- [ ] "Events" appears in the sidemenu after News and is highlighted when active.
- [ ] `/admin/events` lists all events, `event_date desc`, 10 per page, with the columns above.
- [ ] News, Resources and Projects lists still sort by `created_at desc`.
- [ ] Edit prefills every field; Save updates the row and returns to the list.
- [ ] Add creates a new event; it shows up in the list (and on Home if `is_upcoming` and dated).
- [ ] DB errors are shown on the form without leaving the page.
- [ ] The migration exists in `supabase/migrations/` and is applied locally; `anon` still can't write.
- [ ] `npm run build` passes.

## Open Questions
None.
