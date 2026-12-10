import type { BogoCampaign, Product } from "@/types";

export function calculateBogoDiscount(
  lines: Array<{ product: Pick<Product, "slug" | "price">; qty: number }>,
  campaign: BogoCampaign | null | undefined,
): number {
  if (!campaign?.active) return 0;

  const eligibleSlugs = new Set(
    (campaign.eligibleProductSlugs || []).map((slug) => slug.toLowerCase()),
  );
  const groupedItems = new Map<string, Array<{ qty: number; price: number }>>();
  for (const line of lines) {
    const slug = line.product.slug.toLowerCase();
    if (!eligibleSlugs.has(slug)) continue;
    groupedItems.set(slug, [
      ...(groupedItems.get(slug) || []),
      { qty: Math.max(0, Math.floor(line.qty)), price: Math.max(0, line.product.price) },
    ]);
  }

  let discount = 0;
  for (const items of groupedItems.values()) {
    let freeUnits = Math.floor(items.reduce((total, item) => total + item.qty, 0) / 2);
    for (const item of items.sort((a, b) => a.price - b.price)) {
      const freeUnitsInLine = Math.min(freeUnits, item.qty);
      discount += freeUnitsInLine * item.price;
      freeUnits -= freeUnitsInLine;
      if (freeUnits === 0) break;
    }
  }
  return discount;
}
