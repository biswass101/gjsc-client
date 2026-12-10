"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Crown, Loader2, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface VipTier {
  level: number;
  slug: string;
  name: string;
  badgeLabel: string;
  minSpend: number;
  multiplier: number;
  tagline: string;
  perks: string[];
}

interface LoyaltyConfigForm {
  enabled: boolean;
  pointValueBdt: number;
  pointsPer100Bdt: number;
  welcomePoints: number;
  profileCompletePoints: number;
  savedAddressPoints: number;
  skinDiagnosticsPoints: number;
  wishlistPoints: number;
  wishlistMinItems: number;
  reviewPoints: number;
  maxRewardableReviews: number;
  tiers: VipTier[];
}

export default function AdminLoyaltyPage() {
  const [form, setForm] = useState<LoyaltyConfigForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    adminApi
      .getLoyaltyConfig()
      .then((res) => {
        if (mounted && res) setForm(res);
      })
      .catch((err) => {
        toast.error(err?.message || "Failed to load loyalty configuration");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const updateField = <K extends keyof LoyaltyConfigForm>(key: K, val: LoyaltyConfigForm[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: val } : prev));
  };

  const updateTier = (idx: number, patch: Partial<VipTier>) => {
    setForm((prev) => {
      if (!prev) return prev;
      const tiers = prev.tiers.map((t, i) => (i === idx ? { ...t, ...patch } : t));
      return { ...prev, tiers };
    });
  };

  const addTier = () => {
    setForm((prev) => {
      if (!prev) return prev;
      const nextLevel = prev.tiers.length + 1;
      return {
        ...prev,
        tiers: [
          ...prev.tiers,
          {
            level: nextLevel,
            slug: `tier_${nextLevel}`,
            name: `VIP Tier ${nextLevel}`,
            badgeLabel: `VIP Tier ${nextLevel}`,
            minSpend: 75000,
            multiplier: 2.5,
            tagline: "Custom VIP loyalty reward level",
            perks: ["Priority concierge dispatch"],
          },
        ],
      };
    });
  };

  const removeTier = (idx: number) => {
    setForm((prev) => {
      if (!prev || prev.tiers.length <= 1) return prev;
      const next = prev.tiers.filter((_, i) => i !== idx).map((t, i) => ({ ...t, level: i + 1 }));
      return { ...prev, tiers: next };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    try {
      setSaving(true);
      const updated = await adminApi.updateLoyaltyConfig(form);
      if (updated) setForm(updated);
      toast.success("Loyalty points & VIP tiers saved to database!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update loyalty configuration");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
        <div className="space-y-3 border-b border-border/60 pb-4">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <Skeleton className="h-24 rounded-xl" />
        <div className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6">
          <Skeleton className="h-6 w-56" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
            <Crown className="h-3.5 w-3.5" /> Loyalty & Ritual Points Engine
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Ritual Points & VIP Tiers
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Configure live customer point earn rules, BDT redemption valuation, and Sakura Club VIP
            thresholds.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="rounded-full px-6 text-xs">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save Loyalty Rules
            </>
          )}
        </Button>
      </div>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="space-y-1">
          <Label htmlFor="loyalty-enabled" className="text-sm font-semibold">
            Enable Ritual Points & VIP Tiers
          </Label>
          <p className="text-xs text-muted-foreground">
            Turn the customer-facing loyalty program on or off. Existing points and tier data are
            preserved.
          </p>
        </div>
        <Switch
          id="loyalty-enabled"
          checked={form.enabled}
          onCheckedChange={(enabled) => updateField("enabled", enabled)}
          aria-label="Enable Ritual Points and VIP Tiers"
        />
      </section>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Points Valuation & Earning Rules */}
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-border/50 pb-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">
              Points Valuation & Earning Milestones
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label className="text-xs">1 Point Value (BDT ৳)</Label>
              <Input
                type="number"
                step="0.05"
                min="0.05"
                value={form.pointValueBdt}
                onChange={(e) => updateField("pointValueBdt", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Base Points / ৳100 Spent</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                value={form.pointsPer100Bdt}
                onChange={(e) => updateField("pointsPer100Bdt", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Welcome Bonus Points</Label>
              <Input
                type="number"
                min="0"
                value={form.welcomePoints}
                onChange={(e) => updateField("welcomePoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Profile Complete Bonus</Label>
              <Input
                type="number"
                min="0"
                value={form.profileCompletePoints}
                onChange={(e) => updateField("profileCompletePoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Saved Address Bonus</Label>
              <Input
                type="number"
                min="0"
                value={form.savedAddressPoints}
                onChange={(e) => updateField("savedAddressPoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Skin Diagnostics Bonus</Label>
              <Input
                type="number"
                min="0"
                value={form.skinDiagnosticsPoints}
                onChange={(e) => updateField("skinDiagnosticsPoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Wishlist Milestone Points</Label>
              <Input
                type="number"
                min="0"
                value={form.wishlistPoints}
                onChange={(e) => updateField("wishlistPoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Min Wishlist Items</Label>
              <Input
                type="number"
                min="1"
                value={form.wishlistMinItems}
                onChange={(e) => updateField("wishlistMinItems", Number(e.target.value) || 1)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Points per Verified Review</Label>
              <Input
                type="number"
                min="0"
                value={form.reviewPoints}
                onChange={(e) => updateField("reviewPoints", Number(e.target.value) || 0)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Max Rewardable Reviews</Label>
              <Input
                type="number"
                min="1"
                value={form.maxRewardableReviews}
                onChange={(e) => updateField("maxRewardableReviews", Number(e.target.value) || 1)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
          </div>
        </section>

        {/* VIP Tiers */}
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <h2 className="font-display text-lg font-semibold">
              VIP Club Tiers ({form.tiers.length})
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={addTier} className="text-xs">
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Tier
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {form.tiers.map((tier, idx) => (
              <div
                key={`${tier.slug}-${idx}`}
                className="rounded-xl border border-border/80 bg-secondary/10 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Level {tier.level}
                  </span>
                  {form.tiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTier(idx)}
                      className="text-rose-600 hover:text-rose-700 p-1 cursor-pointer"
                      aria-label="Remove tier"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px]">Tier Name</Label>
                    <Input
                      value={tier.name}
                      onChange={(e) => updateTier(idx, { name: e.target.value })}
                      className="mt-1 h-8 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px]">Badge Label</Label>
                    <Input
                      value={tier.badgeLabel}
                      onChange={(e) => updateTier(idx, { badgeLabel: e.target.value })}
                      className="mt-1 h-8 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px]">Min Lifetime Spend (৳ BDT)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={tier.minSpend}
                      onChange={(e) => updateTier(idx, { minSpend: Number(e.target.value) || 0 })}
                      className="mt-1 h-8 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px]">Points Multiplier (x)</Label>
                    <Input
                      type="number"
                      step="0.05"
                      min="0.5"
                      value={tier.multiplier}
                      onChange={(e) => updateTier(idx, { multiplier: Number(e.target.value) || 1 })}
                      className="mt-1 h-8 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-[11px]">Tagline</Label>
                  <Input
                    value={tier.tagline}
                    onChange={(e) => updateTier(idx, { tagline: e.target.value })}
                    className="mt-1 h-8 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-[11px]">Perks (one per line)</Label>
                  <Textarea
                    rows={3}
                    value={tier.perks.join("\n")}
                    onChange={(e) =>
                      updateTier(idx, {
                        perks: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </form>
    </div>
  );
}
