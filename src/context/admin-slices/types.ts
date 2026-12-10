import type {
  AdminProduct,
  AdminOrderItem,
  AdminOrderTimelineEvent,
  AdminOrder,
  AdminCustomer,
  AdminDiscount,
  AdminCategory,
  AdminCollection,
  AdminBrand,
  AdminPreOrder,
  PreOrderPipelineStatus,
  AdminPreOrderProductDemand,
  AdminCustomerPreOrderMetrics,
  AdminBanner,
  AdminFeaturedVideo,
  AdminPageMeta,
  AdminReview,
  AdminFaq,
  AdminMerchandising,
  AdminSettings,
  AdminNotification,
  AdminActivityLog,
} from "@/types";

export type AddActivityLogFn = (action: string, target: string, details?: string) => void;

export interface AdminContextType {
  // Data stores
  products: AdminProduct[];
  isLoadingProducts?: boolean;
  orders: AdminOrder[];
  customerPreOrders: AdminOrder[];
  customerPreOrderMetrics: AdminCustomerPreOrderMetrics | null;
  isLoadingCustomerPreOrders?: boolean;
  customers: AdminCustomer[];
  discounts: AdminDiscount[];
  categories: AdminCategory[];
  collections: AdminCollection[];
  brands: AdminBrand[];
  preOrders: AdminPreOrder[];
  isLoadingCatalog?: boolean;
  banners: AdminBanner[];
  isLoadingBanners?: boolean;
  featuredVideos: AdminFeaturedVideo[];
  pageMetas: AdminPageMeta[];
  reviews: AdminReview[];
  faqs: AdminFaq[];
  merchandising: AdminMerchandising;
  settings: AdminSettings;
  isLoadingSettings?: boolean;
  notifications: AdminNotification[];
  activityLogs: AdminActivityLog[];
  unreadNotifCount: number;

  // Product Operations
  addProduct: (
    product: Omit<AdminProduct, "id" | "slug" | "createdAt" | "salesCount">,
  ) => Promise<AdminProduct>;
  updateProduct: (id: string, updates: Partial<AdminProduct>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  duplicateProduct: (id: string) => AdminProduct;
  bulkUpdateProducts: (ids: string[], updates: Partial<AdminProduct>) => void;
  bulkDeleteProducts: (ids: string[]) => void;
  adjustStock: (id: string, delta: number) => void;

  // Order Operations
  addOrder: (
    order: Omit<AdminOrder, "id" | "timeline" | "date" | "dateFormatted">,
  ) => Promise<AdminOrder> | AdminOrder;
  updateOrderStatus: (
    orderId: string,
    status: AdminOrder["fulfillmentStatus"],
    note?: string,
  ) => void;
  updateOrderPayment: (
    orderId: string,
    status: AdminOrder["paymentStatus"],
    trxId?: string,
  ) => void;
  assignCourier: (orderId: string, courier: AdminOrder["courier"], consignmentId?: string) => void;
  addOrderNote: (orderId: string, note: string) => void;
  deleteOrder: (orderId: string) => void;
  refreshOrders: () => Promise<boolean>;
  refreshCustomerPreOrders: () => Promise<void>;
  updateCustomerPreOrderStatus: (
    orderId: string,
    preOrderStatus: PreOrderPipelineStatus,
    notes?: string,
  ) => Promise<{ handedOverToOrders: boolean }>;

  // Customer Operations
  addCustomer: (
    customer: Omit<
      AdminCustomer,
      "id" | "joinedDate" | "ordersCount" | "totalSpent" | "avgOrderValue"
    >,
  ) => AdminCustomer;
  updateCustomer: (id: string, updates: Partial<AdminCustomer>) => void;
  deleteCustomer: (id: string) => void;

  // Discount Operations
  addDiscount: (discount: Omit<AdminDiscount, "id" | "usageCount">) => Promise<AdminDiscount>;
  toggleDiscount: (id: string) => Promise<void>;
  updateDiscount: (id: string, updates: Partial<AdminDiscount>) => Promise<void>;
  deleteDiscount: (id: string) => Promise<void>;

  // Categories Operations
  addCategory: (cat: Omit<AdminCategory, "id">) => Promise<AdminCategory> | AdminCategory;
  updateCategory: (id: string, updates: Partial<AdminCategory>) => Promise<void> | void;
  deleteCategory: (id: string) => Promise<void> | void;

  // Collections Operations
  addCollection: (col: Omit<AdminCollection, "id">) => Promise<AdminCollection> | AdminCollection;
  updateCollection: (id: string, updates: Partial<AdminCollection>) => Promise<void> | void;
  deleteCollection: (id: string) => Promise<void> | void;

  // Brands Operations
  addBrand: (brand: Omit<AdminBrand, "id">) => Promise<AdminBrand> | AdminBrand;
  updateBrand: (id: string, updates: Partial<AdminBrand>) => Promise<void> | void;
  deleteBrand: (id: string) => Promise<void> | void;

  // Pre-Orders Operations
  addPreOrder: (po: Omit<AdminPreOrder, "id">) => Promise<AdminPreOrder> | AdminPreOrder;
  updatePreOrder: (id: string, updates: Partial<AdminPreOrder>) => Promise<void> | void;
  deletePreOrder: (id: string) => Promise<void> | void;

  // Banners Operations
  addBanner: (banner: Omit<AdminBanner, "id">) => Promise<AdminBanner> | AdminBanner;
  updateBanner: (id: string, updates: Partial<AdminBanner>) => Promise<void> | void;
  deleteBanner: (id: string) => Promise<void> | void;
  syncBannersFromDatabase?: () => Promise<any>;
  resetBanners?: () => void;

  // Featured Videos Operations
  addFeaturedVideo: (
    video: Omit<AdminFeaturedVideo, "id" | "createdAt">,
  ) => Promise<AdminFeaturedVideo>;
  updateFeaturedVideo: (id: string, updates: Partial<AdminFeaturedVideo>) => Promise<void>;
  deleteFeaturedVideo: (id: string) => void;
  toggleFeaturedVideo: (id: string) => void;
  reorderFeaturedVideos: (orderedIds: string[]) => void;

  // Page Content & SEO Operations
  updatePageMeta: (id: string, updates: Partial<AdminPageMeta>) => void;

  // Reviews Moderation Operations
  updateReviewStatus: (id: string, status: AdminReview["status"]) => void;
  replyReview: (id: string, reply: string) => void;
  deleteReview: (id: string) => void;

  // FAQs Operations
  addFaq: (faq: Omit<AdminFaq, "id">) => AdminFaq;
  updateFaq: (id: string, updates: Partial<AdminFaq>) => void;
  deleteFaq: (id: string) => void;

  // Merchandising & Settings
  updateMerchandising: (updates: Partial<AdminMerchandising>) => void;
  updateSettings: (updates: Partial<AdminSettings>) => Promise<void>;
  updatePaymentSettings: (updates: Record<string, any>) => Promise<any>;
  refreshSettings: () => Promise<AdminSettings | void>;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Factory Reset
  resetToDefaults: () => void;
}
