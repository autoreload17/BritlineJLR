"use client";
import { useCallback, useRef } from "react";

// A form may have been open while another administrator saved a newer revision.
export function useCatalogRequest() {
  const revision = useRef<string | null>(null);
  return useCallback(async (url: string, init?: RequestInit) => {
    if (!init?.method || init.method === "GET") {
      const result = await fetch(url, { cache: "no-store" });
      if (!result.ok) throw new Error("Не удалось загрузить каталог");
      revision.current = result.headers.get("X-Catalog-Revision");
      return result;
    }
    if (!revision.current) throw new Error("Обновите каталог перед сохранением.");
    const headers = new Headers(init.headers);
    headers.set("X-Catalog-Revision", revision.current);
    const result = await fetch(url, { ...init, headers });
    if (result.status === 409) throw new Error("Каталог изменился в другом окне. Обновите список перед сохранением.");
    return result;
  }, []);
}
