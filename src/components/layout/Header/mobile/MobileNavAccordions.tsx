"use client";

import { Link } from "@/lib/navigation";
import {
  ChevronDown,
  ChevronRight,
  Gem,
  Grid,
  Sparkles,
} from "lucide-react";
import { slugify } from "@/lib/catalog";
import { useNavCatalog } from "../hooks/useNavCatalog";
import { cn } from "@/lib/utils";

interface MobileNavAccordionsProps {
  openSection: string | null;
  toggleSection: (section: string) => void;
  onLinkClick: (to: string) => void;
}

export function MobileNavAccordions({
  openSection,
  toggleSection,
  onLinkClick,
}: MobileNavAccordionsProps) {
  const { rawCategories, rawCollections, rawBrands } = useNavCatalog();

  return (
    <>
      {/* Categories Accordion */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection("categories")}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors font-medium text-[14px]",
            openSection === "categories"
              ? "bg-muted/70 text-primary"
              : "hover:bg-muted/60 text-foreground"
          )}
        >
          <div className="flex items-center gap-3">
            <Grid className="h-4 w-4 text-primary" strokeWidth={1.75} />
            <span>Categories</span>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              openSection === "categories" && "rotate-180 text-primary"
            )}
          />
        </button>

        {openSection === "categories" && (
          <div className="mt-1.5 mb-2 ml-4 mr-2 rounded-xl bg-muted/40 p-2.5 border border-border/40 space-y-2 animate-in fade-in duration-200">
            <div className="grid grid-cols-2 gap-2">
              {rawCategories.slice(0, 12).map((cat) => {
                const href = `/category/${cat.slug || slugify(cat.title)}`;
                return (
                  <Link
                    key={cat.slug || cat.title}
                    to={href}
                    onClick={() => onLinkClick(href)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-background transition-colors group"
                  >
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.title}
                        className="h-7 w-7 rounded-full object-cover border border-border/80 shrink-0"
                      />
                    ) : (
                      <Grid className="h-4 w-4 text-primary shrink-0" />
                    )}
                    <span className="text-xs font-medium text-foreground group-hover:text-primary truncate">
                      {cat.title}
                    </span>
                  </Link>
                );
              })}
            </div>
            <div className="pt-2 border-t border-border/40">
              <Link
                to="/categories"
                onClick={() => onLinkClick("/categories")}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-background/80 hover:bg-background border border-border/60 text-xs font-semibold text-primary transition-colors"
              >
                <span>View All Categories</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Collections Accordion */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection("collections")}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors font-medium text-[14px]",
            openSection === "collections"
              ? "bg-muted/70 text-primary"
              : "hover:bg-muted/60 text-foreground"
          )}
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.75} />
            <span>Collections</span>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              openSection === "collections" && "rotate-180 text-primary"
            )}
          />
        </button>

        {openSection === "collections" && (
          <div className="mt-1.5 mb-2 ml-4 mr-2 rounded-xl bg-muted/40 p-2.5 border border-border/40 space-y-2 animate-in fade-in duration-200">
            <div className="grid grid-cols-2 gap-2">
              {rawCollections.slice(0, 10).map((col) => {
                const href = `/collections/${col.slug || slugify(col.title)}`;
                return (
                  <Link
                    key={col.slug || col.title}
                    to={href}
                    onClick={() => onLinkClick(href)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-background transition-colors group"
                  >
                    {col.bannerImage ? (
                      <img
                        src={col.bannerImage}
                        alt={col.title}
                        className="h-7 w-7 rounded-full object-cover border border-border/80 shrink-0"
                      />
                    ) : (
                      <Sparkles className="h-4 w-4 text-primary shrink-0" />
                    )}
                    <span className="text-xs font-medium text-foreground group-hover:text-primary truncate">
                      {col.title}
                    </span>
                  </Link>
                );
              })}
            </div>
            <div className="pt-2 border-t border-border/40">
              <Link
                to="/collections"
                onClick={() => onLinkClick("/collections")}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-background/80 hover:bg-background border border-border/60 text-xs font-semibold text-primary transition-colors"
              >
                <span>View All Collections</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Brands Accordion */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection("brands")}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors font-medium text-[14px]",
            openSection === "brands" ? "bg-muted/70 text-primary" : "hover:bg-muted/60 text-foreground"
          )}
        >
          <div className="flex items-center gap-3">
            <Gem className="h-4 w-4 text-primary" strokeWidth={1.75} />
            <span>Brands</span>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              openSection === "brands" && "rotate-180 text-primary"
            )}
          />
        </button>

        {openSection === "brands" && (
          <div className="mt-1.5 mb-2 ml-4 mr-2 rounded-xl bg-muted/40 p-2.5 border border-border/40 animate-in fade-in duration-200 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {rawBrands.slice(0, 12).map((brand) => {
                const brandHref = `/brands/${brand.slug || slugify(brand.name)}`;
                const img = brand.logo || brand.bannerImage;
                return (
                  <Link
                    key={brand.slug || brand.name}
                    to={brandHref}
                    onClick={() => onLinkClick(brandHref)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-background transition-colors group"
                  >
                    {img ? (
                      <img
                        src={img}
                        alt={brand.name}
                        className="h-7 w-7 rounded-full object-cover border border-border/80 shrink-0"
                      />
                    ) : (
                      <Gem className="h-4 w-4 text-primary shrink-0" />
                    )}
                    <div className="truncate">
                      <span className="text-xs font-medium text-foreground group-hover:text-primary truncate block leading-tight">
                        {brand.name}
                      </span>
                      {brand.origin && (
                        <span className="text-[9px] text-muted-foreground truncate block">
                          {brand.origin}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-border/40">
              <Link
                to="/brands"
                onClick={() => onLinkClick("/brands")}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-background/80 hover:bg-background border border-border/60 text-xs font-semibold text-primary transition-colors"
              >
                <span>View All Brands Directory</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

