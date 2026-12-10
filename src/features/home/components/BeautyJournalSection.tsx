"use client";

import { Link } from "@/lib/navigation";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface HomeJournalArticle {
  id?: number | string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  publishedAt?: string | null;
  createdAt?: string | null;
  readTime?: string | null;
  authorName?: string | null;
  author?: string | null;
  coverImage?: string | null;
}

interface BeautyJournalSectionProps {
  articles?: HomeJournalArticle[];
  isLoading?: boolean;
}

export function BeautyJournalSection({
  articles = [],
  isLoading = false,
}: BeautyJournalSectionProps) {
  if (articles.length === 0) {
    if (!isLoading) return null;
    return (
      <section className="bg-background py-8 sm:py-12 lg:py-16">
        <div className="container-lux">
          <div className="mb-4 space-y-2 sm:mb-6">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-7 w-64 sm:h-8 sm:w-80" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="aspect-[16/10] rounded-lg" />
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
        <div className="mb-4 sm:mb-6 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-primary">
              <BookOpen className="h-3.5 w-3.5" />
              <span className="eyebrow hidden md:inline text-xs tracking-[0.2em] font-semibold">
                THE JOURNAL · 美容手帖
              </span>
            </div>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Beauty Notes & Ritual Guides
            </h2>
            <p className="mt-0.5 hidden text-[11px] text-muted-foreground md:block md:text-xs">
              Dermatological advice, ingredient science, and mindful Japanese beauty rituals curated
              for South Asian skin.
            </p>
          </div>

          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-primary hover:underline shrink-0"
          >
            <span>All articles</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Responsive Grid: swipe carousel with snap on mobile, 3-col grid on md */}
        <div className="flex gap-4 md:grid md:grid-cols-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {articles.slice(0, 3).map((art) => (
            <Link
              key={art.slug}
              to="/blog"
              className="group flex flex-col justify-between overflow-hidden rounded-md sm:rounded-lg border border-border bg-card shadow-xs transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg w-[82vw] sm:w-[45vw] md:w-auto shrink-0 snap-start"
            >
              <div>
                {/* Article Image Cover */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-cream">
                  {art.coverImage && (
                    <img
                      src={art.coverImage}
                      alt={art.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Category Pill */}
                  <div className="absolute top-2.5 left-2.5 z-10 max-w-[80%]">
                    <span className="inline-flex w-fit max-w-full truncate rounded-full bg-background/90 px-1.5 md:px-2 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[9px] font-semibold uppercase tracking-normal md:tracking-wider text-foreground backdrop-blur-xs border border-border/50">
                      {art.category}
                    </span>
                  </div>
                </div>

                {/* Article Content */}
                <div className="p-3 sm:p-3">
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {art.publishedAt ||
                        (art.createdAt
                          ? new Date(art.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Tokyo Edition")}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {art.readTime || "4 min read"}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-sm sm:text-[15px] lg:text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
                    {art.title}
                  </h3>

                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {art.excerpt}
                  </p>
                </div>
              </div>

              {/* Bottom Author & Read Link */}
              <div className="p-3 sm:p-3 pt-0">
                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-muted-foreground font-medium truncate max-w-[150px]">
                    {art.authorName || art.author || "Glorious Japan Editorial"}
                  </span>
                  <div className="flex items-center gap-1 font-semibold text-primary text-[10px] sm:text-xs">
                    <span>Read Guide</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
