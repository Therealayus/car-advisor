import { describe, it, expect } from "vitest";
import { buildModelComparisons, isModelNameSearch } from "@/domain/services/model-comparison";
import type { Car } from "@/domain/types/car";

const cretaVariants: Car[] = [
  {
    id: "c1",
    make: "Hyundai",
    model: "Creta",
    variant: "E 1.5 MT",
    price: 1099000,
    fuelType: "Petrol",
    transmission: "Manual",
    bodyType: "SUV",
    mileage: 17.4,
    safetyRating: 4.0,
    reviewScore: 4.3,
  },
  {
    id: "c2",
    make: "Hyundai",
    model: "Creta",
    variant: "SX(O) DCT",
    price: 1899000,
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "SUV",
    mileage: 17.4,
    safetyRating: 4.5,
    reviewScore: 4.6,
  },
  {
    id: "c3",
    make: "Hyundai",
    model: "Creta",
    variant: "S(O) CVT",
    price: 1549000,
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "SUV",
    mileage: 17.0,
    safetyRating: 4.4,
    reviewScore: 4.5,
  },
];

const seltosVariant: Car = {
  id: "s1",
  make: "Kia",
  model: "Seltos",
  variant: "GTX Plus DCT",
  price: 1899000,
  fuelType: "Petrol",
  transmission: "Automatic",
  bodyType: "SUV",
  mileage: 16.8,
  safetyRating: 4.5,
  reviewScore: 4.5,
};

describe("buildModelComparisons", () => {
  it("groups variants by model sorted by price", () => {
    const comparisons = buildModelComparisons([...cretaVariants, seltosVariant], ["Creta"]);

    expect(comparisons).toHaveLength(1);
    expect(comparisons[0].model).toBe("Creta");
    expect(comparisons[0].variantCount).toBe(3);
    expect(comparisons[0].variants[0].car.variant).toBe("E 1.5 MT");
    expect(comparisons[0].variants[0].priceRank).toBe(1);
    expect(comparisons[0].variants[2].car.variant).toBe("SX(O) DCT");
    expect(comparisons[0].priceRange.min).toBe(1099000);
    expect(comparisons[0].priceRange.max).toBe(1899000);
  });

  it("flags best value, top safety, and best mileage", () => {
    const comparisons = buildModelComparisons(cretaVariants, ["Creta"]);
    const rows = comparisons[0].variants;

    expect(rows.some((r) => r.isBestValue)).toBe(true);
    expect(rows.find((r) => r.car.variant === "SX(O) DCT")?.isTopSafety).toBe(true);
    expect(rows.filter((r) => r.isBestMileage).length).toBeGreaterThan(0);
  });

  it("builds comparisons for multiple models", () => {
    const comparisons = buildModelComparisons([...cretaVariants, seltosVariant], [
      "Creta",
      "Seltos",
    ]);
    expect(comparisons).toHaveLength(2);
    expect(comparisons.map((c) => c.model).sort()).toEqual(["Creta", "Seltos"]);
  });

  it("returns empty array when no models match", () => {
    expect(buildModelComparisons(cretaVariants, ["Swift"])).toEqual([]);
  });
});

describe("isModelNameSearch", () => {
  it("returns true when models are detected", () => {
    expect(isModelNameSearch(["Creta"])).toBe(true);
  });

  it("returns false for empty model list", () => {
    expect(isModelNameSearch([])).toBe(false);
  });
});
