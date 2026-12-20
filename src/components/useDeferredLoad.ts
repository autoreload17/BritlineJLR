"use client";
import { useEffect } from "react";

// React may immediately dispose of an initial mount. Avoid starting obsolete requests.
export function useDeferredLoad<T>(load: (value: T) => Promise<unknown>, value: T, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void load(value);
    });
    return () => { cancelled = true; };
  }, [load, value, enabled]);
}
