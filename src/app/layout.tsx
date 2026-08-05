import type { Metadata } from "next";
import Image from "next/image";

export const dynamic = "force-dynamic";
import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import { LanguageProvider } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NavLinks from "@/components/NavLinks";
import Footer from "@/components/Footer";
import { TelegramIcon, InstagramIcon, WhatsAppIcon } from "@/components/SocialIcons";
import Logo from "@/components/Logo";
import AnimatedFavicon from "@/components/AnimatedFavicon";
import "./globals.css";

export const metadata: Metadata = {
  title: "Britline Centr",
  description:
    "Britline Centr — специализированный сервис Jaguar Land Rover в Минске. Диагностика, программирование блоков, активация скрытых функций, retrofit, установка оригинальных опций и обслуживание JLR на уровне официального дилера.",
  metadataBase: new URL("https://www.britline-jlr.com"),
  icons: { 
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/favicon.ico", sizes: "32x32" }
    ],
    apple: [
      { url: "/apple-icon.svg", type: "image/svg+xml", sizes: "180x180" }
    ],
    shortcut: [
      { url: "/apple-icon.svg", type: "image/svg+xml" }
    ]
  },
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "https://www.britline-jlr.com",
  },
  openGraph: {
    title: "Britline Centr",
    description:
      "Britline Centr — специализированный сервис Jaguar Land Rover в Минске. Диагностика, программирование блоков, активация скрытых функций, retrofit, установка оригинальных опций и обслуживание JLR на уровне официального дилера.",
    url: "https://www.britline-jlr.com",
    siteName: "Britline Centr",
    locale: "ru_RU",
    type: "website",
    images: [
      {
        url: "https://www.britline-jlr.com/logos/land-rover.png",
        width: 1200,
        height: 630,
        alt: "Britline Centr",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Britline Centr",
    description:
      "Britline Centr — специализированный сервис Jaguar Land Rover в Минске. Диагностика, программирование блоков, retrofit и обслуживание JLR.",
    images: ["https://www.britline-jlr.com/logos/land-rover.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[var(--background)] text-[var(--foreground)]">
        <AnimatedFavicon />
        <LanguageProvider>
          <header className="sticky top-0 z-50 glass">
            <nav className="container-padded mx-auto flex h-14 sm:h-16 items-center justify-between px-3 sm:px-4 md:px-6 lg:px-8">
              <div className="header-brand-group shrink-0">
                <div className="flex flex-col items-center logo-wrapper">
                  <Logo />
                  <div className="mt-1 mx-auto flex-shrink-0 logo-stripe" />
                </div>
                <div className="header-brand-logos" aria-label="JLR, Jaguar and Land Rover">
                  <Image src="/logos/jlr-modern.svg" alt="JLR" width={36} height={32} className="header-jlr-logo" priority />
                  <Image src="/logos/jaguar.png" alt="Jaguar" width={62} height={62} className="header-jaguar-logo" priority />
                  <Image src="/logos/land-rover.png" alt="Land Rover" width={48} height={48} className="header-land-rover-logo" priority />
                </div>
              </div>
              
              {/* Desktop Navigation - показывается на lg и выше (1024px+) */}
              <div className="hidden lg:flex items-center gap-1.5 lg:gap-2 xl:gap-3 2xl:gap-4 text-xs lg:text-sm xl:text-base">
                <NavLinksClient />
              </div>
              
              {/* Desktop Right Side - показывается на lg и выше (1024px+) */}
              <div className="hidden lg:flex items-center gap-1.5 lg:gap-2 xl:gap-3 2xl:gap-4 shrink-0">
                <LanguageSwitcher />
                <div className="flex items-center gap-1 lg:gap-1.5 xl:gap-2">
                  <a
                    href="https://t.me/Britline_centr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:opacity-80 transition-opacity"
                    aria-label="Telegram"
                  >
                    <TelegramIcon size={16} className="lg:w-[18px] lg:h-[18px]" />
                  </a>
                  <a
                    href="https://www.instagram.com/britline_centr?igsh=MWlidDNyOHM2MjcyYQ%3D%3D&utm_source=qr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:opacity-80 transition-opacity"
                    aria-label="Instagram"
                  >
                    <InstagramIcon size={16} className="lg:w-[18px] lg:h-[18px]" />
                  </a>
                  <a
                    href="https://wa.me/375445233777"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:opacity-80 transition-opacity"
                    aria-label="WhatsApp"
                  >
                    <WhatsAppIcon size={16} className="lg:w-[18px] lg:h-[18px]" />
                  </a>
                </div>
                {/* Телефоны - показываются только на xl и выше (1280px+) */}
                <div className="hidden xl:flex items-center gap-2 2xl:gap-3 text-xs xl:text-sm font-medium">
                  <Link href="/contact" className="hover:opacity-80 transition-opacity whitespace-nowrap">Минск · Колодищи</Link>
                </div>
              </div>
              
              {/* Mobile Menu Button - показывается только на мобильных */}
              <MobileMenu />
            </nav>
          </header>
          <main className="min-h-[calc(100dvh-56px)] sm:min-h-[calc(100dvh-64px)]">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}

function NavLinksClient() {
  return <NavLinks />;
}
