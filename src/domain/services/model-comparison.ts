import type { Car } from "../types/car";
import type { ModelComparison, VariantComparisonRow } from "../types/model-comparison";

export type { ModelComparison, VariantComparisonRow };

export function buildModelComparisons(cars: Car[], modelNames: string[]): ModelComparison[] {
  const normalized = modelNames.map((m) => m.toLowerCase());

  const grouped = cars
    .filter((c) => normalized.includes(c.model.toLowerCase()))
    .reduce<Record<string, Car[]>>((acc, car) => {
      const key = car.model;
      if (!acc[key]) acc[key] = [];
      acc[key].push(car);
      return acc;
    }, {});

  return Object.entries(grouped).map(([model, variants]) => {
    const sorted = [...variants].sort((a, b) => a.price - b.price);
    const prices = sorted.map((c) => c.price);
    const mileages = sorted.map((c) => c.mileage).filter((m) => m > 0);
    const maxSafety = Math.max(...sorted.map((c) => c.safetyRating));
    const maxMileage = mileages.length ? Math.max(...mileages) : 0;

    const bestValueId = sorted.reduce((best, car) => {
      const bestCar = sorted.find((c) => c.id === best)!;
      const score = car.reviewScore * 20 + car.safetyRating * 15 - car.price / 100000;
      const bestScore = bestCar.reviewScore * 20 + bestCar.safetyRating * 15 - bestCar.price / 100000;
      return score > bestScore ? car.id : best;
    }, sorted[0].id);

    const rows: VariantComparisonRow[] = sorted.map((car, i) => ({
      car,
      priceRank: i + 1,
      isBestValue: car.id === bestValueId,
      isTopSafety: car.safetyRating === maxSafety,
      isBestMileage: car.mileage > 0 && car.mileage === maxMileage,
    }));

    const highlights: string[] = [
      `Price range: ₹${(Math.min(...prices) / 100000).toFixed(2)}L – ₹${(Math.max(...prices) / 100000).toFixed(2)}L`,
      `${sorted.length} variants available`,
    ];

    if (sorted.length > 1) {
      highlights.push(`Entry: ${sorted[0].variant} at ₹${(sorted[0].price / 100000).toFixed(2)}L`);
      highlights.push(
        `Top spec: ${sorted[sorted.length - 1].variant} at ₹${(sorted[sorted.length - 1].price / 100000).toFixed(2)}L`
      );
    }

    return {
      make: sorted[0].make,
      model,
      variantCount: sorted.length,
      priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
      mileageRange: {
        min: mileages.length ? Math.min(...mileages) : 0,
        max: mileages.length ? Math.max(...mileages) : 0,
      },
      variants: rows,
      highlights,
    };
  });
}

export function isModelNameSearch(models: string[]): boolean {
  return models.length > 0;
}
