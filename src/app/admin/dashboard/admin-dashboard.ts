import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardDataService, todayIso } from './dashboard-data.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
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
  `,
})
export class AdminDashboard {
  private readonly dashboard = inject(DashboardDataService);
  protected readonly today = todayIso();

  protected readonly counts = rxResource({
    stream: () => this.dashboard.counts(this.today),
  });
}
