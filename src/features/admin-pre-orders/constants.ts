import type { PreOrderPipelineStatus } from "@/types";
import type { PreOrderStageFilter, PreOrderStageOption } from "./types";

export const PRE_ORDER_STAGE_OPTIONS: PreOrderStageOption[] = [
  {
    value: "Pre-Order Placed",
    label: "Pre-Order Placed",
    description: "Reservation received and awaiting Tokyo sourcing allocation.",
  },
  {
    value: "Tokyo Sourcing",
    label: "Tokyo Sourcing",
    description: "Verified & procured from authorized Japanese distributors.",
  },
  {
    value: "Air-Freight",
    label: "Air-Freight",
    description: "In transit via Japan -> Dhaka cargo air-freight.",
  },
  {
    value: "Customs Cleared",
    label: "Customs Cleared",
    description: "Cleared Dhaka airport customs and en route to our store.",
  },
  {
    value: "Ready for Delivery",
    label: "Ready for Delivery (Hand Over)",
    description:
      "Arrived physically at Dhaka store — moves automatically into Normal Orders for courier dispatch.",
  },
  {
    value: "Cancelled",
    label: "Cancelled",
    description: "Customer pre-order cancelled before dispatch.",
  },
];

export const PRE_ORDER_STAGE_STYLES: Record<PreOrderPipelineStatus, string> = {
  "Pre-Order Placed":
    "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25",
  "Tokyo Sourcing":
    "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  "Air-Freight":
    "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  "Customs Cleared":
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "Ready for Delivery":
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Cancelled:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export const PRE_ORDER_FILTER_TABS: { key: PreOrderStageFilter; label: string }[] = [
  { key: "Active", label: "Active Queue" },
  { key: "Pre-Order Placed", label: "Placed" },
  { key: "Tokyo Sourcing", label: "Tokyo Sourcing" },
  { key: "Air-Freight", label: "Air-Freight" },
  { key: "Customs Cleared", label: "Customs Cleared" },
  { key: "Handed Over", label: "Handed Over to Orders" },
  { key: "Cancelled", label: "Cancelled" },
  { key: "All", label: "All Pre-Orders" },
];
