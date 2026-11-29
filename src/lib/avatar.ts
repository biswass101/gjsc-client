import type { UserGender } from "@/types/user";

export type AvatarGenderVariant = "female" | "male" | "neutral";

/**
 * Normalizes raw gender strings from forms, database rows, or OAuth providers.
 */
export function normalizeGender(raw?: string | null): UserGender | null {
  if (!raw || typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized === "female" || normalized === "woman" || normalized === "f") return "female";
  if (normalized === "male" || normalized === "man" || normalized === "m") return "male";
  if (normalized === "other" || normalized === "non_binary" || normalized === "nonbinary") {
    return "other";
  }
  if (normalized === "prefer_not_to_say") return "prefer_not_to_say";
  return null;
}

/**
 * Resolves a gender string to one of three generalized silhouette variants.
 */
export function resolveAvatarGenderVariant(gender?: string | null): AvatarGenderVariant {
  const normalized = normalizeGender(gender);
  if (normalized === "female") return "female";
  if (normalized === "male") return "male";
  return "neutral";
}

/**
 * Returns true when an avatar URL is missing, empty, or represents a generic
 * placeholder/silhouette or legacy photographic stock fallback.
 */
export function isMissingOrPlaceholderAvatar(url?: string | null): boolean {
  if (!url || typeof url !== "string") return true;
  const trimmed = url.trim();
  if (!trimmed) return true;

  const lower = trimmed.toLowerCase();
  if (lower === "null" || lower === "undefined" || lower === "about:blank") return true;

  // Legacy stock portrait that looks like a real person's photograph
  if (lower.includes("hero-with-japanese-girl") || lower.includes("japanese-girl")) {
    return true;
  }

  // Known third-party default silhouette indicators
  if (
    lower.includes("is_silhouette=1") ||
    lower.includes("is_silhouette=true") ||
    lower.includes("default-user") ||
    lower.includes("/default_avatar") ||
    lower.includes("t51.2885-19/44884218_345707102882519")
  ) {
    return true;
  }

  return false;
}

/**
 * Returns a clean avatar URL only if it represents a genuine user/service picture;
 * otherwise returns null so UI renders the generalized vector gender silhouette.
 */
export function resolveCustomAvatarUrl(url?: string | null): string | null {
  if (isMissingOrPlaceholderAvatar(url)) return null;
  return url!.trim();
}

const SVG_AVATAR_PRESETS: Record<AvatarGenderVariant, { bg: string; fg: string; inner: string }> = {
  female: {
    bg: "#F6E8E7",
    fg: "#7D5251",
    inner:
      '<path d="M22.2 46c1.1-8.5 7.2-13.5 17.8-13.5S56.7 37.5 57.8 46v13.2c0 1.4-1.1 2.4-2.4 2.4H24.6c-1.3 0-2.4-1-2.4-2.4V46z" fill="#A67472" opacity="0.28"/><circle cx="40" cy="30.5" r="10.2" fill="#7D5251"/><path d="M26.5 31c0-8.6 5.9-15 13.5-15s13.5 6.4 13.5 15c0 4.8-1.4 9.5-3.4 12.6-.7 1-1.9.9-2.2-.3-.6-2.4-1.4-4.2-2.7-5.4-3.1 1.6-7.3 1.6-10.4 0-1.3 1.2-2.1 3-2.7 5.4-.3 1.2-1.5 1.3-2.2.3C27.9 40.5 26.5 35.8 26.5 31z" fill="#7D5251" opacity="0.92"/><path d="M18 68c2.6-12.5 11.2-19 22-19s19.4 6.5 22 19H18z" fill="#7D5251"/>',
  },
  male: {
    bg: "#E6ECEF",
    fg: "#3E4C59",
    inner:
      '<path d="M28.5 27.2c0-7.2 5.1-11.8 11.5-11.8s11.5 4.6 11.5 11.8c0 .8-.1 1.5-.3 2.2-.8-3.6-4.1-6.2-11.2-6.2s-10.4 2.6-11.2 6.2c-.2-.7-.3-1.4-.3-2.2z" fill="#3E4C59"/><circle cx="40" cy="31.5" r="10" fill="#3E4C59"/><path d="M16.5 68c2.8-13 11.4-19.5 23.5-19.5S60.7 55 63.5 68H16.5z" fill="#3E4C59"/>',
  },
  neutral: {
    bg: "#EFEAE2",
    fg: "#625C54",
    inner:
      '<circle cx="40" cy="30" r="10.8" fill="#625C54"/><path d="M17.5 68c2.5-12.6 10.9-19.2 22.5-19.2S60 55.4 62.5 68H17.5z" fill="#625C54"/>',
  },
};

/**
 * Generates an inline data-URI minimalist vector SVG silhouette by gender.
 * Guaranteed never to resemble a real human photograph.
 */
export function getDefaultAvatarSvgDataUri(gender?: string | null): string {
  const variant = resolveAvatarGenderVariant(gender);
  const { bg, inner } = SVG_AVATAR_PRESETS[variant];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" role="img" aria-label="Default ${variant} profile silhouette"><rect width="80" height="80" rx="40" fill="${bg}"/>${inner}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

