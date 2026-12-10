"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { AdminDiscount } from "@/context/admin-context";
import type { DiscountTemplate } from "../types";

export function useDiscountForm(
  addDiscount: (d: Omit<AdminDiscount, "id" | "usageCount">) => Promise<AdminDiscount>,
  updateDiscount: (id: string, updates: Partial<AdminDiscount>) => Promise<void>,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [type, setType] = useState<AdminDiscount["type"]>("percentage");
  const [value, setValue] = useState("10");
  const [minSpend, setMinSpend] = useState("2000");
  const [usageLimit, setUsageLimit] = useState("500");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [status, setStatus] = useState<AdminDiscount["status"]>("active");
  const [isPublic, setIsPublic] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (coupon: AdminDiscount) => {
    navigator.clipboard.writeText(coupon.code);
    setCopiedId(coupon.id);
    toast.success(`Copied code ${coupon.code} to clipboard!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }

    const data = {
      code: code.trim().toUpperCase(),
      type,
      value: parseFloat(value) || 10,
      minSpend: parseFloat(minSpend) || 0,
      usageLimit: parseInt(usageLimit, 10) || 100,
      status,
      startDate,
      endDate,
      description,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      isPublic,
    };

    try {
      if (editingId) {
        await updateDiscount(editingId, data);
        toast.success(`Coupon code "${data.code}" updated.`);
      } else {
        await addDiscount(data);
        toast.success(`Coupon code "${data.code}" created and active! 🌸`);
      }
      setIsOpen(false);
      setEditingId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save coupon.");
    }
  };

  const applyTemplate = (tmpl: DiscountTemplate) => {
    setCode(tmpl.code);
    setType(tmpl.type);
    setValue(tmpl.val);
    setMinSpend(tmpl.min);
    setUsageLimit(tmpl.limit);
    setEditingId(null);
    setIsOpen(true);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setCode("");
    setType("percentage");
    setValue("10");
    setMinSpend("2000");
    setUsageLimit("500");
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate("");
    setDescription("");
    setMaxDiscount("");
    setStatus("active");
    setIsPublic(true);
    setIsOpen(true);
  };

  const openEditModal = (discount: AdminDiscount) => {
    setEditingId(discount.id);
    setCode(discount.code);
    setType(discount.type);
    setValue(String(discount.value));
    setMinSpend(String(discount.minSpend));
    setUsageLimit(String(discount.usageLimit));
    setStartDate(discount.startDate);
    setEndDate(discount.endDate);
    setDescription(discount.description || "");
    setMaxDiscount(discount.maxDiscount == null ? "" : String(discount.maxDiscount));
    setStatus(discount.status);
    setIsPublic(discount.isPublic !== false);
    setIsOpen(true);
  };

  return {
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
  };
}
