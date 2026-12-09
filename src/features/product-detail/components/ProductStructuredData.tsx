"use client";

import type { Product } from "@/types";

interface ProductStructuredDataProps {
  product: Product;
  galleryImages: string[];
  reviewsCount: number;
}

export function ProductStructuredData({
  product,
  galleryImages,
  reviewsCount,
}: ProductStructuredDataProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: galleryImages,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    description: product.short || product.description,
    ...(product.sku ? { sku: product.sku } : {}),
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "BDT",
      availability:
        product.stock > 0 || product.type === "pre-order-japan"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Glorious Japan Skin Care" },
    },
    ...(reviewsCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: reviewsCount,
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
