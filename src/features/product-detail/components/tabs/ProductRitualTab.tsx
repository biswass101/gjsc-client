"use client";

import type { Product } from "@/types";

interface ProductRitualTabProps {
  product: Product;
}

export function ProductRitualTab({ product }: ProductRitualTabProps) {
  const details = [
    { label: "Brand", value: product.brand },
    { label: "Category", value: product.category },
    { label: "Product type", value: product.type?.replaceAll("-", " ") },
    { label: "Origin", value: product.origin },
    { label: "Texture", value: product.texture },
    { label: "SPF", value: product.spf },
    { label: "Period after opening", value: product.pao },
    { label: "Available sizes", value: product.sizes?.join(", ") },
  ].filter((detail) => detail.value);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        {product.description && (
          <div>
            <span className="eyebrow text-primary">About this product</span>
            <h3 className="mt-1 font-display text-2xl font-medium">{product.name}</h3>
            {product.japaneseName && (
              <p className="mt-1 text-sm text-muted-foreground">{product.japaneseName}</p>
            )}
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>
        )}

        {product.howTo && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
            <h4 className="font-semibold text-primary">How to use</h4>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.howTo}
            </p>
          </div>
        )}

        {product.benefits?.length ? (
          <div>
            <h4 className="font-display text-lg font-semibold">Benefits</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {product.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {!product.description && !product.howTo && !product.benefits?.length && (
          <p className="text-sm text-muted-foreground">
            Product description and usage details have not been added yet.
          </p>
        )}
      </div>

      <div className="lg:col-span-5">
        <h4 className="font-display text-lg font-semibold">Product information</h4>
        {details.length ? (
          <dl className="mt-3 divide-y divide-border rounded-xl border border-border/70 bg-card px-4">
            {details.map(({ label, value }) => (
              <div key={label} className="flex items-start justify-between gap-4 py-3 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium capitalize text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Product specifications have not been added yet.
          </p>
        )}
      </div>
    </div>
  );
}
