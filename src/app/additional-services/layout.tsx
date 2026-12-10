import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/additional-services");

export default function AdditionalServicesLayout({ children }: { children: ReactNode }) {
  return children;
}
