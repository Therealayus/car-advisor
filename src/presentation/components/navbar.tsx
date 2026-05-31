import { Car } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <Car className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">
            Car<span className="text-indigo-600">Advisor</span>
          </span>
        </div>
        <span className="hidden text-sm text-slate-500 sm:inline">
          AI-Powered Car Shortlist
        </span>
      </div>
    </header>
  );
}
