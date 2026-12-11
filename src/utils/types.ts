export type CategoryKey = 'gis' | 'frontend' | 'backend' | 'tooling' | 'essay';

export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate: Date | null;
  category: CategoryKey;
  tags: string[];
  featured: boolean;
  readingMinutes: number;
}

export interface PostEntry extends PostSummary {
  body: string;
}

export interface TagStat {
  tag: string;
  count: number;
  url: string;
}

export interface CategoryStat {
  key: CategoryKey;
  label: string;
  count: number;
  url: string;
}

export interface ArchiveEntry {
  post: PostSummary;
  number: number;
}

export interface ArchiveGroup {
  year: number;
  items: ArchiveEntry[];
}

export interface Adjacent {
  prev: PostSummary | null;
  next: PostSummary | null;
}
