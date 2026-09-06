export type ProductCategory = 'bar' | 'granule';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  weightGrams: number | null;
  purity: string | null;
  shortDescription: string | null;
  description: string | null;
  specifications: Record<string, string>;
  imageUrl: string | null;
  isActive: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  imageUrl: string | null;
  publishedAt: string | null;
}

export interface SiteContentMap {
  [key: string]: string;
}

export type SilverPriceAvailability =
  | { available: true; pricePerGram: number; currency: string; updatedAt: string }
  | { available: false; reason: string };

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  type: 'announcement' | 'promotional' | 'important';
  publishedAt: string | null;
}

export interface UserNotification extends AppNotification {
  readAt: string | null;
}

export interface AuthenticatedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
}

export interface CommunicationPreferences {
  smsOptedIn: boolean;
  emailOptedIn: boolean;
}

export interface ContactRequestPayload {
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  message: string;
  productId?: string;
}

export type ContactRequestStatus = 'new' | 'contacted' | 'closed';

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
