"use client";

import { useState, useCallback } from "react";
import type { SearchResult } from "@/domain/types/recommendation";

interface SearchErrorResponse {
  error: string;
  code: string;
  suggestion?: string;
}

export function useSearch() {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<SearchErrorResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [inputQuery, setInputQuery] = useState("");

  const search = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data as SearchErrorResponse);
        setResult(null);
        return;
      }

      setResult(data as SearchResult);
      setInputQuery("");
      setRefreshKey((k) => k + 1);
    } catch {
      setError({
        error: "Network error. Please check your connection and try again.",
        code: "NETWORK_ERROR",
      });
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { result, isLoading, error, search, refreshKey, inputQuery, setInputQuery };
}
