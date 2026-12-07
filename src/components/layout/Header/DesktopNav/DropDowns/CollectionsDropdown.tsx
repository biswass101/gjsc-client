"use client";

import { DropdownColumn } from "../shared/DropdownColumn";
import { DropdownLink } from "../shared/DropdownLink";
import { useNavCatalog } from "../../hooks/useNavCatalog";
import { Sparkles } from "lucide-react";

export function CollectionsDropdown() {
  const { collections, moreCollections } = useNavCatalog();

  return (
    <div className="z-50 container-lux">
      <div className="rounded-xl border border-border bg-background p-4 shadow-2xl">
        <div className="grid grid-cols-12 gap-4">
          <DropdownColumn
            title="Collections"
            items={collections}
            to="/collections"
            searchParam="type"
            getHref={(item) => `/collections/${item.category}`}
          />

          <div className="col-span-12 px-2 lg:col-span-6 flex flex-col justify-between">
            <DropdownColumn
              title="More"
              items={moreCollections}
              to="/collections"
              searchParam="type"
              getHref={(item) => `/collections/${item.category}`}
            />
            <div className="mt-2 pt-2 border-t border-border/40 px-2">
              <DropdownLink
                label="View All Collections"
                category="all-collections"
                icon={Sparkles}
                href="/collections"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
