import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardDataService, SECTION_LABELS, timeAgo, todayIso } from './dashboard-data.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, DatePipe],
  template: `
    <h1 class="text-2xl font-semibold text-[#2D3436] mb-6">Dashboard</h1>

    <section class="mb-8">
      @if (counts.hasValue()) {
        @let c = counts.value();
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <a routerLink="news" class="block bg-white rounded shadow p-4 hover:text-[#7C9082]">
            <div class="text-sm text-gray-500"><i class="fa-solid fa-newspaper mr-2"></i>News</div>
            <div class="text-3xl font-semibold">{{ c.news.total }}</div>
            <div class="text-sm text-gray-500">{{ c.news.published }} published · {{ c.news.drafts }} drafts</div>
          </a>
          <a routerLink="events" class="block bg-white rounded shadow p-4 hover:text-[#7C9082]">
            <div class="text-sm text-gray-500"><i class="fa-solid fa-calendar-days mr-2"></i>Events</div>
            <div class="text-3xl font-semibold">{{ c.events.total }}</div>
            <div class="text-sm text-gray-500">{{ c.events.upcoming }} upcoming</div>
          </a>
          <a routerLink="resources" class="block bg-white rounded shadow p-4 hover:text-[#7C9082]">
            <div class="text-sm text-gray-500"><i class="fa-solid fa-file-lines mr-2"></i>Resources</div>
            <div class="text-3xl font-semibold">{{ c.resources.total }}</div>
            <div class="text-sm text-gray-500">{{ c.resources.published }} published · {{ c.resources.drafts }} drafts</div>
          </a>
          <a routerLink="projects" class="block bg-white rounded shadow p-4 hover:text-[#7C9082]">
            <div class="text-sm text-gray-500"><i class="fa-solid fa-diagram-project mr-2"></i>Projects</div>
            <div class="text-3xl font-semibold">{{ c.projects.total }}</div>
          </a>
        </div>
      } @else if (counts.error()) {
        <p class="text-red-600">Failed to load counts.</p>
      } @else {
        <p>Loading…</p>
      }
    </section>

    <section class="mb-8">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-[#2D3436]">Upcoming events</h2>
        <a routerLink="events/new" class="text-sm text-[#2D3436] hover:text-[#7C9082]">
          <i class="fa-solid fa-plus mr-1"></i>New event
        </a>
      </div>
      @if (upcoming.hasValue()) {
        @if (upcoming.value().length) {
          <ul class="bg-white rounded shadow text-sm divide-y">
            @for (e of upcoming.value(); track e.id) {
              <li>
                <a [routerLink]="['events', e.id]" class="flex gap-4 p-3 hover:text-[#7C9082]">
                  <span class="w-24 shrink-0 font-medium">{{ e.event_date | date: 'dd-MM-yyyy' }}</span>
                  <span class="flex-1 truncate" [title]="e.title">{{ e.title }}</span>
                  <span class="w-28 shrink-0 text-gray-500">{{ e.event_type }}</span>
                  <span class="w-40 shrink-0 truncate text-gray-500" [title]="e.location ?? ''">{{ e.location }}</span>
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-gray-500">No upcoming events</p>
        }
      } @else if (upcoming.error()) {
        <p class="text-red-600">Failed to load upcoming events.</p>
      } @else {
        <p>Loading…</p>
      }
    </section>

    <section class="mb-8">
      <h2 class="text-lg font-semibold text-[#2D3436] mb-3">Recently edited</h2>
      @if (recent.hasValue()) {
        @if (recent.value().length) {
          <ul class="bg-white rounded shadow text-sm divide-y">
            @for (r of recent.value(); track r.section + r.id) {
              <li>
                <a [routerLink]="[r.section, r.id]" class="flex gap-4 p-3 hover:text-[#7C9082]">
                  <span class="w-24 shrink-0 text-gray-500">{{ labels[r.section] }}</span>
                  <span class="flex-1 truncate" [title]="r.label">{{ r.label }}</span>
                  <span class="w-24 shrink-0 text-right text-gray-500">{{ timeAgo(r.updatedAt) }}</span>
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-gray-500">Nothing edited yet</p>
        }
      } @else if (recent.error()) {
        <p class="text-red-600">Failed to load recent edits.</p>
      } @else {
        <p>Loading…</p>
      }
    </section>

    <section class="mb-8">
      <h2 class="text-lg font-semibold text-[#2D3436] mb-3">
        Needs attention
        @if (attention.hasValue() && attention.value().length) {
          <span class="ml-2 text-sm font-normal text-gray-500">({{ attention.value().length }})</span>
        }
      </h2>
      @if (attention.hasValue()) {
        @if (attention.value().length) {
          <ul class="bg-white rounded shadow text-sm divide-y">
            @for (a of attention.value(); track a.section + a.id + a.reason) {
              <li>
                <a [routerLink]="[a.section, a.id]" class="flex gap-4 p-3 hover:text-[#7C9082]">
                  <span class="w-24 shrink-0 text-gray-500">{{ labels[a.section] }}</span>
                  <span class="flex-1 truncate" [title]="a.label">{{ a.label }}</span>
                  <span class="shrink-0 text-amber-700">
                    <i class="fa-solid fa-triangle-exclamation mr-1"></i>{{ a.reason }}
                  </span>
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-gray-500">Nothing needs attention ✓</p>
        }
      } @else if (attention.error()) {
        <p class="text-red-600">Failed to load items that need attention.</p>
      } @else {
        <p>Loading…</p>
      }
    </section>
  `,
})
export class AdminDashboard {
  private readonly dashboard = inject(DashboardDataService);
  protected readonly today = todayIso();
  protected readonly labels = SECTION_LABELS;
  protected readonly timeAgo = timeAgo;

  protected readonly counts = rxResource({
    stream: () => this.dashboard.counts(this.today),
  });

  protected readonly upcoming = rxResource({
    stream: () => this.dashboard.upcomingEvents(this.today),
  });

  protected readonly recent = rxResource({
    stream: () => this.dashboard.recent(),
  });

  protected readonly attention = rxResource({
    stream: () => this.dashboard.attention(this.today),
  });
}
