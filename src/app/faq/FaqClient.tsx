"use client";

import { useEffect, useMemo, useState } from "react";
import { Layout, GoToTop } from "@/components/layout";
import { StorefrontPageBanner } from "@/components/common";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { systemApi } from "@/lib/api/system";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FaqRecord {
  id: number | string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqClient() {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    systemApi
      .getFaqs()
      .then((res) => {
        if (mounted && Array.isArray(res)) {
          setFaqs(res);
        }
      })
      .catch(() => {
        if (mounted) setFaqs([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return ["All", ...Array.from(set)];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === "All") return faqs;
    return faqs.filter((f) => f.category === selectedCategory);
  }, [faqs, selectedCategory]);

  return (
    <Layout>
      <StorefrontPageBanner
        pageKey="faq"
        defaultTitle="Customer Concierge & Frequently Asked Questions"
        defaultSubtitle="Everything you need to know about Tokyo authenticity verification, air freight shipping, and COD in Bangladesh."
        defaultBadge="サポート · Concierge Desk"
        centered
      />
      <div className="container-lux max-w-3xl py-14">
        <p className="eyebrow">Help Centre</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">Frequently Asked</h1>

        {categories.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredFaqs.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">No FAQ items found.</p>
        ) : (
          <Accordion type="single" collapsible className="mt-8">
            {filteredFaqs.map((item) => (
              <AccordionItem key={String(item.id)} value={String(item.id)}>
                <AccordionTrigger className="text-left font-display text-lg">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
      <GoToTop />
    </Layout>
  );
}
