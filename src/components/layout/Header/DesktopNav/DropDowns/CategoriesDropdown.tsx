"use client";

import { DropdownColumn } from "../shared/DropdownColumn";
import { DropdownLink } from "../shared/DropdownLink";
import { useNavCatalog } from "../../hooks/useNavCatalog";
import { Grid } from "lucide-react";

export function CategoriesDropdown() {
  const { categories, featuredCategories } = useNavCatalog();

  return (
    <div className="z-50 container-lux">
      <div className="rounded-xl border border-border bg-background p-4 shadow-2xl">
        <div className="grid grid-cols-12 gap-4">
          <DropdownColumn
            title="Categories"
            items={categories}
            to="/shop"
            searchParam="category"
            getHref={(item) => `/category/${item.category}`}
          />

          <div className="col-span-12 px-2 lg:col-span-6 flex flex-col justify-between">
            <DropdownColumn
              title="Featured"
              items={featuredCategories}
              to="/shop"
              searchParam="category"
              getHref={(item) => `/category/${item.category}`}
            />
            <div className="mt-2 pt-2 border-t border-border/40 px-2">
              <DropdownLink
                label="View All Categories"
                category="all-categories"
                icon={Grid}
                href="/categories"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
