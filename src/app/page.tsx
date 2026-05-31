"use client";

import { Navbar } from "@/presentation/components/navbar";
import { Hero } from "@/presentation/components/hero";
import { PromptBox } from "@/presentation/components/prompt-box";
import { RecommendationCard } from "@/presentation/components/recommendation-card";
import { SearchHistorySidebar } from "@/presentation/components/search-history";
import { LoadingSkeleton } from "@/presentation/components/loading-skeleton";
import { ErrorState } from "@/presentation/components/error-state";
import { EmptyState } from "@/presentation/components/empty-state";
import { VariantComparisonView } from "@/presentation/components/variant-comparison-view";
import { useSearch } from "@/presentation/hooks/use-search";
import { Lightbulb } from "lucide-react";

export default function HomePage() {
  const { result, isLoading, error, search, refreshKey, inputQuery, setInputQuery } = useSearch();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <Hero />

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <PromptBox
              query={inputQuery}
              onQueryChange={setInputQuery}
              onSearch={search}
              isLoading={isLoading}
            />

            {error && (
              <ErrorState message={error.error} suggestion={error.suggestion} />
            )}

            {isLoading && <LoadingSkeleton />}

            {!isLoading && !error && result && (
              <div className="space-y-6">
                {result.aiPowered && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    ✨ Parsed & explained by GPT
                  </div>
                )}

                {result.budgetSuggestion && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                    {result.budgetSuggestion}
                  </div>
                )}

                {result.modelComparisons && result.modelComparisons.length > 0 && (
                  <VariantComparisonView comparisons={result.modelComparisons} />
                )}

                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {result.searchMode === "model_comparison"
                      ? "Variant Details & Recommendations"
                      : `Top ${result.recommendations.length} Recommendations`}
                  </h2>
                  <span className="text-sm text-slate-500">
                    Evaluated {result.totalCarsEvaluated} cars
                  </span>
                </div>

                {result.recommendations.map((rec, i) => (
                  <RecommendationCard
                    key={rec.car.id}
                    recommendation={rec}
                    rank={i + 1}
                  />
                ))}
              </div>
            )}

            {!isLoading && !error && !result && <EmptyState />}
          </div>

          <div className="lg:col-span-1">
            <SearchHistorySidebar
              onSelect={(q) => {
                setInputQuery(q);
                search(q);
              }}
              refreshKey={refreshKey}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
