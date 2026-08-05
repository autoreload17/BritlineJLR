"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { TelegramIcon, InstagramIcon, WhatsAppIcon } from "@/components/SocialIcons";

const MAP_EMBED_URL = "https://www.google.com/maps?q=Britline%20%D1%86%D0%B5%D0%BD%D1%82%D1%80%2C%20%D0%9A%D0%BE%D0%BB%D0%BE%D0%B4%D0%B8%D1%89%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9%20%D1%81%D0%B5%D0%BB%D1%8C%D1%81%D0%BE%D0%B2%D0%B5%D1%82%2C%2040%2F4&z=17&output=embed";

export default function ContactPage() {
  const { t, language } = useLanguage();
  const isRu = language === "ru";

  const socialLinks = [
    {
      name: "Telegram",
      detail: "@Britline_centr",
      href: "https://t.me/Britline_centr",
      icon: TelegramIcon,
    },
    {
      name: "Instagram",
      detail: "@britline_centr",
      href: "https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr",
      icon: InstagramIcon,
    },
    {
      name: "WhatsApp",
      detail: "+375 44 523-37-77",
      href: "https://wa.me/375445233777",
      icon: WhatsAppIcon,
    },
  ];

  return (
    <section className="container-padded mx-auto max-w-7xl py-12 sm:py-16 lg:py-20 px-4">
      <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight mb-8 lg:mb-12 text-zinc-900 dark:text-white">
        {t("contacts")}
      </h1>

      <div className="mt-8 lg:mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 xl:gap-12">
        <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-semibold mb-3 text-zinc-900 dark:text-white">
            {isRu ? "Минск" : "Minsk"}
          </h2>
          <p className="text-sm lg:text-base xl:text-lg text-zinc-600 dark:text-zinc-400 mb-5">
            {isRu ? "Колодищанский сельсовет, 40/4" : "Kolodishchansky selsovet, 40/4"}
          </p>

          <div className="overflow-hidden rounded-xl lg:rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-100 dark:bg-zinc-900">
            <iframe
              title={isRu ? "Britline на Google Картах" : "Britline on Google Maps"}
              src={MAP_EMBED_URL}
              width="100%"
              height="250"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full grayscale-[15%] contrast-[1.04]"
            />
          </div>
        </div>

        <div className="rounded-2xl lg:rounded-3xl border-2 border-[var(--border-color)] p-6 lg:p-8 xl:p-10 bg-white dark:bg-[var(--space-black)] shadow-lg hover:shadow-xl transition-shadow">
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-semibold mb-3 text-zinc-900 dark:text-white">
            {isRu ? "Связаться с нами" : "Contact us"}
          </h2>
          <p className="text-sm lg:text-base xl:text-lg text-zinc-600 dark:text-zinc-400 mb-6">
            {isRu ? "Выберите удобный способ связи." : "Choose the most convenient way to contact us."}
          </p>

          <div className="space-y-3">
            {socialLinks.map(({ name, detail, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 p-4 hover:border-[var(--accent-gold)]/50 hover:bg-[var(--accent-gold)]/5 transition-all"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold)]/10">
                  <Icon size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-white">{name}</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">{detail}</p>
                </div>
                <span className="text-[var(--accent-gold)] transition-transform group-hover:translate-x-1">→</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
