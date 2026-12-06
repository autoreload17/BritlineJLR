"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import Link from "next/link";
import Image from "next/image";

const sectionHeading = "scroll-mt-20 text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl";
const sectionCopy = "max-w-prose text-base leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-lg";
const sketchFrame = "relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-zinc-100";
const wideSketchSizes = "(min-width: 1280px) 672px, (min-width: 768px) 55vw, 90vw";
const detailSketchSizes = "(min-width: 1280px) 336px, (min-width: 768px) 28vw, 45vw";
const valueCard = "rounded-2xl border border-[var(--border-color)] bg-white p-5 dark:bg-zinc-900/40 sm:p-6";
const valueIcon = "mb-4 flex size-10 items-center justify-center rounded-full bg-[var(--accent-gold)]/10 dark:bg-emerald-400/10";
const valueCopy = "text-base leading-relaxed text-zinc-700 dark:text-zinc-300";

export default function AboutPage() {
  const { t, language } = useLanguage();
  const isRu = language === "ru";
  
  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[60dvh] flex items-center bg-[var(--space-black)] text-white overflow-hidden">
        <Image
          src="/about/jaguar-f-pace-interior-sketch.webp"
          alt=""
          fill
          priority
          className="object-cover object-[47%_62%]"
          sizes="100vw"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/60 via-black/75 to-black/75 lg:bg-linear-to-r lg:from-black/85 lg:via-65% lg:to-black/25" />
        <div className="container-padded mx-auto max-w-7xl py-20 sm:py-28 lg:py-36 px-4 relative z-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight mb-6 lg:mb-8">
            {t('aboutUsTitle')}
          </h1>
          <p className="text-lg sm:text-xl lg:text-2xl text-zinc-100 max-w-3xl mb-6 lg:mb-8">
            {t('aboutUsSubtitle')}
          </p>
          <p className="text-base sm:text-lg text-zinc-200 max-w-2xl leading-relaxed">
            {t('aboutUsDescription')}
          </p>
        </div>
      </section>

      <section
        aria-labelledby="about-mission"
        className="container-padded mx-auto grid max-w-7xl items-center gap-6 py-12 sm:py-16 md:grid-cols-[4fr_6fr] md:gap-10 lg:gap-16 lg:py-20"
      >
        <div>
          <h2 id="about-mission" className={`${sectionHeading} mb-4`}>
            {t('aboutUsMission')}
          </h2>
          <p className={sectionCopy}>{t('aboutUsMissionText')}</p>
        </div>
        <figure className={`${sketchFrame} aspect-[16/9]`}>
          <Image
            src="/about/jaguar-f-pace-front-sketch.webp"
            alt={isRu ? "Эскиз Jaguar F‑PACE, вид спереди сбоку" : "Jaguar F‑PACE front three-quarter design sketch"}
            fill
            className="object-cover object-[center_54%]"
            sizes={wideSketchSizes}
          />
        </figure>
      </section>

      <section aria-labelledby="about-expertise" className="border-y border-[var(--border-color)] bg-white dark:bg-zinc-900/40">
        <div className="container-padded mx-auto grid max-w-7xl items-center gap-6 py-12 sm:py-16 md:grid-cols-[6fr_4fr] md:gap-10 lg:gap-16 lg:py-20">
          <div className="md:col-start-2 md:row-start-1">
            <h2 id="about-expertise" className={`${sectionHeading} mb-4`}>
              {t('aboutUsExpertise')}
            </h2>
            <p className={sectionCopy}>{t('aboutUsExpertiseText')}</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:col-start-1 md:row-start-1">
            <figure className={`${sketchFrame} aspect-[3/5]`}>
              <Image
                src="/about/jaguar-f-pace-interior-study-sketch.webp"
                alt={isRu ? "Дизайнерские эскизы приборной панели и двери Jaguar F‑PACE" : "Jaguar F‑PACE dashboard and door design studies"}
                fill
                className="object-cover"
                sizes={detailSketchSizes}
              />
            </figure>
            <div className="grid grid-rows-2 gap-2.5 sm:gap-4">
              <figure className={sketchFrame}>
                <Image
                  src="/about/jaguar-f-pace-cabin-profile-sketch.webp"
                  alt={isRu ? "Эскиз салона Jaguar F‑PACE с красной отделкой, вид сбоку" : "Side-view sketch of the Jaguar F‑PACE cabin with red trim"}
                  fill
                  className="object-cover object-[center_70%]"
                  sizes={detailSketchSizes}
                />
              </figure>
              <figure className={sketchFrame}>
                <Image
                  src="/about/jaguar-f-pace-console-sketch.webp"
                  alt={isRu ? "Эскиз центральной консоли Jaguar F‑PACE" : "Jaguar F‑PACE center console design sketch"}
                  fill
                  className="object-cover object-[center_57%]"
                  sizes={detailSketchSizes}
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-values" className="container-padded mx-auto max-w-7xl py-12 sm:py-16 lg:py-20">
        <h2 id="about-values" className={`${sectionHeading} mb-6 sm:mb-8`}>
          {t('aboutUsValues')}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {/* Quality */}
          <div className={valueCard}>
            <div className={valueIcon}>
              <svg aria-hidden="true" className="size-5 text-[var(--accent-gold)] dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold lg:text-xl">
              {t('aboutUsQuality')}
            </h3>
            <p className={valueCopy}>
              {t('aboutUsQualityText')}
            </p>
          </div>

          {/* Reliability */}
          <div className={valueCard}>
            <div className={valueIcon}>
              <svg aria-hidden="true" className="size-5 text-[var(--accent-gold)] dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold lg:text-xl">
              {t('aboutUsReliability')}
            </h3>
            <p className={valueCopy}>
              {t('aboutUsReliabilityText')}
            </p>
          </div>

          {/* Trust */}
          <div className={valueCard}>
            <div className={valueIcon}>
              <svg aria-hidden="true" className="size-5 text-[var(--accent-gold)] dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold lg:text-xl">
              {t('aboutUsTrust')}
            </h3>
            <p className={valueCopy}>
              {t('aboutUsTrustText')}
            </p>
          </div>

          {/* Experience */}
          <div className={valueCard}>
            <div className={valueIcon}>
              <svg aria-hidden="true" className="size-5 text-[var(--accent-gold)] dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold lg:text-xl">
              {t('aboutUsExperience')}
            </h3>
            <p className={valueCopy}>
              {t('aboutUsExperienceText')}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-commitment" className="container-padded mx-auto max-w-7xl pb-12 sm:pb-16 lg:pb-20">
        <div className="grid items-center gap-6 rounded-3xl border border-[var(--border-color)] bg-white p-5 dark:bg-zinc-900/40 sm:p-8 md:grid-cols-[5fr_6fr] md:gap-8 lg:gap-12">
          <div>
            <h2 id="about-commitment" className={`${sectionHeading} mb-4`}>
              {t('aboutUsCommitment')}
            </h2>
            <p className={sectionCopy}>{t('aboutUsCommitmentText')}</p>
            <Link
              href="/contact"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent-gold)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-gold-light)] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {t('contacts')}
            </Link>
          </div>
          <figure className={`${sketchFrame} aspect-[16/9]`}>
            <Image
              src="/about/jaguar-f-pace-rear-sketch.webp"
              alt={isRu ? "Эскиз Jaguar F‑PACE, вид сзади сбоку" : "Jaguar F‑PACE rear three-quarter design sketch"}
              fill
              className="object-cover object-[center_54%]"
              sizes={wideSketchSizes}
            />
          </figure>
        </div>
      </section>
    </div>
  );
}

