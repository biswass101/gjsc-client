import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface BannerLoadingStateProps {
  title?: string | null | undefined;
  subtitle?: string | null | undefined;
  variant?: "hero" | "banner" | "compact" | undefined;
  className?: string | undefined;
}

export function BannerLoadingState({
  title,
  subtitle,
  variant = "banner",
  className,
}: BannerLoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative flex w-full flex-col justify-center overflow-hidden border border-border/50 bg-muted/30 p-5 sm:p-8",
        variant === "hero" && "h-52 rounded-md sm:h-95 sm:rounded-xl lg:h-115",
        variant === "banner" && "min-h-[180px] rounded-md sm:min-h-[240px] sm:rounded-xl",
        variant === "compact" && "min-h-[130px] rounded-xl",
        className,
      )}
    >
      <span className="sr-only">
        {title || "Loading banner content"}
        {subtitle ? `: ${subtitle}` : ""}
      </span>
      <Skeleton aria-hidden="true" className="absolute inset-0 h-full w-full rounded-none" />
      <div aria-hidden="true" className="relative z-10 w-full max-w-2xl space-y-3">
        <Skeleton className="h-4 w-28 sm:w-36" />
        <Skeleton className="h-7 w-3/4 max-w-md sm:h-9" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-4 w-2/3 max-w-lg" />
      </div>
    </div>
  );
}
