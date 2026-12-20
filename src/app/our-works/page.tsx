"use client";
import { useDeferredLoad } from "@/components/useDeferredLoad";
import { useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

type Work = {
  id: string;
  images: string[]; // Array of image paths
  titleEn: string;
  titleRu: string;
  descriptionEn: string;
  descriptionRu: string;
  order: number;
  createdAt: string;
};

export default function OurWorksPage() {
  const { t, language } = useLanguage();
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadWorks = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/works");
      const data = await res.json();
      setLoadFailed(false);
      if (!res.ok || !Array.isArray(data)) throw new Error("Invalid works response");
      setWorks(data);
    } catch (error) {
      setLoadFailed(true);
      console.error("Failed to load works:", error);
      setWorks([]);
    } finally {
      setLoading(false);
    }
  }, []);
  useDeferredLoad(loadWorks, undefined);


  return (
    <section className="container-padded mx-auto max-w-6xl py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{t('ourWorks').replace('OUR WORKS', 'Our Works').replace('НАШИ РАБОТЫ', 'Наши работы')}</h1>
      
      {loading ? (
        <div className="mt-10 flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block w-8 h-8 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{t('loading')}</p>
          </div>
        </div>
      ) : loadFailed ? (
        <div className="mt-10 text-center text-zinc-600 dark:text-zinc-400" role="status">
          <p>{language === "ru" ? "Не удалось загрузить работы" : "Could not load the work gallery"}</p>
          <button type="button" onClick={() => { setLoading(true); void loadWorks(); }} className="mt-2 font-medium underline">
            {language === "ru" ? "Повторить" : "Try again"}
          </button>
        </div>
      ) : works.length === 0 ? (
        <div className="mt-10 text-center text-zinc-600 dark:text-zinc-400">
          {language === "ru" ? "Работы пока не опубликованы" : "No work has been published yet"}
        </div>
      ) : (
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {works.map((work) => (
            <Link
              key={work.id}
              href={`/our-works/${work.id}`}
              className="rounded-2xl border border-[var(--border-color)] overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
            >
              <article className="h-full flex flex-col">
                <div className="relative h-48 bg-silver/20 dark:bg-zinc-800/30">
                  {work.images && work.images.length > 0 && work.images[0] ? (
                    <>
                      <Image
                        src={work.images[0]}
                        alt={language === 'ru' ? work.titleRu : work.titleEn}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      {work.images.length > 1 && (
                        <div className="absolute top-2 right-2 bg-black/75 text-white text-xs font-semibold tabular-nums px-2 py-1 rounded">
                          +{work.images.length - 1}
                        </div>
                      )}
                    </>
                  ) : null}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h2 className="text-lg font-semibold mb-2 group-hover:text-[var(--accent-gold)] transition-colors">
                    {language === 'ru' ? work.titleRu : work.titleEn}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 flex-1">
                    {language === 'ru' ? work.descriptionRu : work.descriptionEn}
                  </p>
                  <div className="mt-3 text-xs text-[var(--accent-gold)] opacity-0 group-hover:opacity-100 transition-opacity">
                    {t('readMore') || 'Read more →'}
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
      
      <div className="mt-10 flex items-center justify-center">
        <Link
          href="/#consultation"
          className="inline-flex h-12 items-center px-6 rounded-full bg-[var(--accent-gold)] text-white font-medium hover:opacity-90 transition-opacity"
        >
          {t('getAnOffer')}
        </Link>
      </div>
    </section>
  );
}
