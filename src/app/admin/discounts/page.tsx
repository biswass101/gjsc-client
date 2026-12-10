"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAdmin, type AdminDiscount } from "@/context/admin-context";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DiscountHeader,
  DiscountAnalytics,
  DiscountPresets,
  DiscountTable,
  CreateDiscountModal,
  useDiscountForm,
} from "@/features/admin-discounts";

export default function AdminDiscountsPage() {
  const { discounts, addDiscount, updateDiscount, toggleDiscount, deleteDiscount } = useAdmin();
  const [pendingDelete, setPendingDelete] = useState<AdminDiscount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    isOpen,
    setIsOpen,
    editingId,
    code,
    setCode,
    type,
    setType,
    value,
    setValue,
    minSpend,
    setMinSpend,
    usageLimit,
    setUsageLimit,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    description,
    setDescription,
    maxDiscount,
    setMaxDiscount,
    status,
    setStatus,
    isPublic,
    setIsPublic,
    copiedId,
    handleCopy,
    handleSave,
    applyTemplate,
    openCreateModal,
    openEditModal,
  } = useDiscountForm(addDiscount, updateDiscount);

  const activeDiscounts = useMemo(
    () => discounts.filter((d) => d.status === "active"),
    [discounts],
  );

  const totalRedemptions = useMemo(
    () => discounts.reduce((sum, d) => sum + d.usageCount, 0),
    [discounts],
  );

  const handleToggle = async (id: string, discountCode: string) => {
    try {
      await toggleDiscount(id);
      toast.info(`Updated status of ${discountCode}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update coupon status.");
    }
  };

  const handleDelete = (id: string) => {
    setPendingDelete(discounts.find((discount) => discount.id === id) || null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteDiscount(pendingDelete.id);
      toast.success(`Deleted coupon ${pendingDelete.code}.`);
      setPendingDelete(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete coupon.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <DiscountHeader activeCount={activeDiscounts.length} onOpenCreate={openCreateModal} />

      <DiscountAnalytics
        totalDiscounts={discounts.length}
        activeCount={activeDiscounts.length}
        totalRedemptions={totalRedemptions}
        topDiscount={discounts[0]}
      />

      <DiscountPresets onApplyTemplate={applyTemplate} />

      <DiscountTable
        discounts={discounts}
        copiedId={copiedId}
        onCopy={handleCopy}
        onEdit={openEditModal}
        onToggleStatus={handleToggle}
        onDelete={handleDelete}
      />

      <CreateDiscountModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        editing={Boolean(editingId)}
        code={code}
        onCodeChange={setCode}
        type={type}
        onTypeChange={setType}
        value={value}
        onValueChange={setValue}
        minSpend={minSpend}
        onMinSpendChange={setMinSpend}
        usageLimit={usageLimit}
        onUsageLimitChange={setUsageLimit}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        description={description}
        onDescriptionChange={setDescription}
        maxDiscount={maxDiscount}
        onMaxDiscountChange={setMaxDiscount}
        status={status}
        onStatusChange={setStatus}
        isPublic={isPublic}
        onIsPublicChange={setIsPublic}
        onSubmit={handleSave}
      />

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete coupon {pendingDelete?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the coupon from the offers storefront and prevents it from
              being used at checkout. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Keep Coupon</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
            >
              {isDeleting ? "Deleting…" : "Delete Coupon"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
