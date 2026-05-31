"use client";

import type { Car } from "@/domain/types/car";
import { Badge } from "@/presentation/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { Fuel, Shield, Gauge } from "lucide-react";

interface ModelVariantsListProps {
  model: string;
  variants: Car[];
}

export function ModelVariantsList({ model, variants }: ModelVariantsListProps) {
  if (variants.length === 0) return null;

  const make = variants[0].make;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-800">
        {make} {model}
        <span className="ml-2 font-normal text-slate-400">
          ({variants.length} variant{variants.length !== 1 ? "s" : ""})
        </span>
      </h3>
      <div className="space-y-2">
        {variants.map((car) => (
          <div
            key={car.id}
            className="rounded-lg border border-slate-100 bg-slate-50/80 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-slate-900">{car.variant}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="secondary">{car.fuelType}</Badge>
                  <Badge variant="secondary">{car.transmission}</Badge>
                  <Badge variant="secondary">{car.bodyType}</Badge>
                </div>
              </div>
              <p className="shrink-0 text-sm font-semibold text-indigo-700">
                {formatPrice(car.price)}
              </p>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Gauge className="h-3 w-3" />
                {car.mileage} km/l
              </span>
              <span className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                {car.safetyRating}/5
              </span>
              <span className="flex items-center gap-1">
                <Fuel className="h-3 w-3" />
                ★ {car.reviewScore}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface VariantsByModelProps {
  grouped: Record<string, Car[]>;
  loading?: boolean;
}

export function VariantsByModel({ grouped, loading }: VariantsByModelProps) {
  if (loading) {
    return <p className="text-sm text-slate-400">Loading variants...</p>;
  }

  const models = Object.keys(grouped);

  if (models.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
        No specific models detected in this search. Run the search again to see recommendations.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {models.map((model) => (
        <ModelVariantsList key={model} model={model} variants={grouped[model]} />
      ))}
    </div>
  );
}
