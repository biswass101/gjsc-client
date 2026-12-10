"use client";

import { Lock, RefreshCw, ShieldCheck, Truck, Smartphone, ArrowRight } from "lucide-react";
import { Link } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatBDT } from "@/lib/catalog";
import type { CheckoutCartItem, DeliveryZone, PaymentMethod } from "../types";

export interface CheckoutOrderSummaryProps {
  lines: CheckoutCartItem[];
  subtotal: number;
  couponInput: string;
  onCouponInputChange: (val: string) => void;
  appliedCoupon: string | null;
  isFreeShippingCoupon: boolean;
  appliedCouponLabel?: string | undefined;
  onApplyCoupon: (e: React.FormEvent) => void;
  onRemoveCoupon: () => void;
  couponDiscount: number;
  bogoDiscount: number;
  baseShippingFee: number;
  zone: DeliveryZone;
  giftWrap: boolean;
  grandTotal: number;
  isSubmitting: boolean;
  payment?: PaymentMethod;
}

export function CheckoutOrderSummary({
  lines,
  subtotal,
  couponInput,
  onCouponInputChange,
  appliedCoupon,
  isFreeShippingCoupon,
  appliedCouponLabel,
  onApplyCoupon,
  onRemoveCoupon,
  couponDiscount,
  bogoDiscount,
  baseShippingFee,
  zone,
  giftWrap,
  grandTotal,
  isSubmitting,
  payment = "cod",
}: CheckoutOrderSummaryProps) {
  const freeShippingProgress = Math.min(100, Math.round((subtotal / 5000) * 100));
  const amountToFreeShipping = Math.max(0, 5000 - subtotal);
  const totalItemCount = lines.reduce((acc, l) => acc + l.qty, 0);
  const preOrderCount = lines.filter((l) => l.product.type === "pre-order-japan").reduce((acc, l) => acc + l.qty, 0);
  const inStockCount = lines.filter((l) => l.product.type !== "pre-order-japan").reduce((acc, l) => acc + l.qty, 0);
  const isMixedCart = preOrderCount > 0 && inStockCount > 0;
  const isPreOrderOnly = preOrderCount > 0 && inStockCount === 0;

  const zoneLabel =
    zone === "dhaka_metro"
      ? "Inside Dhaka"
      : zone === "dhaka_suburbs"
        ? "Dhaka Suburbs"
        : "Outside Dhaka";

  return (
    <aside className="lg:col-span-5 min-w-0 w-full lg:sticky lg:top-24 space-y-4">
      <div className="rounded-xl border border-border/80 bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-border/50 pb-3">
          <h2 className="font-display text-xl font-medium">Order Summary</h2>
          <span className="text-xs font-semibold text-muted-foreground">
            {totalItemCount} Items
          </span>
        </div>

        {/* Free Delivery Threshold Progress */}
        <div className="mt-4 rounded-xl border border-border/60 bg-secondary/30 p-3 text-xs space-y-1.5">
          <div className="flex justify-between items-center text-[11.5px]">
            <span className="font-semibold text-foreground flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-primary" />
              {subtotal >= 5000 || isFreeShippingCoupon
                ? "🎉 Free Nationwide Shipping Unlocked!"
                : `Add ${formatBDT(amountToFreeShipping)} more for FREE Delivery`}
            </span>
            <span className="text-muted-foreground">{freeShippingProgress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${isFreeShippingCoupon ? 100 : freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Line Items List with thumbnail & size */}
        <div className="mt-5 space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
          {lines.map(({ product, qty, size }) => (
            <div key={product.slug} className="flex items-center gap-3 text-xs">
              <Link
                to="/product/$slug"
                params={{ slug: product.slug }}
                className="shrink-0 overflow-hidden rounded-md border border-border bg-cream"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  width={60}
                  height={60}
                  className="h-14 w-12 object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="font-display text-sm font-semibold text-foreground truncate block hover:text-primary transition-colors"
                >
                  {product.name}
                </Link>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-[11px] text-muted-foreground">
                    {size} • Qty: {qty}
                  </p>
                  {product.type === "pre-order-japan" && (
                    <span className="rounded bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                      Pre-Order · Japan
                    </span>
                  )}
                  {product.badge === "Flash Sale" && (
                    <span className="rounded bg-rose-500/10 px-1 py-0.2 text-[9px] font-bold text-rose-600 uppercase tracking-wider">
                      ⚡ Flash Deal
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                {product.compareAt && product.compareAt > product.price && (
                  <p className="text-[11px] text-muted-foreground line-through">
                    {formatBDT(product.compareAt * qty)}
                  </p>
                )}
                <span className="font-semibold text-foreground text-sm">
                  {formatBDT(product.price * qty)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {(isMixedCart || isPreOrderOnly) && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
            {isMixedCart ? (
              <>
                <strong className="font-semibold">Automatic Order Split Notice:</strong> Your bag includes both{" "}
                <span className="font-semibold">{inStockCount} in-stock</span> and{" "}
                <span className="font-semibold">{preOrderCount} Tokyo pre-order</span> item(s). Checkout will create two separate tracking IDs so ready items ship immediately while pre-orders are sourced from Japan and moved to delivery upon arrival.
              </>
            ) : (
              <>
                <strong className="font-semibold">Tokyo Air-Cargo Pre-Order:</strong> Sourced directly from Japan (est. 10–14 days). You can track sourcing and air-freight stages live; once arrived at our store, your order moves automatically to normal courier delivery.
              </>
            )}
          </div>
        )}

        <Separator className="my-4" />

        {/* Promo Code Input */}
        <div className="space-y-2">
          <div className="flex gap-2 min-w-0">
            <Input
              value={couponInput}
              onChange={(e) => onCouponInputChange(e.target.value)}
              placeholder="Enter coupon code"
              className="min-w-0 flex-1 rounded-full text-xs h-9 uppercase"
            />
            <Button
              type="button"
              variant="outline"
              onClick={onApplyCoupon}
              className="rounded-full text-xs px-4 h-9 font-semibold shrink-0"
            >
              Apply
            </Button>
          </div>

          {appliedCoupon && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <span>✓ {appliedCouponLabel || `${appliedCoupon} Applied`}</span>
              <button
                type="button"
                onClick={onRemoveCoupon}
                className="text-[11px] font-semibold underline hover:opacity-80 cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <Separator className="my-4" />

        {/* Price Breakdown */}
        <dl className="space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="font-medium text-foreground">{formatBDT(subtotal)}</dd>
          </div>

          {bogoDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <dt>BOGO Discount</dt>
              <dd>-{formatBDT(bogoDiscount)}</dd>
            </div>
          )}

          {couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <dt>Voucher Discount</dt>
              <dd>-{formatBDT(couponDiscount)}</dd>
            </div>
          )}

          <div className="flex justify-between">
            <dt className="flex items-center gap-1">
              <span>Delivery Fee</span>
              <span className="text-[10.5px] text-muted-foreground">({zoneLabel})</span>
            </dt>
            <dd className="font-medium text-foreground">
              {baseShippingFee === 0 ? (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span>
              ) : (
                formatBDT(baseShippingFee)
              )}
            </dd>
          </div>

          {giftWrap && (
            <div className="flex justify-between">
              <dt>Japanese Gift Wrap</dt>
              <dd className="font-medium text-foreground">{formatBDT(150)}</dd>
            </div>
          )}
        </dl>

        <Separator className="my-4" />

        {/* Grand Total */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-foreground">Total Payable:</span>
          <span className="font-display text-2xl font-bold text-primary">
            {formatBDT(grandTotal)}
          </span>
        </div>

        <p className="mt-1 text-[10.5px] text-muted-foreground text-right">
          Includes all VAT and Japanese customs tariffs.
        </p>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting || lines.length === 0}
          className={`mt-5 w-full rounded-full py-4 sm:py-6 text-xs uppercase tracking-[0.15em] font-bold shadow-md hover:shadow-lg transition-all ${
            payment === "bkash"
              ? "bg-[#E2136E] text-white hover:bg-[#E2136E]/90 hover:brightness-105"
              : payment === "nagad"
              ? "bg-[#F7941D] text-white hover:bg-[#F7941D]/90"
              : ""
          }`}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin" />
              {payment === "bkash" ? "Connecting to bKash..." : "Confirming Order..."}
            </span>
          ) : payment === "bkash" ? (
            <span className="flex items-center justify-center gap-2 font-bold tracking-normal text-sm capitalize">
              <Smartphone className="h-4 w-4" />
              Pay {formatBDT(grandTotal)} with bKash
              <ArrowRight className="h-4 w-4" />
            </span>
          ) : payment === "cod" ? (
            <span className="flex items-center justify-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              Confirm Order (Cash on Delivery) · {formatBDT(grandTotal)}
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              Place Order · {formatBDT(grandTotal)}
            </span>
          )}
        </Button>

        {/* Courier trust note */}
        <div className="mt-4 pt-3 border-t border-border/50 grid grid-cols-2 gap-2 text-[10.5px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Pathao / Steadfast</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>7-Day Return Policy</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
