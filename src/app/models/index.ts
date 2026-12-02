import {Tables} from '../types/database.types';

export type Event = Tables<'events'>;

export type NewsItem = Tables<'news'>;

export type Partner = Tables<'partners'>;

export type SisterProject = Tables<'projects'>;

export type Resource = Tables<'resources'>;


export interface Tool {
  id: string;
  title: string;
  url: string;
  description?: string;
  is_published: boolean;
  order: number;
}

export interface Organization {
  id: string;
  name: string;
  website?: string | null;
  description?: string;
  logo_url?: string | null;
  country?: string;
  is_published: boolean;
  order: number;
}
