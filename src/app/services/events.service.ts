import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { Event } from '../models';
import { Supabase } from './supabase';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly client = inject(Supabase).client;

  getAll(): Observable<Event[]> {
    return this.toEvents(this.client.from('events').select('*').order('event_date'));
  }

  getUpcoming(count?: number): Observable<Event[]> {
    const query = this.client
      .from('events')
      .select('*')
      .eq('is_upcoming', true)
      .order('event_date');
    return this.toEvents(count ? query.limit(count) : query);
  }

  private toEvents(query: PromiseLike<{ data: Event[] | null; error: unknown }>): Observable<Event[]> {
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
