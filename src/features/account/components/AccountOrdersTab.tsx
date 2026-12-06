"use client";

import { useState } from "react";
import { Check, Clock, Copy, CreditCard, Eye, Package, RotateCcw, Truck, XCircle } from "lucide-react";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { BuyerOrder } from "../types";
import type { OrderFilterValue } from "../hooks/useAccountData";
import {
  getCustomerOrderStatusLabel,
  getCustomerPaymentLabel,
  getPaymentDeadlineLabel,
  isOrderAwaitingPayment,
  isOrderExpiredByDeadline,
} from "./orderStatusUtils";

export interface AccountOrdersTabProps {
  orders: BuyerOrder[];
  orderFilter: OrderFilterValue;
  onOrderFilterChange: (filter: OrderFilterValue) => void;
  onViewReceipt: (order: BuyerOrder) => void;
  onBuyAgain: (order: BuyerOrder) => void;
  onPayOrder: (order: BuyerOrder) => void;
  onCancelOrder: (order: BuyerOrder) => void;
  payingOrderId?: string | null;
  cancellingOrderId?: string | null;
}

const ORDER_FILTERS: Array<{ value: OrderFilterValue; label: string }> = [
  { value: "all", label: "All orders" },
  { value: "pending_payment", label: "Pending payment" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
];

export function AccountOrdersTab({
  orders,
  orderFilter,
  onOrderFilterChange,
  onViewReceipt,
  onBuyAgain,
  onPayOrder,
  onCancelOrder,
  payingOrderId,
  cancellingOrderId,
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

  const toPayCount = orders.filter(isOrderAwaitingPayment).length;
  const completedCount = orders.filter((o) => o.status === "Delivered").length;

  const filteredOrders = orders.filter((o) => {
    const expired = isOrderExpiredByDeadline(o);
    const awaitingPay = isOrderAwaitingPayment(o);
    switch (orderFilter) {
      case "all":
        return true;
      case "pending_payment":
        return awaitingPay;
      case "processing":
        return !expired && (o.status === "Processing" || o.status === "Quality Checked" || (o.status === "Pending" && o.paymentMethod === "COD"));
      case "shipped":
        return o.status === "Dispatched" || o.status === "In Transit";
      case "delivered":
        return o.status === "Delivered";
      case "cancelled":
        return o.status === "Cancelled";
      case "expired":
        return expired;
      default:
        return true;
    }
  });

  return (
    <div className="space-y-5">
      {/* Top Heading + Summary Counters */}
      <div className="space-y-4 border-b border-border/50 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-foreground">
              My Orders
            </h2>
            <p className="text-xs text-muted-foreground">
              Track shipments, complete pending payments, or reorder past skincare essentials.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onOrderFilterChange("all")}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              orderFilter === "all"
                ? "border-primary/40 bg-primary/5"
                : "border-border/70 bg-card hover:bg-secondary/30",
            )}
          >
            <span className="text-xl sm:text-2xl font-display font-semibold text-foreground block">
              {orders.length}
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">All orders</span>
          </button>

          <button
            type="button"
            onClick={() => onOrderFilterChange("pending_payment")}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              orderFilter === "pending_payment"
                ? "border-[#E2136E]/50 bg-[#E2136E]/5"
                : "border-border/70 bg-card hover:bg-secondary/30",
            )}
          >
            <span className="text-xl sm:text-2xl font-display font-semibold text-[#E2136E] block">
              {toPayCount}
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">To pay</span>
          </button>

          <button
            type="button"
            onClick={() => onOrderFilterChange("delivered")}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              orderFilter === "delivered"
                ? "border-emerald-500/40 bg-emerald-500/5"
                : "border-border/70 bg-card hover:bg-secondary/30",
            )}
          >
            <span className="text-xl sm:text-2xl font-display font-semibold text-emerald-600 dark:text-emerald-400 block">
              {completedCount}
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">Completed</span>
          </button>
        </div>

        {/* 7 Status Filter Pills */}
        <div className="flex items-center gap-1.5 rounded-xl border border-border/60 p-1.5 bg-secondary/30 flex-wrap">
          {ORDER_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => onOrderFilterChange(filter.value)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                orderFilter === filter.value
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {filter.label}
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
          {filteredOrders.map((order) => {
            const awaitingPay = isOrderAwaitingPayment(order);
            const expired = isOrderExpiredByDeadline(order);
            const statusLabel = getCustomerOrderStatusLabel(order);
            const paymentLabel = getCustomerPaymentLabel(order);
            const deadlineLabel = getPaymentDeadlineLabel(order);
            const itemCount = order.items.reduce((sum, it) => sum + it.qty, 0);
            const isPaying = payingOrderId === order.id;
            const isCancelling = cancellingOrderId === order.id;

            return (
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
                    <span className="text-muted-foreground">
                      {itemCount} {itemCount === 1 ? "product" : "products"} · {order.date}
                    </span>
                    {deadlineLabel && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                        <Clock className="h-3 w-3" />
                        {deadlineLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {order.isPreOrder && !order.preOrderHandedOverAt && !expired && order.status !== "Cancelled" ? (
                      <span className="rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 px-2.5 py-0.5 text-[11px] font-semibold">
                        Pre-Order · {order.preOrderStatus || "Pre-Order Placed"}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          order.status === "Delivered"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : order.status === "Cancelled"
                            ? "bg-rose/10 text-rose"
                            : expired
                            ? "bg-slate-500/15 text-slate-600 dark:text-slate-300"
                            : awaitingPay
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-primary/10 text-primary",
                        )}
                      >
                        {statusLabel}
                      </span>
                    )}
                    <span className="rounded-full border border-border/70 bg-secondary/40 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                      Payment: {paymentLabel}
                    </span>
                  </div>
                </div>

                {/* Items List inside order (snapshot pricing preserved) */}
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

                  <div className="flex items-center gap-2 flex-wrap">
                    {awaitingPay && order.paymentMethod === "bKash" && (
                      <Button
                        size="sm"
                        disabled={isPaying || isCancelling}
                        onClick={() => onPayOrder(order)}
                        className="rounded-full text-xs gap-1.5 bg-[#E2136E] text-white hover:bg-[#E2136E]/90 cursor-pointer"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        {isPaying ? "Connecting..." : "Pay now"}
                      </Button>
                    )}

                    {awaitingPay && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isCancelling || isPaying}
                        onClick={() => onCancelOrder(order)}
                        className="rounded-full text-xs gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {isCancelling ? "Cancelling..." : "Cancel order"}
                      </Button>
                    )}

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
                      Details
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
            );
          })}
        </div>
      )}
    </div>
  );
}

