import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/contact");

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
