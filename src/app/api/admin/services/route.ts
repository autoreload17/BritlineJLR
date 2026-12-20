export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/adminAuth";
import { hideDemoServices } from "@/lib/publicCatalog";
import { readCatalog, catalogError } from "@/lib/storage";

const STORAGE_KEY = "services";
const FALLBACK_PATH = "src/data/services.json";

type Service = { title: string; descriptionEn?: string; descriptionRu?: string; [key: string]: unknown };
type Catalog = Record<string, Record<string, Record<string, Record<string, Service[]>>>>;

function getServices(request?: Request) {
  return readCatalog<Catalog>(STORAGE_KEY, FALLBACK_PATH, () => ({}), request);
}

// Function to clean up duplicate entries with empty model/year keys
function cleanupDuplicates(services: Catalog) {
  if (!services || typeof services !== 'object') {
    return;
  }

  for (const brand in services) {
    if (!services[brand] || typeof services[brand] !== 'object') continue;

    // Check for empty model key
    const emptyModelKey = '';
    if (services[brand][emptyModelKey] && typeof services[brand][emptyModelKey] === 'object') {
      const emptyModelData = services[brand][emptyModelKey];

      // Iterate through all years in empty model
      for (const year in emptyModelData) {
        if (!emptyModelData[year] || typeof emptyModelData[year] !== 'object') continue;

        // Iterate through all categories in empty model/year
        for (const category in emptyModelData[year]) {
          const emptyKeyArray = emptyModelData[year][category];
          if (!Array.isArray(emptyKeyArray)) continue;

          // For each service in empty key array, try to find and merge with normal key entry
          for (let i = emptyKeyArray.length - 1; i >= 0; i--) {
            const duplicateService = emptyKeyArray[i];
            if (!duplicateService || !duplicateService.title) continue;

            // Try to find matching service in normal structure (iterate through all models)
            for (const model in services[brand]) {
              if (model === emptyModelKey) continue; // Skip empty model key
              if (!services[brand][model] || typeof services[brand][model] !== 'object') continue;

              // Check if this model has the same year
              if (services[brand][model][year] && typeof services[brand][model][year] === 'object') {
                if (services[brand][model][year][category] && Array.isArray(services[brand][model][year][category])) {
                  const normalArray = services[brand][model][year][category];

                  // Find service with same title
                  const matchingIndex = normalArray.findIndex((svc) => svc?.title === duplicateService.title);
                  if (matchingIndex >= 0) {
                    const normalService = normalArray[matchingIndex];
                    // Merge descriptionEn and descriptionRu from duplicate
                    if (!normalService.descriptionEn && duplicateService.descriptionEn) {
                      normalService.descriptionEn = duplicateService.descriptionEn;
                    }
                    if (!normalService.descriptionRu && duplicateService.descriptionRu) {
                      normalService.descriptionRu = duplicateService.descriptionRu;
                    }

                    // Remove duplicate from empty key array
                    emptyKeyArray.splice(i, 1);
                    break; // Found and merged, move to next duplicate
                  }
                }
              }
            }
          }

          // If array is now empty, clean up structure
          if (emptyKeyArray.length === 0) {
            delete emptyModelData[year][category];
          }
        }

        // If year has no categories, remove it
        if (Object.keys(emptyModelData[year]).length === 0) {
          delete emptyModelData[year];
        }
      }

      // If empty model has no years, remove it
      if (Object.keys(emptyModelData).length === 0) {
        delete services[brand][emptyModelKey];
      }
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const { data: services, headers } = await getServices();
    cleanupDuplicates(services);
    const isAdmin = await verifyAdminSessionToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
    if (!isAdmin) hideDemoServices(services);
    return NextResponse.json(services, { headers });
  } catch (error) {
    return catalogError(error);
  }
}

// Normalize brand and model - lowercase, trim, replace spaces with hyphens
function normalizeBrandModel(value: string): string {
  if (!value) return value;
  return value.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function POST(request: Request) {
  try {
    const rawRequest = await request.json();
    // Normalize brand and model to ensure consistent format
    const brand = normalizeBrandModel(rawRequest.brand || '');
    const model = normalizeBrandModel(rawRequest.model || '');
    const year = rawRequest.year;
    const category = rawRequest.category;
    const service = rawRequest.service;

    const { data: services, save } = await getServices(request);

    // Ensure structure exists
    if (!services[brand]) services[brand] = {};
    if (!services[brand][model]) services[brand][model] = {};
    if (!services[brand][model][year]) services[brand][model][year] = {};
    if (!services[brand][model][year][category]) services[brand][model][year][category] = [];

    // IMPORTANT: Ensure all fields are preserved when adding service
    const serviceToAdd = {
      title: service.title,
      image: service.image,
      price: service.price,
      requirements: service.requirements,
      description: service.description,
      descriptionEn: service.descriptionEn,
      descriptionRu: service.descriptionRu,
      status: service.status,
    };

    services[brand][model][year][category].push(serviceToAdd);

    await save(services);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const requestBody = await request.json();
    // Normalize brand and model to ensure consistent format
    const brand = normalizeBrandModel(requestBody.brand || '');
    const model = normalizeBrandModel(requestBody.model || '');
    const year = requestBody.year;
    const category = requestBody.category;
    const index = requestBody.index;
    const service = requestBody.service;


    // Validate input
    if (typeof index !== 'number' || index < 0 || !Number.isInteger(index)) {
      console.error("Invalid index:", { index, type: typeof index });
      return NextResponse.json({
        error: "Invalid index",
        message: `Index must be a non-negative integer, got: ${index} (type: ${typeof index})`
      }, { status: 400 });
    }

    const { data: services, save } = await getServices(request);

    // Ensure structure exists
    if (!services[brand]) {
      services[brand] = {};
    }
    if (!services[brand][model]) {
      services[brand][model] = {};
    }
    if (!services[brand][model][year]) {
      services[brand][model][year] = {};
    }
    if (!services[brand][model][year][category]) {
      services[brand][model][year][category] = [];
    }

    const categoryArray = services[brand][model][year][category];

    // Check if index is valid
    if (index >= categoryArray.length) {
      console.error("Index out of bounds:", {
        index,
        arrayLength: categoryArray.length,
        availableIndexes: Array.from({ length: categoryArray.length }, (_, i) => i)
      });
      return NextResponse.json({
        error: "Index out of bounds",
        message: `Index ${index} is out of bounds. Array has ${categoryArray.length} items. Available indexes: 0-${categoryArray.length - 1}`
      }, { status: 400 });
    } else {
      // Update the service
      // IMPORTANT: Replace the entire service object to preserve all fields including descriptionEn and descriptionRu
      // Don't use spread operator as it might lose properties
      categoryArray[index] = {
        title: service.title,
        image: service.image,
        price: service.price,
        requirements: service.requirements,
        description: service.description,
        descriptionEn: service.descriptionEn,
        descriptionRu: service.descriptionRu,
        status: service.status,
      };

      // CLEANUP: If there's a duplicate entry with empty model/year keys, merge the descriptionRu/descriptionEn from it
      // and then remove the duplicate
      if (services[brand]) {
        const emptyModelKey = '';
        if (services[brand][emptyModelKey] && services[brand][emptyModelKey][year] && services[brand][emptyModelKey][year][category]) {
          const emptyKeyArray = services[brand][emptyModelKey][year][category];
          // Find service with same title
          const duplicateIndex = emptyKeyArray.findIndex((svc) => svc?.title === service.title);
          if (duplicateIndex >= 0) {
            const duplicate = emptyKeyArray[duplicateIndex];

            // If the current service doesn't have descriptionEn/descriptionRu but duplicate does, use duplicate's values
            if (!categoryArray[index].descriptionEn && duplicate?.descriptionEn) {
              categoryArray[index].descriptionEn = duplicate.descriptionEn;
            }
            if (!categoryArray[index].descriptionRu && duplicate?.descriptionRu) {
              categoryArray[index].descriptionRu = duplicate.descriptionRu;
            }

            // Remove the duplicate entry
            emptyKeyArray.splice(duplicateIndex, 1);

            // If the array is now empty, clean up the structure
            if (emptyKeyArray.length === 0) {
              delete services[brand][emptyModelKey][year][category];
              if (Object.keys(services[brand][emptyModelKey][year]).length === 0) {
                delete services[brand][emptyModelKey][year];
                if (Object.keys(services[brand][emptyModelKey]).length === 0) {
                  delete services[brand][emptyModelKey];
                }
              }
            }
          }
        }
      }
    }

    await save(services);
    return NextResponse.json({ success: true });
  } catch (error) {
    return catalogError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const rawRequest = await request.json();
    // Normalize brand and model to ensure consistent format
    const brand = normalizeBrandModel(rawRequest.brand || '');
    const model = normalizeBrandModel(rawRequest.model || '');
    const year = rawRequest.year;
    const category = rawRequest.category;
    const index = rawRequest.index;
    const { data: services, save } = await getServices(request);

    // Try to find the service with normalized values first

    if (services[brand]?.[model]?.[year]?.[category]?.[index]) {
      services[brand][model][year][category].splice(index, 1);
      await save(services);
      return NextResponse.json({ success: true });
    }

    // If not found, try to find with original (non-normalized) values
    const originalBrand = rawRequest.brand?.trim().toLowerCase() || '';
    const originalModel = rawRequest.model?.trim().toLowerCase() || '';

    if (services[originalBrand]?.[originalModel]?.[year]?.[category]?.[index]) {
      services[originalBrand][originalModel][year][category].splice(index, 1);
      await save(services);
      return NextResponse.json({ success: true });
    }

    // If still not found, try to search through all brands and models to find matching service
    let serviceFound = false;
    for (const serviceBrand in services) {
      if (serviceBrand && typeof services[serviceBrand] === 'object') {
        // Check if brand matches (normalized or original)
        const normalizedServiceBrand = normalizeBrandModel(serviceBrand);
        if (normalizedServiceBrand !== brand && serviceBrand.toLowerCase() !== originalBrand) {
          continue;
        }

        for (const serviceModel in services[serviceBrand]) {
          if (services[serviceBrand][serviceModel] && typeof services[serviceBrand][serviceModel] === 'object') {
            // Check if model matches (normalized or original)
            const normalizedServiceModel = normalizeBrandModel(serviceModel);
            if (normalizedServiceModel !== model && serviceModel.toLowerCase() !== originalModel) {
              continue;
            }

            if (services[serviceBrand][serviceModel][year]?.[category]?.[index]) {
              services[serviceBrand][serviceModel][year][category].splice(index, 1);
              await save(services);
              serviceFound = true;
              break;
            }
          }
        }
        if (serviceFound) break;
      }
    }

    if (serviceFound) {
      return NextResponse.json({ success: true });
    }

    console.error("[DELETE /api/admin/services] Service not found after all attempts:", {
      requested: { brand, model, year, category, index },
      availableBrands: Object.keys(services || {}),
    });

    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  } catch (error) {
    return catalogError(error);
  }
}
