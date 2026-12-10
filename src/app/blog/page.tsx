import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogClient } from "./BlogClient";
import { LoadingScreen } from "@/components/common";

export const metadata: Metadata = {
  title: "The Journal — Japanese Beauty Notes | Glorious Japan Skin Care",
  description: "Rituals, ingredients and routines explained by our Japanese skincare experts.",
  openGraph: {
    title: "The Journal | Glorious Japan Skin Care",
    description: "Japanese beauty rituals and ingredient science.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function BlogPage() {
  return (
    <Suspense fallback={<LoadingScreen message="Opening the Beauty Journal..." />}>
      <BlogClient />
    </Suspense>
  );
}
