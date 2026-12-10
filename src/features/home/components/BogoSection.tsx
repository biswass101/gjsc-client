"use client";

import { useEffect, useMemo, useState } from "react";
import { useShop } from "@/context";
import { formatBDT } from "@/lib/catalog";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { ArrowRight, Gift, Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { systemApi } from "@/lib/api/system";
import { catalogApi } from "@/lib/api/catalog";
import { adminProductToStorefront } from "@/lib/catalog";
import type { BogoCampaign } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_CAMPAIGN: BogoCampaign = {
  active: true,
  title: "Buy One Get One",
  description: "Buy one eligible product and get a second unit of the same product free.",
  useAutomaticProducts: true,
  productSlugs: [],
  eligibleProductSlugs: [],
};
const LEGACY_GIFT_DESCRIPTION =
  "Order your favourite Japanese holy grail and receive a complimentary full-sized gift with your shipment.";

interface BogoSectionProps {
  products?: Product[];
}

export function BogoSection({ products = [] }: BogoSectionProps) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const [campaign, setCampaign] = useState<BogoCampaign>(DEFAULT_CAMPAIGN);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([systemApi.getSettings(), catalogApi.getProducts({ limit: 100 })])
      .then(([settings, result]) => {
        if (!active) return;
        if (settings?.["bogoCampaign"]) {
          const savedCampaign = settings["bogoCampaign"] as BogoCampaign;
          setCampaign({
            ...DEFAULT_CAMPAIGN,
            ...savedCampaign,
            description:
              typeof savedCampaign.description !== "string" ||
              savedCampaign.description === LEGACY_GIFT_DESCRIPTION
                ? DEFAULT_CAMPAIGN.description
                : savedCampaign.description,
          });
        }
        if (result && Array.isArray(result.products)) {
          setCatalogProducts(result.products.map(adminProductToStorefront));
        }
      })
      .catch((error: unknown) => {
        console.warn("Could not load the BOGO campaign or product list:", error);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const bogoItems = useMemo(() => {
    if (!campaign.active) return [];
    const productBySlug = new Map(
      [...catalogProducts, ...products].map((product) => [product.slug, product]),
    );
    const eligibleSlugs =
      campaign.eligibleProductSlugs ||
      (campaign.useAutomaticProducts
        ? products.map((product) => product.slug)
        : campaign.productSlugs);
    const featuredProducts = eligibleSlugs
      .slice(0, 4)
      .map((slug) => productBySlug.get(slug))
      .filter((product): product is Product => Boolean(product));
    return featuredProducts.slice(0, 4).map((p) => {
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        price: p.price,
        rating: p.rating || 4.8,
        reviews: p.reviews || 0,
        image: p.image,
        freeGift: "Second unit free",
        giftValue: p.price,
        product: p,
      };
    });
  }, [campaign, catalogProducts, products]);

  if (bogoItems.length === 0) {
    if (!isLoading) return null;
    return (
      <section className="border-y border-border/40 bg-cream/40 py-8 sm:py-12">
        <div className="container-lux space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-8 w-56 sm:w-72" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-64 rounded-lg sm:h-80" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const handleClaim = (item: (typeof bogoItems)[number]) => {
    addToCart(item.slug, 2, item.product.sizes?.[0] || "Standard", item.product);
    toast.success(`Claimed BOGO Offer for ${item.name}!`, {
      description: `Add a pair and the second unit is free, saving ${formatBDT(item.giftValue)}.`,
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
              <span className="eyebrow hidden md:inline text-xs tracking-[0.25em] font-semibold">
                DOUBLE THE RADIANCE
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
              {campaign.title || "Buy One Get One"}
            </h2>
            <p className="mt-1 hidden text-xs text-muted-foreground md:block md:text-sm">
              {campaign.description}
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
                      <span className="inline-flex w-fit max-w-[80%] items-center justify-start truncate rounded-full bg-rose-600 px-1.5 py-0.5 text-left text-[7px] sm:text-[8px] md:px-2 md:text-[10px] font-bold uppercase tracking-normal md:tracking-wider text-white shadow-xs">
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
                          saved ? "fill-rose text-rose" : "text-muted-foreground",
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
                        Price per paid unit
                      </span>
                      <span className="font-display text-xs sm:text-sm font-bold text-foreground">
                        {formatBDT(item.price)}
                      </span>
                    </div>
                    <span className="text-[9px] sm:text-[9.5px] text-muted-foreground line-through">
                      Pair value {formatBDT(item.price + item.giftValue)}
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
