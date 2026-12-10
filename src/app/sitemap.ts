import type { MetadataRoute } from "next";
import { publicPagePaths, siteOrigin } from "@/lib/siteMetadata";
import { getWorkMetadataRecords, workPath } from "@/lib/workMetadata";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const works = await getWorkMetadataRecords();
  const paths = new Set([...publicPagePaths, ...works.map(({ id }) => workPath(id))]);

  return Array.from(paths, (path) => ({ url: new URL(path, siteOrigin).href }));
}
