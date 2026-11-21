"use client";

import { Camera, Check, ImagePlus, Loader2, Lock, LogIn, ShieldCheck, Star, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useNavigate } from "@/lib/navigation";
import type { User } from "@/types";

interface ProductWriteReviewModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser?: User | null;
  productSlug?: string;
  productName?: string;
  reviewRating: number;
  setReviewRating: (rating: number) => void;
  reviewName?: string;
  setReviewName?: (name: string) => void;
  reviewSkinType: string;
  setReviewSkinType: (skinType: string) => void;
  reviewTitle: string;
  setReviewTitle: (title: string) => void;
  reviewComment: string;
  setReviewComment: (comment: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
  reviewImages?: string[];
  onUploadImages?: (files: FileList | File[]) => void;
  onRemoveImage?: (index: number) => void;
  isUploadingImage?: boolean;
}

export function ProductWriteReviewModal({
  isOpen,
  onOpenChange,
  currentUser,
  productSlug,
  productName,
  reviewRating,
  setReviewRating,
  reviewSkinType,
  setReviewSkinType,
  reviewTitle,
  setReviewTitle,
  reviewComment,
  setReviewComment,
  onSubmit,
  isSubmitting = false,
  reviewImages = [],
  onUploadImages,
  onRemoveImage,
  isUploadingImage = false,
}: ProductWriteReviewModalProps) {
  const navigate = useNavigate();

  const isCommentValid = reviewComment.trim().length >= 5;
  const isTitleValid = reviewTitle.trim().length >= 2;
  const canSubmit = !isSubmitting && !isUploadingImage && isCommentValid && isTitleValid;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {productName ? `Review ${productName}` : "Write a Customer Review"}
          </DialogTitle>
        </DialogHeader>

        {!currentUser ? (
          <div className="py-6 px-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <Lock className="h-7 w-7 text-primary" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                Sign In Required to Leave a Review
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                To guarantee genuine recommendations and transparent skincare feedback, all reviews must be submitted from an authenticated Glorious Japan account.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2 w-full max-w-xs">
              <Button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  navigate({
                    to: "/auth",
                    search: productSlug ? { redirect: `/product/${productSlug}` } : undefined,
                  });
                }}
                className="w-full rounded-full text-xs font-semibold gap-2 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                Sign In or Register
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="w-full sm:w-auto rounded-full text-xs cursor-pointer"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-2 space-y-4">
            {/* Authenticated Reviewer Profile Badge */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="h-10 w-10 rounded-full object-cover border border-primary/30 shrink-0"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary/15 border border-primary/30 text-primary font-bold flex items-center justify-center text-sm shrink-0">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-xs text-foreground truncate">
                      {currentUser.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[9.5px] font-bold shrink-0">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Profile
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{currentUser.email}</p>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground/80 shrink-0 hidden sm:inline">
                Posting as Verified Member
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Your Rating *
              </label>
              <div className="mt-1.5 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-6 w-6",
                        star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/40",
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium text-foreground">
                  {reviewRating} of 5 Stars
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Your Skin Type
              </label>
              <select
                value={reviewSkinType}
                onChange={(e) => setReviewSkinType(e.target.value)}
                className="mt-1 w-full rounded-full border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Combination">Combination</option>
                <option value="Dry">Dry Skin</option>
                <option value="Oily">Oily Skin</option>
                <option value="Sensitive">Sensitive</option>
                <option value="Normal">Normal</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Headline / Title *
                </label>
                <span
                  className={cn(
                    "text-[10px]",
                    isTitleValid ? "text-muted-foreground" : "text-amber-500 font-medium",
                  )}
                >
                  {reviewTitle.trim().length} / 2 min chars
                </span>
              </div>
              <Input
                required
                minLength={2}
                maxLength={255}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Absolute Holy Grail for My Skin Barrier!"
                className="mt-1 rounded-full text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Detailed Review *
                </label>
                <span
                  className={cn(
                    "text-[10px] flex items-center gap-1",
                    isCommentValid
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : "text-amber-500 font-medium",
                  )}
                >
                  {isCommentValid ? (
                    <>
                      <Check className="h-3 w-3" />
                      {reviewComment.trim().length} chars (valid)
                    </>
                  ) : (
                    <>{reviewComment.trim().length} / 5 min characters</>
                  )}
                </span>
              </div>
              <Textarea
                required
                minLength={5}
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this product felt on your skin, texture, hydration, and visible results (minimum 5 characters)..."
                className="mt-1 rounded-xl text-xs"
              />
            </div>

            {/* Skincare Photo Upload Section */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5 text-primary" />
                  Upload Review Images (Optional)
                </label>
                <span className="text-[11px] text-muted-foreground">
                  {reviewImages.length}/4 photos
                </span>
              </div>

              {/* Thumbnail previews */}
              {reviewImages.length > 0 && (
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {reviewImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative group aspect-square rounded-lg overflow-hidden border border-border/80 bg-secondary/30"
                    >
                      <img
                        src={img}
                        alt={`Review photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {onRemoveImage && (
                        <button
                          type="button"
                          onClick={() => onRemoveImage(idx)}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                          title="Remove photo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload trigger button */}
              {reviewImages.length < 4 && (
                <label className="mt-2 flex flex-col items-center justify-center p-3 border-2 border-dashed border-border/80 hover:border-primary/60 rounded-xl cursor-pointer bg-secondary/10 hover:bg-secondary/20 transition-colors">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    multiple
                    className="hidden"
                    disabled={isUploadingImage}
                    onChange={(e) => {
                      if (e.target.files && onUploadImages) {
                        onUploadImages(e.target.files);
                        e.target.value = "";
                      }
                    }}
                  />
                  {isUploadingImage ? (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span>Uploading photo(s)...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ImagePlus className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">Attach skincare photos</span>
                      <span className="text-[11px] text-muted-foreground/80">(PNG, JPG)</span>
                    </div>
                  )}
                </label>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                className="rounded-full text-xs cursor-pointer"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!canSubmit}
                className="rounded-full text-xs px-6 cursor-pointer gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Review"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
