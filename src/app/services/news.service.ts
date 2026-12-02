import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { NewsItem } from '../models';
import { Supabase } from './supabase';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private readonly client = inject(Supabase).client;

  /** Published news only: logged-in admins can read drafts through RLS. */
  private published() {
    return this.client.from('news').select('*').eq('is_published', true);
  }

  getPublished(): Observable<NewsItem[]> {
    return this.toList(
      this.published().eq('is_archived', false).order('publish_date', { ascending: false }),
    );
  }

  getLatest(count: number): Observable<NewsItem[]> {
    return this.toList(
      this.published()
        .eq('is_archived', false)
        .order('publish_date', { ascending: false })
        .limit(count),
    );
  }

  getArchived(): Observable<NewsItem[]> {
    return this.toList(
      this.published().eq('is_archived', true).order('publish_date', { ascending: false }),
    );
  }

  getById(id: string): Observable<NewsItem | undefined> {
    return from(this.published().eq('id', id).maybeSingle()).pipe(
      map(({ data, error }) => {
        if (error) {
          console.error(error);
          throw error;
        }
        return data ?? undefined;
      }),
    );
  }

  private toList(
    query: PromiseLike<{ data: NewsItem[] | null; error: unknown }>,
  ): Observable<NewsItem[]> {
    return from(query).pipe(
      map(({ data, error }) => {
        if (error) {
          console.error(error);
          throw error;
        }
        return data ?? [];
      }),
    );
  }
}
