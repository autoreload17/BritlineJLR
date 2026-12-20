"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AdditionalServicesPage() {
  const { language } = useLanguage();
  const isRu = language === "ru";

  const services = isRu
    ? [
        { title: "Ремонт электрореек", text: "Диагностика и ремонт электрических рулевых реек с проверкой работы системы после восстановления." },
        { title: "Проточка тормозных дисков", text: "Устранение биения и неровностей рабочей поверхности тормозных дисков с контролем допустимой толщины." },
        { title: "Заправка кондиционера", text: "Проверка работы климатической системы, поиск утечек и заправка кондиционера необходимым количеством хладагента." },
        { title: "Шиномонтаж", text: "Сезонная замена шин, балансировка колёс и проверка их состояния перед установкой на автомобиль." },
      ]
    : [
        { title: "Electric steering rack repair", text: "Diagnostics and repair of electric steering racks, followed by a complete system operation check." },
        { title: "Brake disc resurfacing", text: "Correction of brake disc runout and surface irregularities with minimum-thickness verification." },
        { title: "Air conditioning recharge", text: "Climate system inspection, leak detection and recharging with the correct amount of refrigerant." },
        { title: "Tyre service", text: "Seasonal tyre replacement, wheel balancing and condition checks before installation." },
      ];

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)]">
      <section className="container-padded mx-auto max-w-6xl px-4 py-14 sm:py-20 lg:py-24">
        <div className="max-w-3xl mb-10 sm:mb-14">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent-gold)] dark:text-emerald-300 mb-3">
            Britline centr
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight mb-5">
            {isRu ? "Дополнительные услуги" : "Additional services"}
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {isRu
              ? "Дополнительные работы для комфортной и безопасной эксплуатации вашего автомобиля."
              : "Additional work for comfortable and safe operation of your vehicle."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {services.map((service, index) => (
            <article
              key={service.title}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm"
            >
              <div className="text-xs tracking-[0.2em] text-[var(--accent-gold)] dark:text-emerald-300 mb-4">
                0{index + 1}
              </div>
              <h2 className="text-2xl font-semibold mb-3">{service.title}</h2>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{service.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 sm:mt-12">
          <Link
            href="/#consultation"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent-gold)] px-7 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            {isRu ? "Записаться" : "Book a visit"}
          </Link>
        </div>
      </section>
    </div>
  );
}
