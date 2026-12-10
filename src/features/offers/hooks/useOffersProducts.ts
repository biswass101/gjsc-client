import { useEffect, useMemo, useState } from "react";
import { adminProductToStorefront } from "@/lib/catalog";
import { fetchAllCatalogProducts } from "@/lib/api/catalog";
import type { Product } from "@/types";
import { useUrlPagination } from "@/lib/url-pagination";

export const OFFERS_PER_PAGE = 12;

export function useOffersProducts() {
  const [offerProducts, setOfferProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasCompleteProductSet, setHasCompleteProductSet] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedDealType, setSelectedDealType] = useState<string>("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("discount");
  const { page, pageSize, setPage } = useUrlPagination(OFFERS_PER_PAGE);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    fetchAllCatalogProducts({ discountOnly: true })
      .then((products) => {
        if (!isMounted) return;
        setOfferProducts(products.map(adminProductToStorefront));
        setHasCompleteProductSet(true);
      })
      .catch((err) => {
        console.warn("Failed to load offers products:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Available categories with discounts
  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    offerProducts.forEach((p) => cats.add(p.category));
    return ["All", ...Array.from(cats)];
  }, [offerProducts]);

  // Filter products by selected category and deal type
  const filteredProducts = useMemo(() => {
    return offerProducts.filter((product) => {
      if (selectedCategory !== "All" && product.category !== selectedCategory) {
        return false;
      }

      if (selectedDealType === "flash" && product.badge !== "Flash Sale") {
        return false;
      }
      if (selectedDealType === "under2000" && product.price >= 2000) {
        return false;
      }
      if (selectedDealType === "under4000" && product.price >= 4000) {
        return false;
      }
      if (selectedDealType === "bigsavings") {
        const off = product.compareAt ? product.compareAt - product.price : 0;
        if (off < 500) return false;
      }

      return true;
    });
  }, [offerProducts, selectedCategory, selectedDealType]);

  // Sort products
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    switch (sortBy) {
      case "price_asc":
        return list.sort((a, b) => a.price - b.price);
      case "price_desc":
        return list.sort((a, b) => b.price - a.price);
      case "rating":
        return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      case "discount":
      default:
        return list.sort((a, b) => {
          const discountA = a.compareAt ? (a.compareAt - a.price) / a.compareAt : 0;
          const discountB = b.compareAt ? (b.compareAt - b.price) / b.compareAt : 0;
          return discountB - discountA;
        });
    }
  }, [filteredProducts, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [pageSize, sortedProducts, safePage]);

  useEffect(() => {
    if (hasCompleteProductSet && page > totalPages) setPage(totalPages, true);
  }, [hasCompleteProductSet, page, setPage, totalPages]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleSelectDealType = (deal: string) => {
    setSelectedDealType(deal);
    setPage(1);
  };

  const handleSortByChange = (sort: string) => {
    setSortBy(sort);
    setPage(1);
  };

  return {
    selectedCategory,
    setSelectedCategory: handleSelectCategory,
    selectedDealType,
    setSelectedDealType: handleSelectDealType,
    view,
    setView,
    sortBy,
    setSortBy: handleSortByChange,
    offerProducts,
    availableCategories,
    filteredProducts,
    sortedProducts,
    paginatedProducts,
    currentPage: safePage,
    totalPages,
    setCurrentPage: setPage,
    isLoading,
  };
}
