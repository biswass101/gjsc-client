"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, CreditCard, Download, ExternalLink, Package, Truck, XCircle } from "lucide-react";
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
import {
  getCustomerOrderStatusLabel,
  getCustomerPaymentLabel,
  getPaymentDeadlineLabel,
  isOrderAwaitingPayment,
} from "./orderStatusUtils";

export interface AccountOrderDetailModalProps {
  order: BuyerOrder | null;
  onClose: () => void;
  onDownloadInvoice: (orderId: string) => void;
  onPayOrder?: (order: BuyerOrder) => void;
  onCancelOrder?: (order: BuyerOrder) => void;
  isPaying?: boolean;
  isCancelling?: boolean;
}

export function AccountOrderDetailModal({
  order,
  onClose,
  onDownloadInvoice,
  onPayOrder,
  onCancelOrder,
  isPaying,
  isCancelling,
}: AccountOrderDetailModalProps) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const awaitingPay = isOrderAwaitingPayment(order);
  const statusLabel = getCustomerOrderStatusLabel(order);
  const paymentLabel = getCustomerPaymentLabel(order);
  const deadlineLabel = getPaymentDeadlineLabel(order);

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

            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                {statusLabel}
              </span>
              <span className="rounded-full border border-border bg-secondary/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Payment: {paymentLabel}
              </span>
            </div>
          </div>
        </DialogHeader>

        {/* Order Details Body */}
        <div className="space-y-4 py-2 text-xs">
          {/* What happens next? Payment action banner for unpaid orders */}
          {awaitingPay && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">What happens next?</p>
                  <p className="text-muted-foreground leading-relaxed">
                    Your order is saved, but payment is {paymentLabel.toLowerCase()}.
                    {deadlineLabel ? ` (${deadlineLabel})` : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {order.paymentMethod === "bKash" && onPayOrder && (
                  <Button
                    size="sm"
                    disabled={isPaying || isCancelling}
                    onClick={() => onPayOrder(order)}
                    className="rounded-full text-xs gap-1.5 bg-[#E2136E] text-white hover:bg-[#E2136E]/90 cursor-pointer"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    {isPaying ? "Connecting..." : "Retry bKash payment"}
                  </Button>
                )}
                {onCancelOrder && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isCancelling || isPaying}
                    onClick={() => onCancelOrder(order)}
                    className="rounded-full text-xs gap-1.5 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {isCancelling ? "Cancelling..." : "Cancel order"}
                  </Button>
                )}
              </div>
            </div>
          )}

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
                {order.paymentMethod} ({paymentLabel})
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
