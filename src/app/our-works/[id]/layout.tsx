import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/siteMetadata";
import { getWorkMetadataRecords, workPath } from "@/lib/workMetadata";

function formatText(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const works = await getWorkMetadataRecords();
  const work = works.find((entry) => entry.id === id);
  const path = workPath(id);

  if (!work) {
    return {
      ...createPageMetadata(path, "Работа сервиса", "Откройте портфолио Britline Centr, чтобы посмотреть выполненные работы Jaguar и Land Rover."),
      robots: { index: false, follow: true },
    };
  }

  const title = formatText(work.titleRu) || formatText(work.titleEn) || "Выполненная работа Jaguar Land Rover";
  const description = formatText(work.descriptionRu) || formatText(work.descriptionEn) || "Выполненная работа сервиса Britline Centr. Фотографии и описание проекта Jaguar Land Rover.";
  const excerpt = description.length > 160 ? `${description.slice(0, 157).replace(/\s+\S*$/, "")}…` : description;
  const images = Array.isArray(work.images) ? work.images : [work.image];
  const image = images.find((entry): entry is string => typeof entry === "string" && /^\/our-works\/[^\\]+$/i.test(entry));

  return createPageMetadata(path, title, excerpt, image ? { url: image, alt: title } : undefined);
}

export default function WorkLayout({ children }: { children: ReactNode }) {
  return children;
}
