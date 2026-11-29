import React from "react";
import { LOCAL_TO_CLOUDINARY_MAP } from "@/lib/cloudinaryAssets";

/**
 * Intentionally empty so storefront banners never fall back to hardcoded local/stock images.
 */
export const DEFAULT_FALLBACK_BANNER = "";

/**
 * Cleanly resolves a database-stored banner image URL verbatim.
 * Returns empty string if no valid database URL exists.
 */
export function resolveBannerImageUrl(
  url?: string | null,
  fallback = DEFAULT_FALLBACK_BANNER
): string {
  if (!url || typeof url !== "string") {
    return fallback;
  }

  const trimmed = url.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return fallback;
  }

  // Handle fake or legacy unversioned Cloudinary URLs
  const isUnversionedFakeCloudinary =
    trimmed.includes("res.cloudinary.com") &&
    trimmed.includes("/image/upload/") &&
    !/\/image\/upload\/v\d+\//i.test(trimmed) &&
    trimmed.includes("/images/");

  if (isUnversionedFakeCloudinary) {
    const parts = trimmed.split("/images/");
    const filename = parts[1]?.split("?")[0]?.split("#")[0];
    if (filename && LOCAL_TO_CLOUDINARY_MAP[filename]) {
      return LOCAL_TO_CLOUDINARY_MAP[filename];
    }
    return fallback;
  }

  // Keep valid database-stored remote, uploaded, blob, or data URLs verbatim
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  return fallback;
}

/**
 * Image error handler that prevents infinite loops and never swaps to hardcoded fallback assets.
 */
export function handleBannerImageError(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallback = DEFAULT_FALLBACK_BANNER
) {
  const img = e.currentTarget;
  if (img.dataset['fallbackApplied'] === "final") {
    return;
  }

  img.dataset['fallbackApplied'] = "final";
  if (fallback) {
    img.src = fallback;
  } else {
    img.style.display = "none";
  }
}
