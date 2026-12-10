import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/portfolio");

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return children;
}
