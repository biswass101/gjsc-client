import { useEffect, useMemo, useState } from "react";
import { adminProductToStorefront } from "@/lib/catalog";
import { catalogApi } from "@/lib/api/catalog";
import type { Product } from "@/types";

export const PRE_ORDER_PER_PAGE = 12;

export function usePreOrderProducts() {
  const [preOrderProducts, setPreOrderProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("popular");
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    catalogApi
      .getProducts({ productType: "pre-order-japan", limit: 100 })
      .then((res: any) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.products)) {
          setPreOrderProducts(res.products.map(adminProductToStorefront));
        }
      })
      .catch((err) => {
        console.warn("Failed to load live pre-order products:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Unique brands
  const brands = useMemo(() => {
    const list = new Set<string>();
    preOrderProducts.forEach((p) => list.add(p.brand));
    return ["All", ...Array.from(list)];
  }, [preOrderProducts]);

  // Unique categories
  const categories = useMemo(() => {
    const list = new Set<string>();
    preOrderProducts.forEach((p) => list.add(p.category));
    return ["All", ...Array.from(list)];
  }, [preOrderProducts]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return preOrderProducts.filter((product) => {
      if (selectedBrand !== "All" && product.brand !== selectedBrand) return false;
      if (selectedCategory !== "All" && product.category !== selectedCategory) return false;
      return true;
    });
  }, [preOrderProducts, selectedBrand, selectedCategory]);

  // Sorted products
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    switch (sortBy) {
      case "price_asc":
        return list.sort((a, b) => a.price - b.price);
      case "price_desc":
        return list.sort((a, b) => b.price - a.price);
      case "rating":
        return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      case "popular":
      default:
        return list.sort((a, b) => b.reviews - a.reviews);
    }
  }, [filteredProducts, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PRE_ORDER_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PRE_ORDER_PER_PAGE;
    return sortedProducts.slice(start, start + PRE_ORDER_PER_PAGE);
  }, [sortedProducts, safePage]);

  return {
    selectedBrand,
    setSelectedBrand: (b: string) => {
      setSelectedBrand(b);
      setCurrentPage(1);
    },
    selectedCategory,
    setSelectedCategory: (c: string) => {
      setSelectedCategory(c);
      setCurrentPage(1);
    },
    view,
    setView,
    sortBy,
    setSortBy: (s: string) => {
      setSortBy(s);
      setCurrentPage(1);
    },
    brands,
    categories,
    sortedProducts,
    paginatedProducts,
    currentPage: safePage,
    totalPages,
    setCurrentPage,
    isLoading,
  };
}

