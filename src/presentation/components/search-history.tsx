"use client";

import { useEffect, useState } from "react";
import { History, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { ParsedRequirements } from "@/domain/types/requirements";

interface HistoryEntry {
  id: string;
  query: string;
  parsedRequirements: ParsedRequirements;
  createdAt: string;
}

interface SearchHistoryProps {
  onSelect: (query: string) => void;
  refreshKey: number;
}

export function SearchHistorySidebar({ onSelect, refreshKey }: SearchHistoryProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => setHistory(data.history ?? []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-indigo-600" />
          Search History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading && (
          <p className="text-sm text-slate-400">Loading...</p>
        )}
        {!loading && history.length === 0 && (
          <p className="text-sm text-slate-400">No searches yet. Try a prompt above!</p>
        )}
        {history.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelect(entry.query)}
            className="w-full rounded-lg border border-slate-100 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/50"
          >
            <p className="line-clamp-2 text-sm text-slate-700">{entry.query}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
              <Clock className="h-3 w-3" />
              {formatDate(entry.createdAt)}
            </p>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
