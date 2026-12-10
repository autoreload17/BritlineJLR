"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import { TelegramIcon, InstagramIcon, WhatsAppIcon } from "./SocialIcons";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { t, language } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;

    const dismissMenu = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", dismissMenu);
    return () => document.removeEventListener("keydown", dismissMenu);
  }, [isOpen]);

  return (
    <>
      {/* Burger Button - показывается до lg (1024px) */}
      <button
        ref={menuButton}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden flex flex-col gap-1.5 p-2 min-w-[44px] min-h-[44px] items-center justify-center"
        aria-label={language === "ru" ? "Меню" : "Menu"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "mobile-navigation" : undefined}
      >
        <span
          className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
            isOpen ? "rotate-45 translate-y-2" : ""
          }`}
        />
        <span
          className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
            isOpen ? "opacity-0" : ""
          }`}
        />
        <span
          className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
            isOpen ? "-rotate-45 -translate-y-2" : ""
          }`}
        />
      </button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-x-0 bottom-0 top-14 z-40 bg-black/60 sm:top-16 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
          <nav
            id="mobile-navigation"
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-3.5rem-1px)] overflow-y-auto overscroll-contain border-b border-[var(--border-color)] bg-background sm:max-h-[calc(100dvh-4rem-1px)] lg:hidden"
          >
            <div className="container-padded mx-auto py-4 sm:py-5">
              <div className="flex flex-col gap-3 sm:gap-4">
                <Link
                  href="/about"
                  className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2.5 sm:py-2 min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  {t('aboutUs')}
                </Link>
                <Link
                  href="/our-works"
                  className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2.5 sm:py-2 min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  {t('ourWorks')}
                </Link>
                <Link
                  href="/car-projects"
                  className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2.5 sm:py-2 min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  {t('carProjects')}
                </Link>
                <Link
                  href="/contact"
                  className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2.5 sm:py-2 min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  {t('contacts')}
                </Link>
                <div className="border-t border-[var(--border-color)] pt-4 mt-2">
                  <LanguageSwitcher fullWidth={true} />
                </div>
                <div className="border-t border-[var(--border-color)] pt-4 mt-2">
                  <div className="flex flex-col gap-2.5 sm:gap-2">
                    <a
                      href="https://t.me/Britline_centr"
                      className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2 min-h-[44px] flex items-center"
                      onClick={() => setIsOpen(false)}
                    >
                      Telegram
                    </a>
                    <a
                      href="https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr"
                      className="text-base sm:text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-gold)] transition-colors py-2 min-h-[44px] flex items-center"
                      onClick={() => setIsOpen(false)}
                    >
                      Instagram
                    </a>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-5 mt-4 sm:mt-5">
                    <a
                      href="https://t.me/Britline_centr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:opacity-80 transition-opacity"
                      aria-label="Telegram"
                      onClick={() => setIsOpen(false)}
                    >
                      <TelegramIcon size={24} />
                    </a>
                    <a
                      href="https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:opacity-80 transition-opacity"
                      aria-label="Instagram"
                      onClick={() => setIsOpen(false)}
                    >
                      <InstagramIcon size={24} />
                    </a>
                    <a
                      href="https://wa.me/375445233777"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:opacity-80 transition-opacity"
                      aria-label="WhatsApp"
                      onClick={() => setIsOpen(false)}
                    >
                      <WhatsAppIcon size={24} />
                    </a>
                  </div>
                </div>
                <div className="pt-4">
                  <Link
                    href="/#consultation"
                    onClick={() => setIsOpen(false)}
                    className="block w-full text-center px-6 py-3 rounded-lg bg-[var(--accent-gold)] text-white font-semibold hover:opacity-90 transition-opacity min-h-[44px]"
                  >
                    {t('getAnOffer')}
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </>
      )}

    </>
  );
}
