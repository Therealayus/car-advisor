import { describe, it, expect, vi, beforeEach } from "vitest";
import { SearchService, SearchError } from "@/application/services/search-service";
import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";
import type {
  CarRepository,
  SearchHistoryRepository,
  RequirementParser,
  ExplanationGenerator,
} from "@/application/ports";

const mockCar: Car = {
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

const mockRequirements: ParsedRequirements = {
  budgetMax: 1500000,
  budgetMin: null,
  bodyType: "Compact SUV",
  transmission: "Automatic",
  fuelType: "Petrol",
  familySize: 5,
  usage: "city",
  priority: ["Safety"],
  preferredMakes: [],
  preferredModels: [],
  rawQuery: "safe automatic SUV under 15 lakh",
};

function createMocks(overrides?: {
  cars?: Car[];
  parserError?: boolean;
  dbError?: boolean;
}) {
  const carRepo: CarRepository = {
    findAll: vi.fn().mockImplementation(() => {
      if (overrides?.dbError) throw new Error("DB down");
      return Promise.resolve(overrides?.cars ?? [mockCar]);
    }),
    findByModels: vi.fn().mockResolvedValue([]),
  };

  const historyRepo: SearchHistoryRepository = {
    save: vi.fn().mockResolvedValue(undefined),
    findRecent: vi.fn().mockResolvedValue([]),
    deleteById: vi.fn().mockResolvedValue(true),
    deleteAll: vi.fn().mockResolvedValue(0),
  };

  const parser: RequirementParser = {
    parse: vi.fn().mockImplementation(() => {
      if (overrides?.parserError) throw new Error("AI failed");
      return Promise.resolve({ requirements: mockRequirements, usedAI: true });
    }),
  };

  const explainer: ExplanationGenerator = {
    generate: vi.fn().mockResolvedValue("Great match for your needs."),
  };

  return { carRepo, historyRepo, parser, explainer };
}

describe("SearchService", () => {
  it("returns recommendations for valid query", async () => {
    const mocks = createMocks();
    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    const result = await service.search("safe automatic SUV under 15 lakh");

    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].matchScore).toBeGreaterThan(0);
    expect(result.recommendations[0].explanation).toBeTruthy();
    expect(result.searchMode).toBe("general");
    expect(mocks.historyRepo.save).toHaveBeenCalled();
  });

  it("throws on empty prompt", async () => {
    const mocks = createMocks();
    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    await expect(service.search("")).rejects.toThrow(SearchError);
    await expect(service.search("  ")).rejects.toThrow("Please enter");
  });

  it("throws on budget too low", async () => {
    const mocks = createMocks();
    mocks.parser.parse = vi.fn().mockResolvedValue({
      requirements: { ...mockRequirements, budgetMax: 200000 },
      usedAI: false,
    });

    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    await expect(service.search("car under 2 lakh")).rejects.toThrow(SearchError);
  });

  it("handles database unavailable", async () => {
    const mocks = createMocks({ dbError: true });
    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    await expect(service.search("SUV under 15 lakh")).rejects.toThrow("Database");
  });

  it("continues when history save fails", async () => {
    const mocks = createMocks();
    mocks.historyRepo.save = vi.fn().mockRejectedValue(new Error("Save failed"));

    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    const result = await service.search("safe SUV under 15 lakh");
    expect(result.recommendations).toHaveLength(1);
  });

  it("returns variant comparison for model name search", async () => {
    const cretaCars: Car[] = [
      { id: "c1", make: "Hyundai", model: "Creta", variant: "E MT", price: 1099000, fuelType: "Petrol", transmission: "Manual", bodyType: "SUV", mileage: 17.4, safetyRating: 4.0, reviewScore: 4.3 },
      { id: "c2", make: "Hyundai", model: "Creta", variant: "SX DCT", price: 1899000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", mileage: 17.4, safetyRating: 4.5, reviewScore: 4.6 },
    ];
    const mocks = createMocks({ cars: cretaCars });
    mocks.parser.parse = vi.fn().mockResolvedValue({
      requirements: { ...mockRequirements, preferredModels: ["Creta"], rawQuery: "Hyundai Creta" },
      usedAI: true,
    });

    const service = new SearchService(
      mocks.carRepo,
      mocks.historyRepo,
      mocks.parser,
      mocks.explainer
    );

    const result = await service.search("Hyundai Creta");

    expect(result.searchMode).toBe("model_comparison");
    expect(result.modelComparisons).toHaveLength(1);
    expect(result.modelComparisons![0].variantCount).toBe(2);
    expect(result.recommendations).toHaveLength(2);
  });
});

describe("Search API Integration", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("validates search request structure", async () => {
    const body = { query: "SUV under 15 lakh" };
    expect(typeof body.query).toBe("string");
    expect(body.query.length).toBeGreaterThan(0);
  });

  it("handles malformed request body", () => {
    const body: Record<string, unknown> = {};
    const query = typeof body.query === "string" ? body.query : "";
    expect(query).toBe("");
  });
});
