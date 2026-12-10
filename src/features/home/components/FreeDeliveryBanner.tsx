"use client";

import { Link } from "@/lib/navigation";
import { ArrowRight, MapPin, PackageCheck, Truck, Zap } from "lucide-react";
import { useAdmin } from "@/context/admin-context";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/catalog";

export function FreeDeliveryBanner() {
  const { settings, isLoadingSettings } = useAdmin();
  const deliveryInfo = settings.deliveryInformation;

  if (isLoadingSettings) {
    return (
      <section className="bg-cream/50 py-5 sm:py-8">
        <div className="container-lux">
          <div className="surface-card space-y-5 p-5 sm:p-8">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-20 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!deliveryInfo?.active) return null;

  const threshold = Number(settings.freeShippingMin) || 0;
  const deliveryOptions = [
    {
      label: "Free delivery from",
      value: threshold > 0 ? `${formatBDT(threshold)}+` : "All orders",
      Icon: PackageCheck,
    },
    { label: "Inside Dhaka", value: formatBDT(settings.insideDhakaRate), Icon: MapPin },
    { label: "Outside Dhaka", value: formatBDT(settings.outsideDhakaRate), Icon: Truck },
    { label: "Express in Dhaka", value: formatBDT(settings.expressDeliveryRate), Icon: Zap },
  ];

  return (
    <section className="border-y border-border/50 bg-cream/50 py-5 sm:py-8">
      <div className="container-lux">
        <div className="surface-card overflow-hidden p-4 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                <Truck className="h-3.5 w-3.5" />
                <span>Delivery information</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-foreground sm:text-3xl">
                {deliveryInfo.title.trim() || "Free Delivery & Nationwide Shipping"}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {deliveryInfo.description.trim()}
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-5 sm:text-sm"
            >
              Shop now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {deliveryOptions.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-lg border border-border/60 bg-background/70 p-3"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">{label}</span>
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {value}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
