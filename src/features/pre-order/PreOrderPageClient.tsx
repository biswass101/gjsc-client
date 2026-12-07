"use client";

import { Layout, GoToTop } from "@/components/layout";
import { ProductCard } from "@/features/products";
import { ShopPagination } from "@/features/shop/components/ShopPagination";
import { cn } from "@/lib/utils";
import { PreOrderHero } from "./components/PreOrderHero";
import { PreOrderToolbar } from "./components/PreOrderToolbar";
import { usePreOrderProducts } from "./hooks/usePreOrderProducts";

export function PreOrderPageClient() {
  const {
    selectedBrand,
    setSelectedBrand,
    selectedCategory,
    setSelectedCategory,
    view,
    setView,
    sortBy,
    setSortBy,
    brands,
    categories,
    sortedProducts,
    paginatedProducts,
    currentPage,
    totalPages,
    setCurrentPage,
    isLoading,
  } = usePreOrderProducts();

  return (
    <Layout>
      {/* 1. Pre-Order Hero with 4-Step Process & Trust Guarantees */}
      <PreOrderHero />

      {/* 2. Toolbar & Filters */}
      <PreOrderToolbar
        brands={brands}
        selectedBrand={selectedBrand}
        onSelectBrand={setSelectedBrand}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        view={view}
        onViewChange={setView}
      />

      {/* 3. Pre-Order Catalog */}
      <main className="container-lux py-10 sm:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs sm:text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{sortedProducts.length}</span>{" "}
            Japanese pre-order formulations available for reservation
          </p>

          <span className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            Pre-Order Now · Auto-Transfers to Normal Delivery Upon Store Arrival
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 rounded-xl border border-border/50 bg-secondary/40 animate-pulse"
              />
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="surface-card rounded-2xl border border-border/60 p-10 text-center">
            <p className="font-display text-lg text-foreground">
              No active pre-order products match your filters
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              All currently active Japanese pre-order catalog formulations appear here as soon as they are published.
            </p>
          </div>
        ) : (
          <>
            <div
              className={cn(
                "grid gap-3 sm:gap-4 lg:gap-5",
                view === "grid"
                  ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                  : "grid-cols-1 max-w-2xl",
              )}
            >
              {paginatedProducts.map((product) => (
                <div key={product.id} className="relative group">
                  <ProductCard product={product} view={view} />
                </div>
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
