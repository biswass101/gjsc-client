"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { useAdmin } from "@/context/admin-context";
import type { AdminOrder, PreOrderPipelineStatus } from "@/types";
import {
  useCustomerPreOrdersFilter,
  PreOrdersHeader,
  PreOrdersKpiCards,
  PreOrdersFiltersBar,
  CustomerPreOrdersTable,
  CustomerPreOrderDetailModal,
} from "@/features/admin-pre-orders";

export default function AdminPreOrdersPage() {
  const {
    customerPreOrders,
    customerPreOrderMetrics,
    isLoadingCustomerPreOrders,
    refreshCustomerPreOrders,
    updateCustomerPreOrderStatus,
    updateOrderPayment,
    addOrderNote,
    deleteOrder,
  } = useAdmin();

  const filterState = useCustomerPreOrdersFilter(
    customerPreOrders,
    customerPreOrderMetrics,
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const selectedOrder = selectedOrderId
    ? customerPreOrders.find((o) => o.id === selectedOrderId) || null
    : null;

  const handleUpdateStage = useCallback(
    async (order: AdminOrder, nextStage: PreOrderPipelineStatus, note?: string) => {
      try {
        setUpdatingId(order.id);
        const result = await updateCustomerPreOrderStatus(order.id, nextStage, note);
        if (result?.handedOverToOrders) {
          toast.success(`Pre-Order #${order.id} marked Ready for Delivery`, {
            description:
              "Order has been automatically handed over to Orders & Shipments for courier dispatch.",
          });
        } else {
          toast.success(`Pre-Order #${order.id} updated to "${nextStage}"`);
        }
      } catch (err: any) {
        toast.error(err?.message || "Failed to update pre-order stage");
      } finally {
        setUpdatingId(null);
      }
    },
    [updateCustomerPreOrderStatus],
  );

  const handleTogglePayment = useCallback(
    (order: AdminOrder) => {
      const next = order.paymentStatus === "Paid" ? "Pending" : "Paid";
      updateOrderPayment(order.id, next);
      toast.success(`Payment status for #${order.id} set to ${next}`);
    },
    [updateOrderPayment],
  );

  const handleSaveNote = useCallback(
    (orderId: string, note: string) => {
      addOrderNote(orderId, note);
      toast.success("Note saved");
    },
    [addOrderNote],
  );

  const handleDeleteOrder = useCallback(
    (orderId: string) => {
      deleteOrder(orderId);
      toast.success(`Deleted pre-order #${orderId}`);
    },
    [deleteOrder],
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <PreOrdersHeader
        onRefresh={() => void refreshCustomerPreOrders()}
        onExportCsv={filterState.exportCsv}
        isRefreshing={Boolean(isLoadingCustomerPreOrders)}
      />

      <PreOrdersKpiCards metrics={filterState.metrics} />

      <PreOrdersFiltersBar
        stageFilter={filterState.stageFilter}
        onStageFilterChange={filterState.setStageFilter}
        paymentFilter={filterState.paymentFilter}
        onPaymentFilterChange={filterState.setPaymentFilter}
        searchQuery={filterState.searchQuery}
        onSearchQueryChange={filterState.setSearchQuery}
        stageCounts={filterState.stageCounts}
      />

      <CustomerPreOrdersTable
        preOrders={filterState.filteredPreOrders}
        isLoading={Boolean(isLoadingCustomerPreOrders)}
        updatingId={updatingId}
        onUpdateStage={handleUpdateStage}
        onOpenDetails={(order) => setSelectedOrderId(order.id)}
      />

      <CustomerPreOrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        updatingId={updatingId}
        onUpdateStage={handleUpdateStage}
        onTogglePayment={handleTogglePayment}
        onSaveNote={handleSaveNote}
        onDeleteOrder={handleDeleteOrder}
      />
    </div>
  );
}
