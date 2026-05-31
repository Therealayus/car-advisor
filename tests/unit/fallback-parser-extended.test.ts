import { describe, it, expect } from "vitest";
import {
  parseRequirementsFallback,
  validateParsedRequirements,
} from "@/domain/services/fallback-parser";

describe("validateParsedRequirements", () => {
  it("validates complete requirements object", () => {
    const result = validateParsedRequirements({
      budgetMax: 1500000,
      budgetMin: null,
      bodyType: "SUV",
      transmission: "Automatic",
      fuelType: "Petrol",
      familySize: 5,
      usage: "city",
      priority: ["Safety", "Mileage"],
      rawQuery: "test",
    });

    expect(result.budgetMax).toBe(1500000);
    expect(result.bodyType).toBe("SUV");
    expect(result.priority).toEqual(["Safety", "Mileage"]);
  });

  it("rejects invalid body type", () => {
    const result = validateParsedRequirements({
      bodyType: "Truck",
      priority: ["Invalid"],
    });
    expect(result.bodyType).toBeNull();
    expect(result.priority).toEqual([]);
  });

  it("throws on non-object input", () => {
    expect(() => validateParsedRequirements(null)).toThrow();
    expect(() => validateParsedRequirements("string")).toThrow();
  });

  it("handles partial data gracefully", () => {
    const result = validateParsedRequirements({});
    expect(result.budgetMax).toBeNull();
    expect(result.transmission).toBeNull();
    expect(result.rawQuery).toBe("");
  });
});

describe("Fallback Parser — edge cases", () => {
  it("parses crore budget", () => {
    const result = parseRequirementsFallback("SUV under 40 lakh");
    expect(result.budgetMax).toBe(4000000);
  });

  it("parses manual transmission", () => {
    const result = parseRequirementsFallback("manual diesel car");
    expect(result.transmission).toBe("Manual");
    expect(result.fuelType).toBe("Diesel");
  });

  it("parses electric and hybrid", () => {
    expect(parseRequirementsFallback("electric car").fuelType).toBe("Electric");
    expect(parseRequirementsFallback("hybrid SUV").fuelType).toBe("Hybrid");
  });

  it("parses performance priority", () => {
    const result = parseRequirementsFallback("turbo performance sedan");
    expect(result.priority).toContain("Performance");
    expect(result.bodyType).toBe("Sedan");
  });

  it("parses highway usage", () => {
    expect(parseRequirementsFallback("highway touring car").usage).toBe("highway");
  });
});
