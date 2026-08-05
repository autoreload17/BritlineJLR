"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import Link from "next/link";
import Image from "next/image";

export default function AboutPage() {
  const { t } = useLanguage();
  
  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[60dvh] flex items-center bg-[var(--space-black)] text-white overflow-hidden">
        <Image src="/about/range-rover-reveal-hero.jpeg" alt="Range Rover Sport presentation" fill priority className="object-cover object-center opacity-55" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30 pointer-events-none" />
        <div className="container-padded mx-auto max-w-7xl py-20 sm:py-28 lg:py-36 px-4 relative z-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight mb-6 lg:mb-8">
            {t('aboutUsTitle')}
          </h1>
          <p className="text-lg sm:text-xl lg:text-2xl text-zinc-300 max-w-3xl mb-6 lg:mb-8">
            {t('aboutUsSubtitle')}
          </p>
          <p className="text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
            {t('aboutUsDescription')}
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="container-padded mx-auto max-w-7xl py-12 sm:py-16 lg:py-20 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-6 lg:mb-8 text-zinc-900 dark:text-white">
              {t('aboutUsMission')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('aboutUsMissionText')}
            </p>
          </div>
          <div className="relative min-h-[360px] sm:min-h-[440px] overflow-hidden rounded-2xl lg:rounded-3xl border border-[var(--border-color)] shadow-lg">
            <Image src="/about/range-rover-front-detail.jpeg" alt="Range Rover Sport front lighting detail" fill className="object-cover transition-transform duration-700 hover:scale-[1.03]" sizes="(max-width: 1024px) 100vw, 50vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* Expertise Section */}
      <section className="bg-zinc-50 dark:bg-zinc-900/30 py-12 sm:py-16 lg:py-20">
        <div className="container-padded mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 order-2 lg:order-1">
              <div className="relative min-h-[300px] sm:min-h-[420px] overflow-hidden rounded-2xl lg:rounded-3xl border border-[var(--border-color)] shadow-lg">
                <Image src="/about/range-rover-stage.jpeg" alt="Range Rover Sport presentation stage" fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="relative min-h-[144px] sm:min-h-[202px] overflow-hidden rounded-2xl lg:rounded-3xl border border-[var(--border-color)] shadow-lg">
                  <Image src="/about/range-rover-studio.jpeg" alt="Range Rover Sport studio presentation" fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                </div>
                <div className="relative min-h-[144px] sm:min-h-[202px] overflow-hidden rounded-2xl lg:rounded-3xl border border-[var(--border-color)] shadow-lg">
                  <Image src="/about/land-rover-driver.jpeg" alt="Land Rover performance driver" fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-6 lg:mb-8 text-zinc-900 dark:text-white">
                {t('aboutUsExpertise')}
              </h2>
              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t('aboutUsExpertiseText')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="container-padded mx-auto max-w-7xl py-12 sm:py-16 lg:py-20 px-4">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 lg:mb-12 text-zinc-900 dark:text-white">
          {t('aboutUsValues')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Quality */}
          <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 lg:mb-6">
              <svg className="w-6 h-6 lg:w-8 lg:h-8 text-[var(--accent-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h3 className="text-lg lg:text-xl xl:text-2xl font-semibold mb-3 lg:mb-4 text-zinc-900 dark:text-white">
              {t('aboutUsQuality')}
            </h3>
            <p className="text-sm lg:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('aboutUsQualityText')}
            </p>
          </div>

          {/* Reliability */}
          <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 lg:mb-6">
              <svg className="w-6 h-6 lg:w-8 lg:h-8 text-[var(--accent-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg lg:text-xl xl:text-2xl font-semibold mb-3 lg:mb-4 text-zinc-900 dark:text-white">
              {t('aboutUsReliability')}
            </h3>
            <p className="text-sm lg:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('aboutUsReliabilityText')}
            </p>
          </div>

          {/* Trust */}
          <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 lg:mb-6">
              <svg className="w-6 h-6 lg:w-8 lg:h-8 text-[var(--accent-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg lg:text-xl xl:text-2xl font-semibold mb-3 lg:mb-4 text-zinc-900 dark:text-white">
              {t('aboutUsTrust')}
            </h3>
            <p className="text-sm lg:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('aboutUsTrustText')}
            </p>
          </div>

          {/* Experience */}
          <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 lg:mb-6">
              <svg className="w-6 h-6 lg:w-8 lg:h-8 text-[var(--accent-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg lg:text-xl xl:text-2xl font-semibold mb-3 lg:mb-4 text-zinc-900 dark:text-white">
              {t('aboutUsExperience')}
            </h3>
            <p className="text-sm lg:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('aboutUsExperienceText')}
            </p>
          </div>
        </div>
      </section>

      {/* Commitment Section */}
      <section className="container-padded mx-auto max-w-7xl py-12 sm:py-16 lg:py-20 px-4">
        <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-6 lg:mb-8 text-zinc-900 dark:text-white">
            {t('aboutUsCommitment')}
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8 lg:mb-12 max-w-4xl">
            {t('aboutUsCommitmentText')}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-6 lg:px-8 py-3 lg:py-4 rounded-full bg-[var(--accent-gold)] text-white text-base lg:text-lg font-semibold hover:opacity-90 transition-opacity shadow-lg hover:shadow-xl"
            >
              {t('contacts')}
            </Link>
            <Link
              href="/vehicles"
              className="inline-flex items-center justify-center px-6 lg:px-8 py-3 lg:py-4 rounded-full border-2 border-[var(--border-color)] bg-white dark:bg-[var(--space-black)] text-base lg:text-lg font-semibold hover:border-[var(--accent-gold)] transition-all"
            >
              {t('vehicles')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

