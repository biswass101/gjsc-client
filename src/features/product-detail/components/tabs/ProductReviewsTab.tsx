"use client";

import { useMemo } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";
import type { UserReview } from "../../types";
import {
  ProductReviewSummaryCard,
  RatingDistributionRow,
} from "../reviews/ProductReviewSummaryCard";
import { ProductReviewItem } from "../reviews/ProductReviewItem";

interface ProductReviewsTabProps {
  product: Product;
  reviewsList: UserReview[];
  isLoadingReviews?: boolean;
  isSubmittingReply?: boolean;
  replyTargetUser?: string | null;
  helpfulClicked: Record<string, boolean>;
  replyingToId: string | null;
  replyName: string;
  setReplyName: (v: string) => void;
  replyText: string;
  setReplyText: (v: string) => void;
  expandedReplies: Record<string, boolean>;
  onOpenReviewModal: () => void;
  onHelpfulClick: (reviewId: string) => void;
  onStartReply: (reviewId: string, targetUser?: string) => void;
  onCancelReply: () => void;
  onSubmitReply: (reviewId: string) => void;
  onToggleReplies: (reviewId: string) => void;
}

export function ProductReviewsTab({
  product,
  reviewsList,
  isLoadingReviews = false,
  isSubmittingReply = false,
  replyTargetUser = null,
  helpfulClicked,
  replyingToId,
  replyName,
  setReplyName,
  replyText,
  setReplyText,
  expandedReplies,
  onOpenReviewModal,
  onHelpfulClick,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onToggleReplies,
}: ProductReviewsTabProps) {
  const totalReviews = reviewsList.length;

  const averageRating = useMemo(() => {
    if (totalReviews === 0) return product.rating;
    const sum = reviewsList.reduce((acc, r) => acc + Number(r.rating ?? 0), 0);
    return Number((sum / totalReviews).toFixed(1));
  }, [reviewsList, totalReviews, product.rating]);

  const distribution = useMemo<RatingDistributionRow[]>(() => {
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = reviewsList.filter((r) => Math.round(Number(r.rating ?? 0)) === stars).length;
      const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
      return { stars, count, pct };
    });
  }, [reviewsList, totalReviews]);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Rating Summary Breakdown Card */}
      <ProductReviewSummaryCard
        rating={averageRating}
        reviewsCount={totalReviews}
        distribution={distribution}
        onOpenReviewModal={onOpenReviewModal}
      />

      {/* Reviews List */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-display text-xl font-medium text-foreground">
              Verified Customer Feedback ({totalReviews})
            </h4>
            <span className="text-xs text-muted-foreground">Sorted by most recent</span>
          </div>
          <Button
            size="sm"
            onClick={onOpenReviewModal}
            className="rounded-full text-xs font-semibold px-4 cursor-pointer"
          >
            Write a Review
          </Button>
        </div>

        {isLoadingReviews ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-border/60 bg-card p-6 space-y-3 animate-pulse"
              >
                <div className="flex items-center gap-2">
                  <div className="h-4 w-24 bg-secondary rounded" />
                  <div className="h-4 w-40 bg-secondary/80 rounded" />
                </div>
                <div className="h-3 w-32 bg-secondary/50 rounded" />
                <div className="h-10 w-full bg-secondary/30 rounded mt-2" />
              </div>
            ))}
          </div>
        ) : totalReviews === 0 ? (
          <div className="rounded-xl border border-dashed border-border/80 bg-secondary/10 p-8 sm:p-12 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display text-base sm:text-lg font-semibold text-foreground">
                No Reviews for This Formulation Yet
              </h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Be the first to share your Japanese ritual experience and results with our
                community.
              </p>
            </div>
            <Button
              onClick={onOpenReviewModal}
              className="rounded-full text-xs font-semibold px-6 py-2 cursor-pointer"
            >
              Write the First Review
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {reviewsList.map((rev, revIdx) => (
              <ProductReviewItem
                key={rev.id || `rev-${revIdx}`}
                review={rev}
                isHelpfulClicked={Boolean(helpfulClicked[rev.id])}
                isReplying={replyingToId === rev.id}
                isSubmittingReply={isSubmittingReply}
                replyTargetUser={replyingToId === rev.id ? replyTargetUser : null}
                replyName={replyName}
                setReplyName={setReplyName}
                replyText={replyText}
                setReplyText={setReplyText}
                isRepliesExpanded={expandedReplies[rev.id] !== false}
                onHelpfulClick={() => onHelpfulClick(rev.id)}
                onStartReply={(targetUser) => onStartReply(rev.id, targetUser)}
                onCancelReply={onCancelReply}
                onSubmitReply={() => onSubmitReply(rev.id)}
                onToggleReplies={() => onToggleReplies(rev.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
