"use client";

import { useEffect, useState } from "react";
import { History, Clock, Trash2, X, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";
import { Button } from "@/presentation/components/ui/button";
import { Modal, ConfirmModal } from "@/presentation/components/ui/modal";
import { VariantsByModel } from "@/presentation/components/model-variants-list";
import { formatDate } from "@/lib/utils";
import { getModelsFromQuery } from "@/domain/services/fallback-parser";
import type { ParsedRequirements } from "@/domain/types/requirements";
import type { Car } from "@/domain/types/car";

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

type ModalMode = "view" | "delete-one" | "clear-all" | null;

function getModelsFromEntry(entry: HistoryEntry): string[] {
  const fromParsed = entry.parsedRequirements?.preferredModels ?? [];
  if (fromParsed.length > 0) return fromParsed;
  return getModelsFromQuery(entry.query);
}

async function fetchVariants(models: string[]): Promise<Record<string, Car[]>> {
  if (models.length === 0) return {};
  const res = await fetch(`/api/cars/variants?models=${encodeURIComponent(models.join(","))}`);
  if (!res.ok) return {};
  const data = await res.json();
  return data.variants ?? {};
}

export function SearchHistorySidebar({ onSelect, refreshKey }: SearchHistoryProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [activeEntry, setActiveEntry] = useState<HistoryEntry | null>(null);
  const [variants, setVariants] = useState<Record<string, Car[]>>({});
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setHistory(data.history ?? []);
      })
      .catch(() => {
        if (!cancelled) setHistory([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const openWithVariants = async (entry: HistoryEntry, mode: ModalMode) => {
    setActiveEntry(entry);
    setModalMode(mode);
    setVariantsLoading(true);
    setVariants({});

    const models = getModelsFromEntry(entry);
    const grouped = await fetchVariants(models);
    setVariants(grouped);
    setVariantsLoading(false);
  };

  const openClearAllModal = () => {
    setActiveEntry(null);
    setModalMode("clear-all");
    setVariants({});
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveEntry(null);
    setVariants({});
    setVariantsLoading(false);
  };

  const confirmDeleteOne = async () => {
    if (!activeEntry) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/history/${activeEntry.id}`, { method: "DELETE" });
      if (res.ok) {
        setHistory((prev) => prev.filter((e) => e.id !== activeEntry.id));
        closeModal();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const confirmClearAll = async () => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/history", { method: "DELETE" });
      if (res.ok) {
        setHistory([]);
        closeModal();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleSearchAgain = () => {
    if (activeEntry) {
      onSelect(activeEntry.query);
      closeModal();
    }
  };

  return (
    <>
      <Card className="h-fit">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-indigo-600" />
              Search History
            </CardTitle>
            {!loading && history.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openClearAllModal}
                className="h-8 text-xs text-slate-500 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading && <p className="text-sm text-slate-400">Loading...</p>}
          {!loading && history.length === 0 && (
            <p className="text-sm text-slate-400">No searches yet. Try a prompt above!</p>
          )}
          {history.map((entry) => (
            <div
              key={entry.id}
              className="group relative rounded-lg border border-slate-100 transition-colors hover:border-indigo-200 hover:bg-indigo-50/50"
            >
              <button
                type="button"
                onClick={() => openWithVariants(entry, "view")}
                className="w-full p-3 pr-10 text-left"
              >
                <p className="line-clamp-2 text-sm text-slate-700">{entry.query}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3 w-3" />
                  {formatDate(entry.createdAt)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => openWithVariants(entry, "delete-one")}
                aria-label="Delete search"
                className="absolute right-2 top-2 rounded-md p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* View history entry + variants */}
      <Modal
        open={modalMode === "view"}
        onClose={closeModal}
        title="Search Details"
        description={activeEntry?.query}
        size="lg"
        footer={
          <>
            <Button type="button" variant="outline" onClick={closeModal}>
              Close
            </Button>
            <Button type="button" onClick={handleSearchAgain}>
              <Search className="h-4 w-4" />
              Search again
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-400">
            {activeEntry && formatDate(activeEntry.createdAt)}
          </p>
          <VariantsByModel grouped={variants} loading={variantsLoading} />
        </div>
      </Modal>

      {/* Delete single entry confirmation */}
      <ConfirmModal
        open={modalMode === "delete-one"}
        onClose={closeModal}
        onConfirm={confirmDeleteOne}
        title="Delete this search?"
        message="This will remove the search from your history."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={actionLoading}
      >
        {activeEntry && (
          <div className="space-y-4">
            <blockquote className="rounded-lg border-l-4 border-indigo-200 bg-indigo-50/50 px-4 py-2 text-sm text-slate-700">
              {activeEntry.query}
            </blockquote>
            <VariantsByModel grouped={variants} loading={variantsLoading} />
          </div>
        )}
      </ConfirmModal>

      {/* Clear all confirmation */}
      <ConfirmModal
        open={modalMode === "clear-all"}
        onClose={closeModal}
        onConfirm={confirmClearAll}
        title="Clear all search history?"
        message={`This will permanently delete all ${history.length} searches. This cannot be undone.`}
        confirmLabel="Clear all"
        confirmVariant="destructive"
        loading={actionLoading}
      >
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-600"
            >
              {entry.query}
            </div>
          ))}
        </div>
      </ConfirmModal>
    </>
  );
}
