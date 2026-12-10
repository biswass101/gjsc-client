"use client";

import { useEffect, useState } from "react";
import { Link } from "@/lib/navigation";
import { Layout, GoToTop } from "@/components/layout";
import { StorefrontPageBanner } from "@/components/common";
import { catalogApi } from "@/lib/api/catalog";
import { useUrlPagination } from "@/lib/url-pagination";
import { ShopPagination } from "@/features/shop/components/ShopPagination";
import {
  Star,
  Sparkles,
  Gift,
  Search,
  Shield,
  Globe,
  Package,
  Sun,
  Truck,
  Tag,
  Heart,
  Leaf,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const COLLECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  bestsellers: Star,
  "new-arrivals": Sparkles,
  "combo-gift-sets": Gift,
  "skin-concern": Search,
  shein: Shield,
  "pre-order-japan": Globe,
  "winter-essentials": Package,
  "summer-glow": Sun,
  "travel-size": Truck,
  "value-sets": Tag,
  "k-beauty": Heart,
  "j-beauty": Leaf,
};

export function CollectionsDirectoryClient() {
  const [collections, setCollections] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { page: currentPage, pageSize, setPage } = useUrlPagination(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    catalogApi
      .getCollections({
        page: currentPage,
        limit: pageSize,
        search: searchQuery.trim() || undefined,
      })
      .then((res) => {
        if (!mounted) return;
        if (res && Array.isArray(res.items)) {
          setCollections(res.items);
          setTotalCount(res.pagination?.total ?? res.items.length);
          setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
        } else if (Array.isArray(res)) {
          setCollections(res);
          setTotalCount(res.length);
          setTotalPages(1);
        }
      })
      .catch(() => {
        if (mounted) {
          setCollections([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [currentPage, pageSize, searchQuery]);

  useEffect(() => {
    if (!isLoading && currentPage > totalPages) setPage(totalPages, true);
  }, [currentPage, isLoading, setPage, totalPages]);

  return (
    <Layout>
      <StorefrontPageBanner
        pageKey="collections"
        defaultTitle="Exclusive Collections"
        defaultSubtitle="From iconic Tokyo bestsellers and seasonal barrier essentials to rare apothecary pre-orders and complete ritual gift sets, explore our specialized curations."
        defaultBadge="特別コレクション · Curated Tokyo Editions"
        centered
      />

      <div className="container-lux py-8 sm:py-12">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-xs sm:text-sm text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-56" />
            ) : (
              <>
                Showing <span className="font-semibold text-foreground">{collections.length}</span>{" "}
                of <span className="font-semibold text-foreground">{totalCount}</span> curated
                collections
              </>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search collections..."
              className="w-full rounded-full border border-border bg-card pl-10 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-xl border border-border/60">
                <Skeleton className="h-36 w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : collections.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-xl border border-border p-8">
            <Sparkles className="mx-auto h-10 w-10 text-muted-foreground/60" />
            <h3 className="mt-3 font-display text-lg font-semibold">No Collections Found</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Try clearing your search filter to explore all Japanese beauty curations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
              className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {collections.map((col) => {
                const Icon = COLLECTION_ICONS[col.slug] ?? Sparkles;

                return (
                  <Link
                    key={col.slug}
                    to={`/collections/${col.slug}`}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[var(--shadow-lift)]"
                  >
                    {col.bannerImage && (
                      <div className="relative h-36 w-full overflow-hidden bg-cream/60 border-b border-border/50">
                        <img
                          src={col.bannerImage}
                          alt={col.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent" />
                        <div className="absolute top-3 left-3 grid h-8 w-8 place-items-center rounded-lg bg-background/90 border border-border/80 shadow-2xs">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        {col.badgeText && (
                          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 inline-flex w-fit max-w-[75%] items-center justify-start truncate rounded-full bg-background/90 border border-border/60 px-1.5 sm:px-2 md:px-2.5 py-0.5 text-left text-[8px] sm:text-[9px] md:text-[10px] font-semibold text-foreground/85">
                            {col.badgeText}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between relative z-10">
                      <div>
                        {!col.bannerImage && (
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <div className="grid h-9 w-9 place-items-center rounded-xl bg-background/90 border border-border/80 shadow-2xs">
                              <Icon className="h-4 w-4 text-primary" />
                            </div>
                            {col.badgeText && (
                              <span className="inline-flex items-center rounded-full bg-background/80 border border-border/60 px-1.5 md:px-2 py-0.5 text-[8px] sm:text-[9px] md:text-[9.5px] font-semibold text-foreground/80">
                                {col.badgeText}
                              </span>
                            )}
                          </div>
                        )}

                        {col.japaneseTitle && (
                          <p className="text-[10px] font-medium text-primary tracking-wide uppercase">
                            {col.japaneseTitle}
                          </p>
                        )}

                        <h3 className="font-display text-lg font-bold text-foreground mt-0.5 group-hover:text-primary transition-colors">
                          {col.title}
                        </h3>

                        <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                          {col.description || col.tagline}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                        <span>{Number(col.itemCount ?? 0)} Products</span>
                        <span className="inline-flex items-center gap-1">
                          Explore <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <ShopPagination
              safePage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setPage(page);
                window.scrollTo({ top: 280, behavior: "smooth" });
              }}
            />
          </>
        )}

        {/* Bottom Shop All Banner */}
        <div className="mt-14 rounded-xl border border-border/70 bg-gradient-to-r from-primary/10 via-sakura/10 to-champagne/20 p-8 sm:p-10 text-center">
          <p className="eyebrow text-xs">Full Catalog</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
            Looking for something specific?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-muted-foreground">
            Browse our entire inventory of authentic Japanese skincare with full multi-attribute
            filtering.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
          >
            <span>Shop All Products</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <GoToTop />
    </Layout>
  );
}
