"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export function useApiQuery<T>(path: string) {
  const [result, setResult] = useState<{
    path: string;
    data: T | null;
    error: string | null;
  } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((value) => value + 1), []);

  useEffect(() => {
    if (!path) return;
    let active = true;
    apiFetch<T>(path)
      .then((result) => {
        if (active) setResult({ path, data: result, error: null });
      })
      .catch((requestError: unknown) => {
        if (active) {
          setResult({
            path,
            data: null,
            error: requestError instanceof Error ? requestError.message : "The request failed.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [path, refreshKey]);

  const isCurrentResult = result?.path === path;
  return {
    data: isCurrentResult ? result.data : null,
    error: isCurrentResult ? result.error : null,
    loading: !isCurrentResult,
    refresh,
  };
}
