import type { Metadata } from "next";

export const siteOrigin = "https://britline.netlify.app";

const siteName = "Britline Centr";
type ShareImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

const shareImage: ShareImage = {
  url: "/images/curated/jlr-lineup.jpeg",
  width: 1536,
  height: 1151,
  alt: "Автомобили Jaguar и Land Rover",
};

const publicPages = {
  "/": {
    title: "Сервис Jaguar Land Rover в Минске",
    description: "Диагностика, обслуживание, ремонт и дооснащение Jaguar и Land Rover в Минске. Запишитесь в Britline Centr и опишите задачу по VIN.",
  },
  "/about": {
    title: "О сервисе Jaguar Land Rover",
    description: "Команда Britline Centr специализируется на Jaguar и Land Rover. Узнайте, как мы диагностируем, обслуживаем и дооснащаем эти автомобили.",
  },
  "/contact": {
    title: "Контакты и адрес сервиса",
    description: "Адрес и телефон Britline Centr в Колодищах под Минском. Откройте маршрут на карте или свяжитесь с сервисом Jaguar Land Rover.",
  },
  "/our-works": {
    title: "Выполненные работы Jaguar Land Rover",
    description: "Примеры работ Britline Centr с фотографиями и описаниями ремонта, программирования и дооснащения Jaguar и Land Rover.",
  },
  "/car-projects": {
    title: "Фотогалерея проектов Jaguar Land Rover",
    description: "Фотографии автомобилей Jaguar и Land Rover из проектов Britline Centr. Откройте снимки, чтобы рассмотреть автомобили крупным планом.",
  },
  "/retrofits": {
    title: "Программирование и дооснащение Jaguar Land Rover",
    description: "Программирование электронных блоков, диагностика и установка штатных опций Jaguar и Land Rover в Britline Centr.",
  },
  "/additional-services": {
    title: "Дополнительные услуги Jaguar Land Rover",
    description: "Ремонт рулевых реек, проточка тормозных дисков, обслуживание кондиционеров и шиномонтаж для Jaguar и Land Rover.",
  },
  "/features-activation": {
    title: "Активация функций Jaguar Land Rover",
    description: "Активация штатных функций Jaguar и Land Rover. Уточните по VIN, какие опции доступны для вашего автомобиля.",
  },
  "/power-upgrade": {
    title: "Усиление мощности Jaguar Land Rover",
    description: "Изменение настроек двигателя Jaguar и Land Rover. В Britline Centr можно уточнить доступные варианты для вашей модели.",
  },
  "/accessories": {
    title: "Аксессуары Jaguar Land Rover",
    description: "Подбор и установка оригинальных аксессуаров для Jaguar и Land Rover с учётом модели, года и комплектации автомобиля.",
  },
  "/portfolio": {
    title: "Портфолио сервиса Britline",
    description: "Портфолио ремонта, обслуживания и дооснащения Jaguar и Land Rover. Перейдите к выполненным работам или запишитесь в сервис.",
  },
};

export const publicPagePaths = Object.keys(publicPages);

export function createPageMetadata(path: string, title: string, description: string, image: ShareImage = shareImage): Metadata {
  const pageTitle = `${title} | ${siteName}`;

  return {
    title: pageTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName,
      locale: "ru_RU",
      url: path,
      title: pageTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export function getPublicPageMetadata(path: keyof typeof publicPages): Metadata {
  const { title, description } = publicPages[path];

  return createPageMetadata(path, title, description);
}
