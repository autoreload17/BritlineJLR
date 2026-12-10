import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/about");

export default function AboutLayout({ children }: { children: ReactNode }) {
  return children;
}
