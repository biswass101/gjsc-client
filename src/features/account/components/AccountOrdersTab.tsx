"use client";

import { useState } from "react";
import { Check, Copy, Eye, Package, RotateCcw, Truck } from "lucide-react";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { BuyerOrder } from "../types";
import type { OrderFilterValue } from "../hooks/useAccountData";

export interface AccountOrdersTabProps {
  orders: BuyerOrder[];
  orderFilter: OrderFilterValue;
  onOrderFilterChange: (filter: OrderFilterValue) => void;
  onViewReceipt: (order: BuyerOrder) => void;
  onBuyAgain: (order: BuyerOrder) => void;
}

export function AccountOrdersTab({
  orders,
  orderFilter,
  onOrderFilterChange,
  onViewReceipt,
  onBuyAgain,
}: AccountOrdersTabProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(`Order ID "${id}" copied to clipboard!`, {
      description: "You can paste this on the Tracking Page anytime to track live shipment.",
    });
    setTimeout(() => setCopiedId(null), 3000);
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "all") return true;
    if (orderFilter === "Active") {
      return o.status !== "Delivered" && o.status !== "Cancelled";
    }
    return o.status === orderFilter;
  });

  return (
    <div className="space-y-5">
      {/* Top Filter Chips & Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-medium text-foreground">
            Order History
          </h2>
          <p className="text-xs text-muted-foreground">
            View order details, download VAT invoices, or track dispatch.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-border/60 p-1 bg-secondary/30 flex-wrap">
          {(["all", "Active", "Delivered", "Cancelled"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => onOrderFilterChange(filter)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold capitalize transition-all cursor-pointer",
                orderFilter === filter
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {filter === "all" ? "All Orders" : filter === "Active" ? "In Progress" : filter}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card p-12 text-center max-w-md mx-auto space-y-3">
          <Package className="h-8 w-8 text-muted-foreground mx-auto" />
          <h4 className="font-display text-lg font-medium">No Orders Found</h4>
          <p className="text-xs text-muted-foreground">
            {orders.length === 0
              ? "You haven't placed any orders yet. Discover authentic Tokyo beauty in our shop!"
              : `You don't have any orders matching the "${orderFilter}" filter.`}
          </p>
          {orders.length === 0 && (
            <Button asChild size="sm" className="rounded-full text-xs mt-1 cursor-pointer">
              <Link to="/shop">Browse Products</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3 text-xs">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="inline-flex items-center gap-1.5 bg-secondary/70 rounded-md px-2.5 py-1 border border-border/60">
                    <span className="text-[10.5px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Order ID:
                    </span>
                    <span className="font-mono font-bold text-xs sm:text-sm text-foreground">
                      #{order.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyId(order.id)}
                      title="Copy Order ID for Tracking"
                      className="ml-1 p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      {copiedId === order.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <span className="text-muted-foreground">• Placed: {order.date}</span>
                  {order.isPreOrder && !order.preOrderHandedOverAt ? (
                    <span className="text-amber-700 dark:text-amber-300 font-medium hidden md:inline">
                      • Tokyo Pre-Order Pipeline
                    </span>
                  ) : (
                    <span className="text-muted-foreground hidden md:inline">• Courier: {order.courier}</span>
                  )}
                  {order.consignmentId && order.consignmentId !== "Pending Assignment" && (
                    <span className="text-muted-foreground font-mono text-[11px] hidden lg:inline">
                      • CN: {order.consignmentId}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {order.isPreOrder && !order.preOrderHandedOverAt ? (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        order.preOrderStatus === "Cancelled" || order.status === "Cancelled"
                          ? "bg-rose/10 text-rose"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25",
                      )}
                    >
                      Pre-Order · {order.preOrderStatus || "Pre-Order Placed"}
                    </span>
                  ) : (
                    <>
                      {order.isPreOrder && order.preOrderHandedOverAt && (
                        <span className="rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 px-2 py-0.5 text-[10px] font-semibold">
                          Pre-Order Arrived
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          order.status === "Delivered"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : order.status === "Cancelled"
                            ? "bg-rose/10 text-rose"
                            : "bg-primary/10 text-primary",
                        )}
                      >
                        {order.status}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Items List inside order */}
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-11 rounded-md border border-border bg-cream overflow-hidden shrink-0 grid place-items-center">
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
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {item.brand}
                        </span>
                        <p className="font-semibold text-foreground">{item.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {item.size} • Qty: {item.qty}
                        </p>
                      </div>
                    </div>

                    <span className="font-semibold text-foreground text-sm">
                      {formatBDT(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bottom Actions Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs">
                <div>
                  <span className="text-muted-foreground">Total: </span>
                  <strong className="text-foreground font-display text-base">
                    {formatBDT(order.total)}
                  </strong>
                  <span className="text-[11px] text-muted-foreground ml-1.5">
                    ({order.paymentMethod})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onBuyAgain(order)}
                    className="rounded-full text-xs gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Buy Again
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewReceipt(order)}
                    className="rounded-full text-xs gap-1.5 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Receipt
                  </Button>

                  <Button size="sm" asChild className="rounded-full text-xs gap-1.5 shadow-2xs cursor-pointer">
                    <Link to={`/track?orderId=${encodeURIComponent(order.id)}`}>
                      <Truck className="h-3.5 w-3.5" />
                      Track Order
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

