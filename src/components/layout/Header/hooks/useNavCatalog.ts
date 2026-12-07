"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Gem,
  Sparkles,
  Leaf,
  Star,
  Shield,
  Globe,
  Scissors,
  Baby,
  Package,
  Search,
  Home,
  Gift,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { catalogApi } from "@/lib/api/catalog";
import type { DropdownItem } from "../DesktopNav/shared/DropdownColumn";
import { slugify } from "@/lib/catalog";

interface NavCategoryRecord {
  id: number | string;
  slug: string;
  title: string;
  image?: string | null;
  featured?: boolean;
  isActive?: boolean;
  subcategories?: string[] | string | null;
}

interface NavCollectionRecord {
  id: number | string;
  slug: string;
  title: string;
  tagline?: string | null;
  bannerImage?: string | null;
  isActive?: boolean;
}

interface NavBrandRecord {
  id: number | string;
  slug: string;
  name: string;
  origin?: string | null;
  logo?: string | null;
  bannerImage?: string | null;
  featured?: boolean;
  isActive?: boolean;
}

interface NavCatalogState {
  categories: NavCategoryRecord[];
  collections: NavCollectionRecord[];
  brands: NavBrandRecord[];
  loading: boolean;
}

let cachedNavData: NavCatalogState | null = null;
let inflightPromise: Promise<NavCatalogState> | null = null;
const subscribers = new Set<(next: NavCatalogState) => void>();

function normalizeItems<T>(res: any): T[] {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.items)) return res.items;
  return [];
}

function parseSubcategories(raw: string[] | string | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.filter((s) => typeof s === "string" && s.trim().length > 0);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((s) => typeof s === "string" && s.trim().length > 0)
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function fetchNavCatalogOnce(): Promise<NavCatalogState> {
  if (cachedNavData && !cachedNavData.loading) return cachedNavData;
  if (inflightPromise) return inflightPromise;

  inflightPromise = Promise.all([
    catalogApi.getCategories().catch(() => []),
    catalogApi.getCollections().catch(() => []),
    catalogApi.getBrands().catch(() => []),
  ])
    .then(([catsRes, colsRes, brandsRes]) => {
      const next: NavCatalogState = {
        categories: normalizeItems<NavCategoryRecord>(catsRes).filter(
          (c) => c.isActive !== false
        ),
        collections: normalizeItems<NavCollectionRecord>(colsRes).filter(
          (c) => c.isActive !== false
        ),
        brands: normalizeItems<NavBrandRecord>(brandsRes).filter(
          (b) => b.isActive !== false
        ),
        loading: false,
      };
      cachedNavData = next;
      subscribers.forEach((cb) => cb(next));
      return next;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

function getCategoryIcon(name: string): LucideIcon {
  const lower = name.toLowerCase();
  if (lower.includes("sun") || lower.includes("uv") || lower.includes("shield")) return Shield;
  if (lower.includes("hair")) return Scissors;
  if (lower.includes("body") || lower.includes("baby")) return Baby;
  if (lower.includes("clean") || lower.includes("wash")) return Search;
  if (lower.includes("serum") || lower.includes("essence")) return Package;
  if (lower.includes("cream") || lower.includes("moistur")) return Sparkles;
  if (lower.includes("mask")) return Gem;
  if (lower.includes("toner")) return Home;
  return Leaf;
}

function getCollectionIcon(name: string): LucideIcon {
  const lower = name.toLowerCase();
  if (lower.includes("best") || lower.includes("star")) return Star;
  if (lower.includes("new") || lower.includes("glow")) return Sparkles;
  if (lower.includes("gift") || lower.includes("set") || lower.includes("combo")) return Gift;
  if (lower.includes("concern") || lower.includes("skin")) return Search;
  if (lower.includes("shein") || lower.includes("shield")) return Shield;
  if (lower.includes("order") || lower.includes("japan") || lower.includes("tokyo")) return Globe;
  if (lower.includes("travel") || lower.includes("air")) return Truck;
  return Package;
}

export function useNavCatalog() {
  const [state, setState] = useState<NavCatalogState>(
    () =>
      cachedNavData ?? {
        categories: [],
        collections: [],
        brands: [],
        loading: true,
      }
  );

  useEffect(() => {
    subscribers.add(setState);
    if (!cachedNavData || cachedNavData.loading) {
      void fetchNavCatalogOnce().then((res) => setState(res));
    }
    return () => {
      subscribers.delete(setState);
    };
  }, []);

  const { categories, featuredCategories } = useMemo(() => {
    const catItems: DropdownItem[] = state.categories.map((c) => ({
      label: c.title,
      category: c.slug || slugify(c.title),
      icon: getCategoryIcon(c.title),
      image: c.image || undefined,
      iconClassName: "text-primary",
    }));

    const featuredList = state.categories.filter((c) => c.featured);
    let featItems: DropdownItem[] = featuredList.map((c) => ({
      label: c.title,
      category: c.slug || slugify(c.title),
      icon: Sparkles,
      image: c.image || undefined,
      iconClassName: "text-primary",
    }));

    if (featItems.length < 8) {
      const seenLabels = new Set(featItems.map((item) => item.label.toLowerCase()));
      for (const parent of state.categories) {
        if (featItems.length >= 8) break;
        const subs = parseSubcategories(parent.subcategories);
        for (const sub of subs) {
          if (featItems.length >= 8) break;
          if (seenLabels.has(sub.toLowerCase())) continue;
          seenLabels.add(sub.toLowerCase());
          featItems.push({
            label: sub,
            category: slugify(sub),
            icon: getCategoryIcon(sub),
            image: parent.image || undefined,
            iconClassName: "text-primary",
          });
        }
      }
    }

    return {
      categories: catItems.slice(0, 9),
      featuredCategories: featItems.slice(0, 9),
    };
  }, [state.categories]);

  const { collections, moreCollections, allCollections } = useMemo(() => {
    const items: DropdownItem[] = state.collections.map((col) => ({
      label: col.title,
      category: col.slug || slugify(col.title),
      icon: getCollectionIcon(col.title),
      image: col.bannerImage || undefined,
      iconClassName: "text-primary",
    }));

    const half = Math.ceil(items.length / 2);
    return {
      collections: items.slice(0, half),
      moreCollections: items.slice(half),
      allCollections: items,
    };
  }, [state.collections]);

  const { brands, featuredBrands, allBrands } = useMemo(() => {
    const allMapped: DropdownItem[] = state.brands.map((b) => ({
      label: b.name,
      category: b.slug || slugify(b.name),
      icon: Gem,
      image: b.logo || b.bannerImage || undefined,
      iconClassName: "text-primary",
    }));

    const featured = state.brands.filter((b) => b.featured);
    const featuredMapped: DropdownItem[] = (featured.length > 0 ? featured : state.brands.slice(0, 8)).map(
      (b) => ({
        label: b.name,
        category: b.slug || slugify(b.name),
        icon: Sparkles,
        image: b.logo || b.bannerImage || undefined,
        iconClassName: "text-primary",
      })
    );

    return {
      brands: allMapped.slice(0, 9),
      featuredBrands: featuredMapped.slice(0, 8),
      allBrands: allMapped,
    };
  }, [state.brands]);

  return {
    loading: state.loading,
    categories,
    featuredCategories,
    rawCategories: state.categories,
    collections,
    moreCollections,
    allCollections,
    rawCollections: state.collections,
    brands,
    featuredBrands,
    allBrands,
    rawBrands: state.brands,
  };
}

