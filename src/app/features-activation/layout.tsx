import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/features-activation");

export default function FeaturesActivationLayout({ children }: { children: ReactNode }) {
  return children;
}
