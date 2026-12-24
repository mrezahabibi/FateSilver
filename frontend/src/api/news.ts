import { apiClient } from "./client";
import {
  AdminNewsItem,
  AdminNewsListResponse,
  AdminNewsPayload,
  AdminNewsStatusPayload,
  FeaturedNewsListResponse,
  NewsArticle,
  NewsCategory,
  NewsCategoryListResponse,
  NewsListResponse,
} from "../types/news";

export function fetchNews(params?: {
  category?: string;
  limit?: number;
  offset?: number;
}): Promise<NewsListResponse> {
  const search = new URLSearchParams();

  if (params?.category) {
    search.set("category", params.category);
  }

  if (params?.limit) {
    search.set("limit", String(params.limit));
  }

  if (params?.offset) {
    search.set("offset", String(params.offset));
  }

  const qs = search.toString();

  return apiClient.get<NewsListResponse>(
    `/news${qs ? `?${qs}` : ""}`,
  );
}

export function fetchFeaturedNews(): Promise<FeaturedNewsListResponse> {
  return apiClient.get<FeaturedNewsListResponse>("/news/featured");
}

export function fetchNewsById(
  id: string,
): Promise<{ item: NewsArticle }> {
  return apiClient.get<{ item: NewsArticle }>(`/news/${id}`);
}

/* -------------------------------------------------------------------------- */
/* Public News Categories API                                                 */
/* -------------------------------------------------------------------------- */

export function fetchNewsCategories(): Promise<NewsCategoryListResponse> {
  return apiClient.get<NewsCategoryListResponse>(
    "/news/categories",
  );
}

/* -------------------------------------------------------------------------- */
/* Admin News API                                                             */
/* -------------------------------------------------------------------------- */

export function fetchAdminNews(): Promise<AdminNewsListResponse> {
  return apiClient.get<AdminNewsListResponse>("/admin/news");
}

export function fetchAdminNewsById(
  id: string,
): Promise<{ item: AdminNewsItem }> {
  return apiClient.get<{ item: AdminNewsItem }>(
    `/admin/news/${id}`,
  );
}

export function createAdminNews(
  payload: AdminNewsPayload,
): Promise<{ item: AdminNewsItem }> {
  return apiClient.post<{ item: AdminNewsItem }>(
    "/admin/news",
    payload,
  );
}

export function updateAdminNews(
  id: string,
  payload: Partial<AdminNewsPayload>,
): Promise<{ item: AdminNewsItem }> {
  return apiClient.put<{ item: AdminNewsItem }>(
    `/admin/news/${id}`,
    payload,
  );
}

export function setAdminNewsFeatured(
  id: string,
  isFeatured: boolean
): Promise<{ item: AdminNewsItem }> {
  return apiClient.patch<{ item: AdminNewsItem }>(
    `/admin/news/${id}/featured`,
    { is_featured: isFeatured }
  );
}


export function setAdminNewsStatus(
  id: string,
  status: AdminNewsStatusPayload["status"],
): Promise<{ item: AdminNewsItem }> {
  return apiClient.patch<{ item: AdminNewsItem }>(
    `/admin/news/${id}/status`,
    {
      status,
    },
  );
}

/**
 * Legacy endpoint kept temporarily for compatibility.
 * New UI should use setAdminNewsStatus().
 */
export function setAdminNewsPublished(
  id: string,
  isPublished: boolean,
): Promise<{ item: AdminNewsItem }> {
  return apiClient.patch<{ item: AdminNewsItem }>(
    `/admin/news/${id}/published`,
    {
      is_published: isPublished,
    },
  );
}

export function deleteAdminNews(
  id: string,
): Promise<{ message?: string }> {
  return apiClient.delete<{ message?: string }>(
    `/admin/news/${id}`,
  );
}

/* -------------------------------------------------------------------------- */
/* Admin News Categories API                                                  */
/* -------------------------------------------------------------------------- */

export function fetchAdminNewsCategories(): Promise<NewsCategoryListResponse> {
  return apiClient.get<NewsCategoryListResponse>(
    "/admin/news-categories",
  );
}

export function fetchAdminNewsCategory(
  id: string,
): Promise<{ item: NewsCategory }> {
  return apiClient.get<{ item: NewsCategory }>(
    `/admin/news-categories/${id}`,
  );
}

export function createAdminNewsCategory(payload: {
  name: string;
  slug?: string;
  description?: string | null;
  is_active?: boolean;
  sort_order?: number;
}): Promise<{ item: NewsCategory }> {
  return apiClient.post<{ item: NewsCategory }>(
    "/admin/news-categories",
    payload,
  );
}

export function updateAdminNewsCategory(
  id: string,
  payload: {
    name?: string;
    slug?: string;
    description?: string | null;
    is_active?: boolean;
    sort_order?: number;
  },
): Promise<{ item: NewsCategory }> {
  return apiClient.put<{ item: NewsCategory }>(
    `/admin/news-categories/${id}`,
    payload,
  );
}

export function setAdminNewsCategoryActive(
  id: string,
  isActive: boolean,
): Promise<{ item: NewsCategory }> {
  return apiClient.patch<{ item: NewsCategory }>(
    `/admin/news-categories/${id}/active`,
    {
      is_active: isActive,
    },
  );
}

export function deleteAdminNewsCategory(
  id: string,
): Promise<{ item: { id: string } }> {
  return apiClient.delete<{ item: { id: string } }>(
    `/admin/news-categories/${id}`,
  );
}
export interface NewsImageUploadResponse {
  item: {
    filename: string;
    original_name: string;
    mime_type: string;
    size: number;
    image_url: string;
  };
}

export function uploadAdminNewsImage(
  file: File,
): Promise<NewsImageUploadResponse> {
  const formData = new FormData();
  formData.append("image", file);

  return apiClient.post<NewsImageUploadResponse>(
    "/admin/images/news",
    formData,
  );
}
