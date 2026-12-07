export interface AdminOrderItem {
  slug: string;
  name: string;
  brand: string;
  price: number;
  qty: number;
  size: string;
  image: string;
}

export interface AdminOrderTimelineEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  by: string;
}

export type PreOrderPipelineStatus =
  | "Pre-Order Placed"
  | "Tokyo Sourcing"
  | "Air-Freight"
  | "Customs Cleared"
  | "Ready for Delivery"
  | "Cancelled";

export interface AdminPreOrderProductDemand {
  slug: string;
  name: string;
  brand: string;
  image: string;
  activeQty: number;
  totalQty: number;
  orderCount: number;
  revenue: number;
}

export interface AdminCustomerPreOrderMetrics {
  totalPreOrders: number;
  activePreOrdersCount: number;
  sourcingCount: number;
  airFreightCount: number;
  customsClearedCount: number;
  handedOverCount: number;
  deliveredCount: number;
  cancelledCount: number;
  totalBookedRevenue: number;
  activePipelineRevenue: number;
  paidPreOrderRevenue: number;
  codPendingRevenue: number;
  totalUnitsReserved: number;
  activeUnitsAwaitingArrival: number;
  productBreakdown: AdminPreOrderProductDemand[];
}

export interface AdminOrder {
  id: string;
  isPreOrder?: boolean | undefined;
  preOrderStatus?: PreOrderPipelineStatus | null | undefined;
  preOrderHandedOverAt?: string | null | undefined;
  trackingPhase?: "pre_order" | "fulfillment" | undefined;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  area: string;
  city: string;
  division: string;
  deliveryZone?: "dhaka_metro" | "outside_dhaka" | string;
  date: string;
  dateFormatted: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  paymentMethod: "COD" | "bKash" | "Nagad" | "Card";
  paymentStatus: "Paid" | "Pending" | "Failed" | "Refunded" | "Partially Refunded";
  trxId?: string | undefined;
  payment?: any;
  fulfillmentStatus:
    | "Pending"
    | "Processing"
    | "Quality Checked"
    | "Dispatched"
    | "In Transit"
    | "Delivered"
    | "Cancelled"
    | "Expired";
  courier: "Pathao Express" | "Steadfast" | "RedX" | "Paperfly" | "In-House" | "None";
  consignmentId?: string | undefined;
  trackingUrl?: string | undefined;
  items: AdminOrderItem[];
  notes?: string | undefined;
  timeline: AdminOrderTimelineEvent[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  division: string;
  ordersCount: number;
  totalSpent: number;
  avgOrderValue: number;
  tier: "Standard" | "VIP" | "Platinum" | "At Risk";
  status: "Active" | "Inactive" | "Blocked";
  joinedDate: string;
  lastOrderDate?: string | undefined;
  skinType: string;
  skinConcerns: string[];
  notes: string;
  bonusPoints?: number | undefined;
}

