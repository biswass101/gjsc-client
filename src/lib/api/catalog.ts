import { apiClient } from "../api-client";
import type { Product } from "@/types";

export interface CatalogQuery {
  [key: string]: string | number | boolean | undefined | null;
  p?: number | undefined;
  page?: number | undefined;
  limit?: number | undefined;
  pageSize?: number | undefined;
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
    p?: number | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    pageSize?: number | undefined;
    search?: string | undefined;
    featured?: boolean | undefined;
  }): Promise<any> {
    return apiClient.get<any>("/brands", params);
  },

  getBrandBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/brands/${slug}`);
  },

  getCategories(params?: {
    p?: number | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    pageSize?: number | undefined;
    search?: string | undefined;
    parent?: string | undefined;
  }): Promise<any> {
    return apiClient.get<any>("/categories", params);
  },

  getCategoryBySlug(slug: string): Promise<any> {
    return apiClient.get<any>(`/categories/${slug}`);
  },

  getCollections(params?: {
    p?: number | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    pageSize?: number | undefined;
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

export async function fetchAllCatalogProducts(params?: CatalogQuery): Promise<Product[]> {
  const limit = 100;
  const firstPage = await catalogApi.getProducts({ ...params, page: 1, limit });
  const totalPages = firstPage.pagination?.totalPages;
  const total = firstPage.pagination?.total;

  if (
    typeof totalPages !== "number" ||
    !Number.isInteger(totalPages) ||
    totalPages < 0 ||
    typeof total !== "number" ||
    !Number.isInteger(total) ||
    total < 0 ||
    totalPages !== Math.ceil(total / limit)
  ) {
    throw new Error("Catalog pagination metadata is unavailable.");
  }
  if (totalPages === 0) {
    if (firstPage.products.length > 0 || total !== 0) {
      throw new Error("Catalog pagination metadata does not match the returned products.");
    }
    return [];
  }

  const products = [...firstPage.products];
  const batchSize = 5;
  for (let firstPageNumber = 2; firstPageNumber <= totalPages; firstPageNumber += batchSize) {
    const pageNumbers = Array.from(
      { length: Math.min(batchSize, totalPages - firstPageNumber + 1) },
      (_, index) => firstPageNumber + index,
    );
    const responses = await Promise.all(
      pageNumbers.map((page) => catalogApi.getProducts({ ...params, page, limit })),
    );

    responses.forEach((response, index) => {
      const expectedPage = pageNumbers[index];
      if (
        response.pagination?.page !== expectedPage ||
        response.pagination?.total !== total ||
        response.pagination?.totalPages !== totalPages
      ) {
        throw new Error("Catalog pagination metadata changed while loading all products.");
      }
      products.push(...response.products);
    });
  }

  if (products.length !== total) {
    throw new Error("Catalog pagination returned an incomplete product set.");
  }
  return products;
}
