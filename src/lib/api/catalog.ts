import { apiClient } from "../api-client";
import type { Product } from "@/types";

export interface CatalogQuery {
  [key: string]: string | number | boolean | undefined | null;
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  category?: string | undefined;
  brand?: string | undefined;
  collection?: string | undefined;
  skinType?: string | undefined;
  concern?: string | undefined;
  badge?: string | undefined;
  type?: string | undefined;
  productType?: string | undefined;
  discountOnly?: boolean | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  minRating?: number | undefined;
  inStockOnly?: boolean | undefined;
  sortBy?:
    | "featured"
    | "price_asc"
    | "price_desc"
    | "rating"
    | "newest"
    | "bestseller"
    | "popular"
    | "trending"
    | "views"
    | undefined;
}

export interface ProductsResponse {
  products: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginatedItemsResponse<T = any> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const catalogApi = {
  getProducts(params?: CatalogQuery): Promise<ProductsResponse> {
    return apiClient.get<ProductsResponse>("/products", params);
  },

  getHomeSections(): Promise<any> {
    return apiClient.get<any>("/products/home-sections");
  },

  getProductBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/products/${slug}`);
  },

  getBrands(params?: {
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    featured?: boolean | undefined;
  }): Promise<any> {
    return apiClient.get<any>("/brands", params);
  },

  getBrandBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/brands/${slug}`);
  },

  getCategories(params?: {
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    parent?: string | undefined;
  }): Promise<any> {
    return apiClient.get<any>("/categories", params);
  },

  getCategoryBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/categories/${slug}`);
  },

  getCollections(params?: {
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
  }): Promise<any> {
    return apiClient.get<any>("/collections", params);
  },

  getCollectionBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/collections/${slug}`);
  },

  getPreOrders(): Promise<any[]> {
    return apiClient.get<any[]>("/pre-orders");
  },
};
