import type { Metadata } from "next";
import { FaqClient } from "./FaqClient";

export const metadata: Metadata = {
  title: "FAQ — Shipping, Returns & Payments | Glorious Japan Skin Care",
  description: "Answers about authenticity, Cash on Delivery, bKash, delivery times and returns.",
  openGraph: {
    title: "FAQ | Glorious Japan Skin Care",
    description: "Shipping, returns and payment questions answered.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function FAQPage() {
  return <FaqClient />;
}
