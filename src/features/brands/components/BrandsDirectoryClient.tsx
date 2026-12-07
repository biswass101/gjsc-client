"use client";

import { useEffect, useState } from "react";
import { Layout, GoToTop } from "@/components/layout";
import { Search, Loader2 } from "lucide-react";
import { catalogApi } from "@/lib/api/catalog";
import { ShopPagination } from "@/features/shop/components/ShopPagination";
import type { BrandMeta } from "../data/brandMetadata";
import { BrandDirectoryCard } from "./BrandDirectoryCard";
import { BrandDirectoryHero } from "./BrandDirectoryHero";

const BRANDS_PER_PAGE = 12;

function toBrandCardMeta(b: any): BrandMeta & { itemCount: number } {
  const image = b.logo || b.bannerImage || "";
  return {
    name: b.name || "Japanese Brand",
    slug: b.slug || "",
    kanji: b.kanji || "日本",
    origin: b.origin || "Tokyo, Japan",
    category: b.category || "J-Beauty",
    tagline: b.tagline || b.description || "",
    description: b.description || b.tagline || "",
    image,
    bannerImage: b.bannerImage || image,
    established: b.established || undefined,
    aliases: [b.slug || ""],
    itemCount: Number(b.itemCount ?? 0),
  };
}

export function BrandsDirectoryClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [brands, setBrands] = useState<Array<BrandMeta & { itemCount: number }>>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    catalogApi
      .getBrands({
        page: currentPage,
        limit: BRANDS_PER_PAGE,
        search: searchQuery.trim() || undefined,
      })
      .then((res) => {
        if (!mounted) return;
        if (res && Array.isArray(res.items)) {
          setBrands(res.items.map(toBrandCardMeta));
          setTotalCount(res.pagination?.total ?? res.items.length);
          setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
        } else if (Array.isArray(res)) {
          setBrands(res.map(toBrandCardMeta));
          setTotalCount(res.length);
          setTotalPages(1);
        }
      })
      .catch(() => {
        if (mounted) {
          setBrands([]);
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
  }, [currentPage, searchQuery]);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
  };

  return (
    <Layout>
      <BrandDirectoryHero searchQuery={searchQuery} onSearchChange={handleSearchChange} />

      <main className="container-lux py-10 sm:py-16">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-xs sm:text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{brands.length}</span> of{" "}
            <span className="font-semibold text-foreground">{totalCount}</span> curated brands
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : brands.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border border-border p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold">No Brands Found</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
              We couldn't find any Japanese brands matching "{searchQuery}". Try searching for
              another term or clear the filter.
            </p>
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              className="mt-5 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {brands.map((brand) => (
                <BrandDirectoryCard
                  key={brand.slug}
                  brand={brand}
                  count={brand.itemCount}
                />
              ))}
            </div>

            <ShopPagination
              safePage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 320, behavior: "smooth" });
              }}
            />
          </>
        )}
      </main>

      <GoToTop />
    </Layout>
  );
}
