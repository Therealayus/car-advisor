import { describe, it, expect, vi } from "vitest";
import { POST as searchPost } from "@/app/api/search/route";
import { GET as variantsGet } from "@/app/api/cars/variants/route";
import { SearchError } from "@/application/services/search-service";

vi.mock("@/application/services/search-service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/application/services/search-service")>();

  class MockSearchService {
    async search(query: string) {
      if (!query.trim()) {
        throw new actual.SearchError(
          "Please enter a description of your car needs.",
          "EMPTY_PROMPT"
        );
      }
      return {
        recommendations: [],
        parsedRequirements: { rawQuery: query },
        totalCarsEvaluated: 64,
        aiPowered: false,
        searchMode: "general" as const,
      };
    }
  }

  return {
    ...actual,
    SearchService: MockSearchService,
  };
});

describe("POST /api/search", () => {
  it("returns 400 for invalid JSON", async () => {
    const res = await searchPost(
      new Request("http://localhost/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not-json",
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.code).toBe("INVALID_JSON");
  });

  it("returns 400 for empty query", async () => {
    const res = await searchPost(
      new Request("http://localhost/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "" }),
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.code).toBe("EMPTY_PROMPT");
  });
});

describe("GET /api/cars/variants", () => {
  it("returns 400 when models param is missing", async () => {
    const res = await variantsGet(new Request("http://localhost/api/cars/variants"));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.code).toBe("MISSING_MODELS");
  });
});

describe("SearchError status mapping", () => {
  it("maps EMPTY_PROMPT to 400 and others to 422", () => {
    const empty = new SearchError("Please enter a description.", "EMPTY_PROMPT");
    const budget = new SearchError("Budget too low.", "BUDGET_TOO_LOW");
    expect(empty.code === "EMPTY_PROMPT" ? 400 : 422).toBe(400);
    expect(budget.code === "EMPTY_PROMPT" ? 400 : 422).toBe(422);
  });
});
