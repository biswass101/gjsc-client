"use client";

import { useMemo } from "react";
import { useShop } from "@/context";
import { toast } from "sonner";
import { Trophy } from "lucide-react";
import type { Product } from "@/types";
import type { PodiumProduct } from "./top-three/podiumData";
import { TopThreeCard } from "./top-three/TopThreeCard";

interface TopThreeBeautyProps {
  products?: Product[];
}

export function TopThreeBeauty({ products = [] }: TopThreeBeautyProps) {
  const { toggleWishlist, wishlist } = useShop();

  const podiumItems = useMemo<PodiumProduct[]>(() => {
    if (products.length < 3) return [];
    const ranked: Array<{ product: Product; rank: 1 | 2 | 3; award: string; accolade: string }> = [
      {
        product: products[1]!,
        rank: 2,
        award: `Top ${products[1]!.category} Pick`,
        accolade: "Silver Medal",
      },
      {
        product: products[0]!,
        rank: 1,
        award: "Cult Favorite Skincare Hero",
        accolade: "Grand Gold Winner",
      },
      {
        product: products[2]!,
        rank: 3,
        award: `Best ${products[2]!.category} Formula`,
        accolade: "Bronze Medal",
      },
    ];

    return ranked.map(({ product: p, rank, award, accolade }) => ({
      rank,
      name: p.name,
      slug: p.slug,
      brand: p.brand,
      award,
      accolade,
      rating: p.rating || 4.9,
      reviews: p.reviews || 0,
      price: p.price,
      ...(p.compareAt ? { compareAt: p.compareAt } : {}),
      image: p.image,
      volume: p.sizes?.[0] || "Standard",
      features:
        p.benefits && p.benefits.length > 0
          ? p.benefits.slice(0, rank === 1 ? 3 : 2)
          : [p.short || "Verified authentic Japanese domestic formulation"],
      quote: p.short || "Loved for authentic Japanese skincare efficacy.",
    }));
  }, [products]);

  if (podiumItems.length === 0) return null;

  const handleToggle = (slug: string) => {
    const saved = wishlist.includes(slug);
    toggleWishlist(slug);
    toast(saved ? "Removed from wishlist" : "Saved to your wishlist");
  };

  return (
    <section className="bg-cream/40 py-8 sm:py-12 lg:py-14 border-y border-border/40">
      <div className="container-lux">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-primary text-[10px] sm:text-xs font-semibold tracking-wider uppercase">
            <Trophy className="h-3.5 w-3.5 text-primary" />
            <span>ANNUAL TOKYO BEAUTY AWARDS</span>
          </div>

          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Top 3 Of Beauty
          </h2>

          <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            The three crowning holy grail Japanese formulations chosen by customer acclaim, repeat
            orders, and verified reviews.
          </p>
        </div>

        {/* 3 Podium Cards */}
        <div className="w-full flex justify-center">
          <div className="w-full max-w-4xl flex justify-start sm:justify-center md:grid md:grid-cols-3 md:items-center md:justify-items-center gap-4 sm:gap-5 lg:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-hide pb-4 pt-3 px-4 sm:px-6 md:px-0">
            {podiumItems.map((item) => (
              <TopThreeCard
                key={item.slug}
                item={item}
                saved={wishlist.includes(item.slug)}
                onToggleWishlist={handleToggle}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
