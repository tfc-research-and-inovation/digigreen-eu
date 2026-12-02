import {Tables} from '../types/database.types';

export type Event = Tables<'events'>;

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  image_url?: string;
  image_alt?: string;
  publish_date: string;
  tags?: string[];
  is_archived: boolean;
  is_published: boolean;
}

export type Partner = Tables<'partners'>;

export type SisterProject = Tables<'projects'>;

export interface Resource {
  id: string;
  title: string;
  resource_type: 'Deliverable' | 'Publication' | 'Better Practice Guide' | 'Policy Brief' | 'Data & DMP';
  description: string;
  file_url: string;
  publish_date: string;
  authors: string;
  work_package?: string;
  deliverable_number?: string;
  is_published: boolean;
  hide_publish_day?: boolean;
  belongsToProject?: string;
}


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
