import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { adminProductToStorefront } from "@/lib/catalog";
import { fetchAllCatalogProducts } from "@/lib/api/catalog";
import type { Product } from "@/types";
import type { CollectionMeta } from "../data/collectionMetadata";
import type { CollectionFilterState } from "../components/CollectionFilters";
import type { CollectionSortOption } from "../components/CollectionActiveFilters";
import {
  computeAvailableFacets,
  filterCollectionProducts,
  sortCollectionProducts,
} from "./collectionFilterUtils";
import { useUrlPagination } from "@/lib/url-pagination";

export const ITEMS_PER_PAGE = 12;

export function useCollectionProducts(meta: CollectionMeta) {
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
        console.warn("Failed to load collection products from API:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Products that belong to this collection based on collection predicate
  const collectionProducts = useMemo(() => {
    return allProducts.filter((p) => meta.filterPredicate(p));
  }, [allProducts, meta]);

  // Compute price bounds from this collection's products
  const priceBounds = useMemo(() => {
    if (collectionProducts.length === 0) return { min: 0, max: 15000 };
    const prices = collectionProducts.map((p) => p.price);
    const min = Math.floor(Math.min(...prices) / 100) * 100;
    const max = Math.ceil(Math.max(...prices) / 100) * 100;
    return { min: Math.max(0, min), max: Math.max(min + 1000, max) };
  }, [collectionProducts]);

  // Initial filter state from URL or defaults
  const initialSearch = searchParams?.get("q") ?? "";

  const [filters, setFilters] = useState<CollectionFilterState>({
    searchQuery: initialSearch,
    selectedCategories: [],
    selectedBrands: [],
    selectedConcerns: [],
    selectedSkinTypes: [],
    minPrice: priceBounds.min,
    maxPrice: priceBounds.max,
    minRating: 0,
    inStockOnly: false,
    onSaleOnly: false,
  });

  // Sync price bounds when collection changes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      minPrice: priceBounds.min,
      maxPrice: priceBounds.max,
      searchQuery: searchParams?.get("q") ?? "",
    }));
  }, [priceBounds, searchParams]);

  const [sortBy, setSortBy] = useState<CollectionSortOption>("curated");
  const [view, setView] = useState<"grid" | "list">("grid");
  const { page, pageSize, setPage } = useUrlPagination(ITEMS_PER_PAGE);

  // Filter updates helper
  const handleFilterChange = (updates: Partial<CollectionFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      selectedCategories: [],
      selectedBrands: [],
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

  // Derive available filter facet counts
  const { availableCategories, availableBrands, availableConcerns, availableSkinTypes } = useMemo(
    () => computeAvailableFacets(collectionProducts),
    [collectionProducts],
  );

  // Compute active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.searchQuery.trim()) count++;
    if (filters.selectedCategories.length > 0) count += filters.selectedCategories.length;
    if (filters.selectedBrands.length > 0) count += filters.selectedBrands.length;
    if (filters.selectedConcerns.length > 0) count += filters.selectedConcerns.length;
    if (filters.selectedSkinTypes.length > 0) count += filters.selectedSkinTypes.length;
    if (filters.minPrice > priceBounds.min || filters.maxPrice < priceBounds.max) count++;
    if (filters.inStockOnly) count++;
    if (filters.onSaleOnly) count++;
    if (filters.minRating > 0) count++;
    return count;
  }, [filters, priceBounds]);

  // Filtered & Sorted products pipeline
  const filteredProducts = useMemo(
    () => filterCollectionProducts(collectionProducts, filters),
    [collectionProducts, filters],
  );

  const sortedProducts = useMemo(
    () => sortCollectionProducts(filteredProducts, sortBy),
    [filteredProducts, sortBy],
  );

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [pageSize, safePage, sortedProducts]);

  useEffect(() => {
    if (hasCompleteProductSet && page > totalPages) setPage(totalPages, true);
  }, [hasCompleteProductSet, page, setPage, totalPages]);

  const handlePageChange = (page: number) => {
    setPage(page);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  return {
    priceBounds,
    filters,
    sortBy,
    setSortBy,
    view,
    setView,
    currentPage: safePage,
    handleFilterChange,
    handleResetFilters,
    availableCategories,
    availableBrands,
    availableConcerns,
    availableSkinTypes,
    activeFilterCount,
    sortedProducts,
    totalPages,
    paginatedProducts,
    handlePageChange,
    isLoading,
  };
}
