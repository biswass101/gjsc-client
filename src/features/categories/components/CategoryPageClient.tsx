"use client";

import { useEffect, useMemo, useState } from "react";
import { Layout, GoToTop } from "@/components/layout";
import { catalogApi } from "@/lib/api/catalog";
import { getCategoryMeta, normalizeCategorySlug } from "../data/categoryMetadata";
import { CategoryHero } from "./CategoryHero";
import { CategoryTopSelling } from "./CategoryTopSelling";
import { CategoryFilterSidebar } from "./CategoryFilters";
import { CategoryActiveFilters } from "./CategoryActiveFilters";
import { CategoryProductGrid } from "./CategoryProductGrid";
import { useCategoryProducts } from "../hooks/useCategoryProducts";

interface CategoryPageClientProps {
  slug: string;
}

export function CategoryPageClient({ slug }: CategoryPageClientProps) {
  const [dbCategory, setDbCategory] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    const normalized = normalizeCategorySlug(slug);
    catalogApi
      .getCategoryBySlug(normalized)
      .then((res) => {
        if (mounted && res) setDbCategory(res);
      })
      .catch(() => {
        if (normalized !== slug) {
          catalogApi
            .getCategoryBySlug(slug)
            .then((res) => {
              if (mounted && res) setDbCategory(res);
            })
            .catch(() => {});
        }
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const meta = useMemo(() => {
    const staticMeta = getCategoryMeta(slug);
    if (dbCategory) {
      const subs = Array.isArray(dbCategory.subcategories) ? dbCategory.subcategories : [];
      const mergedSubcats =
        subs.length > 0
          ? ["All", ...subs.filter((s: string) => s.toLowerCase() !== "all")]
          : staticMeta.subcategories;

      return {
        ...staticMeta,
        title: dbCategory.title || staticMeta.title,
        japaneseTitle: dbCategory.japaneseTitle || staticMeta.japaneseTitle,
        tagline: dbCategory.tagline || staticMeta.tagline,
        description: dbCategory.description || staticMeta.description,
        image: dbCategory.image || staticMeta.image,
        bannerImage: dbCategory.bannerImage || dbCategory.image || "",
        subcategories: mergedSubcats,
        matchedCategories: Array.from(
          new Set([
            dbCategory.title,
            ...subs,
            ...staticMeta.matchedCategories,
          ].filter(Boolean))
        ),
      };
    }
    return {
      ...staticMeta,
      bannerImage: "",
    };
  }, [slug, dbCategory]);

  const {
    categoryProducts,
    priceBounds,
    filters,
    handleFilterChange,
    handleResetFilters,
    availableBrands,
    availableConcerns,
    availableSkinTypes,
    filteredProducts,
    sortedProducts,
    paginatedProducts,
    currentPage,
    setCurrentPage,
    totalPages,
    activeFilterCount,
    sortBy,
    setSortBy,
    view,
    setView,
    isLoading,
  } = useCategoryProducts(meta);

  const filterProps = {
    filters,
    onFilterChange: handleFilterChange,
    onResetFilters: handleResetFilters,
    availableSubcategories: meta.subcategories,
    availableBrands,
    availableConcerns,
    availableSkinTypes,
    priceBounds,
    activeFilterCount,
    filteredCount: filteredProducts.length,
  };

  return (
    <Layout>
      {/* 1. Category Hero with Title, Description & Subcategory Pills */}
      <CategoryHero
        meta={meta}
        totalCount={categoryProducts.length}
        selectedSubcategory={filters.selectedSubcategory}
        onSelectSubcategory={(sub) => handleFilterChange({ selectedSubcategory: sub })}
      />

      {/* 2. Top Selling Products in this Category */}
      <CategoryTopSelling categoryTitle={meta.title} products={categoryProducts} />

      {/* 3. Main Product Catalog & Filter Area */}
      <section className="py-8 sm:py-12 bg-background">
        <div className="container-lux">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            <CategoryFilterSidebar {...filterProps} />

            <main className="flex-1 w-full min-w-0">
              <CategoryActiveFilters
                totalResults={categoryProducts.length}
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

              <CategoryProductGrid
                products={paginatedProducts}
                view={view}
                currentPage={currentPage}
                totalPages={totalPages}
                isLoading={isLoading}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 400, behavior: "smooth" });
                }}
                onResetFilters={handleResetFilters}
              />
            </main>
          </div>
        </div>
      </section>

      <GoToTop />
    </Layout>
  );
}
