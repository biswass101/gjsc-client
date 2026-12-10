"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

function parsePositiveInteger(value: string | null, fallback: number, max: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
}

export function readUrlPagination(
  params: URLSearchParams,
  defaultPageSize: number,
  maxPageSize = 100,
) {
  return {
    page: parsePositiveInteger(params.get("p") ?? params.get("page"), 1, Number.MAX_SAFE_INTEGER),
    pageSize: parsePositiveInteger(
      params.get("limit") ?? params.get("pageSize"),
      defaultPageSize,
      maxPageSize,
    ),
  };
}

export function writeUrlPagination(params: URLSearchParams, page: number, pageSize: number) {
  const pageKeys = ["p", "page"].filter((key) => params.has(key));
  const pageSizeKeys = ["limit", "pageSize"].filter((key) => params.has(key));

  (pageKeys.length ? pageKeys : ["p"]).forEach((key) => params.set(key, String(page)));
  (pageSizeKeys.length ? pageSizeKeys : ["limit"]).forEach((key) =>
    params.set(key, String(pageSize)),
  );
}

export function useUrlPagination(defaultPageSize: number, maxPageSize = 100) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const { page, pageSize } = readUrlPagination(
    new URLSearchParams(searchParamsString),
    defaultPageSize,
    maxPageSize,
  );

  const updatePagination = useCallback(
    (nextPage: number, nextPageSize: number, replace: boolean) => {
      const params = new URLSearchParams(searchParamsString);
      writeUrlPagination(params, nextPage, nextPageSize);
      const query = params.toString();
      const href = query ? `${pathname}?${query}` : pathname;
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [pathname, router, searchParamsString],
  );

  const setPage = useCallback(
    (value: number | ((currentPage: number) => number), replace = false) => {
      const nextPage = typeof value === "function" ? value(page) : value;
      updatePagination(Math.max(1, nextPage), pageSize, replace);
    },
    [page, pageSize, updatePagination],
  );

  const setPageSize = useCallback(
    (nextPageSize: number) => updatePagination(1, nextPageSize, false),
    [updatePagination],
  );

  return { page, pageSize, setPage, setPageSize };
}
