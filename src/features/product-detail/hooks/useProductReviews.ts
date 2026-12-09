"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import type { UserReview, ReviewReply } from "../types";
import { feedbackApi } from "@/lib/api";
import { cleanupRemovedCloudinaryImages } from "@/lib/cloudinary-images";
import { useShop } from "@/context/shop-context";
import type { AdminReview } from "@/context/admin-context";

function parseReviewImages(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed || trimmed === "[]" || trimmed === "null" || trimmed === "undefined") {
      return [];
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
      }
    } catch {
      if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
        return [trimmed];
      }
    }
  }
  return [];
}

function safeFormatReplies(replies: unknown, reviewId?: string): ReviewReply[] {
  if (!replies) return [];
  const list = Array.isArray(replies)
    ? replies
    : typeof replies === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(replies);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];
  return list
    .filter(
      (rep) =>
        rep &&
        typeof rep === "object" &&
        !Array.isArray(rep) &&
        typeof rep.comment === "string" &&
        rep.comment.trim().length > 0,
    )
    .map((rep: any, idx: number) => ({
      id: rep?.id ? String(rep.id) : `rep-${reviewId || "rev"}-${idx}-${Date.now()}`,
      name: String(rep?.name || "Customer"),
      userAvatar: rep?.userAvatar || rep?.avatar || null,
      userGender: rep?.userGender || null,
      userId: rep?.userId ? String(rep.userId) : null,
      role: rep?.role || "customer",
      date: String(rep?.date || "Just now"),
      comment: String(rep?.comment || ""),
    }));
}

export function useProductReviews(productSlug?: string, _adminReviews?: AdminReview[]) {
  const { user } = useShop();
  // Initialize with clean empty array - MySQL database is the sole source of truth
  const [reviewsList, setReviewsList] = useState<UserReview[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState<boolean>(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState<boolean>(false);

  const fetchReviews = useCallback(
    async (slugToFetch?: string) => {
      const targetSlug = slugToFetch || productSlug;
      if (!targetSlug) {
        setReviewsList([]);
        setIsLoadingReviews(false);
        return;
      }

      setIsLoadingReviews(true);
      try {
        const res = await feedbackApi.getProductReviews(targetSlug);
        if (res?.reviews && Array.isArray(res.reviews)) {
          const formatted: UserReview[] = res.reviews.map((r: any) => ({
            id: String(r.id),
            name: r.name,
            userId: r.userId ? String(r.userId) : undefined,
            userAvatar: r.userAvatar || (r.user?.avatar ? r.user.avatar : undefined),
            userGender: r.userGender || (r.user?.gender ? r.user.gender : null),
            rating: Number(r.rating || 5),
            date: r.date || new Date(r.createdAt || Date.now()).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            verified: Boolean(r.verified),
            skinType: r.skinType || "Combination",
            title: r.title || "Customer Review",
            comment: r.comment || "",
            helpfulCount: Number(r.helpfulCount || 0),
            adminReply: r.adminReply || undefined,
            replies: safeFormatReplies(r.replies, String(r.id)),
            images: parseReviewImages(r.images),
          }));
          setReviewsList(formatted);
          setIsLoadingReviews(false);
          return;
        }
      } catch (err) {
        console.warn("Feedback API fetch non-fatal fallback:", err);
      }

      // If DB has no reviews or reviews were deleted, keep clean empty array without resurrecting from localStorage
      setReviewsList([]);
      setIsLoadingReviews(false);
    },
    [productSlug],
  );

  useEffect(() => {
    fetchReviews(productSlug);
  }, [productSlug, fetchReviews]);

  // Real-time synchronization for deleted reviews across tabs/panels
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleReviewDeleted = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.id) {
        setReviewsList((prev) => prev.filter((r) => r.id !== String(detail.id)));
      }
    };

    window.addEventListener("gjsc_review_deleted", handleReviewDeleted);
    return () => {
      window.removeEventListener("gjsc_review_deleted", handleReviewDeleted);
    };
  }, []);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState(user?.name || "");
  const [reviewSkinType, setReviewSkinType] = useState("Combination");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [pendingCloudinaryUploads, setPendingCloudinaryUploads] = useState<string[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [helpfulClicked, setHelpfulClicked] = useState<Record<string, boolean>>({});

  // Sync user name when user logs in
  useEffect(() => {
    if (user?.name) {
      setReviewName(user.name);
    }
  }, [user?.name]);

  // Inline reply state for threaded review discussions
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyTargetUser, setReplyTargetUser] = useState<string | null>(null);
  const [replyName, setReplyName] = useState(user?.name || "");
  const [replyText, setReplyText] = useState("");
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  const handleHelpfulClick = (reviewId: string) => {
    if (helpfulClicked[reviewId]) return;
    setReviewsList((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r)),
    );
    setHelpfulClicked((prev) => ({ ...prev, [reviewId]: true }));
    toast.success("Thank you for your feedback!");

    const numericId = Number(reviewId);
    if (!isNaN(numericId)) {
      feedbackApi.voteHelpful(numericId).catch(() => {});
    }
  };

  const handleUploadImages = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    if (reviewImages.length + fileArray.length > 4) {
      toast.error("You can upload a maximum of 4 photos per review.");
      return;
    }

    setIsUploadingImage(true);
    try {
      const uploadPromises = fileArray.map(async (file) => {
        try {
          const res = await feedbackApi.uploadReviewImage(file);
          if (res?.url || (res as any)?.data?.url) {
            const url = res.url || (res as any).data.url;
            setPendingCloudinaryUploads((prev) => [...prev, url]);
            return url;
          }
        } catch {
          // Fallback to data URL
        }
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      const validUrls = uploadedUrls.filter(Boolean);
      setReviewImages((prev) => [...prev, ...validUrls].slice(0, 4));
      toast.success(`${validUrls.length} photo(s) added!`);
    } catch {
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in to submit a review.", {
        description: "Only authenticated members can leave verified reviews.",
      });
      return;
    }

    const cleanTitle = reviewTitle.trim() || "Customer Review";
    const cleanComment = reviewComment.trim();

    if (cleanTitle.length < 2) {
      toast.error("Title too short", {
        description: "Review title must be at least 2 characters.",
      });
      return;
    }

    if (cleanComment.length < 5) {
      toast.error("Comment too short", {
        description: "Review comment must be at least 5 characters.",
      });
      return;
    }

    if (!productSlug) {
      toast.error("Product information missing.");
      return;
    }

    setIsSubmittingReview(true);

    const reviewPayload = {
      productSlug,
      name: user.name || "Customer",
      userAvatar: user.avatar || null,
      userGender: user.gender || null,
      rating: reviewRating,
      title: cleanTitle,
      comment: cleanComment,
      skinType: reviewSkinType || "Combination",
      images: reviewImages,
    };

    try {
      const res = await feedbackApi.submitReview(reviewPayload);
      const persisted = res?.data || res;
      const realId = persisted?.id ? String(persisted.id) : `rev-${Date.now()}`;

      const persistedReview: UserReview = {
        id: realId,
        name: persisted?.name || user.name || "Customer",
        userAvatar: persisted?.userAvatar || user.avatar || null,
        userGender: persisted?.userGender ?? user.gender ?? null,
        rating: Number(persisted?.rating || reviewRating),
        date: "Just now",
        verified: Boolean(persisted?.verified ?? true),
        skinType: persisted?.skinType || reviewSkinType,
        title: persisted?.title || cleanTitle,
        comment: persisted?.comment || cleanComment,
        helpfulCount: 0,
        images: parseReviewImages(persisted?.images || reviewImages),
        replies: safeFormatReplies(persisted?.replies, realId),
      };

      const failedCleanup = await cleanupRemovedCloudinaryImages(
        pendingCloudinaryUploads,
        persistedReview.images ?? [],
      );
      setPendingCloudinaryUploads(failedCleanup);

      // Add actual review to UI and reset inputs
      setReviewsList((prev) => [persistedReview, ...prev.filter((r) => r.id !== realId)]);
      setIsReviewModalOpen(false);
      setReviewTitle("");
      setReviewComment("");
      setReviewImages([]);

      toast.success("Review submitted successfully!", {
        description: "Thank you for sharing your Japanese ritual experience with our community.",
      });

      // Broadcast event so other components update synchronously
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("gjsc_review_added", {
            detail: {
              ...reviewPayload,
              id: realId,
              status: "approved",
              customerName: reviewPayload.name,
              userAvatar: reviewPayload.userAvatar,
              date: "Just now",
            },
          }),
        );
      }

      // Re-sync with MySQL database
      await fetchReviews(productSlug);
    } catch (err: any) {
      const detailsMsg = err?.response?.data?.error?.details?.[0]?.message;
      const generalMsg = err?.response?.data?.error?.message;
      const fallbackMsg = err?.message || "Failed to submit review. Please try again.";
      const finalMsg = detailsMsg || generalMsg || fallbackMsg;

      toast.error("Review Submission Failed", {
        description: finalMsg,
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleStartReply = (reviewId: string, targetUser?: string) => {
    setReplyingToId(reviewId);
    setReplyTargetUser(targetUser || null);
    if (!replyName && user?.name) {
      setReplyName(user.name);
    }
    if (targetUser && !replyText) {
      setReplyText(`@${targetUser} `);
    }
    setExpandedReplies((prev) => ({ ...prev, [reviewId]: true }));
  };

  const handleCancelReply = () => {
    setReplyingToId(null);
    setReplyTargetUser(null);
    setReplyText("");
  };

  const handleSubmitReply = async (reviewId: string) => {
    if (isSubmittingReply) return;

    const authorName = replyName.trim() || user?.name || "Customer";
    const cleanComment = replyText.trim();
    if (!authorName || !cleanComment) {
      toast.error("Please enter your name and reply message.");
      return;
    }

    const isAdmin = (user as any)?.role === "admin";
    const targetReview = reviewsList.find((r) => r.id === reviewId);
    const isSameUserId = Boolean(
      user?.id && targetReview?.userId && String(user.id) === String(targetReview.userId)
    );
    const isSameName = Boolean(
      user?.name && targetReview?.name && user.name.trim().toLowerCase() === targetReview.name.trim().toLowerCase()
    );
    if (!isAdmin && (isSameUserId || isSameName)) {
      toast.error("Self-reply not allowed", {
        description: "You cannot reply to your own review.",
      });
      return;
    }

    if (replyTargetUser && !isAdmin) {
      if (
        user?.name &&
        replyTargetUser.trim().toLowerCase() === user.name.trim().toLowerCase()
      ) {
        toast.error("Self-reply not allowed", {
          description: "You cannot reply to your own comment.",
        });
        return;
      }
    }

    setIsSubmittingReply(true);

    const role: ReviewReply["role"] = isAdmin ? "brand" : "customer";

    const uniqueReplyId = `rep-${reviewId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newReply: ReviewReply = {
      id: uniqueReplyId,
      name: authorName,
      userAvatar: user?.avatar || null,
      userGender: user?.gender || null,
      userId: user?.id ? String(user.id) : null,
      role,
      date: "Just now",
      comment: cleanComment,
    };
    setReviewsList((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, replies: [...(r.replies || []), newReply] } : r,
      ),
    );
    setReplyingToId(null);
    setReplyTargetUser(null);
    setReplyText("");
    toast.success("Reply posted!", {
      description: "Your comment has been added to this review discussion.",
    });

    const numericId = Number(reviewId);
    if (!isNaN(numericId)) {
      try {
        await feedbackApi.replyReview(
          numericId,
          newReply.comment,
          newReply.name,
          role,
          newReply.userAvatar,
          replyTargetUser || undefined,
          newReply.userGender ?? null,
        );
        await fetchReviews(productSlug);
      } catch (err: any) {
        const errorMsg = err?.response?.data?.error?.message || err?.message || "Could not persist reply";
        console.warn("Could not persist reply:", err);
        if (err?.response?.data?.error?.code === "SELF_REPLY_NOT_ALLOWED") {
          toast.error("Self-reply not allowed", { description: errorMsg });
        }
      } finally {
        setIsSubmittingReply(false);
      }
    } else {
      setIsSubmittingReply(false);
    }
  };

  const toggleRepliesExpanded = (reviewId: string) => {
    setExpandedReplies((prev) => {
      const current = prev[reviewId] !== undefined ? prev[reviewId] : true;
      return {
        ...prev,
        [reviewId]: !current,
      };
    });
  };

  return {
    reviewsList,
    isLoadingReviews,
    isSubmittingReview,
    isSubmittingReply,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewRating,
    setReviewRating,
    reviewName,
    setReviewName,
    reviewSkinType,
    setReviewSkinType,
    reviewTitle,
    setReviewTitle,
    reviewComment,
    setReviewComment,
    reviewImages,
    setReviewImages,
    isUploadingImage,
    handleUploadImages,
    handleRemoveImage,
    helpfulClicked,
    replyingToId,
    replyTargetUser,
    replyName,
    setReplyName,
    replyText,
    setReplyText,
    expandedReplies,
    handleHelpfulClick,
    handleSubmitReview,
    handleStartReply,
    handleCancelReply,
    handleSubmitReply,
    toggleRepliesExpanded,
    refreshReviews: () => fetchReviews(productSlug),
  };
}
