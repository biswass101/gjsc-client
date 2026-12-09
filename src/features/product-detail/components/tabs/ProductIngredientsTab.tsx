"use client";

import { Leaf } from "lucide-react";
import type { Product } from "@/types";

interface ProductIngredientsTabProps {
  product: Product;
}

export function ProductIngredientsTab({ product }: ProductIngredientsTabProps) {
  return (
    <div>
      <span className="eyebrow text-primary">Product formulation</span>
      <h3 className="mt-1 font-display text-2xl font-medium">Ingredients</h3>
      {product.ingredients?.length ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {product.ingredients.map((ingredient) => (
            <li
              key={ingredient}
              className="flex items-start gap-3 rounded-xl border border-border/70 bg-card p-4"
            >
              <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="text-sm font-medium">{ingredient}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          Ingredient information has not been added for this product yet.
        </p>
      )}
    </div>
  );
}
