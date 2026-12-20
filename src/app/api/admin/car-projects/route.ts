export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { readCatalog, catalogError } from "@/lib/storage";

const STORAGE_KEY = "car-projects";
const FALLBACK_PATH = "src/data/car-projects.json";

type CarProject = {
  id: string;
  images: string[]; // Array of image paths
  order: number;
  createdAt: string;
};

async function getCarProjects(request?: Request) {
  const catalog = await readCatalog<CarProject[]>(STORAGE_KEY, FALLBACK_PATH, () => [], request);
  const data = catalog.data.map((item: CarProject & { image?: string }) => ({
    ...item, images: item.images ?? (item.image ? [item.image] : []),
  })).sort((a, b) => a.order - b.order);
  return { ...catalog, data };
}

export async function GET() {
  try {
    const { data: projects, headers } = await getCarProjects();
    return NextResponse.json(projects, { headers });
  } catch (error) {
    return catalogError(error);
  }
}

export async function POST(request: Request) {
  try {
    const project: Omit<CarProject, "id" | "createdAt" | "order"> = await request.json();

    const { data: projects, save } = await getCarProjects(request);

    // Generate ID and set order
    const newId = `car-project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const maxOrder = projects.length > 0 ? Math.max(...projects.map(p => p.order)) : -1;

    const newProject: CarProject = {
      ...project,
      id: newId,
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
    };

    projects.push(newProject);

    await save(projects);
    return NextResponse.json({ success: true, project: newProject });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const { id, ...updates } = await request.json();

    const { data: projects, save } = await getCarProjects(request);
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Car project not found" }, { status: 404 });
    }

    projects[index] = { ...projects[index], ...updates };

    await save(projects);
    return NextResponse.json({ success: true, project: projects[index] });
  } catch (error) {
    return catalogError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    const { data: projects, save } = await getCarProjects(request);
    const filteredProjects = projects.filter(p => p.id !== id);

    // Reassign order values after deletion
    filteredProjects.forEach((project, idx) => {
      project.order = idx;
    });

    await save(filteredProjects);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, direction } = await request.json();

    const { data: projects, save } = await getCarProjects(request);
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Car project not found" }, { status: 404 });
    }

    if (direction === "up" && index > 0) {
      [projects[index], projects[index - 1]] = [projects[index - 1], projects[index]];
      projects[index].order = index;
      projects[index - 1].order = index - 1;
    } else if (direction === "down" && index < projects.length - 1) {
      [projects[index], projects[index + 1]] = [projects[index + 1], projects[index]];
      projects[index].order = index;
      projects[index + 1].order = index + 1;
    }

    await save(projects);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}
