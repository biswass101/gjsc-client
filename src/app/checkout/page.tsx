"use client";

import { Layout } from "@/components/layout";
import { formatBDT } from "@/lib/catalog";
import { RefreshCw, X } from "lucide-react";
import {
  useCheckoutForm,
  CheckoutHeader,
  CheckoutEmptyCart,
  CheckoutContactForm,
  CheckoutShippingForm,
  CheckoutPaymentMethod,
  CheckoutGiftWrap,
  CheckoutOrderSummary,
  CheckoutConfirmation,
} from "@/features/checkout";

export default function CheckoutPage() {
  const {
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
    isFreeShippingCoupon,
    appliedCouponLabel,
    isSubmitting,
    isRetryingBkash,
    pendingBkashOrder,
    orderSummaryData,
    baseShippingFee,
    couponDiscount,
    bogoDiscount,
    grandTotal,
    handleApplyCoupon,
    handleRemoveCoupon,
    handlePlaceOrder,
    handleRetryPendingBkash,
    handleDismissPendingBkash,
  } = useCheckoutForm();

  if (orderSummaryData) {
    return (
      <Layout>
        <CheckoutConfirmation order={orderSummaryData} />
      </Layout>
    );
  }

  return (
    <Layout>
      <CheckoutHeader />

      <div className="container-lux py-6 sm:py-12 overflow-x-hidden">
        <h1 className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-foreground">
          Checkout & Dispatch
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
          Express shipping from Tokyo & Dhaka central warehouse. Cash on Delivery & bKash available
          nationwide.
        </p>

        {pendingBkashOrder && (
          <div className="mt-6 rounded-xl border border-[#E2136E]/30 bg-[#E2136E]/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs min-w-0">
              <p className="font-semibold text-foreground">
                Unpaid Order #{pendingBkashOrder.orderNumber} ({formatBDT(pendingBkashOrder.total)})
              </p>
              <p className="text-muted-foreground">
                Your previous bKash payment was not completed. Retry payment for this order or update your checkout details below.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isRetryingBkash}
                onClick={handleRetryPendingBkash}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E2136E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E2136E]/90 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRetryingBkash ? "animate-spin" : ""}`} />
                {isRetryingBkash ? "Connecting..." : "Retry bKash Payment"}
              </button>
              <button
                type="button"
                onClick={handleDismissPendingBkash}
                aria-label="Dismiss pending bKash notice"
                className="inline-flex items-center justify-center rounded-full border border-border bg-background p-2 text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {lines.length === 0 ? (
          <CheckoutEmptyCart />
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="mt-6 sm:mt-8 grid gap-6 lg:gap-10 lg:grid-cols-12 items-start min-w-0"
          >
            {/* Left 7 Columns: Checkout Details Form */}
            <div className="lg:col-span-7 min-w-0 w-full space-y-5 sm:space-y-6">
              <CheckoutContactForm
                fullName={fullName}
                onFullNameChange={setFullName}
                phone={phone}
                onPhoneChange={setPhone}
                altPhone={altPhone}
                onAltPhoneChange={setAltPhone}
                email={email}
                onEmailChange={setEmail}
                isLoggedIn={Boolean(user)}
              />

              <CheckoutShippingForm
                zone={zone}
                onZoneChange={setZone}
                subtotal={subtotal}
                isFreeShippingCoupon={isFreeShippingCoupon}
                division={division}
                onDivisionChange={setDivision}
                cityDistrict={cityDistrict}
                onCityDistrictChange={setCityDistrict}
                area={area}
                onAreaChange={setArea}
                streetAddress={streetAddress}
                onStreetAddressChange={setStreetAddress}
                deliveryNote={deliveryNote}
                onDeliveryNoteChange={setDeliveryNote}
              />

              <CheckoutPaymentMethod
                payment={payment}
                onPaymentChange={setPayment}
                grandTotal={grandTotal}
                bkashPhone={bkashPhone}
                onBkashPhoneChange={setBkashPhone}
                bkashTrxId={bkashTrxId}
                onBkashTrxIdChange={setBkashTrxId}
                nagadPhone={nagadPhone}
                onNagadPhoneChange={setNagadPhone}
                nagadTrxId={nagadTrxId}
                onNagadTrxIdChange={setNagadTrxId}
                cardholderName={cardholderName}
                onCardholderNameChange={setCardholderName}
                cardNumber={cardNumber}
                onCardNumberChange={setCardNumber}
                cardExpiry={cardExpiry}
                onCardExpiryChange={setCardExpiry}
                cardCvc={cardCvc}
                onCardCvcChange={setCardCvc}
                cardPaymentType={cardPaymentType}
                onCardPaymentTypeChange={setCardPaymentType}
                selectedBank={selectedBank}
                onSelectedBankChange={setSelectedBank}
              />

              <CheckoutGiftWrap
                giftWrap={giftWrap}
                onGiftWrapChange={setGiftWrap}
                giftMessage={giftMessage}
                onGiftMessageChange={setGiftMessage}
              />
            </div>

            {/* Right 5 Columns: Sticky Order Summary Sidebar */}
            <CheckoutOrderSummary
              lines={lines}
              subtotal={subtotal}
              couponInput={couponInput}
              onCouponInputChange={setCouponInput}
              appliedCoupon={appliedCoupon}
              isFreeShippingCoupon={isFreeShippingCoupon}
              appliedCouponLabel={appliedCouponLabel}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              couponDiscount={couponDiscount}
              bogoDiscount={bogoDiscount}
              baseShippingFee={baseShippingFee}
              zone={zone}
              giftWrap={giftWrap}
              grandTotal={grandTotal}
              isSubmitting={isSubmitting}
              payment={payment}
            />
          </form>
        )}
      </div>
    </Layout>
  );
}
