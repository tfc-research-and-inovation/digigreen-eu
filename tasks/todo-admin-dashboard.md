# Todo: Admin Dashboard

Spec: `docs/SPEC-admin-dashboard.md` · Plan: `tasks/plan-admin-dashboard.md`

## Task 1: Service skeleton + Count tiles ✅ (code; your logged-in check pending)
**Description:** Create `DashboardDataService` with `todayIso()` and `counts()`; replace the
placeholder dashboard with the four count tiles.
**Acceptance:**
- [x] `todayIso(now = new Date())` returns the local date as `YYYY-MM-DD` (unit tested)
- [x] `counts()` = `forkJoin` of `head: true` count queries: news total/published, resources total/published, events total/upcoming (`event_date >= today`), projects total; drafts = total − published
- [x] Tiles: News, Resources (total · published · drafts), Events (total · upcoming), Projects (total); each links to its list
- [x] Loading and "Failed to load counts." states
**Verification:**
- [x] `npm test`, `npm run build`
- [x] Counts match `select count(*) …` on the local DB
- Note: `counts(today)` takes `today` as a parameter (consistent with the other sections).
**Dependencies:** None · **Files:** `admin/dashboard/dashboard-data.service.ts`, `…/dashboard-data.service.spec.ts`, `admin/dashboard/admin-dashboard.ts` · **Scope:** S

## Task 2: Upcoming events ✅ (code; your logged-in check pending; not committed)
**Description:** Next 5 events by date with a "+ New event" link.
**Acceptance:**
- [x] `upcomingEvents(today)`: `event_date >= today`, `order event_date asc`, `limit 5`
- [x] Rows: date (`dd-MM-yyyy`), title, event_type, location; each links to `/admin/events/:id`
- [x] "+ New event" → `/admin/events/new`; empty state "No upcoming events"; own loading/error state
**Verification:**
- [x] `npm run build`
- [x] Rows match `select … where event_date >= current_date order by event_date limit 5`
**Dependencies:** Task 1 · **Files:** `dashboard-data.service.ts`, `admin-dashboard.ts` · **Scope:** S

## Task 3: Recently edited ✅ (code; your logged-in check pending; not committed)
**Description:** Last 5 edits across the four tables with relative time.
**Acceptance:**
- [x] `recent()`: 4 queries (`id, title|name, updated_at`, `order updated_at desc`, `limit 5`) mapped to `{ section, id, label, updatedAt }`, merged with `mergeRecent`
- [x] `mergeRecent(lists, limit = 5)` sorts by `updatedAt desc` and cuts to `limit` (unit tested: cross-table order, limit, empty lists)
- [x] `timeAgo(iso, now)` → "just now" / "N min ago" / "N h ago" / "N d ago" (unit tested)
- [x] Rows: section label, label, time ago; link to the edit page; own loading/error state
**Verification:**
- [x] `npm test`, `npm run build`
**Dependencies:** Task 1 · **Files:** `dashboard-data.service.ts`, `dashboard-data.service.spec.ts`, `admin-dashboard.ts` · **Scope:** S

## Task 4: Needs attention ✅ (code; your logged-in check pending; not committed)
**Description:** One list of everything that needs fixing, shown in full.
**Acceptance:**
- [x] `attention(today)` runs the five checks: draft news, draft resources, past events with `is_upcoming`, news missing `image_url` **or** `image_alt` (null or `''`), resources without `publish_date`
- [x] Each item `{ section, id, label, reason }`; a row can appear once per reason; no cap
- [x] Rows link to the edit page; empty state "Nothing needs attention ✓"; own loading/error state
- [x] Placed last on the page (after Recently edited)
**Verification:**
- [x] `npm run build`
- [x] Each check's results match the equivalent SQL on the local DB
- Note: local seed gives 9 items — 3 past events marked upcoming, 6 news with an image but no alt text. Project logo check dropped (spec decision 3).
**Dependencies:** Task 1 · **Files:** `dashboard-data.service.ts`, `admin-dashboard.ts` · **Scope:** M

## Checkpoint: Complete
- [x] `npm test` and `npm run build` clean
- [ ] Your browser check (spec Testing Strategy 1–5) passed
- [ ] Spec success criteria ticked
