"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { PRE_ORDER_FILTER_TABS } from "../constants";
import type { PreOrderPaymentFilter, PreOrderStageFilter } from "../types";

interface PreOrdersFiltersBarProps {
  stageFilter: PreOrderStageFilter;
  onStageFilterChange: (stage: PreOrderStageFilter) => void;
  paymentFilter: PreOrderPaymentFilter;
  onPaymentFilterChange: (payment: PreOrderPaymentFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  stageCounts: Record<PreOrderStageFilter, number>;
}

export function PreOrdersFiltersBar({
  stageFilter,
  onStageFilterChange,
  paymentFilter,
  onPaymentFilterChange,
  searchQuery,
  onSearchQueryChange,
  stageCounts,
}: PreOrdersFiltersBarProps) {
  return (
    <div className="space-y-3">
      {/* Stage Tabs */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {PRE_ORDER_FILTER_TABS.map((tab) => {
          const isActive = stageFilter === tab.key;
          const count = stageCounts[tab.key] ?? 0;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStageFilterChange(tab.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border/70 bg-card text-muted-foreground hover:text-foreground hover:border-primary/40",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px] font-bold",
                  isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Payment Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search by Order ID (#GJ-...), customer name, phone, or SKU..."
            className="pl-9 h-9 rounded-xl text-xs"
          />
        </div>

        <select
          aria-label="Filter by payment status"
          value={paymentFilter}
          onChange={(e) => onPaymentFilterChange(e.target.value as PreOrderPaymentFilter)}
          className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending Payment</option>
          <option value="Failed">Failed Payment</option>
        </select>
      </div>
    </div>
  );
}
