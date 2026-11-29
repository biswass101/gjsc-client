"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const INTERACTIVE_STAGES = [
  {
    eyebrow: "Kyoto Ritual Sanctuary",
    detail: "Loading live banner imagery from our database...",
  },
  {
    eyebrow: "Tokyo Harvest Dispatch",
    detail: "Preparing authentic seasonal skincare showcases...",
  },
  {
    eyebrow: "Pure Botanical Curation",
    detail: "Synchronizing active offers and high-resolution artwork...",
  },
];

export interface BannerLoadingStateProps {
  title?: string | null | undefined;
  subtitle?: string | null | undefined;
  variant?: "hero" | "banner" | "compact" | undefined;
  className?: string | undefined;
}

/**
 * Interactive loading state rendered in hero/banner slots while awaiting
 * database banner records and downloading the stored remote image URL.
 */
export function BannerLoadingState({
  title,
  subtitle,
  variant = "banner",
  className,
}: BannerLoadingStateProps) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % INTERACTIVE_STAGES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const currentStage = INTERACTIVE_STAGES[stageIndex] ?? INTERACTIVE_STAGES[0]!;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => setStageIndex((prev) => (prev + 1) % INTERACTIVE_STAGES.length)}
      title="Tap to cycle skincare ritual notes while banner loads"
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer",
        "bg-gradient-to-br from-[#FBF6F1] via-[#F5ECE4] to-[#EFE2D8] dark:from-zinc-900 dark:via-zinc-900/95 dark:to-zinc-800/90",
        "border border-primary/20 text-center px-5 transition-colors",
        variant === "hero" && "h-52 sm:h-95 lg:h-115 rounded-md sm:rounded-xl",
        variant === "banner" && "min-h-[180px] sm:min-h-[240px] py-8 sm:py-12 rounded-md sm:rounded-xl",
        variant === "compact" && "min-h-[130px] py-6 rounded-xl",
        className,
      )}
    >
      {/* Subtle animated aurora sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-primary/15 blur-3xl animate-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl animate-pulse"
      />

      <div className="relative z-10 max-w-lg mx-auto flex flex-col items-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background/80 backdrop-blur-xs px-3 py-1 shadow-2xs">
          <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            {currentStage.eyebrow}
          </span>
        </div>

        <h2 className="font-display text-lg sm:text-2xl font-semibold text-foreground tracking-tight">
          {title?.trim() || "Preparing Storefront Banner"}
        </h2>

        <p className="text-xs sm:text-sm text-muted-foreground max-w-md leading-relaxed">
          {subtitle?.trim() || currentStage.detail}
        </p>

        {/* Interactive step switcher dots */}
        <div className="mt-1 flex items-center gap-2">
          {INTERACTIVE_STAGES.map((stage, idx) => (
            <button
              key={stage.eyebrow}
              type="button"
              aria-label={`Show loading tip ${idx + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setStageIndex(idx);
              }}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                idx === stageIndex
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-primary/30 hover:bg-primary/60",
              )}
            />
          ))}
        </div>

        <div className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground/80">
          <Sparkles className="h-3 w-3 text-primary/70" />
          <span>Syncing directly from database · Tap to explore notes</span>
        </div>
      </div>
    </div>
  );
}
