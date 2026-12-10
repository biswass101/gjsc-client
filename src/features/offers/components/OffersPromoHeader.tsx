"use client";

import { useState, useEffect } from "react";
import { Link } from "@/lib/navigation";
import { Sparkles, Truck, Gift, Flame, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/context/admin-context";
import { resolveBannerImageUrl } from "@/features/admin-banners";
import { DatabaseBannerMedia } from "@/components/common";
import { systemApi } from "@/lib/api/system";

type PublicPromo = {
  code: string;
  discount: string;
  minSpend: string;
  description: string;
  icon: typeof Sparkles;
};

export function OffersPromoHeader() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [discounts, setDiscounts] = useState<PublicPromo[]>([]);

  useEffect(() => {
    let mounted = true;
    systemApi
      .getPublicDiscounts()
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data)) {
          const formatted = data.map((d) => {
            let discountLabel = "";
            let icon = Sparkles;
            if (d.type === "percentage") {
              discountLabel = `${d.value}% OFF`;
              icon = Sparkles;
            } else if (d.type === "fixed") {
              discountLabel = `৳${Number(d.value).toLocaleString()} OFF`;
              icon = Gift;
            } else if (d.type === "free_shipping") {
              discountLabel = "FREE SHIPPING";
              icon = Truck;
            } else {
              discountLabel = `${d.value} OFF`;
            }

            const minSpend =
              d.minSpend && Number(d.minSpend) > 0
                ? `On orders over ৳${Number(d.minSpend).toLocaleString()}`
                : "No minimum spend";

            return {
              code: d.code,
              discount: discountLabel,
              minSpend,
              description:
                d.description ||
                (d.type === "free_shipping"
                  ? "Complimentary express delivery across Dhaka and all Bangladesh districts."
                  : `Special promotional discount of ${discountLabel} on authentic Japanese beauty products.`),
              icon,
            };
          });
          setDiscounts(formatted);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch public discounts:", err);
        if (mounted) setDiscounts([]);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const { banners, isLoadingBanners } = useAdmin();
  const offersBanner = (banners || [])
    .filter((b) => b.pageKey === "offers" && b.active !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))[0];

  const offersImgUrl =
    !isLoadingBanners && offersBanner?.imageUrl
      ? resolveBannerImageUrl(offersBanner.imageUrl)
      : undefined;
  const mobileImgUrl =
    !isLoadingBanners && offersBanner?.mobileImageUrl
      ? resolveBannerImageUrl(offersBanner.mobileImageUrl)
      : undefined;

  return (
    <div className="relative overflow-hidden border-b border-border bg-linear-to-b from-rose-500/10 via-cream/40 to-background py-10 sm:py-14">
      <DatabaseBannerMedia
        src={offersImgUrl}
        mobileSrc={mobileImgUrl}
        alt={offersBanner?.title || "Offers Banner"}
        isLoading={Boolean(isLoadingBanners)}
        hideLoaderText
        overlay={
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/40" />
        }
      />
      <div className="container-lux relative z-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground mb-4">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span className="mx-2 text-border">/</span>
          <span className="text-foreground font-medium">Offers & Discounts</span>
        </nav>

        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] mb-3">
            <Flame className="w-3.5 h-3.5 fill-rose-500" />
            <span>{offersBanner?.badge || "Limited-Time Japanese Promotions"}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            {offersBanner?.title || "Offers & Special Deals"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {offersBanner?.subtitle ||
              "Explore authentic Tokyo skincare and beauty with exclusive promotional pricing, seasonal bundles, and active coupon codes. Every bottle is 100% guaranteed authentic."}
          </p>
        </div>

        {/* Active Promo Codes Carousel / Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {discounts.length === 0 && (
            <p className="md:col-span-3 rounded-xl border border-border/70 bg-card/70 p-4 text-sm text-muted-foreground">
              No public coupon offers are available right now. Check back soon for new promotions.
            </p>
          )}
          {discounts.map((promo) => {
            const isCopied = copiedCode === promo.code;
            return (
              <div
                key={promo.code}
                className="group relative overflow-hidden rounded-xl border border-dashed border-primary/40 bg-card p-4 shadow-xs transition-all hover:border-primary hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 uppercase tracking-wider bg-rose-500/10 px-2 py-0.5 rounded-full">
                      {promo.discount}
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-foreground tracking-wider">
                      {promo.code}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyCode(promo.code)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
                      isCopied
                        ? "bg-emerald-600 text-white"
                        : "bg-primary text-primary-foreground hover:bg-primary/90",
                    )}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-muted-foreground leading-snug">
                  {promo.description}
                </p>
                <p className="mt-2 text-[10px] font-medium text-primary">{promo.minSpend}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
