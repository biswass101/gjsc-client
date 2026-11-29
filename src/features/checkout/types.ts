import type { Product } from "@/types";

export type DeliveryZone = "dhaka_metro" | "dhaka_suburbs" | "outside_dhaka";
export type PaymentMethod = "cod" | "bkash" | "nagad" | "card";

export interface CheckoutCartItem {
  product: Product;
  qty: number;
  size: string;
}

export interface CouponRule {
  type: "percent" | "fixed" | "free_shipping";
  value: number;
  label: string;
}

export interface SplitOrderConfirmationSummary {
  id: number;
  orderNumber: string;
  isPreOrder: boolean;
  preOrderStatus?: string | null | undefined;
  fulfillmentStatus: string;
  total: number;
  deliveryFee: number;
  paymentStatus: string;
  paymentAccessToken?: string | undefined;
}

export interface OrderConfirmationData {
  orderId: string;
  total: number;
  shippingFee: number;
  discount: number;
  zone: DeliveryZone;
  address: string;
  phone: string;
  payment: PaymentMethod;
  date: string;
  items: CheckoutCartItem[];
  isPreOrder?: boolean | undefined;
  isSplitOrder?: boolean | undefined;
  splitOrders?: SplitOrderConfirmationSummary[] | undefined;
  trxId?: string | undefined;
  paymentStatus?: "Paid" | "Pending" | undefined;
  cardBrand?: string | undefined;
  cardLast4?: string | undefined;
  selectedBank?: string | undefined;
  cardPaymentType?: "card" | "netbanking" | undefined;
}
