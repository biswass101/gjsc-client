import type { AdminBrand, AdminCategory, AdminCollection, AdminProduct } from "@/types";
import { slugify } from "../catalog";

function isActiveProduct(p: AdminProduct): boolean {
  return !p.status || p.status === "active";
}

export function countProductsForCategory(
  cat: Pick<AdminCategory, "title" | "slug" | "subcategories" | "itemCount">,
  products: AdminProduct[],
): number {
  const active = products.filter(isActiveProduct);
  if (active.length === 0) return Number(cat.itemCount ?? 0);

  const titleLower = String(cat.title || "").trim().toLowerCase();
  const slugLower = String(cat.slug || slugify(cat.title)).trim().toLowerCase();
  const subcats = (cat.subcategories || []).map((s) => s.trim().toLowerCase());

  return active.filter((p) => {
    const pCat = String(p.category || "").trim().toLowerCase();
    if (!pCat) return false;
    return pCat === titleLower || slugify(pCat) === slugLower || subcats.includes(pCat);
  }).length;
}

export function countProductsForBrand(
  brand: Pick<AdminBrand, "name" | "slug" | "itemCount">,
  products: AdminProduct[],
): number {
  const active = products.filter(isActiveProduct);
  if (active.length === 0) return Number(brand.itemCount ?? 0);

  const nameLower = String(brand.name || "").trim().toLowerCase();
  const slugLower = String(brand.slug || slugify(brand.name)).trim().toLowerCase();

  return active.filter((p) => {
    const pBrand = String(p.brand || "").trim().toLowerCase();
    if (!pBrand) return false;
    return pBrand === nameLower || slugify(pBrand) === slugLower;
  }).length;
}

export function countProductsForCollection(
  col: Pick<AdminCollection, "title" | "slug" | "frequentlySearched" | "itemCount">,
  products: AdminProduct[],
): number {
  const active = products.filter(isActiveProduct);
  if (active.length === 0) return Number(col.itemCount ?? 0);

  const colSlug = slugify(col.slug || col.title || "");
  return active.filter((p) => {
    if (colSlug === "bestsellers" || colSlug === "best-sellers") {
      return p.badge === "Best Seller" || Number(p.salesCount || 0) >= 50;
    }
    if (colSlug === "trending" || colSlug === "trending-now") {
      return p.badge === "Trending" || Number(p.salesCount || 0) >= 40;
    }
    if (colSlug === "new-arrivals") {
      return p.badge === "New" || p.badge === "Trending";
    }
    if (colSlug === "shein") {
      return p.productType === "shein" || String(p.brand || "").toLowerCase().includes("shein");
    }
    if (colSlug === "pre-order-japan" || colSlug === "pre-order") {
      return p.productType === "pre-order-japan";
    }
    if (colSlug === "value-sets" || colSlug === "combo-gift-sets") {
      return (
        ["Gift Sets", "Travel Kits"].includes(String(p.category || "")) ||
        Boolean(p.compareAt && Number(p.compareAt) > Number(p.price))
      );
    }
    if (colSlug === "winter-essentials") {
      return ["Moisturizer", "Lip Care", "Body Care"].includes(String(p.category || ""));
    }
    if (colSlug === "summer-glow") {
      return ["Sunscreen", "Serum", "Essence"].includes(String(p.category || ""));
    }
    if (colSlug === "travel-size") {
      return p.category === "Travel Kits" || /mini|travel/i.test(String(p.name || ""));
    }
    if (colSlug === "k-beauty") {
      return String(p.origin || "").toLowerCase().includes("korea");
    }
    if (colSlug === "j-beauty") {
      return String(p.origin || "").toLowerCase().includes("japan");
    }
    if (colSlug === "skin-concern") {
      return ["Serum", "Essence", "Cleanser", "Moisturizer"].includes(String(p.category || ""));
    }
    const normTitle = String(col.title || "").trim().toLowerCase();
    const keywords = (col.frequentlySearched || []).map((k) => k.toLowerCase());
    const hay = `${p.name} ${p.category} ${p.brand}`.toLowerCase();
    return (normTitle && hay.includes(normTitle)) || keywords.some((kw) => hay.includes(kw));
  }).length;
}
