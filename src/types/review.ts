/**
 * Product Review & Feedback Types for Glorious Japan Skin Care Platform
 */

export interface ReviewReply {
  id: string;
  name: string;
  userAvatar?: string | null | undefined;
  userId?: number | string | null | undefined;
  role?: "customer" | "brand" | "verified";
  date: string;
  comment: string;
}

export interface UserReview {
  id: string;
  name: string;
  userId?: number | string | null | undefined;
  userAvatar?: string | null | undefined;
  rating: number;
  date: string;
  verified: boolean;
  skinType?: string | undefined;
  title: string;
  comment: string;
  helpfulCount: number;
  adminReply?: string | undefined;
  replies?: ReviewReply[] | undefined;
  images?: string[] | undefined;
}

