"use client";

import { useEffect, useState, useCallback } from "react";
import { useShop } from "@/context";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { ArrowRight, Flame, Zap } from "lucide-react";
import { systemApi } from "@/lib/api";
import type { FlashItem } from "./flash-sale/flashData";
import { FlashCard } from "./flash-sale/FlashCard";
import { Skeleton } from "@/components/ui/skeleton";

export function FlashSaleSection() {
  const { addToCart, toggleWishlist, wishlist } = useShop();

  const [campaignTitle, setCampaignTitle] = useState("Flash Sale");
  const [campaignDesc, setCampaignDesc] = useState(
    "Deepest discounts on Tokyo favorites. Prices revert once timer ends or stock is claimed.",
  );
  const [items, setItems] = useState<FlashItem[]>([]);
  const [endsAtDate, setEndsAtDate] = useState<Date | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Fetch active flash sale from backend
  useEffect(() => {
    let isMounted = true;
    async function loadActiveSale() {
      try {
        const sale = await systemApi.getActiveFlashSale();
        if (!isMounted) return;

        if (sale && sale.isActive !== false && Array.isArray(sale.items) && sale.items.length > 0) {
          const endsDate = sale.endsAt ? new Date(sale.endsAt) : null;
          if (endsDate && endsDate.getTime() <= Date.now()) {
            setIsVisible(false);
            setItems([]);
          } else {
            if (sale.title) setCampaignTitle(sale.title);
            if (sale.description) setCampaignDesc(sale.description);
            setEndsAtDate(endsDate);
            setItems(sale.items);
            setIsVisible(true);
          }
        } else {
          setIsVisible(false);
          setItems([]);
        }
      } catch {
        setIsVisible(false);
        setItems([]);
      } finally {
        if (isMounted) setIsLoaded(true);
      }
    }

    loadActiveSale();
    return () => {
      isMounted = false;
    };
  }, []);

  // Real-time countdown timer logic
  useEffect(() => {
    if (!endsAtDate) return;

    const tick = () => {
      const diff = endsAtDate.getTime() - Date.now();
      if (diff <= 0) {
        setIsVisible(false);
        setItems([]);
        return false;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
      return true;
    };

    if (!tick()) return;
    const timer = setInterval(() => {
      if (!tick()) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endsAtDate]);

  if (!isLoaded) {
    return (
      <section className="border-y border-border/40 bg-cream/40 py-10 sm:py-14">
        <div className="container-lux space-y-4">
          <div className="mx-auto space-y-2 text-center">
            <Skeleton className="mx-auto h-4 w-36" />
            <Skeleton className="mx-auto h-8 w-64" />
            <Skeleton className="mx-auto h-4 w-full max-w-lg" />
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

  if (!isVisible) {
    return (
      <section className="bg-cream/40 py-10 sm:py-14 border-y border-border/40">
        <div className="container-lux text-center max-w-xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/80 px-3 py-1 text-[11px] font-semibold text-muted-foreground border border-border/60">
            <Flame className="h-3.5 w-3.5 text-muted-foreground" />
            <span>FLASH DROP STATUS: CONCLUDED</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            No Active Flash Sale Right Now
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            All limited Tokyo flash drops have concluded and item pricing has reverted to our
            standard authentic rates. Our Ginza curation team is curating the next seasonal flash
            festival.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors shadow-xs"
            >
              <span>Explore Everyday Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/offers"
              className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background px-5 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary/40 transition-colors"
            >
              <span>View Available Vouchers</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const handleClaim = (item: FlashItem) => {
    addToCart(item.slug, 1, "Standard", {
      id: String(item.id),
      slug: item.slug,
      name: item.name,
      japaneseName: item.name,
      brand: item.brand || "Authentic Japan",
      category: "Skincare",
      price: item.price,
      compareAt: item.compareAt || item.price,
      rating: 4.9,
      reviews: 24,
      image: item.image,
      images: [item.image],
      short: `Exclusive Tokyo Flash Deal: ${item.discount}% OFF`,
      description: `Exclusive Tokyo Flash Deal: ${item.discount}% OFF limited allocation.`,
      badge: "Flash Sale",
      skinTypes: ["All Types"],
      concerns: ["Dullness"],
      benefits: ["Radiance"],
      howTo: "Apply daily onto clean skin.",
      ingredients: ["Natural authentic extracts"],
      sizes: ["Standard"],
      stock: 10,
    });
    toast.success(`Claimed Flash Deal for ${item.name}!`, {
      description: `Flash price ৳${item.price.toLocaleString()} (${item.discount}% OFF) added to bag.`,
    });
  };

  const handleToggle = (slug: string) => {
    const saved = wishlist.includes(slug);
    toggleWishlist(slug);
    toast(saved ? "Removed from wishlist" : "Saved to your wishlist");
  };

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <section className="bg-cream/40 py-8 sm:py-12 border-y border-border/40">
      <div className="container-lux">
        {/* Header with live timer */}
        <div className="mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-rose-600 font-semibold text-[10px] sm:text-xs tracking-[0.25em] uppercase">
              <Flame className="h-4 w-4 fill-rose-500 text-rose-500 animate-pulse" />
              <span className="hidden md:inline">LIMITED QUANTITY DROPS</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
              {campaignTitle}
            </h2>
            <p className="mt-1 hidden text-xs text-muted-foreground md:block md:text-sm">
              {campaignDesc}
            </p>
          </div>

          {/* Live Countdown Box & Link to Offers */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-auto">
            <Link
              to="/flash-sale"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-rose-600 hover:underline order-2 sm:order-1"
            >
              <span>View all flash drops</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-2 bg-card border border-rose-500/30 rounded-md sm:rounded-lg p-2.5 sm:p-3 shadow-xs order-1 sm:order-2">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-rose-600 mr-1 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 fill-rose-500" />
                <span>Ends in:</span>
              </span>
              <div className="flex items-center gap-1 text-foreground font-mono font-bold text-xs sm:text-sm">
                <span className="rounded-lg bg-primary/10 border border-primary/20 px-2 py-1">
                  {pad(timeLeft.hours)}h
                </span>
                <span>:</span>
                <span className="rounded-lg bg-primary/10 border border-primary/20 px-2 py-1">
                  {pad(timeLeft.minutes)}m
                </span>
                <span>:</span>
                <span className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-2 py-1 text-rose-600">
                  {pad(timeLeft.seconds)}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Flash Cards Grid */}
        <div className="flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <FlashCard
              key={item.id}
              item={item}
              saved={wishlist.includes(item.slug)}
              onToggleWishlist={handleToggle}
              onClaim={handleClaim}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
