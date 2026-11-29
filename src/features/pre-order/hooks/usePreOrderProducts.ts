import { useEffect, useMemo, useState } from "react";
import { mergeStorefrontProducts } from "@/lib/catalog";
import { useAdmin } from "@/context/admin-context";
import { catalogApi } from "@/lib/api";
import type { Product } from "@/types";

export function usePreOrderProducts() {
  const { products: adminProducts } = useAdmin();
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("popular");

  useEffect(() => {
    let isMounted = true;
    catalogApi
      .getProducts({ limit: 100 })
      .then((res: any) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.products)) {
          const formatted: Product[] = res.products.map((p: any) => ({
            ...p,
            id: String(p.id),
            type: p.productType || p.type || "in-stock",
            brand: p.brandName || p.brand?.name || p.brand || "Authentic Japan",
            category: p.categoryName || p.category?.name || p.category || "Skincare",
          }));
          setDbProducts(formatted);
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

  // Only list active catalog products marked as Japanese Pre-Order (pre-order-japan)
  const preOrderProducts = useMemo(() => {
    const merged = mergeStorefrontProducts(adminProducts, dbProducts);
    return merged.filter((p) => p.type === "pre-order-japan");
  }, [adminProducts, dbProducts]);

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

  return {
    selectedBrand,
    setSelectedBrand,
    selectedCategory,
    setSelectedCategory,
    view,
    setView,
    sortBy,
    setSortBy,
    brands,
    categories,
    sortedProducts,
    isLoading: isLoading && adminProducts.length === 0 && dbProducts.length === 0,
  };
}

