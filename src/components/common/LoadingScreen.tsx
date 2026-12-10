import { Skeleton } from "@/components/ui/skeleton";

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingScreen({ message, fullScreen = false }: LoadingScreenProps) {
  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 z-50 overflow-y-auto bg-background p-4 sm:p-8"
          : "container-lux w-full py-6 sm:py-10"
      }
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{message ?? "Loading page content"}</span>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-7 w-48 sm:h-9 sm:w-64" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>

        <Skeleton className="h-40 w-full rounded-xl sm:h-64 lg:h-80" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="space-y-2 rounded-lg border border-border/50 p-2.5">
              <Skeleton className="aspect-[4/3] w-full rounded-md" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
