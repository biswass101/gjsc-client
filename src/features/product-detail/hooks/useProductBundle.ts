"use client";

import { useState, useEffect } from "react";
import type { Product } from "@/types";

export function useProductBundle(product: Product) {
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(product.sizes?.[0] ?? "");

  useEffect(() => {
    setQty(1);
    setSize(product.sizes?.[0] ?? "");
  }, [product.slug, product.sizes]);

  const discountPct = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;
  const savingsAmount = product.compareAt ? product.compareAt - product.price : 0;

  return {
    qty,
    setQty,
    size,
    setSize,
    discountPct,
    savingsAmount,
  };
}
