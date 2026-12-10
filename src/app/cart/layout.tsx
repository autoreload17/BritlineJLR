import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  ...createPageMetadata("/cart", "Корзина", "Выбранные услуги Britline Centr."),
  robots: { index: false, follow: true },
};

export default function CartLayout({ children }: { children: ReactNode }) {
  return children;
}
