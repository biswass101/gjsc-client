import { ProductPageClient } from "./ProductPageClient";
import { adminProductToStorefront } from "@/lib/catalog";
import { catalogApi } from "@/lib/api";

export const dynamicParams = true;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return [];
}

async function resolveProductBySlug(slug: string) {
  try {
    const res = await catalogApi.getProductBySlug(slug);
    const rawProduct = res?.product || (res?.id || res?.slug ? res : null);
    return rawProduct ? adminProductToStorefront(rawProduct) : null;
  } catch (error) {
    console.warn(`Could not load product "${slug}" from the catalog API:`, error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await resolveProductBySlug(slug);

  if (!product) {
    return { title: "Authentic Japanese Skincare | Glorious Japan" };
  }

  return {
    title: `${product.name} — ${product.brand} | Glorious Japan`,
    description: product.short || product.description || `${product.name} by ${product.brand}.`,
    openGraph: {
      title: `${product.name} | Glorious Japan`,
      description: product.short || product.description || undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await resolveProductBySlug(slug);

  return <ProductPageClient slug={slug} initialProduct={product} />;
}
