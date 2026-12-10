import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/our-works");

export default function OurWorksLayout({ children }: { children: ReactNode }) {
  return children;
}
