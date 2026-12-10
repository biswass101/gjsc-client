import { Suspense } from "react";
import type { Metadata } from "next";
import { CollectionPageClient } from "@/features/collections";
import { CollectionsDirectoryClient } from "@/features/collections/components/CollectionsDirectoryClient";
import { LoadingScreen } from "@/components/common";

export const metadata: Metadata = {
  title: "Exclusive Collections | Japanese Beauty & Skincare | Glorious Japan",
  description:
    "Explore our specialized Japanese beauty collections: Bestsellers, New Arrivals, Combos, Skin Concerns, Pre-Orders from Tokyo, and Seasonal Essentials.",
  openGraph: {
    title: "Japanese Beauty Collections | Glorious Japan",
    description: "Browse curated Tokyo skincare collections in Bangladesh.",
    type: "website",
  },
};

interface PageProps {
  searchParams: Promise<{ type?: string }>;
}

export default async function CollectionsPage({ searchParams }: PageProps) {
  const { type } = await searchParams;

  // Backward compatibility: If ?type=bestsellers is visited, render the collection client directly!
  if (type) {
    return (
      <Suspense fallback={<LoadingScreen message="Curating Japanese Collection..." />}>
        <CollectionPageClient slug={type} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<LoadingScreen message="Curating Japanese Collections..." />}>
      <CollectionsDirectoryClient />
    </Suspense>
  );
}
