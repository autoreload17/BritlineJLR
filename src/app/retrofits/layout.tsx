import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/retrofits");

export default function RetrofitsLayout({ children }: { children: ReactNode }) {
  return children;
}
