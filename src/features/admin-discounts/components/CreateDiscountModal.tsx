"use client";

import { Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { AdminDiscount } from "@/context/admin-context";

export interface CreateDiscountModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editing: boolean;
  code: string;
  onCodeChange: (val: string) => void;
  type: AdminDiscount["type"];
  onTypeChange: (val: AdminDiscount["type"]) => void;
  value: string;
  onValueChange: (val: string) => void;
  minSpend: string;
  onMinSpendChange: (val: string) => void;
  usageLimit: string;
  onUsageLimitChange: (val: string) => void;
  startDate: string;
  onStartDateChange: (val: string) => void;
  endDate: string;
  onEndDateChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  maxDiscount: string;
  onMaxDiscountChange: (val: string) => void;
  status: AdminDiscount["status"];
  onStatusChange: (val: AdminDiscount["status"]) => void;
  isPublic: boolean;
  onIsPublicChange: (val: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateDiscountModal({
  isOpen,
  onOpenChange,
  editing,
  code,
  onCodeChange,
  type,
  onTypeChange,
  value,
  onValueChange,
  minSpend,
  onMinSpendChange,
  usageLimit,
  onUsageLimitChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  description,
  onDescriptionChange,
  maxDiscount,
  onMaxDiscountChange,
  status,
  onStatusChange,
  isPublic,
  onIsPublicChange,
  onSubmit,
}: CreateDiscountModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl">
            <Tag className="h-5 w-5 text-primary" />
            {editing ? "Edit Promotional Coupon" : "Create Promotional Coupon"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Configure code name, percentage or fixed value, and redemption limits.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2 text-xs">
          <div>
            <Label className="text-xs font-semibold">Coupon Code *</Label>
            <Input
              required
              value={code}
              onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
              placeholder="e.g. SAKURA20"
              className="mt-1 h-9 rounded-full text-xs font-mono font-bold tracking-wider uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Discount Type</Label>
              <select
                value={type}
                onChange={(e) => onTypeChange(e.target.value as AdminDiscount["type"])}
                className="mt-1 h-9 w-full rounded-full border border-input bg-background px-3 text-xs"
              >
                <option value="percentage">Percentage Off (%)</option>
                <option value="fixed">Fixed Amount (৳)</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>

            <div>
              <Label className="text-xs font-semibold">
                {type === "percentage" ? "Percentage (%)" : "Value (৳)"}
              </Label>
              <Input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={value}
                onChange={(e) => onValueChange(e.target.value)}
                className="mt-1 h-9 rounded-full text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Min Spend Threshold (৳)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={minSpend}
                onChange={(e) => onMinSpendChange(e.target.value)}
                className="mt-1 h-9 rounded-full text-xs"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Usage Limit (Redemptions)</Label>
              <Input
                type="number"
                min="1"
                value={usageLimit}
                onChange={(e) => onUsageLimitChange(e.target.value)}
                className="mt-1 h-9 rounded-full text-xs"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Description</Label>
            <Input
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              maxLength={255}
              className="mt-1 h-9 rounded-full text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Starts On</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                className="mt-1 h-9 rounded-full text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Expires On</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                className="mt-1 h-9 rounded-full text-xs"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Maximum Discount (optional, ৳)</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={maxDiscount}
              onChange={(e) => onMaxDiscountChange(e.target.value)}
              className="mt-1 h-9 rounded-full text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 p-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Public on Offers</Label>
              <p className="text-[11px] text-muted-foreground">
                Private codes remain usable at checkout but are not listed publicly.
              </p>
            </div>
            <Switch checked={isPublic} onCheckedChange={onIsPublicChange} />
          </div>

          <div>
            <Label className="text-xs font-semibold">Coupon Status</Label>
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as AdminDiscount["status"])}
              className="mt-1 h-9 w-full rounded-full border border-input bg-background px-3 text-xs"
            >
              <option value="active">Active</option>
              <option value="scheduled">Scheduled</option>
              <option value="expired">Paused / Expired</option>
            </select>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-full text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="rounded-full text-xs px-5 cursor-pointer">
              {editing ? "Save Changes" : "Save Coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
