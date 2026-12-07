"use client";

import { useEffect, useState } from "react";
import { adminProductToStorefront } from "@/lib/catalog";
import { catalogApi } from "@/lib/api/catalog";
import { systemApi } from "@/lib/api/system";
import { feedbackApi } from "@/lib/api/feedback";
import type { Product } from "@/types";
import { Layout, GoToTop } from "@/components/layout";
import { Section } from "@/components/common";
import { ProductCard } from "@/features/products";

import { Hero } from "./Hero";
import { TopCategories, type TopCategoryItem } from "./TopCategories";
import { TrendingShowcase } from "./TrendingShowcase";
import { OffersToSayYes } from "./OffersToSayYes";
import { TopThreeBeauty } from "./TopThreeBeauty";
import { FreeDeliveryBanner } from "./FreeDeliveryBanner";
import { BestOfSkincare } from "./BestOfSkincare";
import { FeaturedInVideos } from "./FeaturedInVideos";
import { ExclusiveAccessories } from "./ExclusiveAccessories";
import { BogoSection } from "./BogoSection";
import { FlashSaleSection } from "./FlashSaleSection";
import { SkinConcernSection } from "./SkinConcernSection";
import { OurBrandsSection, type HomeBrandItem } from "./OurBrandsSection";
import { PhilosophySection } from "./PhilosophySection";
import { EnhancedReviews } from "./EnhancedReviews";
import { BeautyJournalSection, type HomeJournalArticle } from "./BeautyJournalSection";

interface HomeSectionsState {
  topCategories: TopCategoryItem[];
  trendingNow: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
  topThreeBeauty: Product[];
  bestOfSkincare: Product[];
  discountedDeals: Product[];
  comboAndGifts: Product[];
  accessories: Product[];
  preOrders: Product[];
  sheinPicks: Product[];
  featuredBrands: HomeBrandItem[];
}

export function HomeScreen() {
  const [sections, setSections] = useState<HomeSectionsState>({
    topCategories: [],
    trendingNow: [],
    bestSellers: [],
    newArrivals: [],
    topThreeBeauty: [],
    bestOfSkincare: [],
    discountedDeals: [],
    comboAndGifts: [],
    accessories: [],
    preOrders: [],
    sheinPicks: [],
    featuredBrands: [],
  });
  const [journalArticles, setJournalArticles] = useState<HomeJournalArticle[]>([]);
  const [recentReviews, setRecentReviews] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;

    Promise.all([
      catalogApi.getHomeSections().catch(() => null),
      systemApi.getJournal({ limit: 3 }).catch(() => null),
      feedbackApi.getRecentReviews({ limit: 6 }).catch(() => []),
    ]).then(([homeRes, journalRes, reviewsRes]) => {
      if (!mounted) return;
      if (homeRes) {
        const mapList = (arr: any) =>
          Array.isArray(arr) ? arr.map(adminProductToStorefront) : [];

        setSections({
          topCategories: Array.isArray(homeRes.topCategories) ? homeRes.topCategories : [],
          trendingNow: mapList(homeRes.trendingNow),
          bestSellers: mapList(homeRes.bestSellers),
          newArrivals: mapList(homeRes.newArrivals),
          topThreeBeauty: mapList(homeRes.topThreeBeauty),
          bestOfSkincare: mapList(homeRes.bestOfSkincare),
          discountedDeals: mapList(homeRes.discountedDeals),
          comboAndGifts: mapList(homeRes.comboAndGifts),
          accessories: mapList(homeRes.accessories),
          preOrders: mapList(homeRes.preOrders),
          sheinPicks: mapList(homeRes.sheinPicks),
          featuredBrands: Array.isArray(homeRes.featuredBrands) ? homeRes.featuredBrands : [],
        });
      }

      if (journalRes && Array.isArray(journalRes.articles)) {
        setJournalArticles(journalRes.articles);
      } else if (Array.isArray(journalRes)) {
        setJournalArticles(journalRes);
      }

      if (Array.isArray(reviewsRes)) {
        setRecentReviews(reviewsRes);
      } else if (reviewsRes && Array.isArray((reviewsRes as any).reviews)) {
        setRecentReviews((reviewsRes as any).reviews);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const best = sections.bestSellers.slice(0, 4);
  const trending = sections.trendingNow;
  const flash = sections.discountedDeals.slice(0, 4);
  const fresh = sections.newArrivals.slice(0, 4);
  const preOrder = sections.preOrders.slice(0, 4);
  const shein = sections.sheinPicks.slice(0, 4);
  const combo = sections.comboAndGifts.slice(0, 4);

  return (
    <Layout>
      {/* 1. Hero */}
      <Hero />

      {/* 2. Top Categories */}
      <div className="container-lux">
        <TopCategories categories={sections.topCategories} />
      </div>

      {/* 3. Trending 3D Featured Showcase (Directly after Top Categories) */}
      <TrendingShowcase products={trending} />

      {/* 4. Bestsellers - Full Width Row */}
      {best.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Loved Most" title="Bestsellers" to="/collections/bestsellers">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {best.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 5. Offers To Say Yes - Value Bundles */}
      <OffersToSayYes
        products={
          sections.comboAndGifts.length > 0 ? sections.comboAndGifts : sections.discountedDeals
        }
      />

      {/* 6. New Arrivals - Full Width Row */}
      {fresh.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Just Landed" title="New Arrivals" to="/collections/new-arrivals">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {fresh.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 7. Top 3 Of Beauty - Podium Awards */}
      <TopThreeBeauty products={sections.topThreeBeauty} />

      {/* 8. Free Delivery Available - Nationwide Shipping Banner */}
      <FreeDeliveryBanner />

      {/* 9. Offers & Discounts - Full Width Row */}
      {flash.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Limited Time" title="Offers & Discounts" to="/offers">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {flash.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 10. Flash Sale - Urgency Countdown & Limited Stock Drops */}
      <FlashSaleSection />

      {/* 11. Know Your Skin & Target The Concern - Visual Background Cards */}
      <SkinConcernSection />

      {/* 12. Best Of Skincare - Fermented Botanicals */}
      <BestOfSkincare products={sections.bestOfSkincare} />

      {/* 13. Featured In Videos - Creator Short Video Reviews & Preview Modal */}
      <FeaturedInVideos />

      {/* 14. Buy One Get One - BOGO Offers with Free Gifts */}
      <BogoSection products={sections.bestSellers} />

      {/* 15. Combo & Gift Sets - Full Width */}
      {combo.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Curated Collections" title="Combo & Gift Sets" to="/collections/combo-gift-sets">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {combo.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 16. Exclusive Accessories - Beauty Tools & Silk Essentials */}
      <ExclusiveAccessories products={sections.accessories} />

      {/* 17. Pre-Order from Japan - Full Width */}
      {preOrder.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Authentic Imports" title="Pre-Order from Japan" to="/pre-order">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {preOrder.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 18. SHEIN Products - Full Width */}
      {shein.length > 0 && (
        <div className="bg-background">
          <div className="container-lux">
            <Section eyebrow="Global Selection" title="SHEIN Products" to="/collections/shein">
              <div className="flex gap-2.5 sm:gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {shein.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* 19. Our Brands - Japanese Heritage Partner Houses with Photos */}
      <OurBrandsSection brands={sections.featuredBrands} />

      {/* 20. Brand Philosophy & Story - Redesigned Luxury Editorial Section */}
      <PhilosophySection />

      {/* 21. Loved in Bangladesh - Enhanced Reviews & Trust Metrics */}
      <EnhancedReviews reviews={recentReviews} />

      {/* 22. The Journal - Redesigned Beauty Notes & Magazine Guides */}
      <BeautyJournalSection articles={journalArticles} />

      {/* Go to top button — appears when scrolled near bottom */}
      <GoToTop />
    </Layout>
  );
}

export { HomeScreen as Home };
