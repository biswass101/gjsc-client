"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useShop } from "@/context";
import { useAdmin } from "@/context/admin-context";
import type { DeliveryZone, PaymentMethod, OrderConfirmationData } from "../types";
import { VALID_COUPONS } from "../data/checkoutConstants";
import { customerApi, ordersApi, paymentApi, tokenStorage } from "@/lib/api";
import type { CouponValidationResult } from "@/lib/api/orders";
import {
  clearPendingBkashOrder,
  loadPendingBkashOrder,
  savePendingBkashOrder,
  type PendingBkashOrder,
} from "../utils/pendingBkashCheckout";

export function useCheckoutForm() {
  const { lines, subtotal, clearCart, user } = useShop();
  const { settings, refreshSettings } = useAdmin();
  const refreshSettingsRef = useRef(refreshSettings);

  useEffect(() => {
    refreshSettingsRef.current = refreshSettings;
  }, [refreshSettings]);

  // Sync settings when explicit admin update events are fired across tabs/windows
  useEffect(() => {
    const handleSync = () => {
      refreshSettingsRef.current?.();
    };

    window.addEventListener("gjsc_settings_synced", handleSync);
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "gjsc_settings_timestamp" || e.key === "gjsc_admin_storage") {
        handleSync();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("gjsc_settings_synced", handleSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Contact info
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [altPhone, setAltPhone] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");

  // Shipping destination
  const [zone, setZone] = useState<DeliveryZone>("dhaka_metro");
  const [division, setDivision] = useState("Dhaka");
  const [cityDistrict, setCityDistrict] = useState("Dhaka");
  const [area, setArea] = useState("");
  const [streetAddress, setStreetAddress] = useState(user?.address ?? "");
  const [deliveryNote, setDeliveryNote] = useState("");

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.name || "");
    setEmail((prev) => prev || user.email || "");
    setPhone((prev) => prev || user.phone || "");
    if (user.address) {
      setStreetAddress((prev) => prev || user.address || "");
    }

    if (tokenStorage.get()) {
      customerApi
        .getAddresses()
        .then((addrs) => {
          if (!Array.isArray(addrs) || addrs.length === 0) return;
          const def = addrs.find((a) => a.isDefault) || addrs[0];
          if (!def) return;
          setFullName((prev) => prev || def.name || "");
          if (def.phone && def.phone !== "Not provided") {
            setPhone((prev) => prev || def.phone);
          }
          setDivision((prev) => def.division || prev);
          setCityDistrict((prev) => def.city || prev);
          setArea((prev) => prev || def.area || "");
          setStreetAddress((prev) => prev || def.street || "");
          if (def.deliveryZone) setZone(def.deliveryZone);
        })
        .catch(() => {
          /* non-fatal */
        });
    }
  }, [user]);

  // Payment states
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [bkashPhone, setBkashPhone] = useState("");
  const [bkashTrxId, setBkashTrxId] = useState("");
  const [nagadPhone, setNagadPhone] = useState("");
  const [nagadTrxId, setNagadTrxId] = useState("");

  // Card & Online Banking states
  const [cardholderName, setCardholderName] = useState(user?.name ?? "");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardPaymentType, setCardPaymentType] = useState<"card" | "netbanking">("card");
  const [selectedBank, setSelectedBank] = useState("city_touch");

  // Keep payment method aligned with admin toggles
  useEffect(() => {
    const isCodValid = settings.codEnabled;
    const isBkashValid = settings.bkashEnabled;
    const isNagadValid = settings.nagadEnabled;
    const isCardValid = settings.cardEnabled;

    if (payment === "cod" && !isCodValid) {
      if (isBkashValid) setPayment("bkash");
      else if (isNagadValid) setPayment("nagad");
      else if (isCardValid) setPayment("card");
    } else if (payment === "bkash" && !isBkashValid) {
      if (isCodValid) setPayment("cod");
      else if (isNagadValid) setPayment("nagad");
      else if (isCardValid) setPayment("card");
    } else if (payment === "nagad" && !isNagadValid) {
      if (isCodValid) setPayment("cod");
      else if (isBkashValid) setPayment("bkash");
      else if (isCardValid) setPayment("card");
    } else if (payment === "card" && !isCardValid) {
      if (isCodValid) setPayment("cod");
      else if (isBkashValid) setPayment("bkash");
      else if (isNagadValid) setPayment("nagad");
    }
  }, [settings.codEnabled, settings.bkashEnabled, settings.nagadEnabled, settings.cardEnabled, payment]);

  // Add-ons & Promo
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRetryingBkash, setIsRetryingBkash] = useState(false);
  const [pendingBkashOrder, setPendingBkashOrder] = useState<PendingBkashOrder | null>(null);
  const [orderSummaryData, setOrderSummaryData] = useState<OrderConfirmationData | null>(null);
  const [appliedCouponData, setAppliedCouponData] = useState<CouponValidationResult | null>(null);

  // Restore draft checkout details & unpaid pending bKash order when returning from gateway cancel/failure
  useEffect(() => {
    const saved = loadPendingBkashOrder();
    if (!saved) return;
    setPendingBkashOrder(saved);
    const d = saved.formDraft;
    if (!d) return;
    if (d.fullName) setFullName((prev) => prev || d.fullName);
    if (d.phone) setPhone((prev) => prev || d.phone);
    if (d.altPhone) setAltPhone((prev) => prev || d.altPhone);
    if (d.email) setEmail((prev) => prev || d.email);
    if (d.zone) setZone(d.zone);
    if (d.division) setDivision(d.division);
    if (d.cityDistrict) setCityDistrict(d.cityDistrict);
    if (d.area) setArea((prev) => prev || d.area);
    if (d.streetAddress) setStreetAddress((prev) => prev || d.streetAddress);
    if (d.deliveryNote) setDeliveryNote((prev) => prev || d.deliveryNote);
    if (d.giftWrap) setGiftWrap(true);
    if (d.giftMessage) setGiftMessage((prev) => prev || d.giftMessage);
    if (d.appliedCoupon) setAppliedCoupon((prev) => prev || d.appliedCoupon);
    setPayment("bkash");
  }, []);

  // Dynamic Shipping Calculation based on admin settings
  const baseShippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (appliedCoupon === "FREESHIP" || appliedCouponData?.type === "free_shipping") return 0;
    const freeMin = typeof settings.freeShippingMin === "number" ? settings.freeShippingMin : 5000;
    if (subtotal >= freeMin) return 0;

    const rateDhaka = typeof settings.insideDhakaRate === "number" ? settings.insideDhakaRate : 60;
    const rateOutside = typeof settings.outsideDhakaRate === "number" ? settings.outsideDhakaRate : 120;
    const rateExpress = typeof settings.expressDeliveryRate === "number" ? settings.expressDeliveryRate : 150;

    switch (zone) {
      case "dhaka_metro":
        return rateDhaka;
      case "dhaka_suburbs":
        return Math.min(rateOutside, rateDhaka + 40);
      case "outside_dhaka":
        return rateOutside;
      default:
        return rateDhaka;
    }
  }, [subtotal, zone, appliedCoupon, appliedCouponData, settings.freeShippingMin, settings.insideDhakaRate, settings.outsideDhakaRate, settings.expressDeliveryRate]);

  // Coupon Discount Calculation (Dynamic from DB validation result with fallback to presets)
  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCouponData && appliedCouponData.code.toUpperCase() === appliedCoupon.toUpperCase()) {
      if (typeof appliedCouponData.discountAmount === "number" && appliedCouponData.discountAmount >= 0) {
        return Math.min(appliedCouponData.discountAmount, subtotal);
      }
      if (appliedCouponData.type === "percentage") {
        return Math.round((subtotal * appliedCouponData.value) / 100);
      }
      if (appliedCouponData.type === "fixed") {
        return Math.min(appliedCouponData.value, subtotal);
      }
      return 0;
    }

    const rule = VALID_COUPONS[appliedCoupon];
    if (rule) {
      if (rule.type === "percent") {
        return Math.round((subtotal * rule.value) / 100);
      }
      if (rule.type === "fixed") {
        return Math.min(rule.value, subtotal);
      }
    }
    return 0;
  }, [appliedCoupon, appliedCouponData, subtotal]);

  const giftFee = giftWrap ? 150 : 0;
  const grandTotal = Math.max(0, subtotal - couponDiscount + baseShippingFee + giftFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;

    try {
      const cartItems = lines.map((l) => ({
        productId: Number(l.product.id) || undefined,
        slug: l.product.slug,
        price: l.product.price,
        qty: l.qty,
        category: l.product.category,
      }));

      const res = await ordersApi.validateCoupon(clean, subtotal, cartItems);
      if (res?.valid) {
        setAppliedCoupon(res.code);
        setAppliedCouponData(res);
        setCouponInput("");
        toast.success("Coupon code applied successfully!", {
          description: res.message || `${res.code}: ৳${res.discountAmount} off`,
        });
        return;
      }
    } catch (err: any) {
      if (VALID_COUPONS[clean]) {
        const fallbackRule = VALID_COUPONS[clean];
        setAppliedCoupon(clean);
        setAppliedCouponData({
          valid: true,
          code: clean,
          type: fallbackRule?.type === "percent" ? "percentage" : fallbackRule?.type || "percentage",
          value: fallbackRule?.value || 0,
          discountAmount: fallbackRule?.type === "percent" ? Math.round((subtotal * (fallbackRule?.value || 0)) / 100) : (fallbackRule?.value || 0),
          newSubtotal: subtotal,
          message: fallbackRule?.label || clean,
        });
        setCouponInput("");
        toast.success("Coupon code applied successfully!", {
          description: fallbackRule?.label,
        });
        return;
      }
      toast.error("Invalid coupon code", {
        description: err?.message || "Please check your code or try 'TOKYO10'.",
      });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setAppliedCouponData(null);
    toast.info("Coupon removed");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (lines.length === 0) {
      toast.error("Your shopping bag is empty");
      return;
    }

    // Phone validation for BD numbers (11 digits, starts with 01)
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      toast.error("Invalid Bangladeshi mobile number", {
        description: "Please provide a valid 11-digit mobile number (e.g., 017XXXXXXXX).",
      });
      return;
    }

    // Admin Gateway Enforcement & Validations
    if (payment === "cod") {
      if (!settings.codEnabled) {
        toast.error("Cash on Delivery is currently disabled", {
          description: "Please choose bKash, Nagad, or Card payment.",
        });
        return;
      }
      if (settings.codMinAmount && grandTotal < settings.codMinAmount) {
        toast.error(`COD minimum order requirement is ৳${settings.codMinAmount}`);
        return;
      }
      if (settings.codMaxAmount && grandTotal > settings.codMaxAmount) {
        toast.error(`COD maximum order limit is ৳${settings.codMaxAmount}`);
        return;
      }
    }

    if (payment === "bkash") {
      if (!settings.bkashEnabled) {
        toast.error("bKash payment is currently disabled");
        return;
      }
    }

    if (payment === "nagad") {
      if (!settings.nagadEnabled) {
        toast.error("Nagad payment is currently disabled");
        return;
      }
      if (!nagadPhone.trim() || !nagadTrxId.trim()) {
        toast.error("Nagad payment details required", {
          description: "Please provide your Nagad mobile number and the Transaction ID (TrxID).",
        });
        return;
      }
    }

    // Card & NetBanking Validation
    let cardAuthRef = "";
    let cleanLast4 = "";
    let detectedBrand = "Card";

    if (payment === "card") {
      if (!settings.cardEnabled) {
        toast.error("Card / Online Banking is currently disabled");
        return;
      }

      if (cardPaymentType === "card") {
        if (!cardholderName.trim()) {
          toast.error("Cardholder name required", {
            description: "Please enter the full name printed on your payment card.",
          });
          return;
        }
        const strippedNumber = cardNumber.replace(/\s/g, "");
        if (strippedNumber.length < 15 || strippedNumber.length > 19) {
          toast.error("Invalid card number", {
            description: "Please enter a valid 15-16 digit debit or credit card number.",
          });
          return;
        }
        if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
          toast.error("Invalid card expiry", {
            description: "Please enter the expiration date in MM/YY format.",
          });
          return;
        }
        if (cardCvc.trim().length < 3) {
          toast.error("Invalid CVV/CVC code", {
            description: "Please enter the 3 or 4 digit security code on your card.",
          });
          return;
        }

        cleanLast4 = strippedNumber.slice(-4);
        if (strippedNumber.startsWith("4")) detectedBrand = "Visa";
        else if (/^(5[1-5]|2[2-7])/.test(strippedNumber)) detectedBrand = "Mastercard";
        else if (/^3[47]/.test(strippedNumber)) detectedBrand = "American Express";
        else if (/^62/.test(strippedNumber)) detectedBrand = "UnionPay";

        cardAuthRef = `CARD-AUTH-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      } else {
        if (!selectedBank) {
          toast.error("Please select your bank for online payment authorization");
          return;
        }
        cardAuthRef = `NETBANK-${selectedBank.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
      }
    }

    setIsSubmitting(true);

    try {
      const backendPaymentMethod =
        payment === "bkash" ? "bKash" : payment === "nagad" ? "Nagad" : payment === "card" ? "Card" : "COD";

      const backendPayload: any = {
        customerName: fullName.trim() || user?.name || "Valued Customer",
        customerEmail: (email.trim() || user?.email || `${cleanPhone}@gloriousjapan.customer`).toLowerCase(),
        customerPhone: cleanPhone,
        address: streetAddress.trim(),
        area: area.trim() || cityDistrict.trim() || "Central",
        city: cityDistrict.trim() || "Dhaka",
        division: division.trim() || "Dhaka",
        deliveryZone: zone,
        paymentMethod: backendPaymentMethod,
        items: lines.map((l) => ({
          slug: l.product.slug,
          qty: l.qty,
          size: l.size || "Standard",
        })),
      };

      const finalTrxId =
        payment === "bkash"
          ? bkashTrxId.trim()
          : payment === "nagad"
            ? nagadTrxId.trim()
            : payment === "card"
              ? cardAuthRef
              : "";

      if (finalTrxId) backendPayload.trxId = finalTrxId;
      if (appliedCoupon) backendPayload.couponCode = appliedCoupon;

      const cardPaymentNote =
        payment === "card"
          ? cardPaymentType === "card"
            ? `[Paid via ${detectedBrand} •••• ${cleanLast4} - Ref: ${cardAuthRef} - Gateway: ${settings.cardGateway || "SSLCommerz"}]`
            : `[Paid via NetBanking (${selectedBank}) - Ref: ${cardAuthRef} - Gateway: ${settings.cardGateway || "SSLCommerz"}]`
          : "";

      const combinedNotes = [
        deliveryNote,
        giftWrap ? `Gift Wrap Requested${giftMessage ? ": " + giftMessage : ""}` : "",
        cardPaymentNote,
      ]
        .filter(Boolean)
        .join(" | ");

      if (combinedNotes) backendPayload.notes = combinedNotes;

      const res = await ordersApi.createOrder(backendPayload);
      const splitList = Array.isArray(res?.splitOrders) ? res.splitOrders : [];
      const isSplitOrder = Boolean(res?.isSplitOrder && splitList.length > 1);

      // Clear cart immediately after order creation (cart must be empty while order awaits payment)
      clearCart();

      // If single-order bKash checkout without manual TrxID, initiate live gateway redirect
      if (payment === "bkash" && !bkashTrxId.trim() && !isSplitOrder) {
        try {
          toast.loading("Connecting to bKash Secure Gateway...", { id: "bkash-gw" });
          const session = await paymentApi.initiateBkash(res.id, res.paymentAccessToken);
          if (session?.bkashURL) {
            savePendingBkashOrder({
              orderId: res.id,
              orderNumber: res.orderNumber,
              paymentAccessToken: res.paymentAccessToken,
              total: Number(res.total || grandTotal),
              createdAt: Date.now(),
              formDraft: {
                fullName,
                phone,
                altPhone,
                email,
                zone,
                division,
                cityDistrict,
                area,
                streetAddress,
                deliveryNote,
                giftWrap,
                giftMessage,
                appliedCoupon,
              },
            });
            window.location.href = session.bkashURL;
            return;
          }
        } catch (gwErr: any) {
          toast.dismiss("bkash-gw");
          savePendingBkashOrder({
            orderId: res.id,
            orderNumber: res.orderNumber,
            paymentAccessToken: res.paymentAccessToken,
            total: Number(res.total || grandTotal),
            createdAt: Date.now(),
          });
          toast.error("Order created, but bKash initiation failed: " + (gwErr?.message || "Please retry payment from the banner or your Orders page."));
          setIsSubmitting(false);
          return;
        }
      }

      const aggregatedTotal = isSplitOrder
        ? splitList.reduce((acc: number, s: any) => acc + Number(s.total || 0), 0)
        : res.total
          ? Number(res.total)
          : grandTotal;
      const aggregatedShipping = isSplitOrder
        ? splitList.reduce((acc: number, s: any) => acc + Number(s.deliveryFee || 0), 0)
        : res.deliveryFee
          ? Number(res.deliveryFee)
          : baseShippingFee;
      const aggregatedDiscount = isSplitOrder
        ? splitList.reduce((acc: number, s: any) => acc + Number(s.discountAmount || 0), 0)
        : res.discountAmount
          ? Number(res.discountAmount)
          : couponDiscount;

      setOrderSummaryData({
        orderId: res.orderNumber || `GJ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        total: aggregatedTotal,
        shippingFee: aggregatedShipping,
        discount: aggregatedDiscount,
        zone,
        address: `${streetAddress}, ${area ? area + ", " : ""}${cityDistrict}, ${division}`,
        phone: cleanPhone,
        payment,
        date: new Date(res.createdAt || Date.now()).toLocaleDateString("en-BD", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        items: [...lines],
        isPreOrder: Boolean(res.isPreOrder),
        isSplitOrder,
        splitOrders: isSplitOrder
          ? splitList.map((s: any) => ({
              id: Number(s.id),
              orderNumber: String(s.orderNumber || ""),
              isPreOrder: Boolean(s.isPreOrder),
              preOrderStatus: s.preOrderStatus ?? null,
              fulfillmentStatus: String(s.fulfillmentStatus || "Pending"),
              total: Number(s.total || 0),
              deliveryFee: Number(s.deliveryFee || 0),
              paymentStatus: String(s.paymentStatus || "Pending"),
              paymentAccessToken: s.paymentAccessToken ? String(s.paymentAccessToken) : undefined,
            }))
          : undefined,
        trxId: finalTrxId,
        paymentStatus: payment === "card" ? "Paid" : "Pending",
        cardBrand: detectedBrand,
        cardLast4: cleanLast4,
        selectedBank: selectedBank,
        cardPaymentType: cardPaymentType,
      });

      clearCart();
      clearPendingBkashOrder();
      setPendingBkashOrder(null);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (isSplitOrder) {
        toast.success("Mixed Bag Split into 2 Orders!", {
          description: `Created ${splitList.map((s: any) => `#${s.orderNumber}`).join(" & ")}.`,
        });
      } else {
        toast.success(res.isPreOrder ? "Pre-Order Reserved Successfully!" : "Order Placed Successfully!", {
          description: `Order #${res.orderNumber} confirmed. Payment Method: ${backendPaymentMethod}.`,
        });
      }
    } catch (err: any) {
      setIsSubmitting(false);
      toast.error(err?.message || "Failed to place order. Please review your details and try again.");
    }
  };

  const handleRetryPendingBkash = async () => {
    if (!pendingBkashOrder) return;
    setIsRetryingBkash(true);
    try {
      toast.loading("Reconnecting to bKash Secure Gateway...", { id: "bkash-retry" });
      const session = await paymentApi.initiateBkash(
        pendingBkashOrder.orderId,
        pendingBkashOrder.paymentAccessToken,
      );
      if (session?.bkashURL) {
        window.location.href = session.bkashURL;
        return;
      }
      toast.dismiss("bkash-retry");
      toast.error("Unable to start bKash session. Please try again.");
    } catch (err: any) {
      toast.dismiss("bkash-retry");
      const code = err?.code;
      if (
        code === "ORDER_NOT_FOUND" ||
        code === "ORDER_EXPIRED" ||
        code === "ORDER_CANCELLED" ||
        code === "ORDER_ALREADY_PAID"
      ) {
        clearPendingBkashOrder();
        setPendingBkashOrder(null);
      }
      toast.error(err?.message || "Failed to retry bKash payment.");
    } finally {
      setIsRetryingBkash(false);
    }
  };

  const handleDismissPendingBkash = () => {
    clearPendingBkashOrder();
    setPendingBkashOrder(null);
  };

  return {
    lines,
    subtotal,
    user,
    fullName,
    setFullName,
    phone,
    setPhone,
    altPhone,
    setAltPhone,
    email,
    setEmail,
    zone,
    setZone,
    division,
    setDivision,
    cityDistrict,
    setCityDistrict,
    area,
    setArea,
    streetAddress,
    setStreetAddress,
    deliveryNote,
    setDeliveryNote,
    payment,
    setPayment,
    bkashPhone,
    setBkashPhone,
    bkashTrxId,
    setBkashTrxId,
    nagadPhone,
    setNagadPhone,
    nagadTrxId,
    setNagadTrxId,
    cardholderName,
    setCardholderName,
    cardNumber,
    setCardNumber,
    cardExpiry,
    setCardExpiry,
    cardCvc,
    setCardCvc,
    cardPaymentType,
    setCardPaymentType,
    selectedBank,
    setSelectedBank,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
    couponInput,
    setCouponInput,
    appliedCoupon,
    appliedCouponLabel:
      appliedCouponData?.description ||
      (appliedCouponData
        ? appliedCouponData.type === "percentage"
          ? `${appliedCouponData.value}% Off Entire Ritual`
          : appliedCouponData.type === "fixed"
            ? `৳${appliedCouponData.value} Off Entire Ritual`
            : "Free Nationwide Shipping"
        : VALID_COUPONS[appliedCoupon || ""]?.label || (appliedCoupon ? `${appliedCoupon} Applied` : undefined)),
    isSubmitting,
    isRetryingBkash,
    pendingBkashOrder,
    orderSummaryData,
    baseShippingFee,
    couponDiscount,
    grandTotal,
    handleApplyCoupon,
    handleRemoveCoupon,
    handlePlaceOrder,
    handleRetryPendingBkash,
    handleDismissPendingBkash,
  };
}
