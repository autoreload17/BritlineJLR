export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { readCatalog, catalogError } from "@/lib/storage";

const STORAGE_KEY = "vehicles";
const FALLBACK_PATH = "src/data/vehicles.json";

type Vehicle = { brand: string; value: string; order?: number; [field: string]: unknown };

async function getVehicles(request?: Request) {
  const { vehiclesData } = await import("@/data/vehicles");
  const catalog = await readCatalog<Vehicle[]>(STORAGE_KEY, FALLBACK_PATH, () => structuredClone(vehiclesData), request);
  const data = catalog.data.map((v, i) => ({ ...v, order: v.order ?? i })).sort((a,b) => a.order - b.order);
  return { ...catalog, data };
}

export async function GET() {
  try {
    const { data: vehicles, headers } = await getVehicles();
    return NextResponse.json(vehicles, { headers });
  } catch (error) {
    return catalogError(error);
  }
}

// Normalize vehicle value (model slug) - lowercase, trim, replace spaces with hyphens
function normalizeValue(value: string): string {
  if (!value) return value;
  return value.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function POST(request: Request) {
  try {
    const vehicle = await request.json();
    // Normalize vehicle value (model slug)
    const normalizedVehicle = {
      ...vehicle,
      value: normalizeValue(vehicle.value || ''),
      brand: vehicle.brand?.trim().toLowerCase().replace(/\s+/g, '-') || vehicle.brand,
    };

    const { data: vehicles, save } = await getVehicles(request);
    // Assign order based on current array length
    const newVehicle = { ...normalizedVehicle, order: vehicles.length };
    const updated = [...vehicles, newVehicle];

    await save(updated);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const { index, vehicle } = await request.json();
    const { data: vehicles, save } = await getVehicles(request);
    // Normalize vehicle value (model slug)
    const normalizedVehicle = {
      ...vehicle,
      value: normalizeValue(vehicle.value || ''),
      brand: vehicle.brand?.trim().toLowerCase().replace(/\s+/g, '-') || vehicle.brand,
    };
    // Preserve the order when updating
    if (!Number.isInteger(index) || !vehicles[index]) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    const existingOrder = vehicles[index]?.order !== undefined ? vehicles[index].order : index;
    vehicles[index] = { ...normalizedVehicle, order: existingOrder };

    await save(vehicles);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { fromIndex, toIndex } = await request.json();
    const { data: vehicles, save } = await getVehicles(request);

    if (fromIndex < 0 || fromIndex >= vehicles.length || toIndex < 0 || toIndex >= vehicles.length) {
      return NextResponse.json({ error: "Invalid indices" }, { status: 400 });
    }

    // Move vehicle from one position to another
    const [movedVehicle] = vehicles.splice(fromIndex, 1);
    vehicles.splice(toIndex, 0, movedVehicle);

    // Reassign order values based on new positions
    vehicles.forEach((vehicle, index: number) => {
      vehicle.order = index;
    });

    await save(vehicles);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { index } = await request.json();
    const { data: vehicles, save } = await getVehicles(request);
    if (!Number.isInteger(index) || !vehicles[index]) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    vehicles.splice(index, 1);

    // Reassign order values after deletion
    vehicles.forEach((vehicle, idx: number) => {
      vehicle.order = idx;
    });

    await save(vehicles);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}
