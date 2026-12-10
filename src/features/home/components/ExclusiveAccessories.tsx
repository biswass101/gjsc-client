"use client";

import type { Product } from "@/types";
import { ProductCard } from "@/features/products";
import { Link } from "@/lib/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { ProductCardSkeleton } from "@/features/products";
import { Skeleton } from "@/components/ui/skeleton";

interface ExclusiveAccessoriesProps {
  products?: Product[];
  isLoading?: boolean;
}

export function ExclusiveAccessories({
  products = [],
  isLoading = false,
}: ExclusiveAccessoriesProps) {
  const accessories = products.slice(0, 4);
  if (accessories.length === 0) {
    if (!isLoading) return null;
    return (
      <section className="bg-background py-6 sm:py-8 lg:py-10">
        <div className="container-lux">
          <div className="mb-4 space-y-2 sm:mb-6">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-56 sm:h-8 sm:w-72" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-background py-6 sm:py-8 lg:py-10">
      <div className="container-lux">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="eyebrow hidden md:inline text-xs tracking-[0.25em] font-semibold">
                RITUAL ESSENTIALS
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
              Exclusive Accessories
            </h2>
            <p className="mt-1 hidden text-xs text-muted-foreground md:block md:text-sm">
              Japanese jade rollers, mulberry silk bands, and hair accessories designed to elevate
              your daily routine.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              to="/category/accessories"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline"
            >
              <span>View All Accessories</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 4 Products in 1 Row */}
        <div className="flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {accessories.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
