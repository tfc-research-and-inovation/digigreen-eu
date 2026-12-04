# Todo: Resource type colors in admin

Spec: `docs/SPEC-admin-resource-type-colors.md` · Plan: `tasks/plan-admin-resource-type-colors.md`

## Task 1: Shared color module, public page uses it ✅
**Description:** Create `src/app/shared/resource-type-colors.ts` exporting `RESOURCE_TYPE_COLORS` (moved from
`TYPE_COLORS` in the public page) and `resourceTypeColor(type)` with the `bg-gray-100 text-gray-800` fallback. Add
`resource-type-colors.spec.ts`. Replace the local `TYPE_COLORS` in `resources.component.ts` with the shared function.
**Acceptance:**
- [x] A known type returns its classes; an unknown type returns the gray fallback (unit test)
- [x] `resources.component.ts` has no local color map anymore
- [x] Public Resources page badges look the same as before
**Verification:**
- [x] Tests pass: `npm test`
- [x] Build succeeds: `npm run build`
- [x] Manual check: `/resources`
**Dependencies:** None · **Files:** `src/app/shared/resource-type-colors.ts`, `src/app/shared/resource-type-colors.spec.ts`, `src/app/pages/resources/resources.component.ts` · **Scope:** S

## Checkpoint A
- [x] Tests and build pass, public page unchanged

## Task 2: Admin Resources list renders the colored badge ✅
**Description:** In `admin-resources.ts`, replace `{{ row.resource_type }}` with
`<span [class]="typeColor(row.resource_type)" class="px-2 py-0.5 text-xs rounded-full font-medium whitespace-nowrap">`
and expose `typeColor = resourceTypeColor` on the component.
**Acceptance:**
- [x] Each row's type is a pill with the same colors as the public page
- [x] Unknown types show a gray pill
- [x] Other columns unchanged
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Manual check: `/admin/resources`
**Dependencies:** Task 1 · **Files:** `src/app/admin/resources/admin-resources.ts` · **Scope:** XS

## Checkpoint B
- [x] All spec success criteria met
- [x] `npm test` and `npm run build` pass
- [x] Ready for review
