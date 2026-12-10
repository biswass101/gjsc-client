"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/navigation";
import { Layout, GoToTop } from "@/components/layout";
import { catalogApi } from "@/lib/api/catalog";
import { useUrlPagination } from "@/lib/url-pagination";
import { Search, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ShopPagination } from "@/features/shop/components/ShopPagination";
import { CategoryDirectoryHero } from "./CategoryDirectoryHero";
import { LayeringRitualRibbon } from "./LayeringRitualRibbon";
import { CategoryDirectoryCard, type UnifiedCategoryCardItem } from "./CategoryDirectoryCard";
import { CategoryAssuranceBanner } from "./CategoryAssuranceBanner";

export function CategoriesDirectoryClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const { page: currentPage, pageSize, setPage } = useUrlPagination(12);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [pagedCategories, setPagedCategories] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    catalogApi
      .getCategories()
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
        setAllCategories(list);
      })
      .catch(() => {
        if (mounted) setAllCategories([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    catalogApi
      .getCategories({
        page: currentPage,
        limit: pageSize,
        search: searchQuery.trim() || undefined,
        parent: selectedDepartment !== "All" ? selectedDepartment : undefined,
      })
      .then((res) => {
        if (!mounted) return;
        if (res && Array.isArray(res.items)) {
          setPagedCategories(res.items);
          setTotalCount(res.pagination?.total ?? res.items.length);
          setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
        } else if (Array.isArray(res)) {
          setPagedCategories(res);
          setTotalCount(res.length);
          setTotalPages(1);
        }
      })
      .catch(() => {
        if (mounted) {
          setPagedCategories([]);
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
  }, [currentPage, pageSize, searchQuery, selectedDepartment]);

  useEffect(() => {
    if (!isLoading && currentPage > totalPages) setPage(totalPages, true);
  }, [currentPage, isLoading, setPage, totalPages]);

  const mapCategoryCard = (c: any): UnifiedCategoryCardItem => ({
    name: c.title,
    title: c.title,
    slug: c.slug,
    kanji: c.japaneseTitle || "",
    japaneseTitle: c.japaneseTitle || "",
    department: c.parentCategory || "Skincare",
    parentCategory: c.parentCategory || "Skincare",
    tagline: c.tagline || c.description || "",
    description: c.description || "",
    icon: c.icon || "Sparkles",
    image: c.image || c.bannerImage || "",
    popularTags: Array.isArray(c.popularTags) ? c.popularTags : [],
    ritualStep: c.ritualStep || null,
  });

  const displayCategories = useMemo(() => pagedCategories.map(mapCategoryCard), [pagedCategories]);

  const departmentCounts = useMemo(() => {
    const map: Record<string, number> = { All: allCategories.length };
    allCategories.forEach((c) => {
      const dept = c.parentCategory || "Skincare";
      map[dept] = (map[dept] ?? 0) + 1;
    });
    return map;
  }, [allCategories]);

  const departments = useMemo(() => {
    return Object.keys(departmentCounts);
  }, [departmentCounts]);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setPage(1);
  };

  const handleDepartmentChange = (dept: string) => {
    setSelectedDepartment(dept);
    setPage(1);
  };

  return (
    <Layout>
      <CategoryDirectoryHero searchQuery={searchQuery} onSearchChange={handleSearchChange} />

      <LayeringRitualRibbon />

      {/* Sticky Department Filter Tabs */}
      <div className="sticky top-16 z-30 border-b border-border/80 bg-background/95 backdrop-blur-md shadow-2xs py-2.5 sm:py-3 transition-all">
        <div className="container-lux">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1 hidden sm:inline shrink-0">
              Department:
            </span>

            {departments.map((dept) => {
              const active = selectedDepartment === dept;
              const deptCount = departmentCounts[dept] ?? 0;

              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => handleDepartmentChange(dept)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {dept}
                  <span
                    className={cn(
                      "ml-1.5 text-[10px]",
                      active ? "text-primary-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    ({deptCount})
                  </span>
                </button>
              );
            })}
            {isLoading &&
              allCategories.length === 0 &&
              Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-8 w-20 shrink-0 rounded-full" />
              ))}
          </div>
        </div>
      </div>

      {/* Main Category Cards Grid */}
      <main className="container-lux py-10 sm:py-16">
        <div className="mb-6 sm:mb-8 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-56" />
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold text-foreground">{displayCategories.length}</span> of{" "}
                <span className="font-semibold text-foreground">{totalCount}</span> Japanese
                categories
              </>
            )}
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>View All Regular Products</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-xl border border-border/60">
                <Skeleton className="aspect-[16/9] w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayCategories.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border border-border p-8">
            <Search className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 font-display text-xl font-semibold">No Categories Found</h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
              We couldn't find any Japanese category matching "{searchQuery}". Try searching for
              another term or reset your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedDepartment("All");
                setPage(1);
              }}
              className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {displayCategories.map((item, idx) => {
                const raw = pagedCategories[idx];
                const catKey = item.name || item.title || "Category";
                return (
                  <CategoryDirectoryCard
                    key={item.slug || catKey}
                    item={item}
                    count={Number(raw?.itemCount ?? 0)}
                  />
                );
              })}
            </div>

            <ShopPagination
              safePage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setPage(page);
                window.scrollTo({ top: 320, behavior: "smooth" });
              }}
            />
          </>
        )}

        <CategoryAssuranceBanner />
      </main>

      <GoToTop />
    </Layout>
  );
}
