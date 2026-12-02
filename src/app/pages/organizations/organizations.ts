import { Component, inject, resource } from '@angular/core';
import { Organization } from '../../models';
import { Supabase } from '../../services/supabase';
import { PageHeaderComponent } from '../../components/shared/page-header.component';
import { LoadingStateComponent } from '../../components/shared/loading-state.component';
import { EmptyStateComponent } from '../../components/shared/empty-state.component';

@Component({
  selector: 'app-organizations',
  imports: [PageHeaderComponent, LoadingStateComponent, EmptyStateComponent],
  templateUrl: './organizations.html',
  styleUrl: './organizations.scss',
})
export class Organizations {
  private readonly client = inject(Supabase).client;

  /** RLS returns published organizations only. */
  protected readonly organizations = resource<Organization[], unknown>({
    loader: async ({ abortSignal }) => {
      const { data, error } = await this.client
        .from('organizations')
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
