"use client";

import type { ModelComparison } from "@/domain/types/model-comparison";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";
import { Badge } from "@/presentation/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { ArrowDown, ArrowUp, Star, Shield, Fuel } from "lucide-react";

interface VariantComparisonViewProps {
  comparisons: ModelComparison[];
}

export function VariantComparisonView({ comparisons }: VariantComparisonViewProps) {
  return (
    <div className="space-y-6">
      {comparisons.map((comparison) => (
        <Card key={`${comparison.make}-${comparison.model}`} className="overflow-hidden">
          <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="text-xl">
                  {comparison.make} {comparison.model}
                </CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  {comparison.variantCount} variants ·{" "}
                  {formatPrice(comparison.priceRange.min)} –{" "}
                  {formatPrice(comparison.priceRange.max)}
                </p>
              </div>
              <Badge variant="default" className="text-sm">
                Full variant comparison
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {comparison.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full bg-white px-3 py-1 text-xs text-slate-600 shadow-sm ring-1 ring-slate-200"
                >
                  {h}
                </span>
              ))}
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-medium">Variant</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Fuel</th>
                    <th className="px-4 py-3 font-medium">Trans.</th>
                    <th className="px-4 py-3 font-medium">Mileage</th>
                    <th className="px-4 py-3 font-medium">Safety</th>
                    <th className="px-4 py-3 font-medium">Reviews</th>
                    <th className="px-4 py-3 font-medium">Highlights</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.variants.map((row) => (
                    <tr
                      key={row.car.id}
                      className="border-b border-slate-50 transition-colors hover:bg-indigo-50/30"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{row.car.variant}</div>
                        <div className="text-xs text-slate-400">#{row.priceRank} by price</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-indigo-700">
                          {formatPrice(row.car.price)}
                        </span>
                        {row.priceRank === 1 && (
                          <div className="flex items-center gap-0.5 text-xs text-emerald-600">
                            <ArrowDown className="h-3 w-3" /> Cheapest
                          </div>
                        )}
                        {row.priceRank === comparison.variantCount && comparison.variantCount > 1 && (
                          <div className="flex items-center gap-0.5 text-xs text-amber-600">
                            <ArrowUp className="h-3 w-3" /> Top spec
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.car.fuelType}</td>
                      <td className="px-4 py-3 text-slate-600">{row.car.transmission}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-slate-700">
                          <Fuel className="h-3.5 w-3.5 text-slate-400" />
                          {row.car.mileage > 0 ? `${row.car.mileage} km/l` : "EV"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1">
                          <Shield className="h-3.5 w-3.5 text-slate-400" />
                          {row.car.safetyRating}/5
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          {row.car.reviewScore}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {row.isBestValue && (
                            <Badge variant="success" className="text-[10px]">
                              Best value
                            </Badge>
                          )}
                          {row.isTopSafety && (
                            <Badge variant="default" className="text-[10px]">
                              Top safety
                            </Badge>
                          )}
                          {row.isBestMileage && (
                            <Badge variant="secondary" className="text-[10px]">
                              Best mileage
                            </Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {comparison.variantCount > 1 && (
              <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-500">
                Price difference:{" "}
                <strong className="text-slate-700">
                  {formatPrice(comparison.priceRange.max - comparison.priceRange.min)}
                </strong>{" "}
                between base and top variant
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
