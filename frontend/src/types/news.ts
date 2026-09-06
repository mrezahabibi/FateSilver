export interface NewsArticle {
  id: string;
  title: string;
  summary?: string;
  content?: string;
  image?: string;
  imageUrl?: string | null;
  category?: string;
  publishedAt: string | null;
}

export interface NewsListResponse {
  items: NewsArticle[];
}