import { NextResponse } from "next/server";
import { SearchService, SearchError } from "@/application/services/search-service";
import { PrismaCarRepository } from "@/infrastructure/database/car-repository";
import { PrismaSearchHistoryRepository } from "@/infrastructure/database/search-history-repository";
import { OpenAIRequirementParser } from "@/infrastructure/ai/openai-parser";
import { OpenAIExplanationGenerator } from "@/infrastructure/ai/openai-explainer";
import { logger } from "@/infrastructure/logging/logger";

function createSearchService() {
  return new SearchService(
    new PrismaCarRepository(),
    new PrismaSearchHistoryRepository(),
    new OpenAIRequirementParser(),
    new OpenAIExplanationGenerator()
  );
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body.", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    const query =
      body && typeof body === "object" && "query" in body && typeof body.query === "string"
        ? body.query
        : "";

    const service = createSearchService();
    const result = await service.search(query);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SearchError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          suggestion: error.suggestion,
        },
        { status: error.code === "EMPTY_PROMPT" ? 400 : 422 }
      );
    }

    logger.error("Unexpected search error", {
      error: error instanceof Error ? error.message : String(error),
    });

    return NextResponse.json(
      { error: "Something went wrong. Please try again.", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
