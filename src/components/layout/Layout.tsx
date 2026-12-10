"use client";

import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { FloatingChat } from "./FloatingChat";

export function Layout({
  children,
  minimalMobile = false,
}: {
  children: ReactNode;
  minimalMobile?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header minimalMobile={minimalMobile} />
      <main className="flex-1">{children}</main>
      <div className={minimalMobile ? "hidden md:block" : undefined}>
        <Footer />
      </div>
      <div className={minimalMobile ? "hidden md:block" : undefined}>
        <CartDrawer />
      </div>
      <div className={minimalMobile ? "hidden md:block" : undefined}>
        <FloatingChat />
      </div>
    </div>
  );
}
