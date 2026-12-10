import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  ...createPageMetadata("/services", "Каталог услуг", "Каталог услуг сервиса Britline Centr."),
  robots: { index: false, follow: true },
};

export default function ServicesPage() {
  return (
    <section className="container-padded mx-auto max-w-6xl py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Services</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">Interactive model selector and live pricing calculator coming soon.</p>
    </section>
  );
}















