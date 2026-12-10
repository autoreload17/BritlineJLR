import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/power-upgrade");

export default function PowerUpgradeLayout({ children }: { children: ReactNode }) {
  return children;
}
