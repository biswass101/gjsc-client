"use client";

import { useMemo } from "react";
import { useShop } from "@/context";
import { formatBDT } from "@/lib/catalog";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { ArrowRight, Gift, Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

const COMPLIMENTARY_GIFTS = [
  "Free Sakura Petal Lip Balm",
  "Free Micro-Foam Cleansing Net",
  "Free Japanese Silk Sleep Mask",
  "Free Travel Size Rice Cleanser",
];

interface BogoSectionProps {
  products?: Product[];
}

export function BogoSection({ products = [] }: BogoSectionProps) {
  const { addToCart, toggleWishlist, wishlist } = useShop();

  const bogoItems = useMemo(() => {
    return products.slice(0, 4).map((p, idx) => {
      const giftValue = p.compareAt && p.compareAt > p.price ? p.compareAt - p.price : Math.round(p.price * 0.25);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        price: p.price,
        rating: p.rating || 4.8,
        reviews: p.reviews || 0,
        image: p.image,
        freeGift: COMPLIMENTARY_GIFTS[idx % COMPLIMENTARY_GIFTS.length]!,
        giftValue,
        product: p,
      };
    });
  }, [products]);

  if (bogoItems.length === 0) return null;

  const handleClaim = (item: (typeof bogoItems)[number]) => {
    addToCart(item.slug, 1, item.product.sizes?.[0] || "Standard", item.product);
    toast.success(`Claimed BOGO Offer for ${item.name}!`, {
      description: `${item.freeGift} (Valued at ${formatBDT(item.giftValue)}) will be included in your package.`,
    });
  };

  return (
    <section className="bg-background py-6 sm:py-8 lg:py-10">
      <div className="container-lux">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-primary">
              <Gift className="h-3.5 w-3.5" />
              <span className="eyebrow text-[10px] sm:text-xs tracking-[0.25em] font-semibold">
                DOUBLE THE RADIANCE
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight">
              Buy One Get One
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Order your favourite Japanese holy grail and receive a complimentary full-sized gift with your shipment.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              to="/offers"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline"
            >
              <span>View All Offers</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 4 Cards Grid / Mobile Horizontal Swipe Track */}
        <div className="flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {bogoItems.map((item) => {
            const saved = wishlist.includes(item.slug);

            return (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-md sm:rounded-lg border border-border bg-card shadow-xs transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[var(--shadow-lift)] w-[50vw] sm:w-auto shrink-0 snap-start min-w-[160px]"
              >
                <div>
                  {/* Image with BOGO Badge (Decreased image area) */}
                  <div className="relative aspect-[4/3.25] w-full overflow-hidden bg-cream">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Top BOGO Badge */}
                    <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10">
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                        BOGO Deal
                      </span>
                    </div>

                    {/* Wishlist */}
                    <button
                      type="button"
                      aria-label="Wishlist"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist(item.slug);
                        toast(saved ? "Removed from wishlist" : "Saved to your wishlist");
                      }}
                      className="absolute right-2 top-2 sm:right-2.5 sm:top-2.5 grid h-6.5 w-6.5 sm:h-8 sm:w-8 place-items-center rounded-full border border-border bg-background/85 backdrop-blur-xs transition-colors hover:border-primary z-10"
                    >
                      <Heart
                        className={cn(
                          "h-3 w-3 sm:h-3.5 sm:w-3.5",
                          saved ? "fill-rose text-rose" : "text-muted-foreground"
                        )}
                      />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-2.5 sm:p-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.2em] font-medium text-muted-foreground">
                        {item.brand}
                      </span>
                      <div className="flex items-center gap-0.5 sm:gap-1 text-amber-500">
                        <Star className="h-2.5 w-2.5 sm:h-2.5 sm:w-2.5 fill-amber-400 text-amber-400" />
                        <span className="text-[10px] sm:text-[10.5px] font-semibold text-foreground">
                          {item.rating}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-1 font-display text-[11px] sm:text-[13px] font-semibold line-clamp-1">
                      <Link
                        to="/product/$slug"
                        params={{ slug: item.slug }}
                        className="hover:text-primary transition-colors"
                      >
                        {item.name}
                      </Link>
                    </h3>

                    {/* Free Gift Tag */}
                    <div className="mt-1.5 sm:mt-2 flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 text-[9px] sm:text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <Gift className="h-3 w-3 sm:h-3 sm:w-3 shrink-0 text-emerald-600" />
                      <span className="truncate">{item.freeGift}</span>
                    </div>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="p-2.5 sm:p-3 pt-0">
                  <div className="flex items-baseline justify-between border-t border-border/60 pt-2 mb-2 sm:pt-2 sm:mb-2">
                    <div>
                      <span className="text-[8.5px] sm:text-[8.5px] text-muted-foreground uppercase tracking-wider block">
                        Pay Only
                      </span>
                      <span className="font-display text-xs sm:text-sm font-bold text-foreground">
                        {formatBDT(item.price)}
                      </span>
                    </div>
                    <span className="text-[9px] sm:text-[9.5px] text-muted-foreground line-through">
                      Worth {formatBDT(item.price + item.giftValue)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleClaim(item)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md bg-primary py-1.5 sm:py-1.5 text-[11px] sm:text-[11.5px] font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
                  >
                    <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span>Claim BOGO Offer</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
