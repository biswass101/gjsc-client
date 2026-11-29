"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  resolveAvatarGenderVariant,
  resolveCustomAvatarUrl,
  type AvatarGenderVariant,
} from "@/lib/avatar";

export interface UserAvatarProps {
  src?: string | null | undefined;
  gender?: string | null | undefined;
  name?: string | null | undefined;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | undefined;
  className?: string | undefined;
  iconClassName?: string | undefined;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-14 h-14",
  xl: "w-20 h-20",
  "2xl": "w-24 h-24",
};

const VARIANT_PALETTE: Record<
  AvatarGenderVariant,
  { container: string; fill: string; accent: string }
> = {
  female: {
    container: "bg-gradient-to-br from-[#FAF0EF] to-[#EFDCD9] text-[#7D5251]",
    fill: "currentColor",
    accent: "#B07C7A",
  },
  male: {
    container: "bg-gradient-to-br from-[#EEF2F5] to-[#DCE4EA] text-[#3E4C59]",
    fill: "currentColor",
    accent: "#5A6B7B",
  },
  neutral: {
    container: "bg-gradient-to-br from-[#F4EFE8] to-[#E8E0D5] text-[#625C54]",
    fill: "currentColor",
    accent: "#8A8277",
  },
};

function GenderSilhouetteSvg({
  variant,
  className,
}: {
  variant: AvatarGenderVariant;
  className?: string | undefined;
}) {
  const palette = VARIANT_PALETTE[variant];

  if (variant === "female") {
    return (
      <svg
        viewBox="0 0 80 80"
        aria-hidden="true"
        className={cn("w-full h-full select-none", className)}
      >
        {/* Minimalist flat vector bob-hair + bust silhouette */}
        <path
          d="M23.5 31.5c0-9.2 6.8-16 16.5-16s16.5 6.8 16.5 16v14.8c0 1.4-1.1 2.4-2.4 2.4H25.9c-1.3 0-2.4-1-2.4-2.4V31.5z"
          fill={palette.accent}
          opacity="0.32"
        />
        <circle cx="40" cy="31" r="10.4" fill={palette.fill} />
        <path
          d="M26.8 30.8c0-7.6 5.4-13.2 13.2-13.2s13.2 5.6 13.2 13.2c0 4.5-1.2 8.7-3 11.4-.5.8-1.6.6-1.9-.3-.5-2-1.2-3.5-2.3-4.5-3.4 1.8-8.6 1.8-12 0-1.1 1-1.8 2.5-2.3 4.5-.3.9-1.4 1.1-1.9.3-1.8-2.7-3-6.9-3-11.4z"
          fill={palette.fill}
        />
        <path
          d="M17.5 72c2.5-13.2 11.1-20.5 22.5-20.5S60 58.8 62.5 72h-45z"
          fill={palette.fill}
        />
      </svg>
    );
  }

  if (variant === "male") {
    return (
      <svg
        viewBox="0 0 80 80"
        aria-hidden="true"
        className={cn("w-full h-full select-none", className)}
      >
        {/* Minimalist flat vector short-hair + structured shoulders silhouette */}
        <path
          d="M28.6 28.4c0-7.2 5-12 11.4-12s11.4 4.8 11.4 12c0 1-.2 2-.5 2.9-.8-4.1-4.3-6.7-10.9-6.7s-10.1 2.6-10.9 6.7c-.3-.9-.5-1.9-.5-2.9z"
          fill={palette.fill}
        />
        <circle cx="40" cy="32.2" r="10.2" fill={palette.fill} />
        <path
          d="M16 72c2.6-13.8 11.5-21 24-21s21.4 7.2 24 21H16z"
          fill={palette.fill}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className={cn("w-full h-full select-none", className)}
    >
      {/* Minimalist universal neutral silhouette */}
      <circle cx="40" cy="30.5" r="11" fill={palette.fill} />
      <path
        d="M17.5 72c2.5-13.5 10.9-20.5 22.5-20.5S60 58.5 62.5 72h-45z"
        fill={palette.fill}
      />
    </svg>
  );
}

/**
 * Renders a user's genuine uploaded/OAuth profile picture if valid,
 * or falls back cleanly to a minimalist vector silhouette by gender.
 */
export function UserAvatar({
  src,
  gender,
  name,
  size = "md",
  className,
  iconClassName,
}: UserAvatarProps) {
  const validSrc = resolveCustomAvatarUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [validSrc]);

  const variant = resolveAvatarGenderVariant(gender);
  const palette = VARIANT_PALETTE[variant];
  const altText = name?.trim() ? `${name.trim()} profile picture` : "Profile avatar";

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 border border-border/70",
        SIZE_CLASSES[size],
        (!validSrc || hasError) && palette.container,
        className
      )}
      role="img"
      aria-label={altText}
    >
      {validSrc && !hasError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={validSrc}
          alt={altText}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
        />
      ) : (
        <GenderSilhouetteSvg variant={variant} className={iconClassName} />
      )}
    </div>
  );
}

