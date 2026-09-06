import { api } from './apiClient';
import type {
  Product,
  NewsArticle,
  SiteContentMap,
  SilverPriceAvailability,
  AppNotification,
  ContactRequestPayload,
} from '@/types';

export const publicService = {
  listProducts: () => api.get<{ products: Product[] }>('/products'),
  getProduct: (id: string) => api.get<{ product: Product }>(`/products/${id}`),
  listNews: () => api.get<{ articles: NewsArticle[] }>('/news'),
  getNewsArticle: (id: string) => api.get<{ article: NewsArticle }>(`/news/${id}`),
  getSiteContent: () => api.get<{ content: SiteContentMap }>('/content'),
  getSilverPrices: () => api.get<SilverPriceAvailability>('/prices'),
  listNotifications: () => api.get<{ notifications: AppNotification[] }>('/notifications'),
  submitContact: (payload: ContactRequestPayload) => api.post<{ success: true }>('/contact', payload),
};
