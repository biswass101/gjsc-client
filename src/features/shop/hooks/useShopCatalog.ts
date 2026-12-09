"use client";

import { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { adminProductToStorefront } from "@/lib/catalog";
import { catalogApi, type CatalogQuery } from "@/lib/api/catalog";
import type { ShopFilterState, ShopSortOption } from "../types";
import type { Product } from "@/types";
import { useShopFacets } from "./useShopFacets";

export const PER_PAGE = 12;

const FILTER_QUERY_KEYS = [
  "q",
  "category",
  "brand",
  "concern",
  "skinType",
  "badge",
  "minPrice",
  "maxPrice",
  "minRating",
  "inStockOnly",
  "onSale",
] as const;

function parsePageValue(value: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
}

function parseNumberValue(value: string | null, fallback: number) {
  const parsed = Number(value);
  return value !== null && Number.isFinite(parsed) ? parsed : fallback;
}

function parsePositiveNumber(value: string | null, fallback: number) {
  const parsed = parseNumberValue(value, fallback);
  return parsed > 0 ? parsed : fallback;
}

function parseList(value: string | null): string[] {
  return (
    value
      ?.split(",")
      .map((item) => item.trim())
      .filter(Boolean) ?? []
  );
}

function setOrDelete(params: URLSearchParams, key: string, value: string | undefined) {
  if (value) params.set(key, value);
  else params.delete(key);
}

function syncFilterParams(
  params: URLSearchParams,
  filters: ShopFilterState,
  priceBounds: { min: number; max: number },
) {
  setOrDelete(params, "q", filters.searchQuery.trim() || undefined);
  setOrDelete(params, "category", filters.selectedCategories.join(",") || undefined);
  setOrDelete(params, "brand", filters.selectedBrands.join(",") || undefined);
  setOrDelete(params, "concern", filters.selectedConcerns.join(",") || undefined);
  setOrDelete(params, "skinType", filters.selectedSkinTypes.join(",") || undefined);
  setOrDelete(params, "badge", filters.selectedBadges.join(",") || undefined);
  setOrDelete(
    params,
    "minPrice",
    filters.minPrice > priceBounds.min ? String(filters.minPrice) : undefined,
  );
  setOrDelete(
    params,
    "maxPrice",
    filters.maxPrice < priceBounds.max ? String(filters.maxPrice) : undefined,
  );
  setOrDelete(params, "minRating", filters.minRating > 0 ? String(filters.minRating) : undefined);
  setOrDelete(params, "inStockOnly", filters.inStockOnly ? "true" : undefined);
  setOrDelete(params, "onSale", filters.onSaleOnly ? "true" : undefined);
}

function toApiSort(sortBy: ShopSortOption): CatalogQuery["sortBy"] {
  switch (sortBy) {
    case "price-low":
    case "price_asc":
      return "price_asc";
    case "price-high":
    case "price_desc":
      return "price_desc";
    case "rating":
      return "rating";
    case "newest":
      return "newest";
    case "bestselling":
    case "popular":
    case "curated":
    default:
      return "popular";
  }
}

function parseSort(value: string | null): ShopSortOption {
  const validSorts: ShopSortOption[] = [
    "popular",
    "bestselling",
    "price-low",
    "price-high",
    "price_asc",
    "price_desc",
    "rating",
    "newest",
    "curated",
  ];
  return validSorts.includes(value as ShopSortOption) ? (value as ShopSortOption) : "popular";
}

export function useShopCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParamsString = searchParams?.toString() ?? "";

  const page = parsePageValue(new URLSearchParams(searchParamsString).get("page"), 1);
  const limit = parsePageValue(new URLSearchParams(searchParamsString).get("limit"), PER_PAGE, 100);
  const sortBy = parseSort(new URLSearchParams(searchParamsString).get("sortBy"));

  const filterSearchKey = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    ["page", "limit", "sortBy"].forEach((key) => params.delete(key));
    return params.toString();
  }, [searchParamsString]);

  const [facetProducts, setFacetProducts] = useState<Product[]>([]);
  const [totalLiveProducts, setTotalLiveProducts] = useState(0);
  const [pageProducts, setPageProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PER_PAGE,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    catalogApi
      .getProducts({ page: 1, limit: 100 })
      .then((response) => {
        if (!isMounted) return;
        setFacetProducts(response.products.map(adminProductToStorefront));
        setTotalLiveProducts(response.pagination.total);
      })
      .catch((error) => {
        console.warn("Failed to load catalog facets:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const facets = useShopFacets(facetProducts);
  const { priceBounds } = facets;
  const filterParams = useMemo(() => new URLSearchParams(filterSearchKey), [filterSearchKey]);

  const filters = useMemo<ShopFilterState>(
    () => ({
      searchQuery: filterParams.get("q") ?? "",
      selectedCategories: parseList(filterParams.get("category")),
      selectedBrands: parseList(filterParams.get("brand")),
      selectedConcerns: parseList(filterParams.get("concern")),
      selectedSkinTypes: parseList(filterParams.get("skinType")),
      selectedBadges: parseList(filterParams.get("badge")),
      minPrice: Math.max(0, parseNumberValue(filterParams.get("minPrice"), priceBounds.min)),
      maxPrice: parsePositiveNumber(filterParams.get("maxPrice"), priceBounds.max),
      minRating: Math.min(5, Math.max(0, parseNumberValue(filterParams.get("minRating"), 0))),
      inStockOnly: filterParams.get("inStockOnly") === "true",
      onSaleOnly: filterParams.get("onSale") === "true",
    }),
    [filterParams, priceBounds.max, priceBounds.min],
  );

  const [selectedView, setSelectedView] = useState<"grid" | "list">("grid");

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.searchQuery.trim()) count++;
    count += filters.selectedCategories.length;
    count += filters.selectedBrands.length;
    count += filters.selectedConcerns.length;
    count += filters.selectedSkinTypes.length;
    count += filters.selectedBadges.length;
    if (filters.minPrice > priceBounds.min || filters.maxPrice < priceBounds.max) count++;
    if (filters.inStockOnly) count++;
    if (filters.onSaleOnly) count++;
    if (filters.minRating > 0) count++;
    return count;
  }, [filters, priceBounds]);

  const apiQuery = useMemo<CatalogQuery>(
    () => ({
      page,
      limit,
      search: filters.searchQuery.trim() || undefined,
      category: filters.selectedCategories.join(",") || undefined,
      brand: filters.selectedBrands.join(",") || undefined,
      concern: filters.selectedConcerns.join(",") || undefined,
      skinType: filters.selectedSkinTypes.join(",") || undefined,
      badge: filters.selectedBadges.join(",") || undefined,
      minPrice: filters.minPrice > priceBounds.min ? filters.minPrice : undefined,
      maxPrice: filters.maxPrice < priceBounds.max ? filters.maxPrice : undefined,
      minRating: filters.minRating > 0 ? filters.minRating : undefined,
      inStockOnly: filters.inStockOnly || undefined,
      discountOnly: filters.onSaleOnly || undefined,
      sortBy: toApiSort(sortBy),
    }),
    [filters, limit, page, priceBounds.max, priceBounds.min, sortBy],
  );

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    catalogApi
      .getProducts(apiQuery)
      .then((response) => {
        if (!isMounted) return;
        setPageProducts(response.products.map(adminProductToStorefront));
        setPagination(response.pagination);
      })
      .catch((error) => {
        console.warn("Failed to load paginated catalog products:", error);
        if (isMounted) {
          setPageProducts([]);
          setPagination({ total: 0, page, limit, totalPages: 0 });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [apiQuery, limit, page]);

  const safePage = Math.min(page, Math.max(1, pagination.totalPages));
  const totalPages = Math.max(1, pagination.totalPages);
  const startIdx = pagination.total === 0 ? 0 : (safePage - 1) * limit;

  const navigateWithParams = (params: URLSearchParams, replace = false) => {
    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    if (replace) router.replace(href, { scroll: false });
    else router.push(href, { scroll: false });
  };

  useEffect(() => {
    if (isLoading || page === safePage) return;
    const params = new URLSearchParams(searchParamsString);
    params.set("page", String(safePage));
    params.set("limit", String(limit));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [isLoading, limit, page, pathname, router, safePage, searchParamsString]);

  const handleFilterChange = (updates: Partial<ShopFilterState>) => {
    const nextFilters = { ...filters, ...updates };
    const params = new URLSearchParams(searchParamsString);
    syncFilterParams(params, nextFilters, priceBounds);
    params.set("page", "1");
    params.set("limit", String(limit));
    navigateWithParams(params, true);
  };

  const handleResetFilters = () => {
    const params = new URLSearchParams(searchParamsString);
    FILTER_QUERY_KEYS.forEach((key) => params.delete(key));
    params.set("page", "1");
    params.set("limit", String(limit));
    navigateWithParams(params, true);
  };

  const setSortBy = (nextSort: ShopSortOption) => {
    const params = new URLSearchParams(searchParamsString);
    params.set("sortBy", nextSort);
    params.set("page", "1");
    params.set("limit", String(limit));
    navigateWithParams(params, true);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParamsString);
    params.set("page", String(Math.max(1, Math.min(totalPages, newPage))));
    params.set("limit", String(limit));
    navigateWithParams(params);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const headerTitle = useMemo(() => {
    if (filters.selectedBadges.length === 1) {
      return `${filters.selectedBadges[0]} Formulations`;
    }
    if (filters.selectedCategories.length === 1) {
      return `${filters.selectedCategories[0]} Collection`;
    }
    if (filters.selectedBrands.length === 1) {
      return `${filters.selectedBrands[0]} Apothecary`;
    }
    return "All Japanese Beauty Formulations";
  }, [filters.selectedBadges, filters.selectedCategories, filters.selectedBrands]);

  return {
    filters,
    handleFilterChange,
    handleResetFilters,
    activeFilterCount,
    sortBy,
    setSortBy,
    view: selectedView,
    setView: setSelectedView,
    sortedProducts: pageProducts,
    pagedProducts: pageProducts,
    filteredCount: pagination.total,
    safePage,
    totalPages,
    startIdx,
    pageSize: limit,
    handlePageChange,
    headerTitle,
    isLoading,
    totalLiveProducts,
    facets,
  };
}
