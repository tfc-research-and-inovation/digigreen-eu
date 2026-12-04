import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AddButton } from '../shared/add-button';
import { TruncateTitleDirective } from '../../shared/truncate-title.directive';
import { AdminDataService, PAGE_SIZE } from '../admin-data.service';
import { resourceTypeColor } from '../../shared/resource-type-colors';

@Component({
  selector: 'app-admin-resources',
  imports: [RouterLink, AddButton, TruncateTitleDirective],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold text-[#2D3436]">Resources</h1>
      <app-add-button />
    </div>

    @if (data.hasValue()) {
      <table class="w-full bg-white rounded shadow text-sm">
        <thead class="text-left bg-gray-100">
          <tr>
            <th class="p-3">Title</th>
            <th class="p-3">Project</th>
            <th class="p-3">Type</th>
            <th class="p-3">Publish date</th>
            <th class="p-3">Published</th>
            <th class="p-3 w-28">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (row of data.value().rows; track row.id) {
            <tr class="border-t">
              <td class="p-3">
                <div class="w-80 truncate" appTruncateTitle>{{ row.title }}</div>
              </td>
              <td class="p-3">{{ row.belongs_to_project }}</td>
              <td class="p-3">
                <span [class]="typeColor(row.resource_type)"
                      class="px-2 py-0.5 text-xs rounded-full font-medium whitespace-nowrap">
                  {{ row.resource_type }}
                </span>
              </td>
              <td class="p-3">{{ row.publish_date }}</td>
              <td class="p-3">{{ row.is_published ? 'Yes' : 'No' }}</td>
              <td class="p-3 space-x-3">
                <a [routerLink]="[row.id]" title="Edit" class="text-[#2D3436] hover:text-[#7C9082]">
                  <i class="fa-solid fa-pen"></i>
                </a>
                <button type="button" title="Delete" class="text-red-600 hover:text-red-800">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>

      <div class="flex items-center gap-4 mt-4 text-sm">
        <button type="button" (click)="page.set(page() - 1)" [disabled]="page() === 0"
                class="px-3 py-1 border rounded bg-white disabled:opacity-40">
          <i class="fa-solid fa-chevron-left"></i> Prev
        </button>
        <span>Page {{ page() + 1 }} of {{ pages() }}</span>
        <button type="button" (click)="page.set(page() + 1)" [disabled]="page() + 1 >= pages()"
                class="px-3 py-1 border rounded bg-white disabled:opacity-40">
          Next <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    } @else if (data.error()) {
      <p class="text-red-600">Failed to load resources.</p>
    } @else {
      <p>Loading…</p>
    }
  `,
})
export class AdminResources {
  private readonly admin = inject(AdminDataService);

  protected readonly typeColor = resourceTypeColor;
  protected readonly page = signal(0);
  protected readonly data = rxResource({
    params: () => this.page(),
    stream: ({ params }) => this.admin.page('resources', params),
  });
  protected readonly pages = computed(() =>
    Math.max(1, Math.ceil((this.data.value()?.total ?? 0) / PAGE_SIZE)),
  );
}
