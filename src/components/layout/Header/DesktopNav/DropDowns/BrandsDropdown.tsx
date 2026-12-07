"use client";

import { Gem } from "lucide-react";
import { DropdownColumn } from "../shared/DropdownColumn";
import { DropdownLink } from "../shared/DropdownLink";
import { useNavCatalog } from "../../hooks/useNavCatalog";

export function BrandsDropdown() {
  const { brands, featuredBrands } = useNavCatalog();

  return (
    <div className="z-50 container-lux">
      <div className="rounded-xl border border-border bg-background p-4 shadow-2xl">
        <div className="grid grid-cols-12 gap-4">
          <DropdownColumn
            title="Our Brands"
            items={brands}
            to="/shop"
            searchParam="category"
            getHref={(item) => `/brands/${item.category}`}
          />

          <div className="col-span-12 px-2 lg:col-span-6">
            <p className="eyebrow mb-3 text-[11px] tracking-[0.2em] text-primary/80">Featured</p>

            <div className="space-y-1 text-[13px] normal-case tracking-normal">
              {featuredBrands.map((brand) => (
                <DropdownLink
                  key={brand.category}
                  {...brand}
                  href={`/brands/${brand.category}`}
                />
              ))}
              <div className="pt-2 mt-2 border-t border-border/40">
                <DropdownLink
                  label="View All Brands"
                  category="all-brands"
                  icon={Gem}
                  href="/brands"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
