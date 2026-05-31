import { Car } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Car className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-medium text-slate-700">Your recommendations will appear here</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Describe your needs above or try one of the suggested prompts to get started.
      </p>
    </div>
  );
}
