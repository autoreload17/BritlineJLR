"use client";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PortfolioPage() {
  const { language } = useLanguage();
  const isRu = language === "ru";
  return (
    <section className="container-padded mx-auto max-w-6xl py-16 sm:py-20 px-4">
      <div className="rounded-3xl border-2 border-[var(--border-color)] bg-white dark:bg-[var(--space-black)] p-8 sm:p-10 lg:p-12 shadow-lg">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent-gold)] font-semibold mb-4">
          Britline Centr
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {isRu ? "Портфолио работ" : "Work portfolio"}
        </h1>
        <p className="mt-5 max-w-2xl text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {isRu
            ? "Здесь собраны выполненные проекты: retrofit, программирование, обслуживание и дооснащение автомобилей Jaguar Land Rover."
            : "Completed Jaguar Land Rover projects: retrofit, programming, maintenance and original option installation."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/our-works" className="h-11 px-6 rounded-full bg-[var(--accent-gold)] text-white font-medium inline-flex items-center justify-center hover:opacity-90 transition-opacity">
            {isRu ? "Смотреть работы" : "View works"}
          </Link>
          <Link href="/#consultation" className="h-11 px-6 rounded-full border-2 border-[var(--border-color)] font-medium inline-flex items-center justify-center hover:border-[var(--accent-gold)] transition-colors">
            {isRu ? "Записаться" : "Book a visit"}
          </Link>
        </div>
      </div>
    </section>
  );
}
