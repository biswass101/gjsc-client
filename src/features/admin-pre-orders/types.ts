import type {
  AdminCustomerPreOrderMetrics,
  AdminOrder,
  PreOrderPipelineStatus,
} from "@/types";

export type PreOrderStageFilter =
  | "Active"
  | "All"
  | "Pre-Order Placed"
  | "Tokyo Sourcing"
  | "Air-Freight"
  | "Customs Cleared"
  | "Handed Over"
  | "Cancelled";

export type PreOrderPaymentFilter = "All" | "Paid" | "Pending" | "Failed";

export interface PreOrderStageOption {
  value: PreOrderPipelineStatus;
  label: string;
  description: string;
}

export type CustomerPreOrderRecord = AdminOrder;
export type CustomerPreOrderMetricsSummary = AdminCustomerPreOrderMetrics;
