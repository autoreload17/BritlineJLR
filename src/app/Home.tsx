"use client";
import { checkVehicleId, VehicleIdField } from "@/components/VehicleIdField";
import { completeSubmission, submissionKey } from "@/lib/submission-key";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { TelegramIcon, InstagramIcon, WhatsAppIcon } from "@/components/SocialIcons";
import BrandLogos from "@/components/BrandLogos";
import { ContactMap, ContactPhones } from "@/components/ContactOptions";
import { inquiryReasons } from "@/lib/consultation";

const heroPhotos = [
  "/hero/range-rover-gt-exterior.webp",
  "/hero/range-rover-gt-interior.webp",
  "/hero/range-rover-gt-chamber.webp",
];
const heroPhotoStorageKey = "britline-home-hero-photo";

const inquiryFieldClassName = "min-w-0 w-full rounded-lg border border-[var(--border-color)] bg-white px-3 text-base transition-colors focus:border-[var(--accent-gold)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)] dark:bg-[var(--space-black)]";
const contactSocialLinks = [
  { name: "Telegram", href: "https://t.me/Britline_centr", icon: TelegramIcon },
  { name: "Instagram", href: "https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr", icon: InstagramIcon },
  { name: "WhatsApp", href: "https://wa.me/375445233777", icon: WhatsAppIcon },
];

// Keep the selected photo when React remounts the page within the same document.
let documentHeroPhoto: string | undefined;

function selectHeroPhoto() {
  if (documentHeroPhoto) return documentHeroPhoto;

  try {
    const previousPhoto = window.sessionStorage.getItem(heroPhotoStorageKey);
    const previousIndex = heroPhotos.findIndex((photo) => photo === previousPhoto);
    documentHeroPhoto = heroPhotos[(previousIndex + 1) % heroPhotos.length];
    window.sessionStorage.setItem(heroPhotoStorageKey, documentHeroPhoto);
  } catch {
    documentHeroPhoto ??= heroPhotos[Math.floor(Math.random() * heroPhotos.length)];
  }

  return documentHeroPhoto;
}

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

function OurWorksSection() {
  const { t, language } = useLanguage();
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorks() {
      try {
        const res = await fetch("/api/admin/works");
        const data = await res.json();
        const worksArray = Array.isArray(data) ? data : [];
        // Show only first 8 works on homepage
        setWorks(worksArray.slice(0, 8));
      } catch (error) {
        console.error("Failed to load works:", error);
        setWorks([]);
      } finally {
        setLoading(false);
      }
    }
    void loadWorks();
  }, []);

  const scrollLeft = () => {
    const container = document.getElementById('our-works-carousel');
    if (container) {
      const cards = container.querySelectorAll('.carousel-card');
      if (cards.length === 0) return;

      const containerRect = container.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;

      // Find the card that is currently closest to center
      let closestIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const distance = Math.abs(cardCenter - containerCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      // Scroll to previous card
      if (closestIndex > 0) {
        const prevCard = cards[closestIndex - 1] as HTMLElement;
        const cardRect = prevCard.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2 - containerRect.left;
        const scrollTarget = container.scrollLeft + cardCenter - containerRect.width / 2;

        container.scrollTo({
          left: Math.max(0, scrollTarget),
          behavior: 'smooth'
        });
      }
    }
  };

  const scrollRight = () => {
    const container = document.getElementById('our-works-carousel');
    if (container) {
      const cards = container.querySelectorAll('.carousel-card');
      if (cards.length === 0) return;

      const containerRect = container.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;

      // Find the card that is currently closest to center
      let closestIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const distance = Math.abs(cardCenter - containerCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      // Determine next card index
      const nextIndex = closestIndex === 0 ? 1 : closestIndex + 1;

      // Scroll to the target card
      if (nextIndex < cards.length) {
        const nextCard = cards[nextIndex] as HTMLElement;
        const cardRect = nextCard.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2 - containerRect.left;
        const scrollTarget = container.scrollLeft + cardCenter - containerRect.width / 2;

        container.scrollTo({
          left: Math.max(0, scrollTarget),
          behavior: 'smooth'
        });
      }
    }
  };

  if (loading) {
    return (
      <section className="container-padded mx-auto max-w-6xl py-12 sm:py-16 px-4">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white">{t('ourWorks').replace('OUR WORKS', 'Our works').replace('НАШИ РАБОТЫ', 'Наши работы')}</h2>
          <Link href="/our-works" className="text-sm sm:text-base text-[var(--accent-gold)] hover:underline font-medium whitespace-nowrap ml-4 dark:text-emerald-300">
            {t('seeAll')}
          </Link>
        </div>

        {/* Mobile/Tablet: Carousel skeleton */}
        <div className="relative lg:hidden">
          <div id="our-works-carousel" className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-3 sm:pb-2 pl-9 sm:pl-10 pr-9 sm:pr-10">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="carousel-card w-[calc(100vw-3.5rem)] min-w-[calc(100vw-3.5rem)] sm:w-[calc(50%-12px)] sm:min-w-[calc(50%-12px)] rounded-2xl sm:rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex-shrink-0 snap-center bg-white dark:bg-zinc-900/50">
                <div className="aspect-video bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 animate-pulse" />
                <div className="p-4">
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-2" />
                  <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop: Grid skeleton */}
        <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6 xl:gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900/50 flex flex-col" style={{ minHeight: '380px' }}>
              <div className="h-48 lg:h-56 xl:h-64 bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 animate-pulse" />
              <div className="p-4 lg:p-5 flex flex-col flex-1">
                <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-3" />
                <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (works.length === 0) {
    return null; // Don't show section if no works
  }

  return (
    <section className="container-padded mx-auto max-w-6xl py-12 sm:py-16 px-4">
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white">{t('ourWorks').replace('OUR WORKS', 'Our works').replace('НАШИ РАБОТЫ', 'Наши работы')}</h2>
        <Link href="/our-works" className="text-sm sm:text-base text-[var(--accent-gold)] hover:underline font-medium whitespace-nowrap ml-4 dark:text-emerald-300">
          {t('seeAll')}
        </Link>
      </div>

      {/* Mobile/Tablet: Carousel */}
      <div className="relative lg:hidden">
        <div id="our-works-carousel" className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-3 sm:pb-2 pl-9 sm:pl-10 pr-9 sm:pr-10">
          {works.map((work) => (
            <Link
              key={work.id}
              href={`/our-works/${work.id}`}
              className="carousel-card group w-[calc(100vw-3.5rem)] min-w-[calc(100vw-3.5rem)] sm:w-[calc(50%-12px)] sm:min-w-[calc(50%-12px)] flex-shrink-0 snap-center rounded-2xl sm:rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30 transition-all duration-300 cursor-pointer bg-white dark:bg-zinc-900/50 hover:-translate-y-1 active:translate-y-0"
            >
              <div className="relative aspect-video bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 overflow-hidden">
                {work.images && work.images.length > 0 && work.images[0] ? (
                  <>
                    <Image
                      src={work.images[0]}
                      alt={language === 'ru' ? work.titleRu : work.titleEn}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="(max-width: 640px) 100vw, 50vw"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {work.images.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2.5 py-1.5 rounded-full font-semibold tabular-nums shadow-lg">
                        +{work.images.length - 1}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-400 dark:text-zinc-500 text-sm">
                    {language === 'ru' ? work.titleRu : work.titleEn}
                  </div>
                )}
              </div>
              <div className="p-4 bg-white dark:bg-zinc-900/50">
                <h3 className="text-base sm:text-sm font-semibold line-clamp-2 mb-2 text-zinc-900 dark:text-zinc-100 group-hover:text-[var(--accent-gold)] transition-colors duration-300 leading-tight">
                  {language === 'ru' ? work.titleRu : work.titleEn}
                </h3>
                <p className="text-sm sm:text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {language === 'ru' ? work.descriptionRu : work.descriptionEn}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Navigation arrows for mobile/tablet */}
        {works.length > 1 && (
          <>
            <button
              onClick={scrollLeft}
              className="absolute left-2 sm:left-3 top-[calc(18px+108px)] sm:top-[calc(22px+144px)] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 dark:bg-black/80 backdrop-blur-sm border-2 border-white/40 dark:border-zinc-300/40 shadow-2xl flex items-center justify-center hover:bg-black/90 dark:hover:bg-black/90 hover:border-[var(--accent-gold)] hover:shadow-[var(--accent-gold)]/50 active:scale-95 transition-all duration-200 z-30 group touch-manipulation"
              aria-label="Previous"
            >
              <span className="text-base sm:text-lg text-white group-hover:text-[var(--accent-gold)] transition-colors font-bold">←</span>
            </button>
            <button
              onClick={scrollRight}
              className="absolute right-2 sm:right-3 top-[calc(18px+108px)] sm:top-[calc(22px+144px)] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 dark:bg-black/80 backdrop-blur-sm border-2 border-white/40 dark:border-zinc-300/40 shadow-2xl flex items-center justify-center hover:bg-black/90 dark:hover:bg-black/90 hover:border-[var(--accent-gold)] hover:shadow-[var(--accent-gold)]/50 active:scale-95 transition-all duration-200 z-30 group touch-manipulation"
              aria-label="Next"
            >
              <span className="text-base sm:text-lg text-white group-hover:text-[var(--accent-gold)] transition-colors font-bold">→</span>
            </button>
          </>
        )}
      </div>

      {/* Desktop: Grid - Larger cards similar to Top Orders */}
      <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6 xl:gap-8">
        {works.map((work) => (
          <Link
            key={work.id}
            href={`/our-works/${work.id}`}
            className="group rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-2xl hover:shadow-black/20 dark:hover:shadow-black/40 transition-all duration-300 cursor-pointer bg-white dark:bg-zinc-900/50 hover:-translate-y-1 active:translate-y-0 backdrop-blur-sm flex flex-col"
            style={{ minHeight: '380px' }}
          >
            <div className="relative h-48 lg:h-56 xl:h-64 bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 overflow-hidden flex-shrink-0">
              {work.images && work.images.length > 0 && work.images[0] ? (
                <>
                  <Image
                    src={work.images[0]}
                    alt={language === 'ru' ? work.titleRu : work.titleEn}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 33vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {work.images.length > 1 && (
                    <div className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2.5 py-1.5 rounded-full font-semibold tabular-nums shadow-lg">
                      +{work.images.length - 1}
                    </div>
                  )}
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-zinc-400 dark:text-zinc-500 text-sm">
                  {language === 'ru' ? work.titleRu : work.titleEn}
                </div>
              )}
            </div>
            <div className="p-4 lg:p-5 bg-white dark:bg-zinc-900/50 flex flex-col flex-1">
              <h3 className="text-base lg:text-lg font-semibold line-clamp-2 mb-2 lg:mb-3 text-zinc-900 dark:text-zinc-100 group-hover:text-[var(--accent-gold)] transition-colors duration-300 leading-tight">
                {language === 'ru' ? work.titleRu : work.titleEn}
              </h3>
              <p className="text-sm lg:text-base text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                {language === 'ru' ? work.descriptionRu : work.descriptionEn}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home({ submissionId }: { submissionId: string }) {
  const { t, language } = useLanguage();
  const [cookieAccepted, setCookieAccepted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [heroPhoto, setHeroPhoto] = useState(documentHeroPhoto);
  const [submitting, setSubmitting] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState<"sent" | "error" | null>(null);
  const submissionPending = useRef(false);
  const [receipt, setReceipt] = useState({ number: "", delivered: false });
  const [formVersion, setFormVersion] = useState(0);

  // Read browser storage after hydration.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      setHeroPhoto(selectHeroPhoto());
      try { setCookieAccepted(localStorage.getItem("britline-jlr-cookie-accepted") === "true"); } catch { /* storage disabled */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Handle cookie acceptance
  const handleCookieAccept = () => {
    setCookieAccepted(true);
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('britline-jlr-cookie-accepted', 'true'); } catch { /* storage disabled */ }
    }
  };


  const isRu = language === 'ru';
  const homeCopy = {
    heroTitle: isRu
      ? 'Сервис Jaguar Land\u00a0Rover в Минске'
      : 'Jaguar Land\u00a0Rover service in Minsk',
    heroDescription: isRu
      ? 'Диагностика, ремонт, программирование и дооснащение. Гарантия на выполненные работы.'
      : 'Diagnostics, repairs, programming and retrofits. Warranty on completed work.',
    services: isRu
      ? [
          {
            title: 'Сервис и ремонт',
            description: 'Сервисное обслуживание, ремонт автоэлектрики, двигателя и подвески. Работаем с учётом регламентов и технических особенностей каждого автомобиля JLR.',
            details: ['Сервисное обслуживание', 'Ремонт автоэлектрики', 'Ремонт двигателя', 'Ремонт подвески'],
            image: '/images/services/service-repair-jaguar-e-type.webp',
            link: '/contact',
          },
          {
            title: 'Программирование и дооснащение',
            description: 'Программирование электронных модулей, активация заводских функций и интеграция оригинальных опций с корректной логикой работы.',
            details: ['Обновление ПО', 'Программирование блоков', 'Активация функций', 'Retrofit и оригинальные опции'],
            image: '/images/services/programming-retrofit-range-rover-interior.webp',
            link: '/retrofits',
          },
          {
            title: 'Дополнительные услуги',
            description: 'Дополнительные работы для комфортной и безопасной эксплуатации автомобиля — от ремонта рулевого управления до сезонного обслуживания.',
            details: ['Ремонт электрореек', 'Проточка тормозных дисков', 'Заправка кондиционера', 'Шиномонтаж'],
            image: '/images/services/additional-services-jaguar-f-pace-svr-wheel.webp',
            link: '/additional-services',
          },
        ]
      : [
          {
            title: 'Service and repair',
            description: 'Scheduled maintenance, auto electrical, engine and suspension repair, carried out with the regulations and technical specifics of each JLR vehicle in mind.',
            details: ['Scheduled maintenance', 'Auto electrical repair', 'Engine repair', 'Suspension repair'],
            image: '/images/services/service-repair-jaguar-e-type.webp',
            link: '/contact',
          },
          {
            title: 'Programming and retrofit',
            description: 'Electronic module programming, factory feature activation and integration of genuine options with correct system logic.',
            details: ['Software updates', 'Module programming', 'Feature activation', 'Retrofit and genuine options'],
            image: '/images/services/programming-retrofit-range-rover-interior.webp',
            link: '/retrofits',
          },
          {
            title: 'Additional services',
            description: 'Additional work for comfortable and safe vehicle operation, from electric steering rack repair to seasonal maintenance.',
            details: ['Electric steering rack repair', 'Brake disc resurfacing', 'Air conditioning recharge', 'Tyre service'],
            image: '/images/services/additional-services-jaguar-f-pace-svr-wheel.webp',
            link: '/additional-services',
          },
        ],
    facts: isRu
      ? [
          'Специализация только на Jaguar Land Rover',
          'Дилерское программное обеспечение и профильный инструмент',
          'Более 5 лет практического опыта команды с JLR',
          'Гарантия на установленные запчасти и выполненные работы',
          'Wi‑Fi, парковка и удобный прием автомобилей из всей Беларуси',
        ]
      : [
          'Focused exclusively on Jaguar Land Rover',
          'Dealer-level software and specialist equipment',
          'More than 5 years of hands-on JLR experience',
          'Warranty on installed parts and completed work',
          'Wi‑Fi, parking and convenient reception for clients from across Belarus',
        ],
    contactTitle: isRu ? 'Контакты' : 'Contacts',
    addressLabel: isRu ? 'Адрес' : 'Address',
    address: isRu ? 'Колодищанский сельсовет, 40/4\nМинск, Беларусь' : 'Kolodishchansky selsovet, 40/4\nMinsk, Belarus',
    formTitle: isRu ? 'Оставить заявку' : 'Request a consultation',
    formDesc: isRu ? 'Оставьте контакт и VIN. Мы уточним комплектацию и согласуем время визита.' : 'Leave your contact and VIN so we can check your vehicle specification and arrange your visit.',
    inquiryContact: isRu ? 'Телефон, email или ник в соцсети' : 'Phone, email or social media username',
    inquiryContactExample: isRu ? 'Например, Telegram @username' : 'For example, Telegram @username',
    inquiryReason: isRu ? 'Причина обращения' : 'Reason for contacting us',
    inquiryReasonPrompt: isRu ? 'Выберите причину' : 'Select a reason',
    inquiryDescription: isRu ? 'Краткое описание' : 'Brief description',
    inquiryDescriptionPrompt: isRu ? 'Опишите, что нужно сделать или что беспокоит' : 'Describe the work you need or the issue you noticed',
    inquirySubmit: isRu ? 'Отправить' : 'Send request',
  };

  const handleOfferSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionPending.current) return;

    const form = event.currentTarget;
    if (!checkVehicleId(form, isRu)) return;
    const fields = new FormData(form);
    fields.delete("submissionId");
    submissionPending.current = true;
    setSubmitting(true);
    setInquiryStatus(null);

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Idempotency-Key": await submissionKey("consultation", Array.from(fields)),
        },
        body: fields,
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Consultation was not saved");
      }

      form.reset();
      completeSubmission("consultation");
      setFormVersion(v => v + 1);
      setReceipt({ number: result.orderId.slice(-10).toUpperCase(), delivered: result.telegramDelivered === true });
      setInquiryStatus("sent");
    } catch {
      setInquiryStatus("error");
    } finally {
      submissionPending.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[60dvh] sm:min-h-[80dvh] flex items-center bg-[var(--space-black)] text-white overflow-hidden">
        {heroPhoto && (
          <Image
            src={heroPhoto}
            alt=""
            fill
            unoptimized
            loading="eager"
            fetchPriority="high"
            className="pointer-events-none object-cover object-[center_60%]"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-linear-to-b from-black/80 via-black/75 via-70% to-black/35 lg:bg-linear-to-r lg:from-black/85 lg:via-65% lg:to-black/25"
        />

        {/* Content */}
        <div className="relative z-10 container-padded mx-auto w-full max-w-6xl py-12 sm:py-20 px-4">
          <h1 className="mb-4 max-w-3xl text-balance text-[clamp(32px,5vw,56px)] font-semibold leading-tight">
            {homeCopy.heroTitle}
          </h1>
          <p className="mb-8 max-w-xl text-[17px] leading-relaxed text-white sm:text-lg">
            {homeCopy.heroDescription}
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#consultation"
              className="h-12 sm:h-11 px-6 sm:px-5 rounded-full bg-[var(--accent-gold)] text-white text-base sm:text-sm font-semibold inline-flex items-center justify-center min-h-[44px] sm:min-h-0 shadow-lg hover:shadow-xl active:scale-95 transition-all"
            >
              {t('getAnOffer')}
            </a>
            <a
              href="#contacts"
              className="h-12 sm:h-11 px-6 sm:px-5 rounded-full border-2 border-white/40 bg-black/30 text-base sm:text-sm font-semibold inline-flex items-center justify-center min-h-[44px] sm:min-h-0 hover:bg-black/50 active:scale-95 transition-all"
            >
              {homeCopy.contactTitle}
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="container-padded mx-auto max-w-6xl scroll-mt-16 py-12 sm:py-20 px-4">
        <div className="max-w-3xl mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl font-semibold mb-3 text-zinc-900 dark:text-white">{t('services')}</h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {isRu
              ? 'Полный цикл работ для Jaguar и Land Rover — от планового обслуживания до ремонта двигателя, от ремонта подвески до сложной электроники и заводского дооснащения.'
              : 'A complete range of work for Jaguar and Land Rover — from scheduled maintenance to complex electronics and factory-level upgrades.'}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {homeCopy.services.map((service, index) => (
            <Link
              key={service.title}
              href={service.link}
              className="group relative flex min-h-[460px] flex-col justify-end rounded-3xl overflow-hidden border border-white/10 bg-[var(--space-black)] text-white shadow-xl hover:shadow-2xl transition-all duration-500 sm:min-h-[520px]"
            >
              <Image
                src={service.image}
                alt={service.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                sizes="(max-width: 1024px) 100vw, 33vw"
                unoptimized
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/95 via-black/75 via-70% to-black/15" />
              <div className="relative p-6 sm:p-7 flex flex-col">
                <div className="text-xs tracking-[0.22em] uppercase text-white/80 mb-3">0{index + 1}</div>
                <h3 className="text-2xl font-semibold mb-3 leading-tight">{service.title}</h3>
                <p className="text-sm text-zinc-100 leading-relaxed mb-5">{service.description}</p>
                <div className="space-y-2 mb-6">
                  {service.details.map((detail) => (
                    <div key={detail} className="flex items-center gap-3 text-sm text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 flex-shrink-0" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:text-emerald-200 group-focus-visible:text-emerald-200 transition-colors">
                  {t('goToServices')} <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <OurWorksSection />

      <BrandLogos />

      {/* FEW FACTS */}
      <section className="container-padded mx-auto max-w-6xl py-12 sm:py-16 px-4">
        <h2 className="text-2xl sm:text-3xl font-semibold mb-8">{t('fewFactsAboutUs')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {[
            {
              icon: (
                <svg className="w-6 h-6 text-[var(--accent-gold)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              ),
              text: homeCopy.facts[0]
            },
            {
              icon: (
                <svg className="w-6 h-6 text-[var(--accent-gold)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ),
              text: homeCopy.facts[1]
            },
            {
              icon: (
                <svg className="w-6 h-6 text-[var(--accent-gold)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              text: homeCopy.facts[2]
            },
            {
              icon: (
                <svg className="w-6 h-6 text-[var(--accent-gold)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              text: homeCopy.facts[3]
            },
            {
              icon: (
                <svg className="w-6 h-6 text-[var(--accent-gold)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              ),
              text: homeCopy.facts[4]
            }
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-zinc-600 dark:text-zinc-400">
              <div className="mt-0.5">
                {item.icon}
              </div>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section
        id="contacts"
        aria-labelledby="contacts-title"
        className="container-padded mx-auto max-w-6xl scroll-mt-20 pb-12 pt-4 sm:pb-16 sm:pt-6"
      >
        <div className="grid gap-7 rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-sm dark:bg-zinc-900/45 sm:p-8 lg:grid-cols-2 lg:gap-10 lg:p-10">
          <div className="min-w-0">
            <h2 id="contacts-title" className="mb-4 text-2xl font-semibold sm:text-3xl">
              {homeCopy.contactTitle}
            </h2>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <ContactPhones isRu={isRu} />
              <ul className="flex gap-2">
                {contactSocialLinks.map(({ name, href, icon: Icon }) => (
                  <li key={name}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      title={name}
                      className="inline-flex size-11 items-center justify-center rounded-full border border-zinc-200/70 transition-colors hover:border-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-gold)] dark:border-zinc-700"
                    >
                      <Icon size={22} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <h3 className="mb-1 text-sm font-medium">{homeCopy.addressLabel}</h3>
            <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {homeCopy.address}
            </p>
            <ContactMap isRu={isRu} height={168} />

            <div className="mt-5 border-t border-[var(--border-color)] pt-4">
              <h3 className="mb-2 text-sm font-medium">{t('schedule')}</h3>
              <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                <li>{t('monFri')}</li>
                <li>{t('satWorking')}</li>
                <li>{t('sunDayOff')}</li>
              </ul>
            </div>
          </div>

          <section
            id="consultation"
            aria-labelledby="consultation-title"
            className="min-w-0 scroll-mt-20 border-t border-[var(--border-color)] pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"
          >
            <h2 id="consultation-title" className="mb-2 text-2xl font-semibold sm:text-3xl">
              {homeCopy.formTitle}
            </h2>
            <p className="mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {homeCopy.formDesc}
            </p>

            <form key={formVersion} action="/consultation" method="post" onSubmit={handleOfferSubmit} aria-busy={submitting} className="grid items-start gap-3 sm:grid-cols-2">
              <input type="hidden" name="submissionId" value={submissionId} />
              <input type="hidden" name="language" value={language} />
              <label className="grid min-w-0 gap-1">
                <span className="text-sm font-medium">{t('name')}</span>
                <input
                  type="text"
                  name="name"
                  pattern=".*\S.*"
                  autoComplete="name"
                  maxLength={120}
                  className={`${inquiryFieldClassName} h-11`}
                  required
                />
              </label>
              <VehicleIdField className={inquiryFieldClassName + " h-11"} />
              <label className="grid min-w-0 gap-1 sm:col-span-2">
                <span className="text-sm font-medium">{homeCopy.inquiryContact}</span>
                <input
                  type="text"
                  name="contact"
                  autoComplete="on"
                  pattern=".*\S.*"
                  className={`${inquiryFieldClassName} h-11`}
                  placeholder={homeCopy.inquiryContactExample}
                  maxLength={160}
                  required
                />
              </label>
              <label className="grid min-w-0 gap-1 sm:col-span-2">
                <span className="text-sm font-medium">{homeCopy.inquiryReason}</span>
                <select name="reason" defaultValue="" className={`${inquiryFieldClassName} h-11`} required>
                  <option value="" disabled>{homeCopy.inquiryReasonPrompt}</option>
                  {inquiryReasons.map((option) => (
                    <option key={option.value} value={option.value}>{option[language]}</option>
                  ))}
                </select>
              </label>
              <label className="grid min-w-0 gap-1 sm:col-span-2">
                <span className="text-sm font-medium">{homeCopy.inquiryDescription}</span>
                <textarea
                  name="description"
                  rows={2}
                  maxLength={800}
                  placeholder={homeCopy.inquiryDescriptionPrompt}
                  onChange={({ currentTarget }) => {
                    currentTarget.setCustomValidity(currentTarget.value.trim() ? "" : homeCopy.inquiryDescriptionPrompt);
                  }}
                  className={`${inquiryFieldClassName} resize-y py-2`}
                  required
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 rounded-lg bg-[var(--accent-gold)] px-4 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-gold)]/90 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
              >
                {submitting ? t('submitting') : homeCopy.inquirySubmit}
              </button>
            </form>
            <p role="status" className={inquiryStatus === "error"
              ? "mt-3 text-sm font-medium text-red-700 dark:text-red-300"
              : "text-sm font-medium text-[var(--accent-gold)] dark:text-emerald-300"}>
              {inquiryStatus === "sent" && <span className="mt-3 block">{isRu ? "Заявка №" : "Request #"}{receipt.number}{isRu ? " сохранена." : " saved."}{" "}
                {receipt.delivered && (isRu ? "Сервису отправлено уведомление. " : "The service team has been notified. ")}
                {isRu ? "Мы свяжемся с вами в ближайшее время." : "We’ll contact you soon."}</span>}
              {inquiryStatus === "error" && t('failedToSubmitRequest')}
            </p>
          </section>
        </div>
      </section>

      {/* COOKIE BAR */}
      {mounted && !cookieAccepted && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-[#3b3b3b] text-white/90 shadow-lg">
          <div className="container-padded mx-auto max-w-6xl py-3 px-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
            <div className="text-[10px] sm:text-xs flex-1">{t('cookieMessage')}</div>
            <button className="w-full sm:w-auto sm:ml-auto h-8 px-4 rounded bg-[var(--accent-gold)] text-white text-xs font-medium hover:opacity-90 transition-opacity" onClick={handleCookieAccept}>{t('accept')}</button>
          </div>
        </div>
      )}

      {/* Add padding to main content when cookie bar is visible */}
      {mounted && !cookieAccepted && (
        <style jsx global>{`
          main {
            padding-bottom: 60px;
          }
          @media (min-width: 640px) {
            main {
              padding-bottom: 0;
            }
          }
        `}</style>
      )}
    </div>
  );
}
