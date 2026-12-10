import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Архив моделей | Britline Centr",
  description: null,
  alternates: null,
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: true },
};

export default function VehiclesLayout({ children }: { children: ReactNode }) {
  return children;
}
