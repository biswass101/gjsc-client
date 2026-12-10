import { apiClient } from "../api-client";

export interface PublicLoyaltyConfig {
  enabled: boolean;
  welcomePoints: number;
}

export interface PublicDiscount {
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  minSpend: number;
  description?: string | null | undefined;
  applicableCategories?: string[] | null | undefined;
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

  getPublicDiscounts(): Promise<PublicDiscount[]> {
    return apiClient.get("/discounts/public");
  },

  getLoyaltyConfig(): Promise<PublicLoyaltyConfig> {
    return apiClient.get("/loyalty/config");
  },

  getJournal(params?: {
    p?: number | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    pageSize?: number | undefined;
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
