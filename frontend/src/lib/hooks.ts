"use client";

import { useEffect, useState } from "react";
import { getJSON } from "./api";

interface Result<T> {
  url: string | null;
  data: T | null;
  error: string | null;
}

/** Fetch JSON for `url`; keeps the previous data visible while a new request loads. */
export function useFetch<T>(url: string | null) {
  const [result, setResult] = useState<Result<T>>({ url: null, data: null, error: null });

  useEffect(() => {
    if (!url) return;
    const ctrl = new AbortController();
    getJSON<T>(url, ctrl.signal)
      .then((data) => setResult({ url, data, error: null }))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setResult((r) => ({ url, data: r.data, error: e.message }));
      });
    return () => ctrl.abort();
  }, [url]);

  const loading = !!url && result.url !== url;
  return { data: result.data, error: loading ? null : result.error, loading };
}
