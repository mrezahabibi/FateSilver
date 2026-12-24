export type NewsStatus = "draft" | "disabled" | "published";

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface NewsCategoryListResponse {
  items: NewsCategory[];
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;

  category_id: string | null;
  category: string | null;
  category_slug: string | null;

  image_url: string | null;

  seo_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  robots_index: boolean;
  robots_follow: boolean;

  og_title: string | null;
  og_description: string | null;
  og_image: string | null;

  status: NewsStatus;
  is_published: boolean;
  is_featured: boolean;
  published_at: string | null;

  created_at: string;
  updated_at: string;
}

export interface NewsListResponse {
  items: NewsArticle[];
}

export interface FeaturedNewsListResponse {
  items: NewsArticle[];
}

export interface AdminNewsItem extends NewsArticle {
  created_by: string | null;
}

export interface AdminNewsListResponse {
  items: AdminNewsItem[];
}

export interface AdminNewsPayload {
  title: string;
  slug?: string;
  summary?: string | null;
  content: string;

  category_id?: string | null;

  // Legacy compatibility field.
  category?: string | null;

  image_url?: string | null;

  seo_title?: string | null;
  meta_description?: string | null;
  canonical_url?: string | null;
  robots_index?: boolean;
  robots_follow?: boolean;

  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;

  status?: NewsStatus;
  is_published?: boolean;
  is_featured?: boolean;
  published_at?: string | null;
}

export interface AdminNewsStatusPayload {
  status: NewsStatus;
}
