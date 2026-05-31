import type { Recommendation } from "@/domain/types/recommendation";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";
import { Badge } from "@/presentation/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { Shield, Fuel, Star, Check, X } from "lucide-react";

interface RecommendationCardProps {
  recommendation: Recommendation;
  rank: number;
}

export function RecommendationCard({ recommendation, rank }: RecommendationCardProps) {
  const { car, matchScore, pros, cons, explanation } = recommendation;

  const scoreColor =
    matchScore >= 80 ? "success" : matchScore >= 60 ? "default" : "warning";

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                #{rank}
              </span>
              <Badge variant="secondary">{car.bodyType}</Badge>
            </div>
            <CardTitle className="text-xl">
              {car.make} {car.model}
            </CardTitle>
            <p className="text-sm text-slate-500">{car.variant}</p>
          </div>
          <Badge variant={scoreColor} className="shrink-0 text-sm">
            {matchScore}% match
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Star} label="Price" value={formatPrice(car.price)} />
          <Stat icon={Fuel} label="Mileage" value={`${car.mileage} km/l`} />
          <Stat icon={Shield} label="Safety" value={`${car.safetyRating}/5`} />
          <Stat icon={Star} label="Reviews" value={`${car.reviewScore}/5`} />
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{car.fuelType}</Badge>
          <Badge variant="secondary">{car.transmission}</Badge>
        </div>

        <p className="rounded-lg bg-indigo-50 p-3 text-sm leading-relaxed text-indigo-900">
          {explanation}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <h4 className="mb-2 flex items-center gap-1 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Pros
            </h4>
            <ul className="space-y-1">
              {pros.map((pro) => (
                <li key={pro} className="text-sm text-slate-600">
                  • {pro}
                </li>
              ))}
            </ul>
          </div>
          {cons.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1 text-sm font-medium text-amber-700">
                <X className="h-4 w-4" /> Cons
              </h4>
              <ul className="space-y-1">
                {cons.map((con) => (
                  <li key={con} className="text-sm text-slate-600">
                    • {con}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-2.5">
      <div className="flex items-center gap-1 text-xs text-slate-500">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
