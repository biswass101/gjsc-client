"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { systemApi } from "@/lib/api/system";
import type { StoreAnnouncement } from "@/types";

const DISMISSED_ANNOUNCEMENT_KEY = "gjsc-dismissed-store-announcement";

export function StoreAnnouncementModal() {
  const pathname = usePathname();
  const [announcement, setAnnouncement] = useState<StoreAnnouncement | null>(null);
  const [open, setOpen] = useState(false);
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) {
      setOpen(false);
      hasLoaded.current = false;
      return;
    }
    if (hasLoaded.current) return;
    hasLoaded.current = true;
    let active = true;
    systemApi
      .getSettings()
      .then((settings) => {
        if (!active || !settings["storeAnnouncement"]?.active) return;
        const next = settings["storeAnnouncement"] as StoreAnnouncement;
        const fingerprint = JSON.stringify(next);
        if (window.sessionStorage.getItem(DISMISSED_ANNOUNCEMENT_KEY) === fingerprint) return;
        setAnnouncement(next);
        setOpen(true);
      })
      .catch((error: unknown) => {
        hasLoaded.current = false;
        console.warn("Could not load the store announcement:", error);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const dismiss = () => {
    if (announcement) {
      try {
        window.sessionStorage.setItem(DISMISSED_ANNOUNCEMENT_KEY, JSON.stringify(announcement));
      } catch (error) {
        console.warn("Could not persist store announcement dismissal:", error);
      }
    }
    setOpen(false);
  };

  if (!announcement || pathname?.startsWith("/admin")) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) dismiss();
        else setOpen(true);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {announcement.imageUrl && (
          <img
            src={announcement.imageUrl}
            alt=""
            className="-mx-6 -mt-6 mb-2 max-h-64 w-[calc(100%+3rem)] rounded-t-lg object-cover"
          />
        )}
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {announcement.title || "Store announcement"}
          </DialogTitle>
          {announcement.message && (
            <DialogDescription className="whitespace-pre-line text-sm leading-relaxed">
              {announcement.message}
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogFooter>
          {announcement.link && announcement.ctaText ? (
            <a
              href={announcement.link}
              onClick={dismiss}
              className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {announcement.ctaText}
            </a>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={dismiss}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
