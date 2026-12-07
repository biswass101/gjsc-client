import { apiClient } from '../api-client';
import type { UserGender } from '@/types/user';

export interface SubmitReviewPayload {
  productId?: number | undefined;
  productSlug?: string | undefined;
  name: string;
  email?: string | undefined;
  userAvatar?: string | null | undefined;
  userGender?: UserGender | null | undefined;
  rating: number;
  title: string;
  comment: string;
  skinType?: string | undefined;
  images?: string[] | undefined;
}

export const feedbackApi = {
  getRecentReviews(params?: { page?: number; limit?: number }): Promise<any> {
    return apiClient.get('/reviews/recent', params);
  },

  getProductReviews(slug: string): Promise<any> {
    return apiClient.get(`/products/${slug}/reviews`);
  },

  submitReview(payload: SubmitReviewPayload): Promise<any> {
    return apiClient.post('/reviews', payload);
  },

  voteHelpful(reviewId: number): Promise<{ helpfulCount: number }> {
    return apiClient.post(`/reviews/${reviewId}/helpful`);
  },

  replyReview(
    reviewId: number,
    comment: string,
    name?: string,
    role?: string,
    userAvatar?: string | null,
    targetName?: string,
    userGender?: UserGender | null,
  ): Promise<any> {
    return apiClient.post(`/reviews/${reviewId}/replies`, {
      comment,
      name,
      role,
      userAvatar,
      targetName,
      userGender,
    });
  },

  uploadReviewImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('file', file);
    return apiClient.upload<{ url: string }>('/uploads/image', formData);
  },

  getVideos(): Promise<any[]> {
    return apiClient.get('/videos');
  },
};
