"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, MessageSquare, Phone, Sparkles, Copy, Check, Plane, Smartphone } from "lucide-react";
import { Link } from "@/lib/navigation";
import { formatBDT } from "@/lib/catalog";
import { useAdmin } from "@/context/admin-context";
import { paymentApi } from "@/lib/api/payment";
import { toast } from "sonner";
import type { OrderConfirmationData } from "../types";

export interface CheckoutConfirmationProps {
  order: OrderConfirmationData;
}

export function CheckoutConfirmation({ order }: CheckoutConfirmationProps) {
  const { settings } = useAdmin();
  const [copiedTrx, setCopiedTrx] = useState(false);
  const [payingOrderId, setPayingOrderId] = useState<number | null>(null);

  const isDhaka = order.zone === "dhaka_metro" || order.zone === "dhaka_suburbs";
  const estimatedDelivery = order.isPreOrder && !order.isSplitOrder
    ? "10–14 Days (Tokyo Air-Freight -> Normal Local Courier)"
    : isDhaka
      ? "Within 24–48 Hours (Tomorrow or Day After)"
      : "Within 48–72 Hours via Steadfast / Pathao Express";

  const handlePaySplitBkash = async (splitId: number, accessToken?: string) => {
    try {
      setPayingOrderId(splitId);
      const session = await paymentApi.initiateBkash(splitId, accessToken);
      if (session?.bkashURL) {
        window.location.href = session.bkashURL;
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to connect to bKash gateway");
    } finally {
      setPayingOrderId(null);
    }
  };

  const rawPhone = settings.contactPhone || "+880 1700-000000";
  const cleanAdminPhone = rawPhone.replace(/\D/g, "");

  const whatsappMessage = encodeURIComponent(
    `Hello Glorious Japan! I just placed order #${order.orderId} for ৳${order.total.toLocaleString("en-BD")}. My phone is ${order.phone}. Payment Method: ${order.payment.toUpperCase()}${order.trxId ? ` (TrxID: ${order.trxId})` : ""}. Please confirm tracking updates.`,
  );

  const paymentLabel =
    order.payment === "cod"
      ? "Cash on Delivery (COD)"
      : order.payment === "bkash"
        ? "bKash Mobile Payment"
        : order.payment === "nagad"
          ? "Nagad Mobile Payment"
          : order.cardPaymentType === "card"
            ? `Debit / Credit Card (${order.cardBrand || "Card"}${order.cardLast4 ? ` •••• ${order.cardLast4}` : ""})`
            : order.cardPaymentType === "netbanking"
              ? `Internet Banking (${order.selectedBank?.replace(/_/g, " ").toUpperCase() || "Authorized"})`
              : "Debit / Credit Card / Internet Banking";

  const handleCopyTrx = () => {
    if (!order.trxId) return;
    navigator.clipboard.writeText(order.trxId);
    setCopiedTrx(true);
    toast.success("Transaction ID copied to clipboard!");
    setTimeout(() => setCopiedTrx(false), 2000);
  };

  return (
    <div className="container-lux py-12 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-xl border border-border/80 bg-card p-6 sm:p-10 shadow-sm text-center">
        {/* Success icon */}
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <span className="mt-4 inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
          {order.isSplitOrder
            ? "Split Orders Confirmed · 注文分割完了"
            : order.isPreOrder
              ? "Pre-Order Reserved · 予約注文完了"
              : "Order Confirmed · 注文完了"}
        </span>

        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium tracking-tight">
          {order.isSplitOrder
            ? "Your Orders Are Confirmed!"
            : order.isPreOrder
              ? "Tokyo Pre-Order Reserved!"
              : "Thank You for Your Order!"}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {order.isSplitOrder && order.splitOrders ? (
            <>
              Because your bag contained both ready-to-ship and Tokyo pre-order items, we automatically split your checkout into{" "}
              <strong className="text-foreground font-semibold">{order.splitOrders.length} shipments</strong> so in-stock items arrive fast while your pre-order is sourced from Japan.
            </>
          ) : order.isPreOrder ? (
            <>
              Your Japanese pre-order{" "}
              <strong className="text-foreground font-semibold">#{order.orderId}</strong> is now in our Pre-Order pipeline. Once it reaches our Dhaka store, it will transfer automatically to normal courier delivery.
            </>
          ) : (
            <>
              Your Japanese skincare ritual order{" "}
              <strong className="text-foreground font-semibold">#{order.orderId}</strong> has been
              successfully placed and received by our dispatch team.
            </>
          )}
        </p>

        {order.isSplitOrder && order.splitOrders && order.splitOrders.length > 0 && (
          <div className="mt-6 space-y-3 text-left">
            {order.splitOrders.map((split) => (
              <div
                key={split.orderNumber}
                className="rounded-xl border border-border/80 bg-secondary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-sm text-foreground">
                      #{split.orderNumber}
                    </span>
                    {split.isPreOrder ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                        <Plane className="h-3 w-3" />
                        Tokyo Pre-Order · {split.preOrderStatus || "Pre-Order Placed"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase">
                        <CheckCircle2 className="h-3 w-3" />
                        Immediate Dispatch · {split.fulfillmentStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Payable: <strong className="text-foreground">{formatBDT(split.total)}</strong>
                    {split.deliveryFee > 0 ? ` (incl. ${formatBDT(split.deliveryFee)} delivery)` : " (Free delivery)"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {order.payment === "bkash" && !order.trxId && split.paymentStatus !== "Paid" && (
                    <button
                      type="button"
                      disabled={payingOrderId === split.id}
                      onClick={() => handlePaySplitBkash(split.id, split.paymentAccessToken)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E2136E] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#E2136E]/90 cursor-pointer disabled:opacity-60"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      {payingOrderId === split.id ? "Connecting..." : `Pay ${formatBDT(split.total)}`}
                    </button>
                  )}
                  <Link
                    to={`/track?orderId=${encodeURIComponent(split.orderNumber)}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3.5 py-1.5 text-[11px] font-semibold hover:bg-secondary transition-colors"
                  >
                    Track Live
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Notification alert */}
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-left space-y-2">
          <p className="font-semibold text-foreground flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-primary" />
            Confirmation & Dispatch Notice
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Our customer relations team will contact your phone{" "}
            <strong className="text-foreground font-medium">{order.phone}</strong> before handover.
            Real-time SMS and WhatsApp parcel tracking will be issued as soon as our central Tokyo/Dhaka warehouse dispatches the parcel.
          </p>
        </div>

        {/* Order snapshot summary */}
        <div className="mt-6 rounded-xl border border-border/70 bg-secondary/30 p-5 text-left text-xs space-y-3">
          <div className="flex justify-between border-b border-border/40 pb-2.5">
            <span className="text-muted-foreground">Order Date:</span>
            <span className="font-medium text-foreground">{order.date}</span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2.5">
            <span className="text-muted-foreground">Payment Method:</span>
            <span className="font-medium text-foreground">{paymentLabel}</span>
          </div>

          <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
            <span className="text-muted-foreground">Payment Status:</span>
            {order.payment === "card" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="h-3 w-3" /> Paid & Authorized
              </span>
            ) : order.payment === "cod" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-400 border border-sky-500/20">
                Cash on Delivery
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                Pending Verification
              </span>
            )}
          </div>

          {order.trxId && (
            <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
              <span className="text-muted-foreground">Transaction / Auth Ref:</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-foreground font-semibold bg-background px-2 py-0.5 rounded border border-border text-[11px]">
                {order.trxId}
                <button
                  type="button"
                  onClick={handleCopyTrx}
                  className="text-primary hover:opacity-75"
                  title="Copy Reference"
                >
                  {copiedTrx ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </span>
            </div>
          )}

          <div className="flex justify-between border-b border-border/40 pb-2.5">
            <span className="text-muted-foreground">Delivery Timeline:</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {estimatedDelivery}
            </span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2.5">
            <span className="text-muted-foreground">Delivery Destination:</span>
            <span className="font-medium text-foreground text-right max-w-[280px]">
              {order.address}
            </span>
          </div>

          <div className="flex justify-between pt-1 text-sm font-semibold">
            <span>Total Payable / Processed:</span>
            <span className="font-display text-base text-primary">{formatBDT(order.total)}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={`https://wa.me/${cleanAdminPhone || "8801700000000"}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-white hover:bg-[#20ba59] transition-all shadow-sm"
          >
            <MessageSquare className="h-4 w-4" />
            Notify on WhatsApp
          </a>

          <Link
            to={`/track?orderId=${encodeURIComponent(order.orderId)}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-xs font-semibold hover:bg-secondary transition-colors"
          >
            Track Order Live
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>

          <Link
            to="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
          >
            Continue Shopping
            <Sparkles className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
