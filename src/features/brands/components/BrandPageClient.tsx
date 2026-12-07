"use client";

import { useEffect, useMemo, useState } from "react";
import { Layout, GoToTop } from "@/components/layout";
import { catalogApi } from "@/lib/api/catalog";
import { getBrandMeta } from "../data/brandMetadata";
import { BrandHero } from "./BrandHero";
import { BrandBestSelling } from "./BrandBestSelling";
import { BrandFilterSidebar } from "./BrandFilters";
import { BrandActiveFilters } from "./BrandActiveFilters";
import { BrandProductGrid } from "./BrandProductGrid";
import { useBrandProducts } from "../hooks/useBrandProducts";

interface BrandPageClientProps {
  slug: string;
}

export function BrandPageClient({ slug }: BrandPageClientProps) {
  const [dbBrand, setDbBrand] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    const normalized = decodeURIComponent(slug).toLowerCase().trim();
    catalogApi
      .getBrandBySlug(normalized)
      .then((res) => {
        if (mounted && res) setDbBrand(res);
      })
      .catch(() => {
        if (normalized !== slug) {
          catalogApi
            .getBrandBySlug(slug)
            .then((res) => {
              if (mounted && res) setDbBrand(res);
            })
            .catch(() => {});
        }
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const meta = useMemo(() => {
    const staticMeta = getBrandMeta(slug);
    const normalized = decodeURIComponent(slug).toLowerCase().trim();

    if (dbBrand) {
      return {
        ...staticMeta,
        name: dbBrand.name || staticMeta.name,
        slug: dbBrand.slug || staticMeta.slug,
        kanji: dbBrand.kanji || staticMeta.kanji,
        origin: dbBrand.origin || staticMeta.origin,
        tagline: dbBrand.tagline || staticMeta.tagline,
        description: dbBrand.description || staticMeta.description,
        category: dbBrand.category || staticMeta.category,
        image: dbBrand.logo || staticMeta.image,
        bannerImage: dbBrand.bannerImage || dbBrand.logo || "",
        aliases: Array.from(new Set([normalized, ...(staticMeta.aliases || [])])),
      };
    }

    return {
      ...staticMeta,
      bannerImage: "",
    };
  }, [slug, dbBrand]);
  const {
    brandProducts,
    priceBounds,
    filters,
    sortBy,
    setSortBy,
    view,
    setView,
    currentPage,
    setCurrentPage,
    handleFilterChange,
    handleResetFilters,
    filteredProducts,
    sortedProducts,
    totalPages,
    paginatedProducts,
    filterProps,
    isLoading,
  } = useBrandProducts(meta);

  return (
    <Layout>
      {/* 1. Brand Hero with Banner, Logo, Title, Kanji, Origin & Description */}
      <BrandHero meta={meta} totalProducts={brandProducts.length} />

      {/* 2. Bestselling Products from this Brand */}
      <BrandBestSelling brandName={meta.name} products={brandProducts} />

      {/* 3. Main Product Catalog & Filters Section */}
      <section className="py-8 sm:py-12 bg-background">
        <div className="container-lux">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Desktop Filter Sidebar */}
            <BrandFilterSidebar {...filterProps} />

            {/* Main Product Catalog Area */}
            <main className="flex-1 w-full min-w-0">
              {/* Active Filter Badges, Sort & View Selector */}
              <BrandActiveFilters
                totalResults={brandProducts.length}
                filteredCount={filteredProducts.length}
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                sortBy={sortBy}
                onSortChange={setSortBy}
                view={view}
                onViewChange={setView}
                priceBounds={priceBounds}
                drawerProps={filterProps}
              />

              {/* Product Grid / List with Pagination */}
              <BrandProductGrid
                products={paginatedProducts}
                view={view}
                currentPage={currentPage}
                totalPages={totalPages}
                isLoading={isLoading}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 500, behavior: "smooth" });
                }}
                onResetFilters={handleResetFilters}
              />
            </main>
          </div>
        </div>
      </section>

      {/* Floating Go To Top Button */}
      <GoToTop />
    </Layout>
  );
}
