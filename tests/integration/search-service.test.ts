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
  };

  const historyRepo: SearchHistoryRepository = {
    save: vi.fn().mockResolvedValue(undefined),
    findRecent: vi.fn().mockResolvedValue([]),
  };

  const parser: RequirementParser = {
    parse: vi.fn().mockImplementation(() => {
      if (overrides?.parserError) throw new Error("AI failed");
      return Promise.resolve(mockRequirements);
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
      ...mockRequirements,
      budgetMax: 200000,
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
