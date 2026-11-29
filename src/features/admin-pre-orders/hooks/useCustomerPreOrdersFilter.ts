import { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import type { AdminCustomerPreOrderMetrics, AdminOrder, AdminPreOrderProductDemand } from "@/types";
import type { PreOrderPaymentFilter, PreOrderStageFilter } from "../types";

function computeFallbackMetrics(preOrders: AdminOrder[]): AdminCustomerPreOrderMetrics {
  const demandMap = new Map<string, AdminPreOrderProductDemand>();

  let totalPreOrders = 0;
  let activePreOrdersCount = 0;
  let sourcingCount = 0;
  let airFreightCount = 0;
  let customsClearedCount = 0;
  let handedOverCount = 0;
  let deliveredCount = 0;
  let cancelledCount = 0;
  let totalBookedRevenue = 0;
  let activePipelineRevenue = 0;
  let paidPreOrderRevenue = 0;
  let codPendingRevenue = 0;
  let totalUnitsReserved = 0;
  let activeUnitsAwaitingArrival = 0;

  for (const order of preOrders) {
    const isCancelled = order.preOrderStatus === "Cancelled" || order.fulfillmentStatus === "Cancelled";
    const isHandedOver = Boolean(order.preOrderHandedOverAt);
    const qty = order.items.reduce((s, item) => s + Number(item.qty || 1), 0);

    if (isCancelled) {
      cancelledCount += 1;
    } else {
      totalPreOrders += 1;
      totalBookedRevenue += order.total;
      totalUnitsReserved += qty;

      if (order.paymentStatus === "Paid") {
        paidPreOrderRevenue += order.total;
      } else if (!isHandedOver) {
        codPendingRevenue += order.total;
      }

      if (isHandedOver) {
        handedOverCount += 1;
        if (order.fulfillmentStatus === "Delivered") {
          deliveredCount += 1;
        }
      } else {
        activePreOrdersCount += 1;
        activePipelineRevenue += order.total;
        activeUnitsAwaitingArrival += qty;

        if (order.preOrderStatus === "Pre-Order Placed" || order.preOrderStatus === "Tokyo Sourcing") {
          sourcingCount += 1;
        }
        if (order.preOrderStatus === "Air-Freight") airFreightCount += 1;
        if (order.preOrderStatus === "Customs Cleared") customsClearedCount += 1;
      }

      for (const item of order.items) {
        const key = item.slug || item.name;
        const existing = demandMap.get(key) ?? {
          slug: item.slug,
          name: item.name,
          brand: item.brand,
          image: item.image,
          activeQty: 0,
          totalQty: 0,
          orderCount: 0,
          revenue: 0,
        };
        existing.totalQty += item.qty;
        existing.orderCount += 1;
        existing.revenue += item.price * item.qty;
        if (!isHandedOver) {
          existing.activeQty += item.qty;
        }
        demandMap.set(key, existing);
      }
    }
  }

  return {
    totalPreOrders,
    activePreOrdersCount,
    sourcingCount,
    airFreightCount,
    customsClearedCount,
    handedOverCount,
    deliveredCount,
    cancelledCount,
    totalBookedRevenue,
    activePipelineRevenue,
    paidPreOrderRevenue,
    codPendingRevenue,
    totalUnitsReserved,
    activeUnitsAwaitingArrival,
    productBreakdown: Array.from(demandMap.values()).sort(
      (a, b) => b.activeQty - a.activeQty || b.totalQty - a.totalQty,
    ),
  };
}

export function useCustomerPreOrdersFilter(
  preOrders: AdminOrder[],
  serverMetrics: AdminCustomerPreOrderMetrics | null,
) {
  const [stageFilter, setStageFilter] = useState<PreOrderStageFilter>("Active");
  const [paymentFilter, setPaymentFilter] = useState<PreOrderPaymentFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const metrics = useMemo(
    () => serverMetrics ?? computeFallbackMetrics(preOrders),
    [serverMetrics, preOrders],
  );

  const stageCounts = useMemo(() => {
    const counts: Record<PreOrderStageFilter, number> = {
      Active: 0,
      All: preOrders.length,
      "Pre-Order Placed": 0,
      "Tokyo Sourcing": 0,
      "Air-Freight": 0,
      "Customs Cleared": 0,
      "Handed Over": 0,
      Cancelled: 0,
    };

    for (const o of preOrders) {
      const isCancelled = o.preOrderStatus === "Cancelled" || o.fulfillmentStatus === "Cancelled";
      const isHanded = Boolean(o.preOrderHandedOverAt);
      if (isCancelled) {
        counts.Cancelled += 1;
      } else if (isHanded) {
        counts["Handed Over"] += 1;
      } else {
        counts.Active += 1;
        const stage = o.preOrderStatus || "Pre-Order Placed";
        if (stage in counts) {
          counts[stage as PreOrderStageFilter] += 1;
        }
      }
    }

    return counts;
  }, [preOrders]);

  const filteredPreOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return preOrders.filter((o) => {
      const isCancelled = o.preOrderStatus === "Cancelled" || o.fulfillmentStatus === "Cancelled";
      const isHanded = Boolean(o.preOrderHandedOverAt);

      if (stageFilter === "Active" && (isCancelled || isHanded)) return false;
      if (stageFilter === "Handed Over" && !isHanded) return false;
      if (stageFilter === "Cancelled" && !isCancelled) return false;
      if (
        stageFilter !== "All" &&
        stageFilter !== "Active" &&
        stageFilter !== "Handed Over" &&
        stageFilter !== "Cancelled"
      ) {
        if (isCancelled || isHanded) return false;
        if ((o.preOrderStatus || "Pre-Order Placed") !== stageFilter) return false;
      }

      if (paymentFilter !== "All" && o.paymentStatus !== paymentFilter) return false;

      if (q) {
        const matchOrder =
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q) ||
          o.items.some(
            (it) =>
              it.name.toLowerCase().includes(q) ||
              it.brand.toLowerCase().includes(q) ||
              it.slug.toLowerCase().includes(q),
          );
        if (!matchOrder) return false;
      }

      return true;
    });
  }, [preOrders, stageFilter, paymentFilter, searchQuery]);

  const exportCsv = useCallback(() => {
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const header = [
      "Order ID",
      "Customer",
      "Phone",
      "City",
      "Items",
      "Total Units",
      "Total BDT",
      "Payment Method",
      "Payment Status",
      "Pre-Order Stage",
      "Handed Over to Orders",
      "Fulfillment Status",
      "Created At",
    ];
    const rows = filteredPreOrders.map((o) => [
      o.id,
      o.customerName,
      o.customerPhone,
      o.city,
      o.items.map((i) => `${i.name} x${i.qty}`).join(" | "),
      o.items.reduce((s, i) => s + i.qty, 0),
      o.total,
      o.paymentMethod,
      o.paymentStatus,
      o.preOrderStatus || "Pre-Order Placed",
      o.preOrderHandedOverAt ? "Yes" : "No",
      o.fulfillmentStatus,
      o.dateFormatted || o.date,
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customer_pre_orders_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Customer Pre-Orders CSV exported");
  }, [filteredPreOrders]);

  return {
    stageFilter,
    setStageFilter,
    paymentFilter,
    setPaymentFilter,
    searchQuery,
    setSearchQuery,
    metrics,
    stageCounts,
    filteredPreOrders,
    exportCsv,
  };
}
