"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, CornerDownRight, Loader2, MessageSquare, Send, X } from "lucide-react";
import { Rating } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useShop } from "@/context/shop-context";
import type { UserReview } from "../../types";

interface ProductReviewItemProps {
  review: UserReview;
  isHelpfulClicked: boolean;
  isReplying: boolean;
  isSubmittingReply?: boolean;
  replyTargetUser?: string | null;
  replyName: string;
  setReplyName: (v: string) => void;
  replyText: string;
  setReplyText: (v: string) => void;
  isRepliesExpanded: boolean;
  onHelpfulClick: () => void;
  onStartReply: (targetUser?: string) => void;
  onCancelReply: () => void;
  onSubmitReply: () => void;
  onToggleReplies: () => void;
}

export function ProductReviewItem({
  review,
  isHelpfulClicked,
  isReplying,
  isSubmittingReply = false,
  replyTargetUser = null,
  replyName,
  setReplyName,
  replyText,
  setReplyText,
  isRepliesExpanded,
  onHelpfulClick,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onToggleReplies,
}: ProductReviewItemProps) {
  const { user } = useShop();
  const isAdmin = (user as any)?.role === "admin";
  const isOwnReview =
    !isAdmin &&
    Boolean(
      (user?.id && review.userId && String(user.id) === String(review.userId)) ||
        (user?.name &&
          review.name &&
          user.name.trim().toLowerCase() === review.name.trim().toLowerCase()),
    );

  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const imagesList: string[] = Array.isArray(review.images)
    ? review.images
    : typeof review.images === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(review.images);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return (review.images as string).startsWith("http") ||
              (review.images as string).startsWith("data:")
              ? [review.images]
              : [];
          }
        })()
      : [];

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {review.userAvatar ? (
            <img
              src={review.userAvatar}
              alt={review.name}
              className="h-9 w-9 rounded-full object-cover border border-primary/25 shrink-0 mt-0.5 shadow-xs"
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/25 text-primary font-bold flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-xs">
              {review.name ? review.name.charAt(0).toUpperCase() : "U"}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Rating value={review.rating} />
              <span className="font-semibold text-sm text-foreground">{review.title}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
              <span className="font-medium text-foreground">{review.name}</span>
              <span>•</span>
              <span>{review.date}</span>
              {review.skinType && (
                <>
                  <span>•</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px]">
                    {review.skinType}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {review.verified && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
            <Check className="h-3 w-3" />
            Verified Buyer
          </span>
        )}
      </div>

      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{review.comment}</p>

      {/* Official Admin / Brand Reply */}
      {review.adminReply && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs leading-relaxed shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-foreground">Glorious Japan Beauty Expert</span>
              <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold text-primary-foreground">
                Official Response
              </span>
            </div>
            <button
              type="button"
              onClick={() => onStartReply("Glorious Japan Beauty Expert")}
              className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
            >
              <CornerDownRight className="h-3 w-3" />
              <span>Reply</span>
            </button>
          </div>
          <p className="mt-1.5 text-muted-foreground">{review.adminReply}</p>
        </div>
      )}

      {/* Customer Attached Photos */}
      {imagesList.length > 0 && (
        <div className="flex items-center gap-2.5 pt-1 flex-wrap">
          {imagesList.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedPhoto(img)}
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-border/80 hover:border-primary transition-all hover:scale-105 cursor-pointer shadow-xs shrink-0 bg-secondary/20"
              title="Click to view photo"
            >
              <img
                src={img}
                alt={`${review.name} review photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Enlarged Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-2xl max-h-[85vh] rounded-xl overflow-hidden bg-background p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={selectedPhoto}
              alt="Customer skincare review"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Review Actions: Helpful & Reply */}
      <div className="pt-2.5 flex items-center justify-between text-xs text-muted-foreground border-t border-border/40">
        <span className="hidden sm:inline">Was this feedback helpful?</span>
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={onHelpfulClick}
            className={cn(
              "rounded-full px-3 py-1 border text-xs transition-colors cursor-pointer",
              isHelpfulClicked
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border hover:border-primary hover:text-primary",
            )}
          >
            Helpful ({review.helpfulCount})
          </button>

          {isOwnReview ? (
            <span className="text-[11px] text-muted-foreground/70 italic px-2 py-0.5">
              Your review
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onStartReply()}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 border border-border text-xs transition-colors hover:border-primary hover:text-primary font-medium cursor-pointer"
            >
              <MessageSquare className="h-3 w-3" />
              Reply {review.replies && review.replies.length > 0 ? `(${review.replies.length})` : ""}
            </button>
          )}
        </div>
      </div>

      {/* Discussion Replies - Flat 1-level list */}
      {review.replies && review.replies.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/30 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-primary" />
              Discussion ({review.replies.length})
            </span>
            <button
              type="button"
              onClick={onToggleReplies}
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {isRepliesExpanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>View ({review.replies.length})</span>
                </>
              )}
            </button>
          </div>

          {isRepliesExpanded && (
            <div className="space-y-2 pt-1">
              {review.replies.map((reply, replyIdx) => {
                const isOwnReply =
                  !isAdmin &&
                  Boolean(
                    (user?.id && reply.userId && String(user.id) === String(reply.userId)) ||
                      (user?.name &&
                        reply.name &&
                        user.name.trim().toLowerCase() === reply.name.trim().toLowerCase()),
                  );

                return (
                  <div
                    key={reply.id ? `reply-${reply.id}` : `reply-${review.id}-${replyIdx}`}
                    className={cn(
                      "rounded-xl p-3 sm:p-3.5 text-xs leading-relaxed transition-colors",
                      reply.role === "brand"
                        ? "border border-primary/25 bg-primary/5 shadow-xs"
                        : "border border-border/60 bg-secondary/30",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Replier Profile Image */}
                        {reply.userAvatar ? (
                          <img
                            src={reply.userAvatar}
                            alt={reply.name}
                            className="h-6 w-6 rounded-full object-cover border border-primary/25 shrink-0 shadow-2xs"
                          />
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/25 text-primary font-bold flex items-center justify-center text-[10px] shrink-0">
                            {reply.name ? reply.name.charAt(0).toUpperCase() : "U"}
                          </div>
                        )}
                        <span className="font-semibold text-foreground">{reply.name}</span>
                        {isOwnReply && (
                          <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[9px] text-muted-foreground font-medium">
                            You
                          </span>
                        )}
                        {reply.role === "brand" && (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold text-primary-foreground">
                            Official · Glorious Japan Expert
                          </span>
                        )}
                        {reply.role === "verified" && (
                          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] text-muted-foreground">{reply.date}</span>
                        {!isOwnReply && (
                          <button
                            type="button"
                            onClick={() => onStartReply(reply.name)}
                            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                            title={`Reply to ${reply.name}`}
                          >
                            <CornerDownRight className="h-3 w-3" />
                            <span>Reply</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-muted-foreground">{reply.comment}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Interactive Inline Reply Form - Same Level */}
      {isReplying && !isOwnReview && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitReply();
          }}
          className="mt-3 rounded-xl border border-primary/40 bg-secondary/20 p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <CornerDownRight className="h-3.5 w-3.5 text-primary" />
              {replyTargetUser ? `Replying to @${replyTargetUser}` : `Replying to ${review.name}`}
            </span>
            <button
              type="button"
              onClick={onCancelReply}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            <Input
              required
              value={replyName}
              onChange={(e) => setReplyName(e.target.value)}
              placeholder="Your Name (e.g. Ayesha)"
              className="h-8 rounded-full text-xs"
            />
          </div>

          <Textarea
            required
            rows={2}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={
              replyTargetUser
                ? `Reply to @${replyTargetUser}...`
                : `Reply or ask ${review.name} about their experience...`
            }
            className="rounded-xl text-xs"
          />

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full text-xs h-7 px-3 cursor-pointer"
              onClick={onCancelReply}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmittingReply || !replyText.trim()}
              className="rounded-full text-xs h-7 px-4 gap-1.5 font-semibold cursor-pointer"
            >
              {isSubmittingReply ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="h-3 w-3" />
                  Post Reply
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
