# Todo: Public pages read from Supabase

Spec: `docs/SPEC-supabase-services.md` · Plan: `tasks/plan-supabase-services.md`

Before each browser check: `npm run db:start && npm run db:reset`, then `npm start`.

## Task 0: Rename SisterProjectsService → ProjectsService ✅
- [x] `services/projects.service.ts`, class `ProjectsService`; consumer updated; `npm run build` passes

## Task 1: Partners ordering and cleanup ✅
**Description:** `PartnersService` already queries Supabase but lost the ordering. Restore it and remove the dead JSON code.
**Acceptance:**
- [x] Query uses `.order('sort_order')`
- [x] `HttpClient`, `url` and the commented-out code are removed from the service; the commented `Partner` interface is removed from models
**Verification:**
- [x] `npm run build`
- [x] Members page: partners in `sort_order` order, coordinator shown as before
**Dependencies:** None · **Files:** `services/partners.service.ts`, `models/index.ts` · **Scope:** XS

## Task 2: Projects from Supabase ✅
**Description:** `ProjectsService.getAll()` reads `projects`. `SisterProject = Tables<'projects'>`, which renames `order`/`isCoordinator`/`belongsToProject`.
**Acceptance:**
- [x] `from('projects').select('*').order('sort_order')`, with the error pattern from the spec
- [x] `SisterProject` is `Tables<'projects'>`; the projects page and `project-card` use `is_coordinator` / `belongs_to_project` / `sort_order`
- [x] Coordinator, featured and status filters behave as before
**Verification:**
- [x] `npm run build`
- [x] Projects page: same cards, same order, coordinator section and status filter work; a `/rest/v1/projects` request is visible
**Dependencies:** None · **Files:** `services/projects.service.ts`, `models/index.ts`, `pages/sister-projects/digigreentt-projects.component.ts`, `components/sister-projects/project-card.component.ts` · **Scope:** M

## Task 3: Events from Supabase ✅
**Description:** `EventsService` reads `events`; `Event = Tables<'events'>` (`id` becomes `string`).
**Acceptance:**
- [x] `getAll`: `.order('event_date')`; `getUpcoming(n)`: `.eq('is_upcoming', true).order('event_date')`, plus `.limit(n)` when `n` is given
- [x] `events-teaser` and `home` compile with the nullable fields
**Verification:**
- [x] `npm run build`
- [x] Home: up to 5 upcoming events, earliest first
**Dependencies:** None · **Files:** `services/events.service.ts`, `models/index.ts`, `components/home/events-teaser.component.ts`, `pages/home/home.component.ts` · **Scope:** S

## Checkpoint A
- [x] `npm run build` clean
- [x] Members, Projects and Home events match the seed data
- [x] Review with the user before Phase 2

## Task 4: News from Supabase ✅
**Description:** `NewsService` reads `news`, always filtered by `is_published = true`. `NewsItem = Tables<'news'>`.
**Acceptance:**
- [x] `getPublished`: `is_archived = false`, `publish_date` desc; `getLatest(n)` adds `.limit(n)`; `getArchived`: `is_archived = true`, `publish_date` desc
- [x] `getById(id)`: `.eq('id', id).maybeSingle()`; returns `undefined` when not found, so the not-found state still works
- [x] `getAll` is removed if nothing uses it, otherwise filtered by `is_published` as well
- [x] All news consumers compile with the nullable fields (`image_url`, `content`, …)
**Verification:**
- [x] `npm run build`
- [x] Home (3 latest), News list, Archive and `/news/<id>` render; `/news/does-not-exist` shows the not-found state
**Dependencies:** None · **Files:** `services/news.service.ts`, `models/index.ts`, `components/news/news-card.component.ts`, `components/home/news-teaser.component.ts`, `pages/news-detail/news-detail.component.ts` (+ `news`/`archive` pages only if types force it) · **Scope:** M

## Task 5: Resources from Supabase ✅
**Description:** `ResourcesService` reads `resources` with `is_published = true`. `Resource = Tables<'resources'>`; the template uses `belongs_to_project`.
**Acceptance:**
- [x] `getAll`: `.eq('is_published', true).order('publish_date', { ascending: false, nullsFirst: false })`
- [x] `getByType(type)`: adds `.eq('resource_type', type)` unless `type === 'all'`
- [x] Resources page project filter and badges use `belongs_to_project`
**Verification:**
- [x] `npm run build`
- [x] Resources page: newest first, undated last; the type and project filters work
**Dependencies:** None · **Files:** `services/resources.service.ts`, `models/index.ts`, `pages/resources/resources.component.ts` · **Scope:** S

## Checkpoint B
- [x] `npm run build` clean
- [x] Logged in as admin: unpublish one news item and one resource → hidden on the public pages (then republish)
- [x] Review with the user before Phase 3

## Task 6: Tools from Supabase ✅
**Description:** Replace `httpResource` with `resource({ loader })` that queries `tools` ordered by `sort_order`. `Tool = Tables<'tools'>`.
**Acceptance:**
- [x] Loader uses the shared `Supabase` client and throws on `error`; no JS `filter`/`sort`
- [x] `tools.html` loading, error, empty and list states still work (adjust `value()`/`hasValue()` use if needed)
**Verification:**
- [x] `npm run build`
- [x] `/tools` shows the published tools in order; the SSR HTML (view-source) contains the tool cards — N/A: `ng serve` returns a client-only shell for every route (no server render configured), so there is no SSR HTML to check
**Dependencies:** None · **Files:** `pages/tools/tools.ts`, `pages/tools/tools.html`, `models/index.ts` · **Scope:** S

## Task 7: Organizations from Supabase ✅
**Description:** Same as Task 6, for `organizations`.
**Acceptance:**
- [x] `resource({ loader })` → `from('organizations').select('*').order('sort_order')`
- [x] All template states still work
**Verification:**
- [x] `npm run build`
- [x] `/organizations` shows the published organizations in order
**Dependencies:** Task 6 (same pattern) · **Files:** `pages/organizations/organizations.ts`, `pages/organizations/organizations.html`, `models/index.ts` · **Scope:** S

## Checkpoint C: Complete
- [x] `grep -rn "'/data/" src` returns nothing
- [x] Network tab: no `/data/*.json` requests on any public page
- [x] All Success Criteria in the spec are checked
- [x] `public/data/*.json` still present (by decision)
- [x] Review with the user
