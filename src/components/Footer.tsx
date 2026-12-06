"use client";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { TelegramIcon, InstagramIcon, WhatsAppIcon } from "./SocialIcons";

export default function Footer() {
  const { t, language } = useLanguage();
  const isRu = language === 'ru';
  
  return (
    <footer className="border-t border-[var(--border-color)] bg-white dark:bg-[var(--space-black)]">
      <div className="container-padded mx-auto py-12 sm:py-16 px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-8">
          <div>
            <h3 className="font-semibold mb-4 text-sm">{t('schedule')}</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <li>* {t('monFri')}</li>
              <li>* {t('satWorking')}</li>
              <li>* {t('sunDayOff')}</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">
              <Link href="/about" className="hover:text-[var(--accent-gold)] transition-colors">{t('aboutUs').replace('ABOUT US', 'About us').replace('О НАС', 'О нас')}</Link>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <li><Link href="/our-works" className="hover:text-[var(--accent-gold)]">{t('ourWorks').replace('OUR WORKS', 'Our works').replace('НАШИ РАБОТЫ', 'Наши работы')}</Link></li>
              <li><Link href="/retrofits" className="hover:text-[var(--accent-gold)]">{t('retrofits').replace('RETROFITS', 'Retrofits').replace('РЕТРОФИТЫ', 'Ретрофиты')}</Link></li>
              <li><Link href="/features-activation" className="hover:text-[var(--accent-gold)]">{t('featuresActivation').replace('FEATURES ACTIVATION', 'Features activation').replace('АКТИВАЦИЯ ФУНКЦИЙ', 'Активация функций')}</Link></li>
              <li><Link href="/power-upgrade" className="hover:text-[var(--accent-gold)]">{t('powerUpgrade').replace('POWER UPGRADE', 'Power upgrade').replace('УСИЛЕНИЕ МОЩНОСТИ', 'Усиление мощности')}</Link></li>
              <li><Link href="/accessories" className="hover:text-[var(--accent-gold)]">{t('accessories').replace('ACCESSORIES', 'Accessories').replace('АКСЕССУАРЫ', 'Аксессуары')}</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--accent-gold)]">{t('carRepair').replace('CAR REPAIR', 'Car repair').replace('РЕМОНТ АВТО', 'Ремонт авто')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">{isRu ? 'АДРЕС' : 'ADDRESS'}</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <li>Колодищанский сельсовет, 40/4</li>
              <li>Минск, Беларусь</li>
              <li>{isRu ? 'Специализированный сервис Jaguar Land Rover' : 'Dedicated Jaguar Land Rover service'}</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">{isRu ? 'СВЯЗЬ' : 'CONTACT'}</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <li><a href="https://t.me/Britline_centr" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-gold)]">Telegram</a></li>
              <li><a href="https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-gold)]">Instagram</a></li>
              <li><Link href="/#consultation" className="hover:text-[var(--accent-gold)]">{isRu ? 'Форма заявки' : 'Request form'}</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--border-color)] pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <a href="mailto:hello@britline-jlr.com" className="hover:text-[var(--accent-gold)]">hello@britline-jlr.com</a>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://t.me/Britline_centr"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
                aria-label="Telegram"
              >
                <TelegramIcon size={24} />
              </a>
              <a
                href="https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
                aria-label="Instagram"
              >
                <InstagramIcon size={24} />
              </a>
              <a
                href="https://wa.me/375445233777"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon size={24} />
              </a>
            </div>
            <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <Link href="/" className="font-semibold">Britline Centr</Link>
            </div>
            <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              © {t('allRightsReserved')}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

