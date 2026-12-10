import React, { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/lib/api";
import { THEME_COLORS } from "../../constants";

interface CollectionModalColorBannerFieldsProps {
  themeColor: string;
  setThemeColor: (val: string) => void;
  bannerImage: string;
  setBannerImage: (val: string) => void;
}

export function CollectionModalColorBannerFields({
  themeColor,
  setThemeColor,
  bannerImage,
  setBannerImage,
}: CollectionModalColorBannerFieldsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleBannerUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setIsUploading(true);
      const uploaded = await adminApi.uploadImage(file);
      if (!uploaded?.url) {
        throw new Error("Image upload did not return a URL.");
      }
      setBannerImage(uploaded.url);
      toast.success("Collection banner uploaded to Cloudinary.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload collection banner.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      {/* Theme Color Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold flex items-center justify-between">
          <span>Theme Accent Color</span>
          <span className="font-mono text-xs">{themeColor}</span>
        </Label>
        <div className="flex items-center gap-2 flex-wrap">
          {THEME_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setThemeColor(c.hex)}
              className={`h-8 px-3 rounded-lg flex items-center gap-2 text-xs font-medium border transition-all ${
                themeColor === c.hex
                  ? "ring-2 ring-primary ring-offset-2 border-transparent text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0 shadow-2xs"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Banner Image URL + Cloudinary Upload */}
      <div className="space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/jpg"
          className="hidden"
          onChange={handleBannerUpload}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="col-banner" className="text-xs font-semibold flex items-center gap-2">
            <span>
              Banner Image (Cloudinary CDN) <span className="text-rose-500">*</span>
            </span>
            {bannerImage.startsWith("https://res.cloudinary.com/") && (
              <span className="text-[10px] text-emerald-600 font-medium">✓ Cloudinary Synced</span>
            )}
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="h-7 gap-1.5 px-2.5 text-[11px]"
          >
            {isUploading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Upload className="h-3 w-3 text-primary" />
            )}
            {isUploading ? "Uploading..." : "Upload Banner"}
          </Button>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
          <Input
            id="col-banner"
            value={bannerImage}
            onChange={(e) => setBannerImage(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            required
            className="flex-1 min-w-0 text-xs"
          />
          {bannerImage && (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="relative h-10 w-16 rounded-md border border-border overflow-hidden bg-muted shrink-0">
                <img
                  src={bannerImage}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.opacity = "0.3";
                  }}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setBannerImage("")}
                className="h-8 px-2 text-muted-foreground hover:text-rose-600"
                aria-label="Clear collection banner"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

