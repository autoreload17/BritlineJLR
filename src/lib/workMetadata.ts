import { getStorageData } from "@/lib/storage";

type WorkMetadataRecord = {
  id: string;
  titleRu?: unknown;
  titleEn?: unknown;
  descriptionRu?: unknown;
  descriptionEn?: unknown;
  images?: unknown;
  image?: unknown;
};

export async function getWorkMetadataRecords(): Promise<WorkMetadataRecord[]> {
  const works: unknown = await getStorageData("works", "src/data/works.json");

  if (!Array.isArray(works)) return [];

  return works.filter((work): work is WorkMetadataRecord =>
    typeof work?.id === "string" && work.id.length > 0 && work.id !== "." && work.id !== ".." && !work.id.includes("/"),
  );
}

export function workPath(id: string) {
  return `/our-works/${encodeURIComponent(id)}`;
}
