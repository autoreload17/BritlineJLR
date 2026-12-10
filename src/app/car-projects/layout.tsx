import type { ReactNode } from "react";
import { getPublicPageMetadata } from "@/lib/siteMetadata";

export const metadata = getPublicPageMetadata("/car-projects");

export default function CarProjectsLayout({ children }: { children: ReactNode }) {
  return children;
}
