"use client";

import React, { useEffect, useState } from "react";
import { Save, Zap, ArrowRight, Upload, Loader2, X } from "lucide-react";
import { useAdmin } from "@/context/admin-context";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/lib/navigation";
import { toast } from "sonner";
import { adminApi } from "@/lib/api";
import type { BogoCampaign, StoreAnnouncement } from "@/types";
import { MerchandisingHeader } from "@/features/admin-merchandising/components/MerchandisingHeader";
import { HeroSettingsCard } from "@/features/admin-merchandising/components/HeroSettingsCard";

const DEFAULT_ANNOUNCEMENT: StoreAnnouncement = {
  active: false,
  title: "",
  message: "",
  imageUrl: "",
  link: "",
  ctaText: "",
};

const DEFAULT_BOGO: BogoCampaign = {
  active: true,
  title: "Buy One Get One",
  description:
    "Buy one eligible product and get a second unit of the same product free.",
  useAutomaticProducts: true,
  productSlugs: [],
  eligibleProductSlugs: [],
};
const LEGACY_GIFT_DESCRIPTION =
  "Order your favourite Japanese holy grail and receive a complimentary full-sized gift with your shipment.";

function toBogoSettings(campaign: BogoCampaign) {
  return {
    active: campaign.active,
    title: campaign.title,
    description: campaign.description,
    useAutomaticProducts: campaign.useAutomaticProducts,
    productSlugs: campaign.productSlugs,
  };
}

export default function AdminMerchandisingPage() {
  const { merchandising, updateMerchandising, products } = useAdmin();

  const [heroHeadline, setHeroHeadline] = useState(merchandising.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(merchandising.heroSubheadline);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    merchandising.freeShippingThreshold.toString(),
  );
  const [storeAnnouncement, setStoreAnnouncement] =
    useState<StoreAnnouncement>(DEFAULT_ANNOUNCEMENT);
  const [bogoCampaign, setBogoCampaign] = useState<BogoCampaign>(DEFAULT_BOGO);
  const [isLoadingMarketingSettings, setIsLoadingMarketingSettings] = useState(true);
  const [isUpdatingBogoToggle, setIsUpdatingBogoToggle] = useState(false);
  const [isUpdatingAnnouncementToggle, setIsUpdatingAnnouncementToggle] = useState(false);
  const [isUploadingAnnouncementImage, setIsUploadingAnnouncementImage] = useState(false);
  const [isSavingMarketing, setIsSavingMarketing] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi
      .getSettings()
      .then((settings) => {
        if (!active) return;
        if (settings["storeAnnouncement"]) {
          setStoreAnnouncement({
            ...DEFAULT_ANNOUNCEMENT,
            ...settings["storeAnnouncement"],
          });
        }
        if (settings["bogoCampaign"]) {
          const campaign = settings["bogoCampaign"];
          setBogoCampaign({
            ...DEFAULT_BOGO,
            ...campaign,
            description:
              typeof campaign.description !== "string" ||
              campaign.description === LEGACY_GIFT_DESCRIPTION
                ? DEFAULT_BOGO.description
                : campaign.description,
            productSlugs: Array.isArray(campaign.productSlugs)
              ? campaign.productSlugs.slice(0, 4)
              : [],
          });
        }
      })
      .catch((error) => {
        console.warn("Could not load persisted marketing campaign settings:", error);
      })
      .finally(() => {
        if (active) setIsLoadingMarketingSettings(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleBogoProduct = (slug: string, selected: boolean) => {
    if (selected && bogoCampaign.productSlugs.length >= 4) {
      toast.error("Choose up to four BOGO products.");
      return;
    }

    setBogoCampaign((current) => ({
      ...current,
      productSlugs: selected
        ? [...current.productSlugs, slug]
        : current.productSlugs.filter((productSlug) => productSlug !== slug),
    }));
  };

  const handleToggleBogoCampaign = async (active: boolean) => {
    const previousActive = bogoCampaign.active;
    const nextCampaign = { ...bogoCampaign, active };
    setBogoCampaign(nextCampaign);
    setIsUpdatingBogoToggle(true);

    try {
      await adminApi.updateSettings({ bogoCampaign: toBogoSettings(nextCampaign) });
      toast.success(active ? "BOGO campaign enabled." : "BOGO campaign disabled.");
    } catch (error) {
      setBogoCampaign((current) => ({ ...current, active: previousActive }));
      toast.error(
        error instanceof Error ? error.message : "Could not update the BOGO campaign.",
      );
    } finally {
      setIsUpdatingBogoToggle(false);
    }
  };

  const handleToggleAnnouncement = async (active: boolean) => {
    const nextAnnouncement = { ...storeAnnouncement, active };
    if (
      active &&
      !nextAnnouncement.title.trim() &&
      !nextAnnouncement.message.trim() &&
      !nextAnnouncement.imageUrl
    ) {
      toast.error("Add a headline, message, or image before activating the announcement.");
      return;
    }

    const previousActive = storeAnnouncement.active;
    setStoreAnnouncement(nextAnnouncement);
    setIsUpdatingAnnouncementToggle(true);

    try {
      await adminApi.updateSettings({ storeAnnouncement: nextAnnouncement });
      toast.success(active ? "Store announcement enabled." : "Store announcement disabled.");
    } catch (error) {
      setStoreAnnouncement((current) => ({ ...current, active: previousActive }));
      toast.error(
        error instanceof Error ? error.message : "Could not update the store announcement.",
      );
    } finally {
      setIsUpdatingAnnouncementToggle(false);
    }
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (
      storeAnnouncement.active &&
      !storeAnnouncement.title.trim() &&
      !storeAnnouncement.message.trim() &&
      !storeAnnouncement.imageUrl
    ) {
      toast.error("Add a headline, message, or image before activating the announcement.");
      return;
    }
    updateMerchandising({
      heroHeadline,
      heroSubheadline,
      freeShippingThreshold: parseFloat(freeShippingThreshold) || 5000,
    });
    setIsSavingMarketing(true);
    try {
      await adminApi.updateSettings({
        storeAnnouncement,
        bogoCampaign: toBogoSettings(bogoCampaign),
      });
      toast.success("Storefront merchandising and marketing campaigns saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save marketing settings.");
    } finally {
      setIsSavingMarketing(false);
    }
  };

  const handleAnnouncementImageUpload = async (file?: File) => {
    if (!file) return;
    setIsUploadingAnnouncementImage(true);
    try {
      const uploaded = await adminApi.uploadImage(file);
      setStoreAnnouncement((current) => ({ ...current, imageUrl: uploaded.url }));
      toast.success("Announcement image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Announcement image upload failed.");
    } finally {
      setIsUploadingAnnouncementImage(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <MerchandisingHeader onSave={handleSaveAll} />

      <form onSubmit={handleSaveAll} className="space-y-6">
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <section className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold">
                  Storewide Announcement
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Show a dismissible entry modal and a ticker across the storefront.
                </p>
              </div>
              <Switch
                checked={storeAnnouncement.active}
                onCheckedChange={handleToggleAnnouncement}
                disabled={
                  isLoadingMarketingSettings ||
                  isUpdatingAnnouncementToggle ||
                  isSavingMarketing
                }
                aria-label="Enable storewide announcement"
              />
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">Headline</Label>
                <Input
                  value={storeAnnouncement.title}
                  onChange={(e) =>
                    setStoreAnnouncement((current) => ({ ...current, title: e.target.value }))
                  }
                  maxLength={150}
                  placeholder="A special message for our customers"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Message</Label>
                <Textarea
                  value={storeAnnouncement.message}
                  onChange={(e) =>
                    setStoreAnnouncement((current) => ({ ...current, message: e.target.value }))
                  }
                  maxLength={1000}
                  rows={3}
                  placeholder="Share a storewide promotion or important update."
                  className="mt-1 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Optional image</Label>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs hover:bg-secondary">
                    {isUploadingAnnouncementImage ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploadingAnnouncementImage}
                      onChange={(e) => {
                        void handleAnnouncementImageUpload(e.target.files?.[0]);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                  {storeAnnouncement.imageUrl && (
                    <>
                      <img
                        src={storeAnnouncement.imageUrl}
                        alt="Announcement preview"
                        className="h-12 w-20 rounded-md object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Remove announcement image"
                        onClick={() =>
                          setStoreAnnouncement((current) => ({ ...current, imageUrl: "" }))
                        }
                        className="rounded-full p-1 text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Button label (optional)</Label>
                  <Input
                    value={storeAnnouncement.ctaText}
                    onChange={(e) =>
                      setStoreAnnouncement((current) => ({ ...current, ctaText: e.target.value }))
                    }
                    maxLength={80}
                    className="mt-1 h-9 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Button destination</Label>
                  <Input
                    value={storeAnnouncement.link}
                    onChange={(e) =>
                      setStoreAnnouncement((current) => ({ ...current, link: e.target.value }))
                    }
                    placeholder="/offers"
                    maxLength={255}
                    className="mt-1 h-9 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold">Buy One Get One Campaign</h3>
                <p className="text-[11px] text-muted-foreground">
                  Control the campaign and products eligible for the second-unit discount.
                </p>
              </div>
              <Switch
                checked={bogoCampaign.active}
                onCheckedChange={handleToggleBogoCampaign}
                disabled={
                  isLoadingMarketingSettings ||
                  isUpdatingBogoToggle ||
                  isSavingMarketing
                }
                aria-label="Enable BOGO campaign"
              />
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">Campaign headline</Label>
                <Input
                  value={bogoCampaign.title}
                  onChange={(e) =>
                    setBogoCampaign((current) => ({ ...current, title: e.target.value }))
                  }
                  maxLength={120}
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Campaign description</Label>
                <Textarea
                  value={bogoCampaign.description}
                  onChange={(e) =>
                    setBogoCampaign((current) => ({ ...current, description: e.target.value }))
                  }
                  maxLength={1000}
                  rows={2}
                  className="mt-1 rounded-xl text-xs"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Every pair of eligible products receives one free unit of that same product.
                Discounts are calculated automatically in the cart and checkout.
              </p>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={bogoCampaign.useAutomaticProducts}
                  onChange={(e) =>
                    setBogoCampaign((current) => ({
                      ...current,
                      useAutomaticProducts: e.target.checked,
                    }))
                  }
                />
                Automatically feature the current best sellers
              </label>
              {!bogoCampaign.useAutomaticProducts && (
                <>
                  <p className="text-[11px] text-muted-foreground">
                    Select up to four eligible products. Only selected products get the BOGO
                    discount.
                  </p>
                  <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border/70 p-3">
                    {products.map((product) => (
                      <label key={product.id} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={bogoCampaign.productSlugs.includes(product.slug)}
                          onChange={(e) =>
                            handleToggleBogoProduct(product.slug, e.target.checked)
                          }
                        />
                        <span className="truncate">{product.name}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <div className="surface-card p-4 space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Live Preview of Customer Storefront Announcement:
          </Label>
          <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-center">
            {storeAnnouncement.active ? (
              <p className="text-xs font-semibold text-primary">
                {storeAnnouncement.message || storeAnnouncement.title || "Announcement preview"}
              </p>
            ) : (
              <p className="text-xs italic text-muted-foreground">
                [Store announcement is currently toggled OFF]
              </p>
            )}
          </div>
        </div>

        <div className="surface-card p-5 space-y-4 border border-rose-500/20 bg-rose-500/5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 border-b border-border/50 pb-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/10 text-rose-600">
                <Zap className="h-4 w-4 fill-rose-500" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  Dedicated Flash Sales & Drops Engine
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Active campaigns, countdown clocks & deal quotas
                </p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Flash sales and hourly Tokyo drops have moved to their own dedicated control center.
              Configure Cloudinary promotional banners, campaign durations, custom deal prices, and
              stock allocation quotas all in one place.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/admin/flash-sales"
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-2 transition-colors shadow-xs"
            >
              <span>Open Flash Sales Manager</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <HeroSettingsCard
          heroHeadline={heroHeadline}
          setHeroHeadline={setHeroHeadline}
          heroSubheadline={heroSubheadline}
          setHeroSubheadline={setHeroSubheadline}
          freeShippingThreshold={freeShippingThreshold}
          setFreeShippingThreshold={setFreeShippingThreshold}
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={isSavingMarketing || isUploadingAnnouncementImage}
            className="rounded-full text-xs px-6 gap-2"
          >
            {isSavingMarketing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Publish All Merchandising Updates
          </Button>
        </div>
      </form>
    </div>
  );
}
