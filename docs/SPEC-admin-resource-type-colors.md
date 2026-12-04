# Spec: Resource type colors in admin

## Objective
On the public Resources page each resource type is a colored pill badge (Deliverable = blue, Publication = purple, …).
The admin Resources list shows the type as plain text. Show the same colored badge there, so admins see what the
website shows.

## Current state
- Colors are hardcoded in `src/app/pages/resources/resources.component.ts` as `TYPE_COLORS` (Tailwind classes),
  with a `typeColor()` fallback of `bg-gray-100 text-gray-800` for unknown types.
- Admin list: `src/app/admin/resources/admin-resources.ts`, Type column renders `{{ row.resource_type }}`.

## Approach
1. Move `TYPE_COLORS` and the lookup into `src/app/shared/resource-type-colors.ts`:
   ```ts
   export const RESOURCE_TYPE_COLORS: Record<string, string> = { 'Deliverable': 'bg-blue-100 text-blue-800', /* … */ };
   export function resourceTypeColor(type: string): string {
     return RESOURCE_TYPE_COLORS[type] ?? 'bg-gray-100 text-gray-800';
   }
   ```
2. Public page uses it instead of its local constant (no visual change).
3. Admin list Type cell renders the same badge markup:
   ```html
   <span [class]="typeColor(row.resource_type)" class="px-2 py-0.5 text-xs rounded-full font-medium whitespace-nowrap">
     {{ row.resource_type }}
   </span>
   ```

One source of truth, so the admin and the website can't drift apart.

## Out of scope
- The resource edit form (`resource_type` stays a text input; turning it into a colored select is a separate change).
- Making colors editable / storing them in the database.
- Dashboard sections.

## Commands
- Test: `npm test`
- Build: `npm run build`
- Dev: `npm start`

## Testing Strategy
Unit test `resourceTypeColor()` in `src/app/shared/resource-type-colors.spec.ts`: a known type returns its classes,
an unknown type returns the gray fallback. Manual check of the admin list and the public page in the browser.

## Boundaries
- Always: keep the public page looking exactly the same.
- Ask first: changing any color, touching the edit form, DB changes.
- Never: duplicate the color map in the admin.

## Success Criteria
- Admin Resources list shows each type as a pill with the same colors as the public Resources page.
- Unknown/legacy types show a gray pill, not blank.
- Public Resources page is visually unchanged.
- `npm test` and `npm run build` pass.
