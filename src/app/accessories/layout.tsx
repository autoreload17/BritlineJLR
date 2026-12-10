import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/accessories");

export default function AccessoriesLayout({ children }: { children: ReactNode }) {
  return children;
}
