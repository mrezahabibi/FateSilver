import { apiClient } from "./client";
import { NewsArticle, NewsListResponse } from "../types/news";

export function fetchNews(params?: {
  category?: string;
  limit?: number;
  offset?: number;
}): Promise<NewsListResponse> {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.offset) search.set("offset", String(params.offset));
  const qs = search.toString();
  return apiClient.get<NewsListResponse>(`/news${qs ? `?${qs}` : ""}`);
}

export function fetchNewsById(id: string): Promise<{ item: NewsArticle }> {
  return apiClient.get<{ item: NewsArticle }>(`/news/${id}`);
}
