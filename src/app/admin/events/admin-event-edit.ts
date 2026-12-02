import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { form, FormField } from '@angular/forms/signals';
import { AdminDataService } from '../admin-data.service';
import { toModel, toPatch } from '../form-utils';

const NULLABLE = ['description', 'event_time', 'location', 'event_type', 'registration_url', 'url'];

@Component({
  selector: 'app-admin-event-edit',
  imports: [FormField, RouterLink],
  template: `
    <h1 class="text-2xl font-semibold text-[#2D3436] mb-6">{{ isNew ? 'New' : 'Edit' }} event</h1>

    <form (submit)="save($event)" class="bg-white rounded shadow p-6 space-y-4 max-w-3xl">
      <label class="block">
        <span class="text-sm text-gray-600">title</span>
        <input [formField]="f.title" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">description</span>
        <textarea [formField]="f.description" rows="5" class="mt-1 w-full border rounded px-3 py-2"></textarea>
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">event_date</span>
        <input type="date" [formField]="f.event_date" class="mt-1 border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">event_time</span>
        <input [formField]="f.event_time" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">location</span>
        <input [formField]="f.location" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">event_type</span>
        <input [formField]="f.event_type" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">registration_url</span>
        <input [formField]="f.registration_url" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="block">
        <span class="text-sm text-gray-600">url</span>
        <input [formField]="f.url" class="mt-1 w-full border rounded px-3 py-2" />
      </label>
      <label class="flex items-center gap-2">
        <input type="checkbox" [formField]="f.is_upcoming" /> <span>is_upcoming</span>
      </label>

      @if (error()) {
        <p class="text-sm text-red-600"><i class="fa-solid fa-circle-exclamation mr-1"></i>{{ error() }}</p>
      }
      <div class="flex gap-3 pt-2">
        <button type="submit" class="px-4 py-2 rounded bg-[#2D3436] text-white hover:bg-[#7C9082]">
          <i class="fa-solid fa-floppy-disk mr-2"></i>Save
        </button>
        <a routerLink="/admin/events" class="px-4 py-2 rounded border">Cancel</a>
      </div>
    </form>
  `,
})
export class AdminEventEdit {
  private readonly admin = inject(AdminDataService);
  private readonly router = inject(Router);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id')!;
  /** /admin/<section>/new creates a row instead of editing one. */
  protected readonly isNew = this.id === 'new';
  protected readonly error = signal('');

  protected readonly model = signal({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    location: '',
    event_type: '',
    registration_url: '',
    url: '',
    is_upcoming: false,
  });
  protected readonly f = form(this.model);

  constructor() {
    if (this.isNew) return;
    this.admin.getById('events', this.id).subscribe(row => this.model.set(toModel(row, this.model())));
  }

  save(event: Event) {
    event.preventDefault();
    this.error.set('');
    const row = toPatch(this.model(), NULLABLE);
    const request = this.isNew ? this.admin.insert('events', row) : this.admin.update('events', this.id, row);
    request.subscribe({
      next: () => this.router.navigate(['/admin/events']),
      error: (e: { message: string }) => this.error.set(e.message), // stay on the page
    });
  }
}
