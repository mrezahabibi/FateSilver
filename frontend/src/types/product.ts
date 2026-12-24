export interface Product {
  id: string;
  slug?: string;
  name: string;
  image?: string;
  imageUrl?: string | null;
  weight?: number;
  weightGrams?: number | null;
  purity?: string | null;
  category?: string;
  categoryId?: string;
  description?: string;
  specifications?: Record<string, string>;
  active?: boolean;
  isActive?: boolean;
  price?: number;
}

export interface ProductListResponse {
  items: Product[];
}
