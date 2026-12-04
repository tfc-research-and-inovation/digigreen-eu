# Implementation Plan: Resource type colors in admin

Spec: `docs/SPEC-admin-resource-type-colors.md` · Todo: `tasks/todo-admin-resource-type-colors.md`

## Overview
Move the resource type → badge color map out of the public Resources page into a shared module, then render the same
pill badge in the Type column of the admin Resources list.

## Architecture Decisions
- **Plain shared module, not a component or pipe:** a constant plus a pure function is the smallest thing that
  removes the duplication, and it is trivial to unit test. Both callers already use `[class]` bindings.
- **Keep the badge markup inline in each template:** it's one `<span>`; a badge component would be more code than
  the duplication it saves.
- **Literal Tailwind class strings stay in the TS map:** Tailwind scans `src/` so classes in
  `src/app/shared/resource-type-colors.ts` are still generated. Don't build class names dynamically.
- **`whitespace-nowrap` on the admin badge:** keeps "Better Practice Guide" on one line in the table.

## Dependency Graph
```
src/app/shared/resource-type-colors.ts (new)
    ├── pages/resources/resources.component.ts  (switch to shared map, no visual change)
    └── admin/resources/admin-resources.ts       (render badge)
```

## Task List
- [x] Task 1: Shared color module + unit test, public page uses it
- [x] Checkpoint A: tests + build pass, public page unchanged
- [x] Task 2: Admin Resources list renders the colored badge
- [x] Checkpoint B: all success criteria met

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Tailwind stops generating the color classes after the move | Med | Classes stay as full literal strings in a file under `src/`; verify colors in the browser on both pages. |
| Public page changes by accident | Low | Only the import/lookup changes; compare the page before and after. |

## Open Questions
- None.
