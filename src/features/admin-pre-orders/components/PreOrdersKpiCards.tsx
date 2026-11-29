"use client";

import {
  ArrowRightLeft,
  CheckCircle2,
  Coins,
  Package,
  Plane,
  TrendingUp,
} from "lucide-react";
import type { AdminCustomerPreOrderMetrics } from "@/types";
import { formatBDT } from "@/lib/catalog";

interface PreOrdersKpiCardsProps {
  metrics: AdminCustomerPreOrderMetrics;
}

export function PreOrdersKpiCards({ metrics }: PreOrdersKpiCardsProps) {
  const handoverRate =
    metrics.totalPreOrders > 0
      ? Math.round((metrics.handedOverCount / metrics.totalPreOrders) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Primary Business Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* 1. Active Queue & Awaiting Units */}
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Active Pre-Order Queue
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Plane className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            {metrics.activePreOrdersCount}
          </p>
          <p className="text-[11px] text-muted-foreground">
            <strong className="text-foreground">{metrics.activeUnitsAwaitingArrival} units</strong>{" "}
            awaiting Dhaka store arrival · {metrics.sourcingCount} sourcing ·{" "}
            {metrics.airFreightCount} air-freight · {metrics.customsClearedCount} customs
          </p>
        </div>

        {/* 2. Pipeline & Booked Revenue */}
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Pre-Order Revenue (GMV)
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            {formatBDT(metrics.totalBookedRevenue)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Active pipeline:{" "}
            <strong className="text-foreground">
              {formatBDT(metrics.activePipelineRevenue)}
            </strong>{" "}
            ({metrics.totalUnitsReserved} total units)
          </p>
        </div>

        {/* 3. Paid vs COD Pending Cashflow */}
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Pre-Order Payment Mix
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Coins className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatBDT(metrics.paidPreOrderRevenue)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Paid upfront · COD/Pending:{" "}
            <strong className="text-foreground">{formatBDT(metrics.codPendingRevenue)}</strong>
          </p>
        </div>

        {/* 4. Store Arrival & Order Handoff */}
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Handed Over to Orders
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <ArrowRightLeft className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            {metrics.handedOverCount}
          </p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
            {metrics.deliveredCount} delivered · {handoverRate}% conversion to dispatch
          </p>
        </div>
      </div>

      {/* Requested Catalog Product Demand Breakdown */}
      {metrics.productBreakdown && metrics.productBreakdown.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              <h2 className="font-display text-sm sm:text-base font-semibold text-foreground">
                Pre-Order Demand by Catalog Product
              </h2>
            </div>
            <span className="text-[11px] text-muted-foreground">
              Units needed from Japan & customer reservation demand per SKU
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {metrics.productBreakdown.slice(0, 6).map((item) => (
              <div
                key={item.slug || item.name}
                className="flex items-center gap-3 rounded-lg border border-border/60 bg-secondary/20 p-2.5 text-xs"
              >
                <div className="h-11 w-10 rounded-md overflow-hidden border border-border/60 bg-cream shrink-0 grid place-items-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{item.name}</p>
                  <p className="text-[10.5px] text-muted-foreground truncate">
                    {item.brand} · {item.orderCount} {item.orderCount === 1 ? "order" : "orders"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {item.activeQty} awaiting
                  </span>
                  <p className="text-[10.5px] font-semibold text-foreground mt-0.5">
                    {formatBDT(item.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
