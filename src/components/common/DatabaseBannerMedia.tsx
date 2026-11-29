"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveBannerImageUrl } from "@/features/admin-banners/utils/bannerImageHelper";
import { BannerLoadingState } from "./BannerLoadingState";

export interface DatabaseBannerMediaProps {
  src?: string | null | undefined;
  mobileSrc?: string | null | undefined;
  alt: string;
  isLoading?: boolean | undefined;
  loadingTitle?: string | null | undefined;
  loadingSubtitle?: string | null | undefined;
  loadingVariant?: "hero" | "banner" | "compact" | undefined;
  hideLoaderText?: boolean | undefined;
  className?: string | undefined;
  imgClassName?: string | undefined;
  loading?: "eager" | "lazy" | undefined;
  fetchPriority?: "high" | "low" | "auto" | undefined;
  decoding?: "sync" | "async" | "auto" | undefined;
  overlay?: React.ReactNode | undefined;
  emptyFallback?: React.ReactNode | undefined;
}

/**
 * Renders a database-stored banner image with an interactive loading screen
 * while awaiting database records or downloading image bytes. Never injects
 * hardcoded local or stock fallback photographs.
 */
export function DatabaseBannerMedia({
  src,
  mobileSrc,
  alt,
  isLoading = false,
  loadingTitle,
  loadingSubtitle,
  loadingVariant = "banner",
  hideLoaderText = false,
  className,
  imgClassName,
  loading = "eager",
  fetchPriority = "auto",
  decoding = "async",
  overlay,
  emptyFallback,
}: DatabaseBannerMediaProps) {
  const desktopUrl = resolveBannerImageUrl(src);
  const mobileUrl = resolveBannerImageUrl(mobileSrc);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [failedKey, setFailedKey] = useState<string>("");

  const activeKey = `${desktopUrl}|${mobileUrl}`;
  const isLoaded = Boolean(desktopUrl) && loadedKey === activeKey;
  const isFailed = Boolean(desktopUrl) && failedKey === activeKey;
  const showLoader = isLoading || (Boolean(desktopUrl) && !isLoaded && !isFailed);

  // Handle cached images whose load completed prior to React attaching handlers
  useEffect(() => {
    if (!desktopUrl) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedKey(activeKey);
    }
  }, [desktopUrl, activeKey]);

  return (
    <div className={cn("absolute inset-0 z-0 overflow-hidden", className)}>
      {desktopUrl && !isFailed && (
        <picture>
          {mobileUrl && <source media="(max-width: 640px)" srcSet={mobileUrl} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={desktopUrl}
            alt={alt}
            loading={loading}
            fetchPriority={fetchPriority}
            decoding={decoding}
            onLoad={() => setLoadedKey(activeKey)}
            onError={() => setFailedKey(activeKey)}
            className={cn(
              "w-full h-full object-cover object-center transition-opacity duration-500",
              isLoaded ? "opacity-100" : "opacity-0",
              imgClassName,
            )}
          />
        </picture>
      )}

      {isLoaded && !isFailed && overlay}

      {showLoader &&
        (hideLoaderText ? (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 bg-gradient-to-br from-[#FBF6F1]/90 via-[#F5ECE4]/85 to-[#EFE2D8]/90 dark:from-zinc-900/90 dark:via-zinc-900/80 dark:to-zinc-800/85 animate-pulse"
          >
            <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-background/85 px-2.5 py-1 text-[10px] font-medium text-primary shadow-2xs backdrop-blur-xs">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Loading banner artwork...</span>
            </div>
          </div>
        ) : (
          <BannerLoadingState
            variant={loadingVariant}
            title={loadingTitle}
            subtitle={loadingSubtitle}
            className="absolute inset-0 z-10 h-full w-full min-h-0 rounded-none border-0"
          />
        ))}

      {!showLoader && (!desktopUrl || isFailed) && (
        emptyFallback ?? (
          <div className="absolute inset-0 bg-gradient-to-br from-cream/70 via-background to-primary/10" />
        )
      )}
    </div>
  );
}
