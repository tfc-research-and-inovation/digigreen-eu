import { Component, inject, resource } from '@angular/core';
import { Tool } from '../../models';
import { Supabase } from '../../services/supabase';
import { PageHeaderComponent } from '../../components/shared/page-header.component';
import { LoadingStateComponent } from '../../components/shared/loading-state.component';
import { EmptyStateComponent } from '../../components/shared/empty-state.component';

@Component({
  selector: 'app-tools',
  imports: [PageHeaderComponent, LoadingStateComponent, EmptyStateComponent],
  templateUrl: './tools.html',
  styleUrl: './tools.scss',
})
export class Tools {
  private readonly client = inject(Supabase).client;

  /** RLS returns published tools only. */
  protected readonly tools = resource<Tool[], unknown>({
    loader: async ({ abortSignal }) => {
      const { data, error } = await this.client
        .from('tools')
        .select('*')
        .order('sort_order')
        .abortSignal(abortSignal);
      if (error) {
        console.error(error);
        throw error;
      }
      return data;
    },
    defaultValue: [],
  });
}
