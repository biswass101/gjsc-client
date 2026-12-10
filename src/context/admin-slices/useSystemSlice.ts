import { useState, useCallback, useEffect, useRef } from "react";
import type {
  AdminPageMeta,
  AdminReview,
  AdminFaq,
  AdminMerchandising,
  AdminSettings,
  AdminNotification,
} from "@/types";
import {
  INITIAL_PAGE_METAS,
  INITIAL_REVIEWS,
  INITIAL_FAQS,
  INITIAL_MERCHANDISING,
  INITIAL_SETTINGS,
} from "../admin-seed";
import type { AddActivityLogFn } from "./types";
import { adminApi, notificationsApi, systemApi, tokenStorage } from "@/lib/api";
import { toast } from "sonner";

function parseReviewImages(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed || trimmed === "[]" || trimmed === "null" || trimmed === "undefined") {
      return [];
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string => typeof item === "string" && item.trim().length > 0,
        );
      }
    } catch {
      if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("data:")
      ) {
        return [trimmed];
      }
    }
  }
  return [];
}

export function useSystemSlice(addActivityLog: AddActivityLogFn) {
  const [pageMetas, setPageMetas] = useState<AdminPageMeta[]>(INITIAL_PAGE_METAS);
  const [reviews, setReviews] = useState<AdminReview[]>(INITIAL_REVIEWS);
  const [faqs, setFaqs] = useState<AdminFaq[]>(INITIAL_FAQS);
  const [merchandising, setMerchandising] = useState<AdminMerchandising>(INITIAL_MERCHANDISING);
  const [settings, setSettings] = useState<AdminSettings>(INITIAL_SETTINGS);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  const settingsRef = useRef<AdminSettings>(settings);
  const notificationLoadErrorShown = useRef(false);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Refresh settings from database (stable identity to avoid infinite re-render loops in consumer components)
  const refreshSettings = useCallback(async () => {
    try {
      const data = tokenStorage.get()
        ? await adminApi.getSettings().catch(() => systemApi.getSettings())
        : await systemApi.getSettings();
      if (data) {
        setSettings((prev) => ({ ...prev, ...data }));
        return data as AdminSettings;
      }
    } catch {
      /* non-fatal */
    }
    return settingsRef.current;
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!tokenStorage.get()) {
      setNotifications([]);
      notificationLoadErrorShown.current = false;
      return;
    }

    try {
      const items = await notificationsApi.getNotifications();
      notificationLoadErrorShown.current = false;
      setNotifications(
        items.map((item) => {
          const createdAt = new Date(item.createdAt);
          return {
            id: String(item.id),
            title: item.title,
            message: item.message,
            time: Number.isNaN(createdAt.getTime())
              ? ""
              : new Intl.DateTimeFormat(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(createdAt),
            read: item.read,
            type: item.type,
            link: item.link,
          };
        }),
      );
    } catch (error) {
      if (!notificationLoadErrorShown.current) {
        notificationLoadErrorShown.current = true;
        toast.error("Could not load notifications", {
          description: error instanceof Error ? error.message : "Please try again later.",
        });
      }
    }
  }, []);

  useEffect(() => {
    void refreshNotifications();
    const interval = window.setInterval(() => void refreshNotifications(), 60_000);
    return () => window.clearInterval(interval);
  }, [refreshNotifications]);

  // Sync settings from backend MySQL database on mount
  useEffect(() => {
    let isMounted = true;
    const fetcher = tokenStorage.get()
      ? adminApi.getSettings().catch(() => systemApi.getSettings())
      : systemApi.getSettings();

    fetcher
      .then((data) => {
        if (!isMounted || !data) return;
        setSettings((prev) => ({ ...prev, ...data }));
      })
      .catch((error: unknown) => {
        console.warn("Could not load store settings:", error);
      })
      .finally(() => {
        if (isMounted) setIsLoadingSettings(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Sync reviews from backend MySQL database on mount
  useEffect(() => {
    let isMounted = true;
    if (tokenStorage.get()) {
      adminApi
        .getReviews()
        .then((data: any) => {
          if (!isMounted || !data) return;
          const reviewItems = Array.isArray(data) ? data : data.reviews || [];
          if (Array.isArray(reviewItems)) {
            const formatted: AdminReview[] = reviewItems.map((r: any) => ({
              id: String(r.id),
              productName: r.productName || "Japanese Skincare",
              productSlug: r.productSlug || "",
              customerName: r.name || "Customer",
              rating: r.rating || 5,
              date:
                r.date ||
                new Date(r.createdAt || Date.now()).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }),
              comment: r.comment || "",
              verified: Boolean(r.verified),
              status: r.status || "approved",
              adminReply: r.adminReply || undefined,
              images: parseReviewImages(r.images),
            }));
            // Directly synchronize state from backend database so deleted reviews are removed
            setReviews(formatted);
          }
        })
        .catch(() => {});

      adminApi
        .getFaqs()
        .then((data: any[]) => {
          if (!isMounted || !Array.isArray(data)) return;
          setFaqs(
            data.map((f) => ({
              id: String(f.id),
              category: f.category,
              question: f.question,
              answer: f.answer,
              order: Number(f.order ?? 0),
              active: Boolean(f.active ?? true),
            })),
          );
        })
        .catch(() => {});
    } else {
      systemApi
        .getFaqs()
        .then((data: any[]) => {
          if (!isMounted || !Array.isArray(data)) return;
          setFaqs(
            data.map((f) => ({
              id: String(f.id),
              category: f.category,
              question: f.question,
              answer: f.answer,
              order: Number(f.order ?? 0),
              active: Boolean(f.active ?? true),
            })),
          );
        })
        .catch(() => {});
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Real-time synchronization of customer reviews across storefront and admin panel
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleNewReview = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && detail.id) {
        setReviews((prev) => {
          if (prev.some((r) => r.id === String(detail.id))) return prev;
          const newAdminReview: AdminReview = {
            id: String(detail.id),
            productName: detail.productName || "Japanese Skincare",
            productSlug: detail.productSlug || "",
            customerName: detail.customerName || detail.name || "Customer",
            rating: Number(detail.rating || 5),
            date: detail.date || "Just now",
            comment: detail.comment || "",
            verified: Boolean(detail.verified ?? true),
            status: "approved",
            adminReply: detail.adminReply || undefined,
            images: parseReviewImages(detail.images),
          };
          return [newAdminReview, ...prev];
        });
      }
    };

    window.addEventListener("gjsc_review_added", handleNewReview);
    return () => {
      window.removeEventListener("gjsc_review_added", handleNewReview);
    };
  }, []);

  // PAGE META ACTIONS
  const updatePageMeta = useCallback(
    (id: string, updates: Partial<AdminPageMeta>) => {
      setPageMetas((prev) =>
        prev.map((pm) =>
          pm.id === id
            ? { ...pm, ...updates, lastUpdated: new Date().toISOString().slice(0, 10) }
            : pm,
        ),
      );
      addActivityLog("Updated Page SEO/Content", id);
    },
    [addActivityLog],
  );

  // REVIEWS ACTIONS
  const updateReviewStatus = useCallback(
    (id: string, status: AdminReview["status"]) => {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      addActivityLog("Moderated Review", id, `Status: ${status}`);
      const numericId = Number(id);
      if (!isNaN(numericId)) {
        adminApi.moderateReview(numericId, { status }).catch(() => {});
      }
      if (typeof window !== "undefined") {
        if (status === "hidden") {
          window.dispatchEvent(new CustomEvent("gjsc_review_deleted", { detail: { id } }));
        } else {
          window.dispatchEvent(
            new CustomEvent("gjsc_review_status_updated", { detail: { id, status } }),
          );
        }
      }
    },
    [addActivityLog],
  );

  const replyReview = useCallback(
    (id: string, reply: string) => {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, adminReply: reply } : r)));
      addActivityLog("Replied to Review", id);
      const numericId = Number(id);
      if (!isNaN(numericId)) {
        adminApi.moderateReview(numericId, { adminReply: reply }).catch(() => {});
      }
    },
    [addActivityLog],
  );

  const deleteReview = useCallback(
    (id: string) => {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      addActivityLog("Deleted Review", id);
      const numericId = Number(id);
      if (!isNaN(numericId)) {
        adminApi.deleteReview(numericId).catch(() => {});
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("gjsc_review_deleted", { detail: { id } }));
      }
    },
    [addActivityLog],
  );

  // FAQS ACTIONS
  const addFaq = useCallback(
    (faq: Omit<AdminFaq, "id">): AdminFaq => {
      const tempId = `faq-${Date.now()}`;
      const newFaq: AdminFaq = { ...faq, id: tempId };
      setFaqs((prev) => [newFaq, ...prev]);
      addActivityLog("Created FAQ", newFaq.question);
      adminApi
        .createFaq({
          category: faq.category,
          question: faq.question,
          answer: faq.answer,
          order: Number(faq.order ?? 0),
          active: Boolean(faq.active ?? true),
        })
        .then((created: any) => {
          if (created?.id) {
            setFaqs((prev) =>
              prev.map((f) =>
                f.id === tempId
                  ? {
                      id: String(created.id),
                      category: created.category,
                      question: created.question,
                      answer: created.answer,
                      order: Number(created.order ?? 0),
                      active: Boolean(created.active ?? true),
                    }
                  : f,
              ),
            );
          }
        })
        .catch(() => {});
      return newFaq;
    },
    [addActivityLog],
  );

  const updateFaq = useCallback(
    (id: string, updates: Partial<AdminFaq>) => {
      setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
      addActivityLog("Updated FAQ", id);
      const numericId = Number(id);
      if (!isNaN(numericId)) {
        adminApi.updateFaq(numericId, updates).catch(() => {});
      }
    },
    [addActivityLog],
  );

  const deleteFaq = useCallback(
    (id: string) => {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      addActivityLog("Deleted FAQ", id);
      const numericId = Number(id);
      if (!isNaN(numericId)) {
        adminApi.deleteFaq(numericId).catch(() => {});
      }
    },
    [addActivityLog],
  );

  // MERCHANDISING & SETTINGS
  const updateMerchandising = useCallback(
    (updates: Partial<AdminMerchandising>) => {
      setMerchandising((prev) => ({ ...prev, ...updates }));
      addActivityLog("Updated Merchandising", "Banners & Tickers");
    },
    [addActivityLog],
  );

  const updateSettings = useCallback(
    async (updates: Partial<AdminSettings>) => {
      setSettings((prev) => ({ ...prev, ...updates }));
      addActivityLog("Updated Settings", "Logistics & Payments");
      try {
        const persisted = await adminApi.updateSettings(updates);
        if (persisted) {
          setSettings((prev) => ({ ...prev, ...persisted }));
        }
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("gjsc_settings_synced", { detail: updates }));
          localStorage.setItem("gjsc_settings_timestamp", Date.now().toString());
        }
      } catch (err) {
        console.warn("Could not persist settings to backend:", err);
        throw err;
      }
    },
    [addActivityLog],
  );

  const updatePaymentSettings = useCallback(
    async (updates: Record<string, any>) => {
      setSettings((prev) => ({ ...prev, ...updates }));
      addActivityLog("Updated Payment Gateways", "COD, bKash, Nagad, Card");
      try {
        const persisted = await adminApi.updatePaymentSettings(updates);
        if (persisted) {
          setSettings((prev) => ({ ...prev, ...persisted }));
        }
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("gjsc_settings_synced", { detail: updates }));
          localStorage.setItem("gjsc_settings_timestamp", Date.now().toString());
        }
        return persisted;
      } catch (err) {
        console.warn("Could not persist payment settings to backend:", err);
        throw err;
      }
    },
    [addActivityLog],
  );

  // NOTIFICATIONS
  const markNotificationRead = useCallback(
    (id: string) => {
      const previous = notifications;
      setNotifications((items) =>
        items.map((notification) =>
          notification.id === id ? { ...notification, read: true } : notification,
        ),
      );
      void notificationsApi.markRead(id).catch((error: unknown) => {
        setNotifications(previous);
        toast.error("Could not update notification", {
          description: error instanceof Error ? error.message : "Please try again later.",
        });
      });
    },
    [notifications],
  );

  const markAllNotificationsRead = useCallback(() => {
    const previous = notifications;
    setNotifications((items) => items.map((notification) => ({ ...notification, read: true })));
    void notificationsApi.markAllRead().catch((error: unknown) => {
      setNotifications(previous);
      toast.error("Could not update notifications", {
        description: error instanceof Error ? error.message : "Please try again later.",
      });
    });
  }, [notifications]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    void notificationsApi.clearAll().catch((error: unknown) => {
      toast.error("Could not clear notifications", {
        description: error instanceof Error ? error.message : "Please try again later.",
      });
      void refreshNotifications();
    });
  }, [refreshNotifications]);

  const resetPageMetas = useCallback(() => setPageMetas(INITIAL_PAGE_METAS), []);
  const resetReviews = useCallback(() => setReviews(INITIAL_REVIEWS), []);
  const resetFaqs = useCallback(() => setFaqs(INITIAL_FAQS), []);
  const resetMerchandising = useCallback(() => setMerchandising(INITIAL_MERCHANDISING), []);
  const resetSettings = useCallback(() => setSettings(INITIAL_SETTINGS), []);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return {
    pageMetas,
    setPageMetas,
    reviews,
    setReviews,
    faqs,
    setFaqs,
    merchandising,
    setMerchandising,
    settings,
    setSettings,
    isLoadingSettings,
    notifications,
    setNotifications,
    unreadNotifCount,
    updatePageMeta,
    updateReviewStatus,
    replyReview,
    deleteReview,
    addFaq,
    updateFaq,
    deleteFaq,
    updateMerchandising,
    updateSettings,
    updatePaymentSettings,
    refreshSettings,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    resetPageMetas,
    resetReviews,
    resetFaqs,
    resetMerchandising,
    resetSettings,
  };
}
