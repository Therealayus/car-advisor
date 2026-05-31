import type { Car } from "./car";

export interface ModelComparison {
  make: string;
  model: string;
  variantCount: number;
  priceRange: { min: number; max: number };
  mileageRange: { min: number; max: number };
  variants: VariantComparisonRow[];
  highlights: string[];
}

export interface VariantComparisonRow {
  car: Car;
  priceRank: number;
  isBestValue: boolean;
  isTopSafety: boolean;
  isBestMileage: boolean;
}
