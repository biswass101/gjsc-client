"use client";

import { useState, useEffect, useMemo } from "react";
import { useAdmin } from "@/context/admin-context";
import { Sakura } from "./SakuraFallingAnimation";
import { BackgroundSlider, HeroSlide } from "./BackgroundSlider";
import { CarouselIndicators } from "./CarouselIndicators";
import { resolveBannerImageUrl } from "@/features/admin-banners";
import { BannerLoadingState } from "@/components/common";

export function Hero() {
  const { banners, isLoadingBanners } = useAdmin();
  const [currentIndex, setCurrentIndex] = useState(0);

  const heroSlides = useMemo<HeroSlide[]>(() => {
    return (banners || [])
      .filter((b) => b.pageKey === "home_hero" && b.active !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((b) => ({
        src: resolveBannerImageUrl(b.imageUrl),
        mobileSrc: b.mobileImageUrl ? resolveBannerImageUrl(b.mobileImageUrl) : undefined,
        ctaLink: b.ctaLink,
        ctaText: b.ctaText,
        title: b.title || "",
        subtitle: b.subtitle ?? undefined,
        badge: b.badge ?? undefined,
        gradient: b.gradient ?? undefined,
      }))
      .filter((s) => Boolean(s.src));
  }, [banners]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <section className="container-lux pt-3" suppressHydrationWarning>
      <div className="relative flex h-52 items-center overflow-hidden rounded-md sm:rounded-xl sm:h-95 lg:h-115" suppressHydrationWarning>
        {isLoadingBanners ? (
          <BannerLoadingState
            variant="hero"
            title="Curating Authentic Japanese Skincare"
            subtitle="Loading live seasonal hero banners directly from our database..."
            className="w-full h-full border-0"
          />
        ) : heroSlides.length > 0 ? (
          <BackgroundSlider currentIndex={currentIndex} slides={heroSlides} />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-cream via-background to-primary/10 px-6 text-center">
            <span className="eyebrow text-primary">Glorious Japan Skin Care</span>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-semibold text-foreground">
              Authentic Tokyo Botanicals
            </h1>
            <p className="mt-2 max-w-md text-xs sm:text-sm text-muted-foreground">
              No active homepage hero banner image is currently published in the database.
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <Sakura />
        </div>

        {heroSlides.length > 1 && (
          <CarouselIndicators
            currentIndex={currentIndex}
            total={heroSlides.length}
            onSelect={setCurrentIndex}
          />
        )}
      </div>
    </section>
  );
}

