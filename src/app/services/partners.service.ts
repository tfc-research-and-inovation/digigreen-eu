import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { Partner } from '../models';
import { Supabase } from './supabase';

@Injectable({ providedIn: 'root' })
export class PartnersService {
  private readonly client = inject(Supabase).client;

  getAll(): Observable<Partner[]> {
    return from(this.client.from('partners').select('*').order('sort_order')).pipe(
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
