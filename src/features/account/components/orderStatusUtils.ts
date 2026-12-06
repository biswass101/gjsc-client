import type { BuyerOrder } from "../types";

export function isOrderExpiredByDeadline(order: BuyerOrder): boolean {
  if (order.status === "Expired") return true;
  if (
    order.status === "Pending" &&
    order.paymentMethod !== "COD" &&
    order.paymentStatus !== "Paid" &&
    order.reservationExpiresAt
  ) {
    const deadlineMs = new Date(order.reservationExpiresAt).getTime();
    if (!Number.isNaN(deadlineMs) && deadlineMs <= Date.now()) {
      return true;
    }
  }
  return false;
}

export function isOrderAwaitingPayment(order: BuyerOrder): boolean {
  if (order.status !== "Pending") return false;
  if (order.paymentMethod === "COD") return false;
  if (order.paymentStatus === "Paid") return false;
  if (isOrderExpiredByDeadline(order)) return false;
  return true;
}

export function getCustomerOrderStatusLabel(order: BuyerOrder): string {
  if (isOrderExpiredByDeadline(order)) return "Expired";
  if (isOrderAwaitingPayment(order)) return "Payment pending";
  if (order.status === "Dispatched" || order.status === "In Transit") {
    return order.status === "Dispatched" ? "Shipped" : "In Transit";
  }
  if (order.status === "Pending" && order.paymentMethod === "COD") {
    return "Processing";
  }
  return order.status;
}

export function getCustomerPaymentLabel(order: BuyerOrder): string {
  const gw = order.gatewayStatus?.toUpperCase();
  const ps = order.paymentStatus;
  if (ps === "Paid" || gw === "COMPLETED") return "Paid";
  if (ps === "Refunded" || gw === "REFUNDED") return "Refunded";
  if (ps === "Partially Refunded" || gw === "PARTIALLY_REFUNDED") return "Partially Refunded";
  if (ps === "Cancelled" || gw === "CANCELLED") return "Cancelled";
  if (ps === "Failed" || gw === "FAILED") return "Failed";
  if (order.paymentMethod === "COD") return "Cash on Delivery";
  if (gw === "INITIALIZED" || gw === "PROCESSING") return "Pending";
  return ps || "Unpaid";
}

export function getPaymentDeadlineLabel(order: BuyerOrder): string | null {
  if (!isOrderAwaitingPayment(order) || !order.reservationExpiresAt) return null;
  const remainingMs = new Date(order.reservationExpiresAt).getTime() - Date.now();
  if (Number.isNaN(remainingMs) || remainingMs <= 0) return null;
  const mins = Math.max(1, Math.ceil(remainingMs / 60000));
  return `Pay within ${mins} min`;
}
