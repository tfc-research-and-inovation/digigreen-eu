import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { Resource } from '../models';
import { Supabase } from './supabase';

@Injectable({ providedIn: 'root' })
export class ResourcesService {
  private readonly client = inject(Supabase).client;

  /** Published resources, newest first, undated last. Explicit filter: admins can read drafts via RLS. */
  getAll(): Observable<Resource[]> {
    return this.toList(this.published());
  }

  getByType(type: string): Observable<Resource[]> {
    const query = this.published();
    return this.toList(type === 'all' ? query : query.eq('resource_type', type));
  }

  private published() {
    return this.client
      .from('resources')
      .select('*')
      .eq('is_published', true)
      .order('publish_date', { ascending: false, nullsFirst: false });
  }

  private toList(
    query: PromiseLike<{ data: Resource[] | null; error: unknown }>,
  ): Observable<Resource[]> {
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
