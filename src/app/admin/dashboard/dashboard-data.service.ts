import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, from, map } from 'rxjs';
import { Supabase } from '../../services/supabase';
import { Tables } from '../../types/database.types';

export const DASHBOARD_LIMIT = 5;

export type DashboardSection = 'news' | 'events' | 'resources' | 'projects';

export const SECTION_LABELS: Record<DashboardSection, string> = {
  news: 'News',
  events: 'Event',
  resources: 'Resource',
  projects: 'Project',
};

/** A row from any of the four sections, enough to show it and link to `/admin/<section>/<id>`. */
export interface RecentItem {
  section: DashboardSection;
  id: string;
  label: string;
  updatedAt: string;
}

export interface DashboardCounts {
  news: { total: number; published: number; drafts: number };
  resources: { total: number; published: number; drafts: number };
  events: { total: number; upcoming: number };
  projects: { total: number };
}

/** The browser's local date as `YYYY-MM-DD`. */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Something to fix on one row; a row appears once per reason. */
export interface AttentionItem {
  section: DashboardSection;
  id: string;
  label: string;
  reason: string;
}

/** Items from all tables, newest `updatedAt` first, cut to `limit`. */
export function mergeRecent(lists: RecentItem[][], limit = DASHBOARD_LIMIT): RecentItem[] {
  return lists
    .flat()
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, limit);
}

/** Short relative time: "just now", "5 min ago", "3 h ago", "2 d ago". */
export function timeAgo(iso: string, now = new Date()): string {
  const minutes = Math.floor((now.getTime() - Date.parse(iso)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

/** Read-only queries for the admin dashboard. */
@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  private readonly client = inject(Supabase).client;

  /** The next events from `today` on, soonest first. */
  upcomingEvents(today: string): Observable<Tables<'events'>[]> {
    return from(
      this.client
        .from('events')
        .select('*')
        .gte('event_date', today)
        .order('event_date', { ascending: true })
        .limit(DASHBOARD_LIMIT),
    ).pipe(
      map(({ data, error }) => {
        if (error) {
          console.error(error);
          throw error;
        }
        return data;
      }),
    );
  }

  /** Rows that need fixing: drafts, stale "upcoming" events and missing images/alt text/dates. */
  attention(today: string): Observable<AttentionItem[]> {
    const check = (
      section: DashboardSection,
      reason: string,
      query: PromiseLike<{ data: unknown; error: unknown }>,
    ) =>
      from(query).pipe(
        map(({ data, error }) => {
          if (error) {
            console.error(error);
            throw error;
          }
          return (data as Record<string, string>[]).map(row => ({
            section,
            id: row['id'],
            label: row['title'],
            reason,
          }));
        }),
      );

    return forkJoin([
      check('news', 'Draft', this.client.from('news').select('id, title').eq('is_published', false)),
      check(
        'resources',
        'Draft',
        this.client.from('resources').select('id, title').eq('is_published', false),
      ),
      check(
        'events',
        'Past but marked upcoming',
        this.client.from('events').select('id, title').eq('is_upcoming', true).lt('event_date', today),
      ),
      check(
        'news',
        'Missing image or alt text',
        this.client
          .from('news')
          .select('id, title')
          .or('image_url.is.null,image_url.eq.,image_alt.is.null,image_alt.eq.'),
      ),
      check(
        'resources',
        'No publish date',
        this.client.from('resources').select('id, title').is('publish_date', null),
      ),
    ]).pipe(map(lists => lists.flat()));
  }

  /** The most recently edited rows across the four sections. */
  recent(): Observable<RecentItem[]> {
    const latest = (section: DashboardSection, labelColumn: 'title' | 'name') =>
      from(
        this.client
          .from(section)
          .select(`id, ${labelColumn}, updated_at`)
          .order('updated_at', { ascending: false })
          .limit(DASHBOARD_LIMIT),
      ).pipe(
        map(({ data, error }) => {
          if (error) {
            console.error(error);
            throw error;
          }
          return (data as unknown as Record<string, string>[]).map(row => ({
            section,
            id: row['id'],
            label: row[labelColumn],
            updatedAt: row['updated_at'],
          }));
        }),
      );

    return forkJoin([
      latest('news', 'title'),
      latest('events', 'title'),
      latest('resources', 'title'),
      latest('projects', 'name'),
    ]).pipe(map(lists => mergeRecent(lists)));
  }

  counts(today: string): Observable<DashboardCounts> {
    const count = (query: PromiseLike<{ count: number | null; error: unknown }>) =>
      from(query).pipe(
        map(({ count, error }) => {
          if (error) {
            console.error(error);
            throw error;
          }
          return count ?? 0;
        }),
      );
    const head = { count: 'exact', head: true } as const;

    return forkJoin({
      newsTotal: count(this.client.from('news').select('id', head)),
      newsPublished: count(this.client.from('news').select('id', head).eq('is_published', true)),
      resourcesTotal: count(this.client.from('resources').select('id', head)),
      resourcesPublished: count(
        this.client.from('resources').select('id', head).eq('is_published', true),
      ),
      eventsTotal: count(this.client.from('events').select('id', head)),
      eventsUpcoming: count(this.client.from('events').select('id', head).gte('event_date', today)),
      projectsTotal: count(this.client.from('projects').select('id', head)),
    }).pipe(
      map(c => ({
        news: { total: c.newsTotal, published: c.newsPublished, drafts: c.newsTotal - c.newsPublished },
        resources: {
          total: c.resourcesTotal,
          published: c.resourcesPublished,
          drafts: c.resourcesTotal - c.resourcesPublished,
        },
        events: { total: c.eventsTotal, upcoming: c.eventsUpcoming },
        projects: { total: c.projectsTotal },
      })),
    );
  }
}
