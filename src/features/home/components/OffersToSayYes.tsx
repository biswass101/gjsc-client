"use client";

import { useMemo } from "react";
import { useShop } from "@/context";
import { formatBDT } from "@/lib/catalog";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { Check, ShoppingBag, Sparkles, Star } from "lucide-react";
import type { Product } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface OffersToSayYesProps {
  products?: Product[];
  isLoading?: boolean;
}

export function OffersToSayYes({ products = [], isLoading = false }: OffersToSayYesProps) {
  const { addToCart } = useShop();

  const deals = useMemo(() => {
    return products.slice(0, 4).map((p) => {
      const originalPrice =
        p.compareAt && p.compareAt > p.price ? p.compareAt : Math.round(p.price * 1.15);
      const savings = Math.max(0, originalPrice - p.price);
      const items =
        p.benefits && p.benefits.length >= 2
          ? p.benefits.slice(0, 2)
          : [p.short || `${p.category} Ritual`, `Origin: ${p.origin || "Tokyo, Japan"}`];

      return {
        id: p.id,
        slug: p.slug,
        title: p.name,
        badge: p.badge || p.category,
        savings,
        originalPrice,
        bundlePrice: p.price,
        rating: p.rating || 4.9,
        reviews: p.reviews || 0,
        image: p.image,
        items,
        product: p,
      };
    });
  }, [products]);

  if (deals.length === 0) {
    if (!isLoading) return null;
    return (
      <section className="bg-background py-5 sm:py-8 lg:py-10">
        <div className="container-lux">
          <div className="mb-3 space-y-2 sm:mb-5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-7 w-48 sm:h-8 sm:w-64" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-56 rounded-lg sm:h-72" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const handleAddBundle = (deal: (typeof deals)[number]) => {
    addToCart(deal.slug, 1, deal.product.sizes?.[0] || "Standard", deal.product);
    toast.success(`Added ${deal.title} to bag!`, {
      description: `You saved ${formatBDT(deal.savings)} on this curated value deal.`,
    });
  };

  return (
    <section className="bg-background py-5 sm:py-8 lg:py-10">
      <div className="container-lux">
        {/* Section Header */}
        <div className="mb-3 sm:mb-5 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="eyebrow hidden md:inline text-xs tracking-[0.2em] font-semibold">
                CURATED VALUE BUNDLES
              </span>
            </div>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Offers To Say Yes
            </h2>
            <p className="mt-0.5 hidden md:block text-xs text-muted-foreground">
              Hand-picked Japanese skincare routines paired together for maximum results and maximum
              savings.
            </p>
          </div>
          <Link
            to="/collections/combo-gift-sets"
            className="text-[11px] sm:text-xs font-semibold text-primary hover:underline shrink-0"
          >
            All bundles →
          </Link>
        </div>

        {/* Responsive Grid: swipe carousel with snap on mobile, 2/4-col grid on sm/lg */}
        <div className="flex gap-3 sm:gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="group flex flex-col justify-between overflow-hidden rounded-md sm:rounded-lg border border-border bg-card shadow-xs transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[var(--shadow-lift)] w-[54vw] sm:w-auto shrink-0 snap-start min-w-[175px]"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative aspect-4/3 w-full overflow-hidden bg-cream">
                  <img
                    src={deal.image}
                    alt={deal.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex w-fit max-w-[80%] flex-col items-start gap-1 z-10">
                    <span className="inline-flex w-fit max-w-full truncate rounded-full bg-primary px-1.5 py-0.5 text-left text-[7px] md:px-2 md:text-[9px] font-semibold uppercase tracking-normal md:tracking-wider text-primary-foreground shadow-xs">
                      Save {formatBDT(deal.savings)}
                    </span>
                    <span className="inline-flex w-fit max-w-full truncate rounded-full bg-background/90 px-1.5 py-0.5 text-left text-[7px] md:px-2 md:text-[9px] uppercase tracking-normal md:tracking-wider text-foreground backdrop-blur-xs">
                      {deal.badge}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-2.5 sm:p-3">
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[10.5px] text-amber-500">
                    <div className="flex items-center">
                      <Star className="h-2.5 w-2.5 sm:h-2.5 sm:w-2.5 fill-amber-400 text-amber-400" />
                      <span className="ml-1 font-semibold text-foreground text-[10px] sm:text-[11px]">
                        {deal.rating}
                      </span>
                    </div>
                    <span className="text-muted-foreground text-[9px] sm:text-[9.5px]">
                      ({deal.reviews})
                    </span>
                  </div>

                  <h3 className="mt-1 font-display text-xs sm:text-[13px] font-semibold leading-snug">
                    <Link
                      to="/product/$slug"
                      params={{ slug: deal.slug }}
                      className="hover:text-primary transition-colors line-clamp-1"
                    >
                      {deal.title}
                    </Link>
                  </h3>

                  {/* Included Items List */}
                  <div className="mt-1.5 space-y-1 rounded-lg bg-muted/40 p-2 text-[10px] text-muted-foreground">
                    <p className="font-semibold text-foreground text-[8px] sm:text-[8.5px] uppercase tracking-wider">
                      Includes:
                    </p>
                    {deal.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 line-clamp-1">
                        <Check className="h-2.5 w-2.5 text-primary shrink-0" strokeWidth={2.5} />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Price & Add to Bag */}
              <div className="p-2.5 sm:p-3 pt-0">
                <div className="flex items-baseline justify-between border-t border-border/60 pt-2">
                  <div>
                    <span className="text-[9.5px] sm:text-[10px] text-muted-foreground line-through block">
                      {formatBDT(deal.originalPrice)}
                    </span>
                    <span className="font-display text-xs sm:text-sm font-bold text-foreground">
                      {formatBDT(deal.bundlePrice)}
                    </span>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[8.5px] sm:text-[9px] font-semibold text-emerald-600">
                    Combo Deal
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddBundle(deal)}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md bg-primary py-1.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Add Bundle to Bag</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
