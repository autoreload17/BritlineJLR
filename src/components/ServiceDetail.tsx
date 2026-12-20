import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ServiceDetail({ title, image, children }: { title: string; image: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <section className="container-padded mx-auto grid max-w-6xl gap-6 py-10 sm:gap-9 sm:py-16 lg:grid-cols-2 lg:items-center lg:gap-x-14 lg:gap-y-6 lg:py-24">
      <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl lg:col-start-2 lg:self-end">
        {title}
      </h1>
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-zinc-900 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:min-h-[480px] lg:self-stretch">
        <Image src={image} alt="" fill sizes="(max-width: 1023px) 90vw, 520px" className="object-cover" priority />
      </div>
      <div className="min-w-0 lg:col-start-2 lg:self-start">
        <div className="space-y-4 text-base leading-relaxed text-zinc-700 sm:text-lg dark:text-zinc-300">
          {children}
        </div>
        <Link href="/#consultation" className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--accent-gold)] px-8 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-gold-light)] sm:w-auto">
          {t('getAnOffer')}
        </Link>
      </div>
    </section>
  );
}
