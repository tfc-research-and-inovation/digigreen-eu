# Spec: Admin Dashboard

Extends [`SPEC-admin.md`](SPEC-admin.md). Replaces the empty placeholder at `/admin`.

## Objective
When the admin logs in, `/admin` shows at a glance what needs fixing, how much content exists,
what's coming up and what was edited last, each with a link straight to the edit page.

Scope: the four sections the admin manages — **News, Events, Resources, Projects**
(`AdminTable`). Tools, organizations and partners have no admin pages and are out of scope.

### Sections (top to bottom)

**1. Count tiles** — one tile per section, linking to its list:
| Tile | Shows |
|---|---|
| News | total · published · drafts |
| Resources | total · published · drafts |
| Events | total · upcoming (`event_date >= today`) |
| Projects | total |
Counts use `select('id', { count: 'exact', head: true })` (no rows transferred).

**2. Upcoming events** — next 5 events with `event_date >= today`, ordered `event_date asc`:
date (`dd-MM-yyyy`), title, `event_type`, `location`; each links to its edit page. A "+ New event"
link to `/admin/events/new`. Empty → "No upcoming events".
Based on the **date**, not the `is_upcoming` flag (flag mismatches are reported in section 4).

**3. Recently edited** — last 5 rows across the four tables by `updated_at desc`:
section label, title/name, relative time ("2 h ago", via a tiny helper, no new dependency);
links to the edit page. Implemented as 4 queries (`limit 5` each) merged and cut to 5 client-side.

**4. Needs attention** — one list, each item links to `/admin/<section>/<id>`:
| Check | Query |
|---|---|
| Draft news | `news.is_published = false` |
| Draft resources | `resources.is_published = false` |
| Past event still flagged upcoming | `events.is_upcoming = true and event_date < today` |
| News missing image or alt text | `news.image_url is null or image_alt is null` (also `''`) |
| Resource without publish date | `resources.publish_date is null` |

Each item shows: section label, title, and the reason (e.g. "Draft",
"Past but marked upcoming"). An item may appear more than once if it has several problems.
Empty → "Nothing needs attention ✓".

"Today" = the browser's local date as `YYYY-MM-DD`.

## Tech Stack / Code Style
Angular 21 standalone, `rxResource`, Tailwind, Font Awesome. Colours/classes as in the existing
admin lists (`bg-white rounded shadow`, `text-[#2D3436]`, hover `text-[#7C9082]`).

Each section has its own `rxResource`, so one failing query shows "Failed to load …" for that
section only and the rest still renders.

```ts
// dashboard-data.service.ts
counts(): Observable<DashboardCounts>          // forkJoin of head:true count queries
attention(today: string): Observable<AttentionItem[]>
upcomingEvents(today: string): Observable<Tables<'events'>[]>
recent(): Observable<RecentItem[]>

// pure helpers (unit tested)
export function mergeRecent(lists: RecentItem[][], limit = 5): RecentItem[]
export function timeAgo(iso: string, now = new Date()): string
```

## Project Structure (files touched)
```
src/app/admin/dashboard/dashboard-data.service.ts       → new (queries + pure helpers)
src/app/admin/dashboard/dashboard-data.service.spec.ts  → new (mergeRecent, timeAgo)
src/app/admin/dashboard/admin-dashboard.ts              → replace placeholder
```
No changes to `AdminDataService`, routes, shell or the database.

## Database
None. A logged-in admin can already read all rows of the four tables (`admin_write_rls` +
public read on events/projects).

## Commands
```bash
npm test                      # unit tests
npm run build
npm start                     # http://localhost:4200/admin
```

## Testing Strategy
- Unit tests (`dashboard-data.service.spec.ts`) for the pure helpers: `mergeRecent` (ordering
  across tables, cut to limit, empty lists) and `timeAgo` (seconds/minutes/hours/days).
- Queries and template: manual check against local seed data, logged in as admin:
  1. Set an event to `is_upcoming = true` with a past date → it appears under Needs attention.
  2. Unpublish a news item → News drafts count +1 and it's listed as Draft.
  3. Edit any row → it's first under Recently edited.
  4. Upcoming events shows only future dates, soonest first, max 5.
  5. Every link opens the correct edit page.

## Boundaries
- **Always:** keep queries read-only; reuse existing admin styling; links go to existing routes.
- **Ask first:** adding a dependency (charts, date libs); any migration/RLS change; adding
  tools/organizations/partners.
- **Never:** write to the DB from the dashboard; change existing migrations; commit secrets.

## Success Criteria
- [ ] `/admin` shows the four sections in the order above.
- [ ] Needs attention lists exactly the rows matching the five checks; empty state works.
- [ ] Tiles show correct counts and link to their lists.
- [ ] Upcoming events: `event_date >= today`, ascending, max 5, "+ New event" link.
- [ ] Recently edited: 5 most recent across the four tables, with relative time.
- [ ] One failing section doesn't break the others.
- [ ] `npm test` and `npm run build` pass.

## Decisions
1. Needs attention shows **all** items (no cap).
2. News is flagged when the image **or** the alt text is missing.
3. No "project without logo" check (no project has a logo; it would always list all of them).
4. Order on the page: Count tiles, Upcoming events, Recently edited, Needs attention.

## Open Questions
None.
