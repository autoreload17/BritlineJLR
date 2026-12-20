export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { readCatalog, catalogError } from "@/lib/storage";

const STORAGE_KEY = "works";
const FALLBACK_PATH = "src/data/works.json";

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

async function getWorks(request?: Request) {
  const catalog = await readCatalog<Work[]>(STORAGE_KEY, FALLBACK_PATH, () => [], request);
  const data = catalog.data.map((item: Work & { image?: string }) => ({
    ...item, images: item.images ?? (item.image ? [item.image] : []),
  })).sort((a, b) => a.order - b.order);
  return { ...catalog, data };
}

export async function GET() {
  try {
    const { data: works, headers } = await getWorks();
    return NextResponse.json(works, { headers });
  } catch (error) {
    return catalogError(error);
  }
}

export async function POST(request: Request) {
  try {
    const work: Omit<Work, "id" | "createdAt" | "order"> = await request.json();

    const { data: works, save } = await getWorks(request);

    // Generate ID and set order
    const newId = `work-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const maxOrder = works.length > 0 ? Math.max(...works.map(w => w.order)) : -1;

    const newWork: Work = {
      ...work,
      id: newId,
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
    };

    works.push(newWork);

    await save(works);
    return NextResponse.json({ success: true, work: newWork });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const { id, ...updates } = await request.json();

    const { data: works, save } = await getWorks(request);
    const index = works.findIndex(w => w.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Work not found" }, { status: 404 });
    }

    works[index] = { ...works[index], ...updates };

    await save(works);
    return NextResponse.json({ success: true, work: works[index] });
  } catch (error) {
    return catalogError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    const { data: works, save } = await getWorks(request);
    const filteredWorks = works.filter(w => w.id !== id);

    // Reassign order values after deletion
    filteredWorks.forEach((work, idx) => {
      work.order = idx;
    });

    await save(filteredWorks);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, direction } = await request.json();

    const { data: works, save } = await getWorks(request);
    const index = works.findIndex(w => w.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Work not found" }, { status: 404 });
    }

    if (direction === "up" && index > 0) {
      [works[index], works[index - 1]] = [works[index - 1], works[index]];
      works[index].order = index;
      works[index - 1].order = index - 1;
    } else if (direction === "down" && index < works.length - 1) {
      [works[index], works[index + 1]] = [works[index + 1], works[index]];
      works[index].order = index;
      works[index + 1].order = index + 1;
    }

    await save(works);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}
