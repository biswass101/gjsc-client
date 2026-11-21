"use client";

import { Rating } from "@/components/common";
import { Button } from "@/components/ui/button";

export interface RatingDistributionRow {
  stars: number;
  count: number;
  pct: number;
}

interface ProductReviewSummaryCardProps {
  rating: number;
  reviewsCount: number;
  distribution?: RatingDistributionRow[];
  onOpenReviewModal: () => void;
}

export function ProductReviewSummaryCard({
  rating,
  reviewsCount,
  distribution,
  onOpenReviewModal,
}: ProductReviewSummaryCardProps) {
  const displayDistribution: RatingDistributionRow[] =
    distribution && distribution.length > 0
      ? distribution
      : [
          { stars: 5, count: 0, pct: reviewsCount > 0 ? 100 : 0 },
          { stars: 4, count: 0, pct: 0 },
          { stars: 3, count: 0, pct: 0 },
          { stars: 2, count: 0, pct: 0 },
          { stars: 1, count: 0, pct: 0 },
        ];

  const formattedRating = Number(rating || (reviewsCount > 0 ? 5.0 : 0)).toFixed(1);

  return (
    <div className="lg:col-span-4 rounded-xl border border-border/80 bg-cream p-6 space-y-6">
      <div>
        <h4 className="font-display text-xl font-semibold">Customer Ratings</h4>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="font-display text-5xl font-bold">{formattedRating}</span>
          <div>
            <Rating value={Number(formattedRating)} />
            <p className="mt-1 text-xs text-muted-foreground">
              {reviewsCount === 0
                ? "No verified reviews yet"
                : reviewsCount === 1
                  ? "Based on 1 verified review"
                  : `Based on ${reviewsCount} verified reviews`}
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic Rating Distribution Bars */}
      <div className="space-y-2 text-xs">
        {displayDistribution.map((row) => (
          <div key={row.stars} className="flex items-center gap-2.5">
            <span className="w-12 text-muted-foreground">{row.stars} Stars</span>
            <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, row.pct))}%` }}
              />
            </div>
            <span className="w-8 text-right text-muted-foreground font-medium">{row.pct}%</span>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-border/60">
        <p className="text-xs text-muted-foreground mb-4">
          Have you experienced this Japanese formula? Share your thoughts with our skincare
          community.
        </p>
        <Button
          onClick={onOpenReviewModal}
          className="w-full rounded-full py-5 text-xs uppercase tracking-wider font-semibold cursor-pointer"
        >
          Write a Review
        </Button>
      </div>
    </div>
  );
}
