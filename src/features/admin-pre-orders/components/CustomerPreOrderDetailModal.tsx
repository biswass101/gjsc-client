"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Package,
  Phone,
  Plane,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBDT } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { AdminOrder, PreOrderPipelineStatus } from "@/types";
import { PRE_ORDER_STAGE_OPTIONS, PRE_ORDER_STAGE_STYLES } from "../constants";

interface CustomerPreOrderDetailModalProps {
  order: AdminOrder | null;
  onClose: () => void;
  updatingId: string | null;
  onUpdateStage: (
    order: AdminOrder,
    nextStage: PreOrderPipelineStatus,
    note?: string,
  ) => Promise<void>;
  onTogglePayment: (order: AdminOrder) => void;
  onSaveNote: (orderId: string, note: string) => void;
  onDeleteOrder: (orderId: string) => void;
}

export function CustomerPreOrderDetailModal({
  order,
  onClose,
  updatingId,
  onUpdateStage,
  onTogglePayment,
  onSaveNote,
  onDeleteOrder,
}: CustomerPreOrderDetailModalProps) {
  const [selectedStage, setSelectedStage] = useState<PreOrderPipelineStatus>("Pre-Order Placed");
  const [stageNote, setStageNote] = useState("");
  const [warehouseNote, setWarehouseNote] = useState("");

  useEffect(() => {
    if (order) {
      setSelectedStage(order.preOrderStatus || "Pre-Order Placed");
      setStageNote("");
      setWarehouseNote(order.notes || "");
    }
  }, [order]);

  if (!order) return null;

  const isHandedOver = Boolean(order.preOrderHandedOverAt);
  const isUpdating = updatingId === order.id;

  const handleApplyStage = async () => {
    await onUpdateStage(order, selectedStage, stageNote.trim() || undefined);
    setStageNote("");
  };

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b border-border/60 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DialogTitle className="font-display text-xl flex items-center gap-2 flex-wrap">
              <Plane className="h-5 w-5 text-primary" />
              Pre-Order #{order.id}
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold",
                  PRE_ORDER_STAGE_STYLES[order.preOrderStatus || "Pre-Order Placed"],
                )}
              >
                {order.preOrderStatus || "Pre-Order Placed"}
              </span>
            </DialogTitle>

            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline" className="rounded-full text-xs h-7 px-3">
                <Link href={`/track?orderId=${encodeURIComponent(order.id)}`} target="_blank">
                  Customer Track View
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
          <DialogDescription className="text-xs">
            Placed on {order.dateFormatted || order.date} •{" "}
            {isHandedOver
              ? `Arrived & handed over to Normal Orders (${order.fulfillmentStatus})`
              : "Active in Tokyo -> Dhaka Pre-Order Pipeline"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2 text-xs">
          {/* Store Arrival & Handoff Controller OR Post-Handoff Banner */}
          {isHandedOver ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Arrived at Store & Transferred to Orders & Shipments
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Current courier fulfillment status:{" "}
                  <strong className="text-foreground">{order.fulfillmentStatus}</strong>
                  {order.courier !== "None" ? ` via ${order.courier}` : ""}. Continue local
                  dispatch updates from the Orders console.
                </p>
              </div>
              <Button asChild size="sm" className="rounded-full text-xs shrink-0">
                <Link href="/admin/orders">
                  Open Normal Orders
                  <ExternalLink className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">Update Pre-Order Transit Stage</p>
                  <p className="text-[11px] text-muted-foreground">
                    Setting stage to <strong>Ready for Delivery</strong> automatically moves this
                    order to Normal Orders so courier dispatch can proceed.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={isUpdating || order.preOrderStatus === "Cancelled"}
                  onClick={() =>
                    void onUpdateStage(
                      order,
                      "Ready for Delivery",
                      "Products physically arrived at Dhaka store.",
                    )
                  }
                  className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5 shrink-0 cursor-pointer"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Mark Arrived & Hand Over to Orders
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <select
                  aria-label="Pre-order stage"
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value as PreOrderPipelineStatus)}
                  className="sm:col-span-5 h-9 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground"
                >
                  {PRE_ORDER_STAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <Input
                  value={stageNote}
                  onChange={(e) => setStageNote(e.target.value)}
                  placeholder="Optional customer tracking milestone note..."
                  className="sm:col-span-5 h-9 rounded-lg text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={isUpdating}
                  onClick={() => void handleApplyStage()}
                  className="sm:col-span-2 h-9 rounded-lg text-xs cursor-pointer"
                >
                  {isUpdating ? "Saving..." : "Update"}
                </Button>
              </div>
            </div>
          )}

          {/* Customer & Payment Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3.5 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Customer & Delivery Destination
              </p>
              <p className="font-semibold text-foreground text-sm">{order.customerName}</p>
              <p className="text-muted-foreground flex items-center gap-1.5">
                <Phone className="h-3 w-3 text-primary" />
                {order.customerPhone} · {order.customerEmail}
              </p>
              <p className="text-muted-foreground flex items-start gap-1.5">
                <MapPin className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                <span>
                  {order.address}, {order.area ? `${order.area}, ` : ""}
                  {order.city}, {order.division}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3.5 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Payment Verification
              </p>
              <div className="flex items-center justify-between">
                <span>
                  Method: <strong className="text-foreground">{order.paymentMethod}</strong>
                  {order.trxId ? ` (Trx: ${order.trxId})` : ""}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10.5px] font-bold",
                    order.paymentStatus === "Paid"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                  )}
                >
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-display text-base font-bold text-primary">
                  Total: {formatBDT(order.total)}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onTogglePayment(order)}
                  className="h-7 rounded-full text-[11px] cursor-pointer"
                >
                  Mark as {order.paymentStatus === "Paid" ? "Pending" : "Paid"}
                </Button>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="rounded-xl border border-border/70 bg-secondary/10 p-3.5 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Reserved Pre-Order Formulations
            </p>
            {order.items.map((item, idx) => (
              <div
                key={`${item.slug}-${idx}`}
                className="flex items-center justify-between gap-3 py-1.5 border-b last:border-b-0 border-border/40"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-9 rounded border border-border/60 bg-cream overflow-hidden shrink-0 grid place-items-center">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.brand} · {item.size} × {item.qty}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-foreground">
                  {formatBDT(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          {/* Timeline */}
          {order.timeline && order.timeline.length > 0 && (
            <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Pre-Order & Delivery Milestone Timeline
              </p>
              <div className="space-y-2 border-l-2 border-primary/30 pl-3">
                {[...order.timeline].reverse().map((ev, i) => (
                  <div key={ev.id || i} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{ev.title}</span>
                      <span className="text-[10px] text-muted-foreground">{ev.time}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{ev.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Sourcing & Warehouse Notes</Label>
            <div className="flex gap-2">
              <Input
                value={warehouseNote}
                onChange={(e) => setWarehouseNote(e.target.value)}
                placeholder="Internal sourcing batch note or customer instruction..."
                className="h-8 rounded-md text-xs flex-1"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onSaveNote(order.id, warehouseNote)}
                className="h-8 rounded-md text-xs cursor-pointer"
              >
                Save Note
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-3 border-t border-border/60 flex flex-row justify-between sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onDeleteOrder(order.id);
              onClose();
            }}
            className="text-rose hover:text-rose hover:bg-rose/10 rounded-full text-xs gap-1 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Pre-Order
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="rounded-full text-xs cursor-pointer">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

