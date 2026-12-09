import { apiClient } from "../api-client";

export interface PublicLoyaltyConfig {
  enabled: boolean;
  welcomePoints: number;
}

export const systemApi = {
  getBanners(pageKey?: string): Promise<any[]> {
    return apiClient.get("/banners", pageKey ? { pageKey } : undefined);
  },

  getFaqs(category?: string): Promise<any[]> {
    return apiClient.get("/faqs", category ? { category } : undefined);
  },

  getSettings(): Promise<Record<string, any>> {
    return apiClient.get("/settings");
  },

  getActiveFlashSale(): Promise<any> {
    return apiClient.get("/flash-sales/active");
  },

  getPublicDiscounts(): Promise<any[]> {
    return apiClient.get("/discounts/public");
  },

  getLoyaltyConfig(): Promise<PublicLoyaltyConfig> {
    return apiClient.get("/loyalty/config");
  },

  getJournal(params?: {
    page?: number | undefined;
    limit?: number | undefined;
    category?: string | undefined;
    search?: string | undefined;
  }): Promise<any> {
    return apiClient.get("/journal", params);
  },

  getJournalBySlug(slug: string): Promise<any> {
    return apiClient.get(`/journal/${encodeURIComponent(slug)}`);
  },

  submitContact(payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }): Promise<any> {
    return apiClient.post("/contact", payload);
  },
};
