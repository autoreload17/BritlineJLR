"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export default function RetrofitsPage() {
  const { language } = useLanguage();
  const isRu = language === "ru";

  const services = isRu
    ? [
        {
          number: "01",
          title: "Блоки управления двигателем",
          text: "Если блок перестал выходить на связь после сбоя или неудачного обновления, сначала выясняем причину и проверяем состояние данных. Затем восстанавливаем программную часть и тестируем блок на автомобиле.",
          image: "/images/programming/engine-control-unit.png",
          alt: "Блок управления двигателем",
        },
        {
          number: "02",
          title: "Блоки SRS и crash data",
          text: "После срабатывания системы безопасности удаляем crash data и возвращаем блок SRS в рабочее состояние. Обязательно проверяем обмен данными со всеми связанными модулями и повторно читаем ошибки.",
          image: "/images/programming/srs-control-unit.png",
          alt: "Блок управления системой SRS",
        },
        {
          number: "03",
          title: "12V Li-ion аккумуляторы",
          text: "Работаем с 12-вольтовыми литий-ионными аккумуляторами Land Rover: проводим диагностику, устраняем неисправности и восстанавливаем электронику батареи. После ремонта программируем аккумулятор и проверяем его под нагрузкой.",
          image: "/images/programming/land-rover-12v-li-ion-battery.png",
          alt: "12-вольтовый литий-ионный аккумулятор Land Rover",
        },
      ]
    : [
        {
          number: "01",
          title: "Engine control modules",
          text: "If a module stops communicating after a fault or unsuccessful update, we first identify the cause and assess its data. We then recover the software and test the module on the vehicle.",
          image: "/images/programming/engine-control-unit.png",
          alt: "Engine control module",
        },
        {
          number: "02",
          title: "SRS modules and crash data",
          text: "After a safety-system deployment, we clear crash data and return the SRS module to working order. Communication with all related modules is checked and the vehicle is scanned again for faults.",
          image: "/images/programming/srs-control-unit.png",
          alt: "SRS control module",
        },
        {
          number: "03",
          title: "12V Li-ion batteries",
          text: "We work with Land Rover 12-volt lithium-ion batteries, diagnosing faults and repairing the battery electronics. Once repaired, the battery is programmed and tested under load.",
          image: "/images/programming/land-rover-12v-li-ion-battery.png",
          alt: "Land Rover 12-volt lithium-ion battery",
        },
      ];

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)]">
      <section className="container-padded mx-auto max-w-6xl px-4 py-14 sm:py-20 lg:py-24">
        <div className="max-w-4xl">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-[var(--accent-gold)] dark:text-emerald-300">Britline centr</p>
          <h1
            className="text-[clamp(1.375rem,6.5vw,2.35rem)] font-bold uppercase leading-[1.08] tracking-tight [overflow-wrap:anywhere] sm:text-[clamp(2.35rem,5vw,4.5rem)] sm:leading-[1.02]"
            style={{ textWrap: "balance" }}
          >
            {isRu ? "Программирование и восстановление" : "Programming and recovery"}
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
            {isRu
              ? "Занимаемся сложными работами с электроникой Jaguar и Land Rover. Восстанавливаем блоки после программных сбоев, ДТП и затопления, ремонтируем 12V Li-ion аккумуляторы и привязываем ключи к автомобилю."
              : "We handle complex electronic work on Jaguar and Land Rover vehicles, recovering modules after software faults, accidents and flooding, repairing 12V Li-ion batteries and pairing keys to the vehicle."}
          </p>
        </div>
      </section>

      <section className="container-padded mx-auto max-w-6xl px-4 pb-14 sm:pb-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.number}
              className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-950">
                <Image
                  src={service.image}
                  alt={service.alt}
                  fill
                  className="object-cover transition-transform duration-700 hover:scale-[1.035]"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  unoptimized
                />
              </div>
              <div className="p-6 sm:p-7">
                <div className="mb-3 text-xs tracking-[0.2em] text-[var(--accent-gold)] dark:text-emerald-300">{service.number}</div>
                <h2 className="mb-3 text-2xl font-semibold leading-tight">{service.title}</h2>
                <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">{service.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container-padded mx-auto max-w-6xl px-4 pb-14 sm:pb-20 lg:pb-24">
        <article className="mb-6 rounded-3xl bg-[var(--space-black)] p-7 text-white shadow-xl sm:p-9 lg:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-emerald-300">
                {isRu ? "Программные работы" : "Software services"}
              </p>
              <h2 className="mb-4 text-3xl font-semibold leading-tight sm:text-4xl">
                {isRu ? "Обновление ПО и дооснащение" : "Software updates and retrofit"}
              </h2>
              <p className="max-w-2xl leading-relaxed text-zinc-300">
                {isRu
                  ? "Программируем электронные модули, активируем предусмотренные заводом функции и интегрируем оригинальные опции так, чтобы все системы автомобиля работали согласованно."
                  : "We program electronic modules, activate factory-supported features and integrate genuine options so that all vehicle systems continue to work together correctly."}
              </p>
            </div>

            <ul className="grid gap-3 text-base text-zinc-100 sm:text-lg">
              {(isRu
                ? ["Обновление ПО", "Активация скрытых функций", "Программирование блоков", "Retrofit и оригинальные опции"]
                : ["Software updates", "Hidden feature activation", "Control module programming", "Retrofit and genuine options"]
              ).map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="grid grid-cols-2 gap-px overflow-hidden bg-zinc-200 dark:bg-zinc-800">
              <div className="relative row-span-2 min-h-[260px] bg-black">
                <Image
                  src="/images/programming/keys/jaguar-key.png"
                  alt={isRu ? "Оригинальный ключ Jaguar" : "Original Jaguar key"}
                  fill
                  className="object-contain p-3 transition-transform duration-700 hover:scale-[1.035]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                  unoptimized
                />
              </div>
              <div className="relative min-h-[130px] bg-white">
                <Image
                  src="/images/programming/keys/land-rover-key-front.png"
                  alt={isRu ? "Оригинальный ключ Land Rover, вид спереди" : "Original Land Rover key, front view"}
                  fill
                  className="object-contain p-2 transition-transform duration-700 hover:scale-[1.035]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                  unoptimized
                />
              </div>
              <div className="relative min-h-[130px] bg-white">
                <Image
                  src="/images/programming/keys/land-rover-key-back.png"
                  alt={isRu ? "Оригинальный ключ Land Rover, вид сзади" : "Original Land Rover key, rear view"}
                  fill
                  className="object-contain p-2 transition-transform duration-700 hover:scale-[1.035]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                  unoptimized
                />
              </div>
            </div>
            <div className="p-7 sm:p-9">
              <h2 className="mb-3 text-2xl font-semibold">
                {isRu ? "Ключи с привязкой к автомобилю" : "Vehicle key programming"}
              </h2>
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                {isRu
                  ? "Прописываем ключи Jaguar и Land Rover в электронные системы автомобиля. После привязки проверяем оба ключа: открытие и закрытие дверей, дистанционные функции и запуск двигателя."
                  : "We register Jaguar and Land Rover keys in the vehicle's electronic systems. After pairing, both keys are checked for locking, unlocking, remote functions and engine start."}
              </p>
            </div>
          </article>

          <article className="rounded-3xl border border-zinc-200 bg-zinc-50 p-7 dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-9">
            <h2 className="mb-3 text-2xl font-semibold">
              {isRu ? "Восстановление после ДТП и затопления" : "Recovery after accidents and flooding"}
            </h2>
            <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
              {isRu
                ? "Автомобили после ДТП или попадания воды требуют последовательной проверки всей электроники. Находим повреждённые цепи и блоки, восстанавливаем данные, устраняем проблемы со связью между модулями и только потом собираем систему для итоговой проверки."
                : "Vehicles affected by an accident or water ingress require a methodical electronic inspection. We locate damaged circuits and modules, recover data, restore module communication and complete a final system check."}
            </p>
          </article>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent-gold)] px-8 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            {isRu ? "Записаться" : "Book a visit"}
          </Link>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {isRu ? "Перед началом работ проводим диагностику." : "Every job begins with diagnostics."}
          </p>
        </div>
      </section>
    </div>
  );
}
