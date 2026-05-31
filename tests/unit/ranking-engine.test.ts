import { describe, it, expect } from "vitest";
import { rankCars, generateProsCons, suggestBudgetFlexibility } from "@/domain/services/ranking-engine";
import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";

const mockCars: Car[] = [
  {
    id: "1",
    make: "Maruti",
    model: "Brezza",
    variant: "ZXI Plus AT",
    price: 1399000,
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Compact SUV",
    mileage: 19.8,
    safetyRating: 4.2,
    reviewScore: 4.4,
  },
  {
    id: "2",
    make: "Tata",
    model: "Nexon",
    variant: "Fearless Plus",
    price: 1499000,
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Compact SUV",
    mileage: 17.4,
    safetyRating: 5.0,
    reviewScore: 4.5,
  },
  {
    id: "3",
    make: "Hyundai",
    model: "i20",
    variant: "Asta",
    price: 1095000,
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Hatchback",
    mileage: 20.4,
    safetyRating: 4.0,
    reviewScore: 4.4,
  },
  {
    id: "4",
    make: "Toyota",
    model: "Fortuner",
    variant: "4x2 AT",
    price: 3499000,
    fuelType: "Diesel",
    transmission: "Automatic",
    bodyType: "SUV",
    mileage: 10.5,
    safetyRating: 4.8,
    reviewScore: 4.7,
  },
];

const requirements: ParsedRequirements = {
  budgetMax: 1500000,
  budgetMin: null,
  bodyType: "Compact SUV",
  transmission: "Automatic",
  fuelType: "Petrol",
  familySize: 5,
  usage: "city",
  priority: ["Safety", "Mileage"],
  preferredMakes: [],
  preferredModels: [],
  rawQuery: "safe automatic SUV under 15 lakh",
};

describe("Ranking Engine", () => {
  it("ranks cars and returns top matches", () => {
    const ranked = rankCars(mockCars, requirements, 3);
    expect(ranked).toHaveLength(3);
    expect(ranked[0].score).toBeGreaterThan(0);
    expect(ranked[0].score).toBeLessThanOrEqual(100);
    ranked.forEach((r) => {
      expect(r.breakdown).toBeDefined();
      expect(r.breakdown.budget).toBeGreaterThanOrEqual(0);
    });
  });

  it("ranks budget-fit cars higher than over-budget", () => {
    const ranked = rankCars(mockCars, requirements, 5);
    const brezza = ranked.find((r) => r.car.model === "Brezza");
    const fortuner = ranked.find((r) => r.car.model === "Fortuner");
    expect(brezza).toBeDefined();
    expect(fortuner).toBeDefined();
    expect(brezza!.breakdown.budget).toBeGreaterThan(fortuner!.breakdown.budget);
  });

  it("prioritizes safety when requested", () => {
    const ranked = rankCars(mockCars, requirements, 5);
    const nexon = ranked.find((r) => r.car.model === "Nexon");
    expect(nexon).toBeDefined();
    expect(nexon!.breakdown.safety).toBeGreaterThan(80);
  });

  it("generates pros and cons", () => {
    const ranked = rankCars(mockCars, requirements, 1);
    const { pros, cons } = generateProsCons(
      ranked[0].car,
      requirements,
      ranked[0].breakdown
    );
    expect(pros.length).toBeGreaterThan(0);
    expect(Array.isArray(cons)).toBe(true);
  });

  it("suggests budget flexibility when matches are weak", () => {
    const lowBudget: ParsedRequirements = {
      ...requirements,
      budgetMax: 1350000,
    };
    const suggestion = suggestBudgetFlexibility(mockCars, lowBudget, 40);
    expect(suggestion).toBeDefined();
    expect(suggestion).toContain("Increase budget");
  });

  it("returns scores normalized to 0-100", () => {
    const ranked = rankCars(mockCars, requirements, 5);
    ranked.forEach((r) => {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
    });
  });

  it("handles missing preferences gracefully", () => {
    const minimal: ParsedRequirements = {
      budgetMax: null,
      budgetMin: null,
      bodyType: null,
      transmission: null,
      fuelType: null,
      familySize: null,
      usage: null,
      priority: [],
      preferredMakes: [],
      preferredModels: [],
      rawQuery: "best car",
    };
    const ranked = rankCars(mockCars, minimal, 3);
    expect(ranked).toHaveLength(3);
    ranked.forEach((r) => expect(r.score).toBeGreaterThan(0));
  });
});
