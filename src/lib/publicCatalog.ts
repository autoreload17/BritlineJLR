type CatalogEntry = { title?: string; descriptionEn?: string };
type Catalog = Record<string, Record<string, Record<string, Record<string, CatalogEntry[]>>>>;

// These legacy entries were created for testing in the live storage.
// Match the original title and description so edited, real offers remain visible.
const demoServices = [
  { brand: "land-rover", model: "discovery-4-l316", year: "2010-2016", category: "power-upgrade", title: "ads", descriptionEn: "hero" },
  { brand: "land-rover", model: "discovery-4-l316", year: "2010-2016", category: "retrofits", title: "выф", descriptionEn: "gey" },
  { brand: "jaguar", model: "e-pace", year: "2021+", category: "retrofits", title: "Fires", descriptionEn: "Dfsu" },
  { brand: "jaguar", model: "e-pace", year: "2017-2020", category: "retrofits", title: "Ура", descriptionEn: "Gshsh" },
];

export function hideDemoServices(catalog: Catalog) {
  for (const demo of demoServices) {
    const categories = catalog[demo.brand]?.[demo.model]?.[demo.year];
    const entries = categories?.[demo.category];
    if (Array.isArray(entries)) {
      categories[demo.category] = entries.filter(
        (entry) => entry?.title !== demo.title || entry.descriptionEn !== demo.descriptionEn,
      );
    }
  }
}
