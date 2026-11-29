"use client";

import { Plane, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PreOrdersHeaderProps {
  onRefresh: () => void;
  onExportCsv: () => void;
  isRefreshing?: boolean;
}

export function PreOrdersHeader({
  onRefresh,
  onExportCsv,
  isRefreshing = false,
}: PreOrdersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
      <div>
        <div className="flex items-center gap-2">
          <Plane className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            Customer Pre-Orders Management
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Track Tokyo sourcing & air-freight stages for customer pre-orders and review pre-order
          business metrics. Marking a pre-order as{" "}
          <strong className="text-foreground">Ready for Delivery</strong> automatically moves it to{" "}
          <strong className="text-foreground">Orders & Shipments</strong>.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rounded-full text-xs gap-1.5 cursor-pointer"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
          {isRefreshing ? "Syncing..." : "Refresh"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExportCsv}
          className="rounded-full text-xs gap-1.5 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>
    </div>
  );
}
