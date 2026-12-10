"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { adminProductToStorefront } from "@/lib/catalog";
import { catalogApi } from "@/lib/api/catalog";

interface ProductSearchState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
}

const EMPTY_STATE: ProductSearchState = {
  products: [],
  isLoading: false,
  error: null,
};

export function useProductSearch(query: string, enabled = true, limit = 6) {
  const normalizedQuery = query.trim();
  const [state, setState] = useState<ProductSearchState>(EMPTY_STATE);

  useEffect(() => {
    let active = true;
    if (!enabled || !normalizedQuery) {
      setState(EMPTY_STATE);
      return () => {
        active = false;
      };
    }

    setState({ products: [], isLoading: true, error: null });
    const timer = window.setTimeout(() => {
      catalogApi
        .getProducts({ search: normalizedQuery, page: 1, limit })
        .then((response) => {
          if (!Array.isArray(response.products)) {
            throw new Error("The catalog search returned an invalid response.");
          }
          if (active) {
            setState({
              products: response.products.map(adminProductToStorefront),
              isLoading: false,
              error: null,
            });
          }
        })
        .catch((error: unknown) => {
          console.error("Could not search the product catalog:", error);
          if (active) {
            setState({
              products: [],
              isLoading: false,
              error: "Search is temporarily unavailable. Please try again.",
            });
          }
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [enabled, limit, normalizedQuery]);

  return state;
}
