import { apiClient } from "./client";
import { Product, ProductListResponse } from "../types/product";

export function fetchProducts(params?: {
  category?: string;
  limit?: number;
  offset?: number;
}): Promise<ProductListResponse> {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.offset) search.set("offset", String(params.offset));
  const qs = search.toString();
  return apiClient.get<ProductListResponse>(`/products${qs ? `?${qs}` : ""}`);
}

export function fetchProductById(id: string): Promise<{ item: Product }> {
  return apiClient.get<{ item: Product }>(`/products/${id}`);
}
