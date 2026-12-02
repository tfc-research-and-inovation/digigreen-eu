import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { SisterProject } from '../models';
import { Supabase } from './supabase';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly client = inject(Supabase).client;

  getAll(): Observable<SisterProject[]> {
    return from(this.client.from('projects').select('*').order('sort_order')).pipe(
      map(({ data, error }) => {
        if (error) {
          console.error(error);
          throw error;
        }
        return data;
      }),
    );
  }
}
