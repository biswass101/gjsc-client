"use client";

import { Link } from "@/lib/navigation";
import { ArrowRight, Compass } from "lucide-react";
import { slugify } from "@/lib/catalog";
import { Skeleton } from "@/components/ui/skeleton";

export interface HomeBrandItem {
  id?: number | string;
  name: string;
  slug?: string;
  kanji?: string | null;
  origin?: string | null;
  tagline?: string | null;
  description?: string | null;
  category?: string | null;
  logo?: string | null;
  bannerImage?: string | null;
}

interface OurBrandsSectionProps {
  brands?: HomeBrandItem[];
  isLoading?: boolean;
}

export function OurBrandsSection({ brands = [], isLoading = false }: OurBrandsSectionProps) {
  if (brands.length === 0) {
    if (!isLoading) return null;
    return (
      <section className="bg-background py-8 sm:py-12 lg:py-16">
        <div className="container-lux">
          <div className="mb-6 space-y-2 sm:mb-8">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-36 sm:h-8 sm:w-48" />
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="aspect-[4/3] rounded-lg" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-background py-8 sm:py-12 lg:py-16">
      <div className="container-lux">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-primary">
              <Compass className="h-3.5 w-3.5" />
              <span className="eyebrow hidden md:inline text-xs tracking-[0.25em] font-semibold">
                PROVENANCE & INTEGRITY
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
              Our Brands
            </h2>
            <p className="mt-1 hidden text-xs text-muted-foreground md:block md:text-sm">
              Formulated in Tokyo, Kyoto, and Osaka. Sourced exclusively from certified Japanese
              partner laboratories.
            </p>
          </div>

          <Link
            to="/brands"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline self-start sm:self-auto"
          >
            <span>Explore All Brands</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Brands Grid with Photos */}
        <div className="grid gap-3.5 sm:gap-4 grid-cols-2 md:grid-cols-4">
          {brands.slice(0, 8).map((brand) => {
            const img = brand.logo || brand.bannerImage || "";
            const targetSlug = brand.slug || slugify(brand.name);
            return (
              <Link
                key={targetSlug}
                to={`/brands/${targetSlug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-md sm:rounded-lg border border-border bg-card shadow-xs transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[var(--shadow-lift)]"
              >
                <div>
                  {/* Brand Visual Header Image */}
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-cream">
                    {img && (
                      <img
                        src={img}
                        alt={brand.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                    {/* Badges on Image */}
                    <div className="absolute top-2.5 left-2.5 z-10 max-w-[75%]">
                      <span className="inline-flex w-fit max-w-full truncate rounded-full bg-background/90 px-1.5 md:px-2 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[9px] font-medium text-foreground backdrop-blur-xs border border-border/40">
                        {brand.origin || "Tokyo, Japan"}
                      </span>
                    </div>

                    {brand.kanji && (
                      <div className="absolute top-2.5 right-2.5 z-10 max-w-[75%]">
                        <span className="inline-flex w-fit max-w-full truncate rounded-full bg-black/60 px-1.5 md:px-2 py-0.5 text-left font-mono text-[7px] sm:text-[8px] md:text-[9px] font-semibold text-white/90 backdrop-blur-xs">
                          {brand.kanji}
                        </span>
                      </div>
                    )}

                    {/* Brand Category Tag */}
                    <div className="absolute bottom-2 left-2.5 z-10 max-w-[75%]">
                      <span className="inline-flex w-fit max-w-full truncate rounded-md bg-primary/90 px-1.5 md:px-2 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[9px] uppercase tracking-normal md:tracking-wider font-semibold text-primary-foreground backdrop-blur-xs">
                        {brand.category || "J-Beauty"}
                      </span>
                    </div>
                  </div>

                  {/* Brand Details */}
                  <div className="p-3 sm:p-3">
                    <h3 className="font-display text-base sm:text-base font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                      {brand.name}
                    </h3>

                    <p className="mt-1 text-[11px] sm:text-[11.5px] text-muted-foreground leading-relaxed line-clamp-2">
                      {brand.tagline || brand.description}
                    </p>
                  </div>
                </div>

                {/* Action Link Footer */}
                <div className="p-3 sm:p-3 pt-0">
                  <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px] font-semibold text-primary">
                    <span>Explore Collection</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
