import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { slugify, adminProductToStorefront } from "@/lib/catalog";
import { fetchAllCatalogProducts } from "@/lib/api/catalog";
import type { Product } from "@/types";
import type { BrandMeta } from "../data/brandMetadata";
import type { BrandFilterState } from "../components/BrandFilters";
import type { BrandSortOption } from "../components/BrandActiveFilters";
import { computeBrandFacets, filterBrandProducts, sortBrandProducts } from "./brandFilterUtils";
import { useUrlPagination } from "@/lib/url-pagination";

export const ITEMS_PER_PAGE = 12;

export function useBrandProducts(meta: BrandMeta) {
  const searchParams = useSearchParams();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasCompleteProductSet, setHasCompleteProductSet] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    fetchAllCatalogProducts()
      .then((products) => {
        if (!isMounted) return;
        setAllProducts(products.map(adminProductToStorefront));
        setHasCompleteProductSet(true);
      })
      .catch((err) => {
        console.warn("Failed to load brand products from API:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // All products belonging to this brand
  const brandProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const pBrand = p.brand.toLowerCase();
      const metaName = meta.name.toLowerCase();
      const metaSlug = meta.slug.toLowerCase();
      if (pBrand === metaName) return true;
      if (slugify(p.brand) === metaSlug) return true;
      if (meta.aliases.some((a) => a.toLowerCase() === slugify(p.brand).toLowerCase())) return true;
      if (p.name.toLowerCase().includes(metaName)) return true;
      return false;
    });
  }, [allProducts, meta]);

  // Compute price bounds from brand products
  const priceBounds = useMemo(() => {
    if (brandProducts.length === 0) return { min: 0, max: 15000 };
    const prices = brandProducts.map((p) => p.price);
    const min = Math.floor(Math.min(...prices) / 100) * 100;
    const max = Math.ceil(Math.max(...prices) / 100) * 100;
    return { min: Math.max(0, min), max: Math.max(min + 1000, max) };
  }, [brandProducts]);

  // Initial filter state from URL params
  const initialSearch = searchParams?.get("q") ?? "";

  const [filters, setFilters] = useState<BrandFilterState>({
    searchQuery: initialSearch,
    selectedCategories: [],
    selectedConcerns: [],
    selectedSkinTypes: [],
    minPrice: priceBounds.min,
    maxPrice: priceBounds.max,
    minRating: 0,
    inStockOnly: false,
    onSaleOnly: false,
  });

  // Sync price bounds when brand changes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      minPrice: priceBounds.min,
      maxPrice: priceBounds.max,
      searchQuery: searchParams?.get("q") ?? "",
    }));
  }, [priceBounds, searchParams]);

  const [sortBy, setSortBy] = useState<BrandSortOption>("popular");
  const [view, setView] = useState<"grid" | "list">("grid");
  const { page, pageSize, setPage } = useUrlPagination(ITEMS_PER_PAGE);

  // Filter updates helper
  const handleFilterChange = (updates: Partial<BrandFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      selectedCategories: [],
      selectedConcerns: [],
      selectedSkinTypes: [],
      minPrice: priceBounds.min,
      maxPrice: priceBounds.max,
      minRating: 0,
      inStockOnly: false,
      onSaleOnly: false,
    });
    setPage(1);
  };

  // Available facet calculation
  const { availableCategories, availableConcerns, availableSkinTypes } = useMemo(
    () => computeBrandFacets(brandProducts),
    [brandProducts],
  );

  // Apply all filters
  const filteredProducts = useMemo(
    () => filterBrandProducts(brandProducts, filters),
    [brandProducts, filters],
  );

  // Sorting
  const sortedProducts = useMemo(
    () => sortBrandProducts(filteredProducts, sortBy),
    [filteredProducts, sortBy],
  );

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [pageSize, safePage, sortedProducts]);

  useEffect(() => {
    if (hasCompleteProductSet && page > totalPages) setPage(totalPages, true);
  }, [hasCompleteProductSet, page, setPage, totalPages]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.searchQuery) count++;
    count += filters.selectedCategories.length;
    count += filters.selectedConcerns.length;
    count += filters.selectedSkinTypes.length;
    if (filters.minPrice > priceBounds.min || filters.maxPrice < priceBounds.max) count++;
    if (filters.inStockOnly) count++;
    if (filters.onSaleOnly) count++;
    if (filters.minRating > 0) count++;
    return count;
  }, [filters, priceBounds]);

  const filterProps = {
    filters,
    onFilterChange: handleFilterChange,
    onResetFilters: handleResetFilters,
    availableCategories,
    availableConcerns,
    availableSkinTypes,
    priceBounds,
    activeFilterCount,
    filteredCount: filteredProducts.length,
  };

  return {
    brandProducts,
    priceBounds,
    filters,
    sortBy,
    setSortBy,
    view,
    setView,
    currentPage: safePage,
    setCurrentPage: setPage,
    handleFilterChange,
    handleResetFilters,
    filteredProducts,
    sortedProducts,
    totalPages,
    paginatedProducts,
    filterProps,
    isLoading,
  };
}
