"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, Download, ExternalLink, Package, Truck } from "lucide-react";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBDT } from "@/lib/catalog";
import type { BuyerOrder } from "../types";

export interface AccountOrderDetailModalProps {
  order: BuyerOrder | null;
  onClose: () => void;
  onDownloadInvoice: (orderId: string) => void;
}

export function AccountOrderDetailModal({
  order,
  onClose,
  onDownloadInvoice,
}: AccountOrderDetailModalProps) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(order.id);
    setCopied(true);
    toast.success(`Order ID "${order.id}" copied to clipboard!`, {
      description: "Use this to track your package anytime on our Tracking Page.",
    });
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl p-6">
        <DialogHeader className="border-b border-border/40 pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <DialogTitle className="font-display text-xl font-medium">
                  Order #{order.id}
                </DialogTitle>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy Order ID for Tracking"
                  className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                {order.isPreOrder && !order.preOrderHandedOverAt
                  ? `Placed on ${order.date} • Tokyo Pre-Order Air-Cargo`
                  : `Placed on ${order.date} • Courier: ${order.courier}`}
              </DialogDescription>
            </div>

            {order.isPreOrder && !order.preOrderHandedOverAt ? (
              <span className="rounded-full bg-amber-500/15 border border-amber-500/25 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-semibold">
                Pre-Order · {order.preOrderStatus || "Pre-Order Placed"}
              </span>
            ) : (
              <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                {order.status}
              </span>
            )}
          </div>
        </DialogHeader>

        {/* Order Details Body */}
        <div className="space-y-4 py-2 text-xs">
          {/* Tracking Bar */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-muted-foreground">Order Tracking Key</span>
              <p className="font-mono font-bold text-foreground text-xs sm:text-sm mt-0.5">
                #{order.id} {order.consignmentId && order.consignmentId !== "Pending Assignment" ? `(CN: ${order.consignmentId})` : ""}
              </p>
            </div>
            <Button size="sm" asChild className="rounded-full text-xs h-8 cursor-pointer shadow-xs shrink-0">
              <Link to={`/track?orderId=${encodeURIComponent(order.id)}`}>
                <Truck className="h-3.5 w-3.5 mr-1" />
                Track Live Status
                <ExternalLink className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </div>

          {/* Items */}
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Items Ordered
            </span>
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 p-2 rounded-lg bg-secondary/10"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-9 rounded-md border border-border overflow-hidden bg-cream shrink-0 grid place-items-center">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground truncate max-w-[240px]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.size} • Qty: {item.qty}
                    </p>
                  </div>
                </div>

                <span className="font-semibold text-foreground text-xs">
                  {formatBDT(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <Separator className="my-2" />

          {/* Price Breakdown */}
          <div className="space-y-1.5 text-muted-foreground">
            {order.address && (
              <div className="flex justify-between gap-4">
                <span className="shrink-0">Delivery Address</span>
                <span className="font-medium text-foreground text-right">
                  {[order.address, order.area, order.city].filter(Boolean).join(", ")}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Payment Method</span>
              <span className="font-medium text-foreground">
                {order.paymentMethod}
                {order.paymentStatus ? ` (${order.paymentStatus})` : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Express Shipping</span>
              {order.shippingFee === 0 ? (
                <span className="font-medium text-emerald-600 dark:text-emerald-400 font-semibold">
                  FREE
                </span>
              ) : (
                <span className="font-medium text-foreground">
                  {formatBDT(order.shippingFee ?? 0)}
                </span>
              )}
            </div>
            {(order.discountAmount ?? 0) > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount Applied</span>
                <span className="font-semibold">-{formatBDT(order.discountAmount ?? 0)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-border/40 text-sm font-semibold text-foreground">
              <span>Order Total:</span>
              <span className="font-display text-primary">{formatBDT(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-3 border-t border-border/40">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDownloadInvoice(order.id)}
            className="rounded-full text-xs gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Download VAT Invoice
          </Button>

          <Button size="sm" onClick={onClose} className="rounded-full text-xs px-5 cursor-pointer">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
