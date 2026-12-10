"use client";

import { useEffect, useState } from "react";
import { HelpCircle, ArrowRight } from "lucide-react";
import { Link } from "@/lib/navigation";
import { systemApi } from "@/lib/api/system";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface HomeFaqRecord {
  id: number | string;
  category?: string;
  question: string;
  answer: string;
  active?: boolean;
}

export function HomeFaqSection() {
  const [faqs, setFaqs] = useState<HomeFaqRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    systemApi
      .getFaqs()
      .then((res) => {
        if (!mounted || !Array.isArray(res)) return;
        setFaqs(res.filter((f) => f.active !== false).slice(0, 6));
      })
      .catch(() => {
        if (mounted) setFaqs([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (faqs.length === 0) return null;

  return (
    <section className="bg-cream/40 py-10 sm:py-14 lg:py-16 border-t border-border/40">
      <div className="container-lux max-w-4xl">
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-primary">
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="eyebrow text-[10px] sm:text-xs tracking-[0.2em] font-semibold">
                CONCIERGE · よくある質問
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Answers on Tokyo authenticity seals, nationwide Cash on Delivery, bKash payments, and returns.
            </p>
          </div>

          <Link
            to="/faq"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline self-start sm:self-auto shrink-0"
          >
            <span>View All FAQs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-xl border border-border/80 bg-card px-5 sm:px-7 py-2 shadow-xs">
          <Accordion type="single" collapsible>
            {faqs.map((item) => (
              <AccordionItem key={String(item.id)} value={String(item.id)}>
                <AccordionTrigger className="text-left font-display text-sm sm:text-base font-semibold py-4">
                  <span>{item.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm text-muted-foreground leading-relaxed pb-4">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
