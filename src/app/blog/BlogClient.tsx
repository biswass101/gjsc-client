"use client";

import { useEffect, useState } from "react";
import { Layout, GoToTop } from "@/components/layout";
import { StorefrontPageBanner } from "@/components/common";
import { ShopPagination } from "@/features/shop/components/ShopPagination";
import { systemApi } from "@/lib/api/system";
import { Search, X } from "lucide-react";
import { useUrlPagination } from "@/lib/url-pagination";
import { Skeleton } from "@/components/ui/skeleton";

const ARTICLES_PER_PAGE = 9;

interface JournalArticleRecord {
  id: number | string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  authorName?: string;
  author?: string;
  readTime?: string;
  publishedAt?: string;
  createdAt?: string;
}

export function BlogClient() {
  const [articles, setArticles] = useState<JournalArticleRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { page: currentPage, pageSize, setPage } = useUrlPagination(ARTICLES_PER_PAGE, 50);
  const [totalPages, setTotalPages] = useState(1);
  const [hasPaginationMetadata, setHasPaginationMetadata] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeArticle, setActiveArticle] = useState<JournalArticleRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    systemApi
      .getJournal({
        page: currentPage,
        limit: pageSize,
        search: searchQuery.trim() || undefined,
      })
      .then((res) => {
        if (!mounted) return;
        if (res && Array.isArray(res.articles)) {
          setArticles(res.articles);
          if (Number.isInteger(res.pagination?.totalPages) && res.pagination.totalPages >= 0) {
            setTotalPages(Math.max(1, res.pagination.totalPages));
            setHasPaginationMetadata(true);
          } else {
            setHasPaginationMetadata(false);
          }
        } else if (Array.isArray(res)) {
          setArticles(res);
          setTotalPages(1);
          setHasPaginationMetadata(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setArticles([]);
          setTotalPages(1);
          setHasPaginationMetadata(false);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [currentPage, pageSize, searchQuery]);

  useEffect(() => {
    if (!loading && hasPaginationMetadata && currentPage > totalPages) setPage(totalPages, true);
  }, [currentPage, hasPaginationMetadata, loading, setPage, totalPages]);

  return (
    <Layout>
      <StorefrontPageBanner
        pageKey="blog"
        defaultTitle="The Beauty Journal"
        defaultSubtitle="Rituals, ingredients, and Japanese barrier routines explained by our Tokyo skincare specialists."
        defaultBadge="ビューティーノート · Editorial Notes"
        centered
      />

      <div className="container-lux py-10 sm:py-14">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="eyebrow">The Journal</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">Beauty Notes</h1>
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
              placeholder="Search beauty notes..."
              className="w-full rounded-full border border-border bg-card pl-10 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-xl border border-border/60">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="space-y-3 p-6">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center">
            <p className="font-display text-xl">No Beauty Journal Notes Found</p>
            <p className="mt-1 text-xs text-muted-foreground">Try resetting your search filter.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-3">
              {articles.map((b) => (
                <article
                  key={b.slug}
                  onClick={() => setActiveArticle(b)}
                  className="surface-card overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  {b.coverImage && (
                    <div className="aspect-16/10 w-full overflow-hidden bg-cream/60 border-b border-border/50">
                      <img
                        src={b.coverImage}
                        alt={b.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        {b.category} ·{" "}
                        {b.publishedAt ||
                          (b.createdAt
                            ? new Date(b.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Tokyo Edition")}{" "}
                        · {b.readTime || "4 min read"}
                      </p>
                      <h2 className="mt-2.5 font-display text-xl sm:text-2xl leading-snug text-foreground">
                        {b.title}
                      </h2>
                      <p className="mt-2.5 text-sm text-muted-foreground line-clamp-3">
                        {b.excerpt}
                      </p>
                    </div>
                    <p className="mt-4 text-xs font-semibold text-primary">Read Article →</p>
                  </div>
                </article>
              ))}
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
      </div>

      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-background p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-muted cursor-pointer"
              aria-label="Close article"
            >
              <X className="h-4 w-4" />
            </button>
            {activeArticle.coverImage && (
              <img
                src={activeArticle.coverImage}
                alt={activeArticle.title}
                className="mb-5 h-56 w-full rounded-xl object-cover"
              />
            )}
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary">
              {activeArticle.category} · {activeArticle.readTime || "4 min read"}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              {activeArticle.title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              By {activeArticle.authorName || activeArticle.author || "Glorious Japan Editorial"} ·{" "}
              {activeArticle.publishedAt ||
                (activeArticle.createdAt
                  ? new Date(activeArticle.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "")}
            </p>
            <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              {activeArticle.content || activeArticle.excerpt}
            </div>
          </div>
        </div>
      )}

      <GoToTop />
    </Layout>
  );
}
