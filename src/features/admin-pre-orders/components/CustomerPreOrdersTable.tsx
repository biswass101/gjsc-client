"use client";

import Link from "next/link";
import { ArrowRightLeft, ExternalLink, Eye, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/catalog";
import type { AdminOrder, PreOrderPipelineStatus } from "@/types";
import { PRE_ORDER_STAGE_OPTIONS, PRE_ORDER_STAGE_STYLES } from "../constants";

interface CustomerPreOrdersTableProps {
  preOrders: AdminOrder[];
  isLoading?: boolean;
  updatingId: string | null;
  onUpdateStage: (order: AdminOrder, nextStage: PreOrderPipelineStatus) => Promise<void>;
  onOpenDetails: (order: AdminOrder) => void;
}

export function CustomerPreOrdersTable({
  preOrders,
  isLoading = false,
  updatingId,
  onUpdateStage,
  onOpenDetails,
}: CustomerPreOrdersTableProps) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-secondary/30 text-muted-foreground font-semibold">
              <th className="py-3 px-4">Pre-Order Ref</th>
              <th className="py-3 px-4">Customer & Location</th>
              <th className="py-3 px-4">Reserved Items</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Pipeline Stage / Handoff</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/50">
            {isLoading && preOrders.length === 0 ? (
              Array.from({ length: 5 }, (_, row) => (
                <tr key={row}>
                  {Array.from({ length: 7 }, (_, column) => (
                    <td key={column} className="px-4 py-4">
                      <Skeleton className={cn("h-4", column === 2 ? "w-40" : "w-24")} />
                    </td>
                  ))}
                </tr>
              ))
            ) : preOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center space-y-2">
                  <Plane className="h-8 w-8 mx-auto text-muted-foreground/50" />
                  <p className="font-semibold text-foreground">
                    No customer pre-orders match your filters
                  </p>
                  <p className="text-[11px] text-muted-foreground max-w-md mx-auto">
                    When customers place orders for catalog items marked as Japanese Pre-Order, they
                    arrive here first until ready for delivery.
                  </p>
                </td>
              </tr>
            ) : (
              preOrders.map((order) => {
                const currentStage: PreOrderPipelineStatus =
                  order.preOrderStatus || "Pre-Order Placed";
                const isHandedOver = Boolean(order.preOrderHandedOverAt);
                const isCancelled =
                  currentStage === "Cancelled" || order.fulfillmentStatus === "Cancelled";
                const totalUnits = order.items.reduce((s, i) => s + Number(i.qty || 1), 0);
                const isUpdating = updatingId === order.id;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-secondary/20 transition-colors cursor-pointer"
                    onClick={() => onOpenDetails(order)}
                  >
                    {/* Order Ref */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-primary text-xs">{order.id}</span>
                      <span className="block text-[11px] text-muted-foreground mt-0.5">
                        {order.dateFormatted || order.date}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-foreground">{order.customerName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {order.customerPhone} • {order.city}
                      </p>
                    </td>

                    {/* Items */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold text-foreground shrink-0">
                          {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                        </span>
                        <span className="text-[11px] text-muted-foreground truncate max-w-[180px]">
                          {order.items.map((i) => `${i.name} (×${i.qty})`).join(", ")}
                        </span>
                      </div>
                    </td>

                    {/* Payment */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="inline-block rounded border border-border/80 px-2 py-0.2 text-[10px] font-semibold">
                          {order.paymentMethod}
                        </span>
                        <span
                          className={cn(
                            "block text-[10px] font-bold",
                            order.paymentStatus === "Paid"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400",
                          )}
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-3.5 px-4 font-semibold text-foreground">
                      {formatBDT(order.total)}
                    </td>

                    {/* Stage Selector or Handed Over Indicator */}
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      {isHandedOver ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                            <ArrowRightLeft className="h-3 w-3" />
                            Moved to Normal Orders
                          </span>
                          <p className="text-[10.5px] text-muted-foreground">
                            Delivery status:{" "}
                            <strong className="text-foreground">{order.fulfillmentStatus}</strong>
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Pre-order stage for ${order.id}`}
                            value={currentStage}
                            disabled={isUpdating || isCancelled}
                            onChange={(e) =>
                              void onUpdateStage(order, e.target.value as PreOrderPipelineStatus)
                            }
                            className={cn(
                              "h-8 rounded-lg border px-2 text-[11px] font-semibold focus:outline-none cursor-pointer disabled:opacity-60",
                              PRE_ORDER_STAGE_STYLES[currentStage],
                            )}
                          >
                            {PRE_ORDER_STAGE_OPTIONS.map((opt) => (
                              <option
                                key={opt.value}
                                value={opt.value}
                                className="bg-background text-foreground"
                              >
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {!isHandedOver && !isCancelled && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => void onUpdateStage(order, "Ready for Delivery")}
                            className="h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 text-[10.5px] font-semibold gap-1 cursor-pointer"
                            title="Product arrived at Dhaka store — mark Ready for Delivery & transfer to Orders"
                          >
                            <ArrowRightLeft className="h-3 w-3" />
                            {isUpdating ? "Moving..." : "Mark Arrived"}
                          </Button>
                        )}
                        {isHandedOver && (
                          <Button
                            asChild
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 rounded-full px-2.5 text-[10.5px] font-semibold gap-1"
                          >
                            <Link href="/admin/orders">
                              View Order
                              <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenDetails(order)}
                          className="h-7 rounded-full px-2.5 text-[10.5px] font-semibold gap-1 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          Details
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
