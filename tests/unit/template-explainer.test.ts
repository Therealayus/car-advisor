import { describe, it, expect } from "vitest";
import { generateTemplateExplanation } from "@/infrastructure/ai/openai-explainer";
import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";

const car: Car = {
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
};

const requirements: ParsedRequirements = {
  budgetMax: 1500000,
  budgetMin: null,
  bodyType: "Compact SUV",
  transmission: "Automatic",
  fuelType: null,
  familySize: null,
  usage: null,
  priority: ["Safety"],
  preferredMakes: [],
  preferredModels: [],
  rawQuery: "safe SUV under 15 lakh",
};

describe("Template Explanation", () => {
  it("generates explanation without AI", () => {
    const explanation = generateTemplateExplanation(car, requirements, [
      "Fits your budget",
      "Strong safety rating",
    ]);
    expect(explanation).toContain("Brezza");
    expect(explanation).toContain("budget");
    expect(explanation.length).toBeGreaterThan(50);
  });
});
