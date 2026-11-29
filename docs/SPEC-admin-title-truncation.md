# Spec: Truncated titles in admin tables

## Objective
Long titles in the admin list tables wrap and push the other columns around. The title column gets a fixed
width. A title that doesn't fit is cut off on one line with `…`. Only those cut-off rows show the full title in a tooltip
on hover.

## Scope
| Table | File | Column |
|---|---|---|
| News | `src/app/admin/news/admin-news.ts` | Title |
| Resources | `src/app/admin/resources/admin-resources.ts` | Title |
| Projects | `src/app/admin/projects/admin-projects.ts` | Name (it plays the title role) |

## Approach
Reuse `src/app/shared/truncate-title.directive.ts` (`appTruncateTitle`) as it is. On `mouseenter` it checks
`scrollWidth > clientWidth` and sets or removes the native `title` attribute, so only truncated rows get a tooltip.

```html
<td class="p-3">
  <div class="w-80 truncate" appTruncateTitle>{{ row.title }}</div>
</td>
```

## Decisions
- Width: `w-80` (20rem), the same in all three tables.
- Tooltip: the native `title` attribute, the same as the public news and events cards.
- Only the title/name column changes.

## Commands
- Build: `npm run build`
- Dev: `npm start`

## Testing Strategy
No unit test: the directive's logic depends on real layout (`scrollWidth`), which the test DOM doesn't compute.
Verify with the build and a manual check in the browser.

## Boundaries
- Always: reuse the existing directive and keep the uncommitted changes in admin-news and admin-resources.
- Ask first: a different width for each table, a custom tooltip component, or touching other columns.
- Never: change the data or service layer.

## Success Criteria
- In all 3 tables, the title/name column stays the same width whatever the text length.
- A title longer than the width shows on one line ending in `…`.
- Hovering a truncated title shows the full text; hovering a short title shows no tooltip.
- `npm run build` passes.
