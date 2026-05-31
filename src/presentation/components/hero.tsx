import { Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="text-center">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-1.5 text-sm text-indigo-700">
        <Sparkles className="h-4 w-4" />
        Powered by AI
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
        Find your perfect car
        <br />
        <span className="text-indigo-600">in seconds</span>
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
        Skip the filters. Describe what you need in plain English and get personalized
        recommendations with clear explanations.
      </p>
    </section>
  );
}
