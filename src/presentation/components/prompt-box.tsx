"use client";

import { Search, Loader2 } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Textarea } from "@/presentation/components/ui/textarea";
import { SUGGESTED_PROMPTS } from "@/lib/utils";

interface PromptBoxProps {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export function PromptBox({ query, onQueryChange, onSearch, isLoading }: PromptBoxProps) {
  const submit = () => {
    const trimmed = query.trim();
    if (trimmed && !isLoading) {
      onSearch(trimmed);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="relative">
        <Textarea
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your ideal car... e.g. 'I need a safe automatic SUV under 15 lakh for a family of 5'"
          className="min-h-[120px] resize-none pr-24 text-base"
          disabled={isLoading}
        />
        <Button
          type="submit"
          disabled={!query.trim() || isLoading}
          className="absolute bottom-3 right-3"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Find Cars
            </>
          )}
        </Button>
      </form>
      <p className="text-xs text-slate-400">
        Press <kbd className="rounded border px-1">Enter</kbd> to search ·{" "}
        <kbd className="rounded border px-1">Shift+Enter</kbd> for new line
      </p>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              onQueryChange(prompt);
              if (!isLoading) onSearch(prompt);
            }}
            disabled={isLoading}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 sm:text-sm"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
