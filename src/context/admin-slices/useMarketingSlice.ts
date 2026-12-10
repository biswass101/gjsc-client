import { useState, useCallback, useEffect } from "react";
import type { AdminDiscount, AdminBanner, AdminFeaturedVideo } from "@/types";
import { INITIAL_DISCOUNTS, INITIAL_BANNERS } from "../admin-seed";
import type { AddActivityLogFn } from "./types";
import { adminApi, systemApi, tokenStorage } from "@/lib/api";
import { STORAGE_KEY } from "./useAdminStorage";
import { resolveBannerImageUrl } from "@/features/admin-banners";

export function formatApiBanner(b: any): AdminBanner {
  return {
    id: String(b.id),
    pageKey: b.pageKey,
    pageTitle: b.pageTitle || "Storefront Banner",
    title: b.title || "",
    subtitle: b.subtitle ? String(b.subtitle) : undefined,
    badge: b.badge ? String(b.badge) : undefined,
    imageUrl: resolveBannerImageUrl(b.imageUrl),
    mobileImageUrl: b.mobileImageUrl ? resolveBannerImageUrl(b.mobileImageUrl) : undefined,
    ctaText: b.ctaText ? String(b.ctaText) : undefined,
    ctaLink: b.ctaLink ? String(b.ctaLink) : undefined,
    active: b.active !== false,
    order: Number(b.order || 1),
    gradient: b.gradient || undefined,
  };
}

export function formatApiVideo(v: any): AdminFeaturedVideo {

  return {
    id: String(v.id),
    title: v.title || "",
    caption: v.caption || "",
    creatorName: v.creatorName || "",
    creatorHandle: v.creatorHandle || "",
    creatorAvatar:
      v.creatorAvatar ||
      "https://res.cloudinary.com/soakj9w7/image/upload/v1796546429/glorious_japan_skin_care/banners/banner_shiseido_ginza.jpg",
    duration: v.duration || "0:45",
    views: String(v.views || "10K"),
    thumbnail:
      v.thumbnail ||
      "https://res.cloudinary.com/soakj9w7/image/upload/v1796546429/glorious_japan_skin_care/banners/banner_shiseido_ginza.jpg",
    videoUrl: v.videoUrl || undefined,
    product: {
      name: v.product?.name || v.productName || "Featured Product",
      slug: v.product?.slug || v.productSlug || "",
      brand: v.product?.brand || v.productBrand || "Glorious Japan",
      price: Number(v.product?.price || v.productPrice || 0),
      compareAt:
        v.product?.compareAt !== undefined && v.product?.compareAt !== null
          ? Number(v.product.compareAt)
          : v.productCompareAt !== undefined && v.productCompareAt !== null
            ? Number(v.productCompareAt)
            : undefined,
      image:
        v.product?.image ||
        v.productImage ||
        v.thumbnail ||
        "https://res.cloudinary.com/soakj9w7/image/upload/v1796546325/glorious_japan_skin_care/products/prod_skincare_set.jpg",
    },
    active: v.active !== false,
    order: Number(v.order || 0),
    featured: Boolean(v.featured),
    createdAt: v.createdAt ? String(v.createdAt).slice(0, 10) : undefined,
  };
}

export function formatApiDiscount(d: any): AdminDiscount {
  return {
    id: String(d.id),
    code: d.code,
    type: d.type || "percentage",
    value: Number(d.value) || 0,
    minSpend: Number(d.minSpend) || 0,
    usageLimit: Number(d.usageLimit) || 100,
    usageCount: Number(d.usageCount) || 0,
    status: d.status || "active",
    startDate: d.startDate ? String(d.startDate).slice(0, 10) : "",
    endDate: d.endDate ? String(d.endDate).slice(0, 10) : "",
    description: d.description ?? "",
    maxDiscount:
      d.maxDiscount === null || d.maxDiscount === undefined ? null : Number(d.maxDiscount),
    isPublic: d.isPublic !== false,
  };
}

export function useMarketingSlice(addActivityLog: AddActivityLogFn) {
  const [discounts, setDiscounts] = useState<AdminDiscount[]>(INITIAL_DISCOUNTS);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [isLoadingBanners, setIsLoadingBanners] = useState<boolean>(true);
  const [featuredVideos, setFeaturedVideos] = useState<AdminFeaturedVideo[]>([]);

  // Sync promotional discounts from backend MySQL database on mount
  useEffect(() => {
    let isMounted = true;
    adminApi
      .getDiscounts()
      .then((data) => {
        if (!isMounted) return;
        setDiscounts(Array.isArray(data) ? data.map(formatApiDiscount) : []);
      })
      .catch((err) => {
        console.warn("Could not fetch discounts from backend:", err?.message || err);
        if (isMounted) setDiscounts([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Sync featured videos from backend MySQL database on mount
  useEffect(() => {
    let isMounted = true;
    adminApi
      .getVideos()
      .then((videos) => {
        if (!isMounted || !Array.isArray(videos)) return;
        setFeaturedVideos(videos.map(formatApiVideo));
      })
      .catch((err) => {
        console.warn(
          "Could not fetch videos from backend:",
          err?.message || err,
        );
        if (isMounted) setFeaturedVideos([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Sync banners strictly from backend MySQL database (never hydrate stale/fallback banners from localStorage)
  useEffect(() => {
    let isMounted = true;

    const fetchBanners = async () => {
      if (isMounted) setIsLoadingBanners(true);
      try {
        const isAdminArea =
          typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
        const hasToken = Boolean(tokenStorage.get());

        let data: any[] | null = null;
        if (isAdminArea && hasToken) {
          try {
            data = await adminApi.getBanners();
          } catch {
            data = await systemApi.getBanners();
          }
        } else {
          data = await systemApi.getBanners();
        }

        if (!isMounted) return;
        if (Array.isArray(data)) {
          setBanners(data.map(formatApiBanner));
        } else {
          setBanners([]);
        }
      } catch (err) {
        console.warn("Could not fetch banners from backend:", err);
      } finally {
        if (isMounted) {
          setIsLoadingBanners(false);
        }
      }
    };

    fetchBanners();

    return () => {
      isMounted = false;
    };
  }, []);

  // DISCOUNT ACTIONS
  const addDiscount = useCallback(
    async (input: Omit<AdminDiscount, "id" | "usageCount">): Promise<AdminDiscount> => {
      const created = await adminApi.createDiscount({
        ...input,
        code: input.code.toUpperCase().trim(),
        value: Number(input.value),
        minSpend: Number(input.minSpend || 0),
        usageLimit: Number(input.usageLimit || 100),
        startDate: input.startDate ? new Date(input.startDate).toISOString() : null,
        endDate: input.endDate ? new Date(input.endDate).toISOString() : null,
      });
      const discount = formatApiDiscount(created);
      setDiscounts((prev) => [discount, ...prev]);
      addActivityLog("Created Coupon", discount.code, `Value: ${discount.value}`);
      return discount;
    },
    [addActivityLog],
  );

  const toggleDiscount = useCallback(
    async (id: string) => {
      const discount = discounts.find((item) => item.id === id);
      if (!discount) return;
      const newStatus: AdminDiscount["status"] =
        discount.status === "active" ? "expired" : "active";
      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        throw new Error("Coupon is not linked to a database record.");
      }
      await adminApi.updateDiscount(numericId, { status: newStatus });
      setDiscounts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)),
      );
      addActivityLog("Toggled Coupon Status", discount.code, `Status: ${newStatus}`);
    },
    [addActivityLog, discounts],
  );

  const updateDiscount = useCallback(
    async (id: string, updates: Partial<AdminDiscount>) => {
      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        throw new Error("Coupon is not linked to a database record.");
      }
      const updated = await adminApi.updateDiscount(numericId, {
        ...updates,
        startDate:
          updates.startDate === undefined
            ? undefined
            : updates.startDate
              ? new Date(updates.startDate).toISOString()
              : null,
        endDate:
          updates.endDate === undefined
            ? undefined
            : updates.endDate
              ? new Date(updates.endDate).toISOString()
              : null,
      });
      const formatted = formatApiDiscount(updated);
      setDiscounts((prev) => prev.map((item) => (item.id === id ? formatted : item)));
      addActivityLog("Updated Coupon", formatted.code, `Value: ${formatted.value}`);
    },
    [addActivityLog],
  );

  const deleteDiscount = useCallback(
    async (id: string) => {
      const discount = discounts.find((item) => item.id === id);
      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        throw new Error("Coupon is not linked to a database record.");
      }
      await adminApi.deleteDiscount(numericId);
      setDiscounts((prev) => prev.filter((item) => item.id !== id));
      addActivityLog("Deleted Coupon", discount?.code || id);
    },
    [addActivityLog, discounts],
  );

  // BANNERS ACTIONS
  const addBanner = useCallback(
    async (banner: Omit<AdminBanner, "id">): Promise<AdminBanner> => {
      const tempId = `ban-${Date.now()}`;
      const resolvedImageUrl = resolveBannerImageUrl(banner.imageUrl);
      const resolvedMobileUrl = banner.mobileImageUrl
        ? resolveBannerImageUrl(banner.mobileImageUrl)
        : undefined;

      const newBanner: AdminBanner = {
        ...banner,
        id: tempId,
        imageUrl: resolvedImageUrl,
        mobileImageUrl: resolvedMobileUrl,
      };
      setBanners((prev) => {
        const next = [newBanner, ...prev];
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const current = raw ? JSON.parse(raw) : {};
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
          } catch {}
        }
        return next;
      });
      addActivityLog("Created Banner", newBanner.title || newBanner.pageTitle);

      try {
        const saved = await adminApi.createBanner({
          pageKey: newBanner.pageKey,
          pageTitle: newBanner.pageTitle,
          title: newBanner.title,
          subtitle: newBanner.subtitle,
          badge: newBanner.badge,
          imageUrl: newBanner.imageUrl,
          mobileImageUrl: newBanner.mobileImageUrl,
          ctaText: newBanner.ctaText,
          ctaLink: newBanner.ctaLink,
          active: newBanner.active,
          order: newBanner.order,
          gradient: newBanner.gradient,
        });
        if (saved && (saved.id || saved.numericId)) {
          const formatted = formatApiBanner(saved);
          setBanners((prev) => {
            const next = prev.map((item) => (item.id === tempId ? formatted : item));
            if (typeof window !== "undefined") {
              try {
                const raw = localStorage.getItem(STORAGE_KEY);
                const current = raw ? JSON.parse(raw) : {};
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
              } catch {}
            }
            return next;
          });
          return formatted;
        }
      } catch (err) {
        console.error("Failed to persist banner to MySQL backend:", err);
        setBanners((prev) => {
          const next = prev.filter((item) => item.id !== tempId);
          if (typeof window !== "undefined") {
            try {
              const raw = localStorage.getItem(STORAGE_KEY);
              const current = raw ? JSON.parse(raw) : {};
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
            } catch (storageError) {
              console.warn("Failed to update banner cache after create rollback:", storageError);
            }
          }
          return next;
        });
        throw err;
      }

      return newBanner;
    },
    [addActivityLog],
  );

  const updateBanner = useCallback(
    async (id: string, updates: Partial<AdminBanner>) => {
      const safeUpdates = {
        ...updates,
        ...(updates.imageUrl ? { imageUrl: resolveBannerImageUrl(updates.imageUrl) } : {}),
        ...(updates.mobileImageUrl ? { mobileImageUrl: resolveBannerImageUrl(updates.mobileImageUrl) } : {}),
      };

      // 1. Optimistically update state and localStorage immediately
      setBanners((prev) => {
        const next = prev.map((b) => (b.id === id ? { ...b, ...safeUpdates } : b));
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const current = raw ? JSON.parse(raw) : {};
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
          } catch {}
        }
        return next;
      });
      addActivityLog("Updated Banner", id);

      const targetBanner = banners.find((b) => b.id === id);
      const merged = {
        ...(targetBanner || {}),
        ...safeUpdates,
      };

      const cleanPayload = {
        pageKey: merged.pageKey,
        pageTitle: merged.pageTitle,
        title: merged.title ?? "",
        subtitle: safeUpdates.subtitle !== undefined ? safeUpdates.subtitle : merged.subtitle ?? null,
        badge: safeUpdates.badge !== undefined ? safeUpdates.badge : merged.badge ?? null,
        imageUrl: merged.imageUrl,
        mobileImageUrl: safeUpdates.mobileImageUrl !== undefined ? safeUpdates.mobileImageUrl : merged.mobileImageUrl ?? null,
        ctaText: safeUpdates.ctaText !== undefined ? safeUpdates.ctaText : merged.ctaText ?? null,
        ctaLink: safeUpdates.ctaLink !== undefined ? safeUpdates.ctaLink : merged.ctaLink ?? null,
        active: merged.active,
        order: merged.order,
        gradient: safeUpdates.gradient !== undefined ? safeUpdates.gradient : merged.gradient ?? null,
      };

      const numericId = parseInt(id, 10);
      const apiId = !isNaN(numericId) && /^\d+$/.test(id.trim()) ? numericId : id;

      try {
        const saved = await adminApi.updateBanner(apiId, cleanPayload);
        if (saved && (saved.id || saved.numericId)) {
          const formatted = formatApiBanner(saved);
          setBanners((prev) => {
            const next = prev.map((item) => (item.id === id ? formatted : item));
            if (typeof window !== "undefined") {
              try {
                const raw = localStorage.getItem(STORAGE_KEY);
                const current = raw ? JSON.parse(raw) : {};
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
              } catch {}
            }
            return next;
          });
        }
      } catch (err) {
        console.error(`Failed to update banner #${id} in backend:`, err);
        if (targetBanner) {
          setBanners((prev) => {
            const next = prev.map((item) => (item.id === id ? targetBanner : item));
            if (typeof window !== "undefined") {
              try {
                const raw = localStorage.getItem(STORAGE_KEY);
                const current = raw ? JSON.parse(raw) : {};
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
              } catch (storageError) {
                console.warn("Failed to update banner cache after edit rollback:", storageError);
              }
            }
            return next;
          });
        }
        throw err;
      }
    },
    [banners, addActivityLog],
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      setBanners((prev) => {
        const found = prev.find((b) => b.id === id);
        if (found) addActivityLog("Deleted Banner", found.title || found.pageTitle);
        const next = prev.filter((b) => b.id !== id);
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const current = raw ? JSON.parse(raw) : {};
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, banners: next }));
          } catch {}
        }
        return next;
      });

      const numericId = parseInt(id, 10);
      const apiId = !isNaN(numericId) && /^\d+$/.test(id.trim()) ? numericId : id;
      try {
        await adminApi.deleteBanner(apiId);
      } catch (err) {
        console.error(`Failed to delete banner #${id} in backend:`, err);
      }
    },
    [addActivityLog],
  );


  // FEATURED VIDEOS ACTIONS
  const addFeaturedVideo = useCallback(
    async (video: Omit<AdminFeaturedVideo, "id" | "createdAt">): Promise<AdminFeaturedVideo> => {
      const tempId = `vid-${Date.now()}`;
      const newVideo: AdminFeaturedVideo = {
        ...video,
        id: tempId,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setFeaturedVideos((prev) => [newVideo, ...prev]);
      addActivityLog("Created Featured Video", newVideo.title, `Creator: ${newVideo.creatorName}`);

      // Persist to backend database
      try {
        const saved = await adminApi.createVideo({
          title: video.title,
          caption: video.caption,
          creatorName: video.creatorName,
          creatorHandle: video.creatorHandle,
          creatorAvatar: video.creatorAvatar,
          duration: video.duration,
          views: video.views,
          thumbnail: video.thumbnail,
          videoUrl: video.videoUrl,
          productSlug: video.product.slug,
          productName: video.product.name,
          productBrand: video.product.brand,
          productPrice: video.product.price,
          productCompareAt: video.product.compareAt,
          productImage: video.product.image,
          active: video.active,
          featured: video.featured,
          order: video.order,
        });
        if (saved && (saved.id || saved.numericId)) {
          const formatted = formatApiVideo(saved);
          setFeaturedVideos((prev) =>
            prev.map((item) => (item.id === tempId ? formatted : item)),
          );
          return formatted;
        }
        return newVideo;
      } catch (err) {
        console.error("Failed to persist video to MySQL backend:", err);
        setFeaturedVideos((prev) => prev.filter((item) => item.id !== tempId));
        throw err;
      }
    },
    [addActivityLog],
  );

  const updateFeaturedVideo = useCallback(
    async (id: string, updates: Partial<AdminFeaturedVideo>): Promise<void> => {
      setFeaturedVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...updates } : v)));
      addActivityLog("Updated Featured Video", id);

      const numericId = parseInt(id, 10);
      if (!isNaN(numericId)) {
        const payload: any = {};
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.caption !== undefined) payload.caption = updates.caption;
        if (updates.creatorName !== undefined) payload.creatorName = updates.creatorName;
        if (updates.creatorHandle !== undefined) payload.creatorHandle = updates.creatorHandle;
        if (updates.creatorAvatar !== undefined) payload.creatorAvatar = updates.creatorAvatar;
        if (updates.duration !== undefined) payload.duration = updates.duration;
        if (updates.views !== undefined) payload.views = updates.views;
        if (updates.thumbnail !== undefined) payload.thumbnail = updates.thumbnail;
        if (updates.videoUrl !== undefined) payload.videoUrl = updates.videoUrl;
        if (updates.active !== undefined) payload.active = updates.active;
        if (updates.featured !== undefined) payload.featured = updates.featured;
        if (updates.order !== undefined) payload.order = updates.order;
        if (updates.product) {
          payload.productSlug = updates.product.slug;
          payload.productName = updates.product.name;
          payload.productBrand = updates.product.brand;
          payload.productPrice = updates.product.price;
          payload.productCompareAt = updates.product.compareAt;
          payload.productImage = updates.product.image;
        }

        try {
          await adminApi.updateVideo(numericId, payload);
        } catch (err) {
          console.error(`Failed to update video #${id} in backend:`, err);
          throw err;
        }
      }
    },
    [addActivityLog],
  );

  const deleteFeaturedVideo = useCallback(
    (id: string) => {
      setFeaturedVideos((prev) => {
        const found = prev.find((v) => v.id === id);
        if (found) addActivityLog("Deleted Featured Video", found.title);
        return prev.filter((v) => v.id !== id);
      });

      const numericId = parseInt(id, 10);
      if (!isNaN(numericId)) {
        adminApi.deleteVideo(numericId).catch((err) => {
          console.error(`Failed to delete video #${id} in backend:`, err);
        });
      }
    },
    [addActivityLog],
  );

  const toggleFeaturedVideo = useCallback(
    (id: string) => {
      let newActive = true;
      setFeaturedVideos((prev) =>
        prev.map((v) => {
          if (v.id === id) {
            newActive = !v.active;
            return { ...v, active: newActive };
          }
          return v;
        }),
      );
      addActivityLog("Toggled Featured Video Visibility", id);

      const numericId = parseInt(id, 10);
      if (!isNaN(numericId)) {
        adminApi.updateVideo(numericId, { active: newActive }).catch((err) => {
          console.error(`Failed to toggle video #${id} in backend:`, err);
        });
      }
    },
    [addActivityLog],
  );

  const reorderFeaturedVideos = useCallback(
    (orderedIds: string[]) => {
      setFeaturedVideos((prev) => {
        const map = new Map(prev.map((v) => [v.id, v]));
        const result: AdminFeaturedVideo[] = [];
        orderedIds.forEach((id, index) => {
          const item = map.get(id);
          if (item) {
            const updated = { ...item, order: index + 1 };
            result.push(updated);
            map.delete(id);

            const numericId = parseInt(id, 10);
            if (!isNaN(numericId)) {
              adminApi.updateVideo(numericId, { order: index + 1 }).catch((err) => {
                console.error(`Failed to persist order for video #${id}:`, err);
              });
            }
          }
        });
        map.forEach((item) => {
          result.push({ ...item, order: result.length + 1 });
        });
        return result;
      });
      addActivityLog("Reordered Featured Videos", `${orderedIds.length} videos`);
    },
    [addActivityLog],
  );


  const resetDiscounts = useCallback(() => setDiscounts(INITIAL_DISCOUNTS), []);
  const resetFeaturedVideos = useCallback(() => setFeaturedVideos([]), []);

  const syncBannersFromDatabase = useCallback(async (): Promise<AdminBanner[] | null> => {
    setIsLoadingBanners(true);
    try {
      const isAdminArea =
        typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
      const hasToken = Boolean(tokenStorage.get());

      const data =
        isAdminArea && hasToken
          ? await adminApi.getBanners().catch(() => systemApi.getBanners())
          : await systemApi.getBanners();

      if (Array.isArray(data)) {
        const formatted = data.map(formatApiBanner);
        setBanners(formatted);
        return formatted;
      }
      return null;
    } catch (err: any) {
      console.warn("Could not sync banners from database:", err?.message || err);
      return null;
    } finally {
      setIsLoadingBanners(false);
    }
  }, []);

  const resetBanners = useCallback(() => {
    setBanners(INITIAL_BANNERS);
  }, []);

  return {
    discounts,
    setDiscounts,
    banners,
    setBanners,
    isLoadingBanners,
    featuredVideos,
    setFeaturedVideos,
    addDiscount,
    toggleDiscount,
    updateDiscount,
    deleteDiscount,
    addBanner,
    updateBanner,
    deleteBanner,
    syncBannersFromDatabase,
    addFeaturedVideo,
    updateFeaturedVideo,
    deleteFeaturedVideo,
    toggleFeaturedVideo,
    reorderFeaturedVideos,
    resetDiscounts,
    resetBanners,
    resetFeaturedVideos,
  };
}
