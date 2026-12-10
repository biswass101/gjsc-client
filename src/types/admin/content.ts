export interface AdminDiscount {
  id: string;
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  minSpend: number;
  usageLimit: number;
  usageCount: number;
  status: "active" | "expired" | "scheduled";
  startDate: string;
  endDate: string;
  description?: string | null | undefined;
  maxDiscount?: number | null | undefined;
  isPublic?: boolean | undefined;
}

export type BannerPageKey =
  | "home_hero"
  | "home_middle"
  | "shop"
  | "collections"
  | "brands"
  | "categories"
  | "offers"
  | "pre_order"
  | "checkout"
  | (string & {});

export interface AdminBanner {
  id: string;
  pageKey: BannerPageKey;
  pageTitle: string;
  title: string;
  subtitle?: string | null | undefined;
  badge?: string | null | undefined;
  imageUrl: string;
  mobileImageUrl?: string | null | undefined;
  ctaText?: string | null | undefined;
  ctaLink?: string | null | undefined;
  active: boolean;
  order: number;
  gradient?: string | null | undefined;
}

export interface AdminFeaturedVideo {
  id: string;
  title: string;
  caption: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatar: string;
  duration: string;
  views: string;
  thumbnail: string;
  videoUrl?: string | undefined;
  product: {
    name: string;
    slug: string;
    brand: string;
    price: number;
    compareAt?: number | undefined;
    image: string;
  };
  active: boolean;
  order: number;
  featured?: boolean | undefined;
  createdAt?: string | undefined;
}

export interface AdminPageMeta {
  id: string;
  route: string;
  pageName: string;
  title: string;
  metaDescription: string;
  heroHeading: string;
  heroSubheading: string;
  badgeText?: string | undefined;
  lastUpdated: string;
}

export interface AdminReview {
  id: string;
  productName: string;
  productSlug: string;
  customerName: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  status: "approved" | "pending" | "hidden";
  adminReply?: string | undefined;
  images?: string[] | undefined;
}

export interface AdminFaq {
  id: string;
  category:
    | "Delivery & Shipping"
    | "Authenticity & Japan Sourcing"
    | "Payments & bKash"
    | "Returns & Exchanges";
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

export interface AdminMerchandising {
  announcementText: string;
  announcementActive: boolean;
  announcementLink: string;
  flashSaleActive: boolean;
  flashSaleTitle: string;
  flashSaleEndsAt: string;
  heroHeadline: string;
  heroSubheadline: string;
  freeShippingThreshold: number;
}

export interface StoreAnnouncement {
  active: boolean;
  title: string;
  message: string;
  imageUrl: string;
  link: string;
  ctaText: string;
}

export interface BogoCampaign {
  active: boolean;
  title: string;
  description: string;
  useAutomaticProducts: boolean;
  productSlugs: string[];
  gifts?: string[] | undefined;
  eligibleProductSlugs?: string[] | undefined;
}
