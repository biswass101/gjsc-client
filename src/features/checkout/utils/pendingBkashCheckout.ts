import type { DeliveryZone } from "../types";

export const PENDING_BKASH_STORAGE_KEY = "gjsc_pending_bkash_checkout";

export interface PendingBkashFormDraft {
  fullName: string;
  phone: string;
  altPhone: string;
  email: string;
  zone: DeliveryZone;
  division: string;
  cityDistrict: string;
  area: string;
  streetAddress: string;
  deliveryNote: string;
  giftWrap: boolean;
  giftMessage: string;
  appliedCoupon: string | null;
}

export interface PendingBkashOrder {
  orderId: number;
  orderNumber: string;
  paymentAccessToken?: string | undefined;
  total: number;
  createdAt: number;
  formDraft?: PendingBkashFormDraft | undefined;
}

export function savePendingBkashOrder(data: PendingBkashOrder): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(PENDING_BKASH_STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore storage quota/privacy errors */
  }
}

export function loadPendingBkashOrder(): PendingBkashOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_BKASH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingBkashOrder;
    if (!parsed || typeof parsed.orderId !== "number" || !parsed.orderNumber) {
      return null;
    }
    // Expire client-side cache after 24 hours (matches paymentAccessToken TTL)
    if (parsed.createdAt && Date.now() - parsed.createdAt > 24 * 60 * 60 * 1000) {
      sessionStorage.removeItem(PENDING_BKASH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingBkashOrder(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(PENDING_BKASH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
