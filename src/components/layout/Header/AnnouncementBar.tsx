"use client";

import { useEffect, useRef, useState } from "react";
import { systemApi } from "@/lib/api/system";
import type { StoreAnnouncement } from "@/types";

export function AnnouncementBar() {
  const [isPaused, setIsPaused] = useState(false);
  const [announcement, setAnnouncement] = useState<StoreAnnouncement | null>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    systemApi
      .getSettings()
      .then((settings) => {
        const savedAnnouncement = settings["storeAnnouncement"] as StoreAnnouncement | undefined;
        const hasText = Boolean(
          savedAnnouncement?.message?.trim() || savedAnnouncement?.title?.trim(),
        );
        if (active && savedAnnouncement?.active && hasText) {
          setAnnouncement(savedAnnouncement);
        }
      })
      .catch((error: unknown) => {
        console.warn("Could not load the storefront announcement bar:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = marqueeRef.current;
    if (!el) return;

    const handleMouseEnter = () => setIsPaused(true);
    const handleMouseLeave = () => setIsPaused(false);

    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      el.removeEventListener("mouseenter", handleMouseEnter);
      el.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [announcement]);

  if (!announcement) return null;

  const announcementText = announcement.message.trim() || announcement.title.trim();
  const ticker = (
    <div
      ref={marqueeRef}
      className={`flex animate-marquee whitespace-nowrap ${isPaused ? "animation-paused" : ""}`}
      style={{ animationPlayState: isPaused ? "paused" : "running" }}
    >
      {[0, 1, 2, 3].map((copy) => (
        <span key={copy} className="px-2 shrink-0">
          {announcementText} ·
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="bg-foreground text-background overflow-hidden whitespace-nowrap py-1.5 text-[9px] sm:text-[10px] tracking-[0.16em] uppercase flex items-center h-7 select-none border-b border-background/10"
      role="status"
      aria-live="polite"
      aria-label="Announcements"
    >
      {announcement.link ? <a href={announcement.link}>{ticker}</a> : ticker}
    </div>
  );
}