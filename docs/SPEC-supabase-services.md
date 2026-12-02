# Spec: Public pages read from Supabase

Builds on [`SPEC-supabase-data.md`](SPEC-supabase-data.md) (schema, RLS, seed, types — done) and the
mapping in [`SUPABASE-code-changes.md`](SUPABASE-code-changes.md).

## Objective
Every public page that today fetches `public/data/*.json` reads the same content from Supabase instead.
Visitors see the same items, in the same order, with the same filters as today. Content edited in the
admin area (news, resources, projects) then shows up on the public site without a deploy.

### In scope (7 data sources)
| Today | Table | Query |
|---|---|---|
| `EventsService` → `/data/events.json` | `events` | `getAll`: all rows, `order('event_date')`; `getUpcoming(n)`: `.eq('is_upcoming', true).order('event_date')` + `.limit(n)` |
| `NewsService` → `/data/news.json` | `news` | always `.eq('is_published', true)`; `getPublished`: `.eq('is_archived', false)`; `getArchived`: `.eq('is_archived', true)`; both `order('publish_date', desc)`; `getLatest(n)`: `getPublished` + `.limit(n)`; `getById`: `.eq('id', id).maybeSingle()` |
| `PartnersService` (half-done) | `partners` | `order('sort_order')` — currently unsorted, a regression |
| `ProjectsService` (renamed from `SisterProjectsService`) → `/data/sister-projects.json` | `projects` | `order('sort_order')` |
| `ResourcesService` → `/data/resources.json` | `resources` | `.eq('is_published', true).order('publish_date', { ascending: false, nullsFirst: false })`; `getByType`: + `.eq('resource_type', type)` unless `'all'` |
| `pages/tools/tools.ts` (`httpResource`) | `tools` | `order('sort_order')` |
| `pages/organizations/organizations.ts` (`httpResource`) | `organizations` | `order('sort_order')` |

### Out of scope
Admin area (already on Supabase), `EmailService`, schema/RLS/seed changes, filters on admin lists.

## Decisions
- **Keep `Observable` signatures.** Services wrap supabase-js with `from(...)`, as `PartnersService` and
  `AdminDataService` already do, so components keep calling `.subscribe()` unchanged.
- **Tools / Organizations:** `httpResource` → `resource({ loader })` calling the client directly
  (no new service; same reasoning as `SPEC-tools.md`). Templates keep the loading / error / empty states.
- **SSR double fetch is accepted** (server + browser both query). No `TransferState`.
- **Filtering moves to the database** (`.eq` / `.order` / `.limit`), not to `.filter()` / `.sort()` in JS.
- **Public queries filter `is_published` explicitly** on `news` and `resources`. RLS hides unpublished
  rows from `anon`, but a logged-in admin (`authenticated`) may read all rows
  (`20261125120100_admin_write_rls.sql`); without the explicit filter, an admin browsing the public site
  would see drafts. `tools`/`organizations` have no admin read policy, so RLS alone is enough there.
- **Models come from generated types**, like `Partner` already does:
  `export type Event = Tables<'events'>;` etc. (`SisterProject = Tables<'projects'>`). This brings the
  field renames: `order` → `sort_order`, `isCoordinator` → `is_coordinator`,
  `belongsToProject` → `belongs_to_project`, `Event.id` → `string`, optional fields → `| null`.
  Templates/components using the old names are updated.
- **Errors:** same pattern as `PartnersService` — `console.error(error)` then `throw error` inside `map`.
  Pages that already handle errors keep doing so; no new error UI.
- **`public/data/*.json` are kept** on disk; only the code stops referencing them.
- **`HttpClient` stays provided** in `app.config.ts` (removing it is not part of this change).

## Tech Stack
Angular 21 (standalone, signals, SSR + hydration), `@supabase/supabase-js ^2.119`, rxjs 7.8,
local Supabase via `npx supabase` (Docker).

## Commands
```bash
npm run db:start          # local Supabase stack
npm run db:reset          # migrations + seed.sql
npm run db:types          # regenerate src/app/types/database.types.ts (only if schema changed)
npm start                 # ng serve, development env → http://127.0.0.1:54321
npm run build             # must pass with no new errors/warnings
```

## Project Structure (files touched)
```
src/app/models/index.ts                         → Event, NewsItem, SisterProject, Resource, Tool, Organization → Tables<…>
src/app/services/{events,news,partners,resources,projects}.service.ts
src/app/pages/tools/tools.ts                    → resource() + Supabase
src/app/pages/organizations/organizations.ts    → resource() + Supabase
src/app/pages/**                                → only where renamed fields are used
                                                  (resources.component.ts, digigreentt-projects.component.ts, …)
```

## Code Style
Follow the existing Supabase service style:
```ts
@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly client = inject(Supabase).client;

  getAll(): Observable<SisterProject[]> {
    return from(this.client.from('projects').select('*').order('sort_order')).pipe(
      map(({ data, error }) => {
        if (error) {
          console.error(error);
          throw error;
        }
        return data;
      }),
    );
  }
}
```
Prettier: 100 cols, single quotes. No leftover commented-out JSON code (remove the commented block in
`PartnersService` and the commented `Partner` interface).

## Testing Strategy
No new unit tests (decided). Verification per task and at the end:
1. `npm run build` passes.
2. Against local Supabase (`db:reset` then `npm start`), each page matches today's content:
   Home (3 latest news, 5 upcoming events), News, News detail (`/news/:id` incl. unknown id → not-found
   state), Archive, Resources (type + project filters), Projects, Members (partner order), Tools,
   Organizations.
3. Network tab shows requests to `127.0.0.1:54321/rest/v1/…` and **no** `/data/*.json` requests.
4. Logged in as admin, set one news item and one resource to unpublished → neither appears on the
   public pages.
5. `grep -rn "'/data/" src` returns nothing.

## Boundaries
- **Always:** query through the shared `Supabase` service client; keep component APIs unchanged;
  run the build before each commit; one service/page per commit.
- **Ask first:** schema/RLS changes or `db push`; adding dependencies; changing public routes or
  page behaviour beyond the data source; removing `provideHttpClient`.
- **Never:** use the service-role key in the frontend; delete `public/data/*.json`; touch admin code
  beyond what a shared model rename forces.

## Success Criteria
- [ ] No source file references `/data/*.json`.
- [ ] All 7 sources above read from Supabase with ordering/filtering done in the query.
- [ ] Every public page shows the same items and order as before (seed = current JSON content).
- [ ] Drafts (unpublished news/resources) never appear publicly, even when logged in as admin.
- [ ] Partners are ordered by `sort_order` again.
- [ ] `npm run build` passes.

## Open Questions
None blocking. Note: `is_upcoming` remains a manual column (unchanged behaviour); deriving it from
`event_date` is a separate decision.
