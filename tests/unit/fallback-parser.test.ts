import { describe, it, expect } from "vitest";
import { parseRequirementsFallback } from "@/domain/services/fallback-parser";

describe("Fallback Parser", () => {
  it("parses budget in lakh", () => {
    const result = parseRequirementsFallback("SUV under 15 lakh");
    expect(result.budgetMax).toBe(1500000);
    expect(result.bodyType).toBe("SUV");
  });

  it("parses automatic transmission", () => {
    const result = parseRequirementsFallback("automatic car under 10 lakh");
    expect(result.transmission).toBe("Automatic");
    expect(result.budgetMax).toBe(1000000);
  });

  it("parses safety priority", () => {
    const result = parseRequirementsFallback("I need a safe car for my family");
    expect(result.priority).toContain("Safety");
    expect(result.priority).toContain("Space");
  });

  it("parses family size", () => {
    const result = parseRequirementsFallback("family of 5 need SUV");
    expect(result.familySize).toBe(5);
    expect(result.bodyType).toBe("SUV");
  });

  it("parses fuel type", () => {
    const result = parseRequirementsFallback("diesel SUV with good mileage");
    expect(result.fuelType).toBe("Diesel");
    expect(result.priority).toContain("Mileage");
  });

  it("parses compact SUV", () => {
    const result = parseRequirementsFallback("compact suv under 12 lakh");
    expect(result.bodyType).toBe("Compact SUV");
    expect(result.budgetMax).toBe(1200000);
  });

  it("handles empty query", () => {
    const result = parseRequirementsFallback("");
    expect(result.budgetMax).toBeNull();
    expect(result.bodyType).toBeNull();
  });

  it("parses budget range", () => {
    const result = parseRequirementsFallback("budget 8 to 12 lakh");
    expect(result.budgetMin).toBe(800000);
    expect(result.budgetMax).toBe(1200000);
  });

  it("parses mileage priority from daily commute", () => {
    const result = parseRequirementsFallback("I drive 50km daily, need great mileage");
    expect(result.priority).toContain("Mileage");
    expect(result.usage).toBe("city");
  });
});
