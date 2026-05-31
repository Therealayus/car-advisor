import type {
  CarRepository,
  SearchHistoryRepository,
  RequirementParser,
  ExplanationGenerator,
} from "@/application/ports";
import type { SearchResult, Recommendation } from "@/domain/types/recommendation";
import {
  rankCars,
  generateProsCons,
  suggestBudgetFlexibility,
} from "@/domain/services/ranking-engine";
import { logger } from "@/infrastructure/logging/logger";

export class SearchService {
  constructor(
    private carRepo: CarRepository,
    private historyRepo: SearchHistoryRepository,
    private parser: RequirementParser,
    private explainer: ExplanationGenerator
  ) {}

  async search(query: string): Promise<SearchResult> {
    if (!query.trim()) {
      throw new SearchError("Please enter a description of your car needs.", "EMPTY_PROMPT");
    }

    logger.prompt(query);

    const requirements = await this.parser.parse(query);
    logger.aiResponse("parsedRequirements", requirements);

    let cars: Awaited<ReturnType<CarRepository["findAll"]>>;
    try {
      cars = await this.carRepo.findAll();
    } catch (error) {
      logger.error("Database unavailable", {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new SearchError("Database is temporarily unavailable. Please try again.", "DB_ERROR");
    }

    if (cars.length === 0) {
      throw new SearchError("No cars in database. Please run seed script.", "NO_CARS");
    }

    if (requirements.budgetMax && requirements.budgetMax < 300000) {
      throw new SearchError(
        "Budget seems too low. Minimum viable budget is around ₹3 lakh for a new car.",
        "BUDGET_TOO_LOW"
      );
    }

    const ranked = rankCars(cars, requirements, 5);
    logger.ranking(ranked.length, ranked[0]?.score ?? 0);

    if (ranked.length === 0) {
      const suggestion = suggestBudgetFlexibility(cars, requirements, 0);
      throw new SearchError(
        "No cars closely match your requirements. Try adjusting your budget or preferences.",
        "NO_MATCH",
        suggestion
      );
    }

    const recommendations: Recommendation[] = await Promise.all(
      ranked.map(async ({ car, score, breakdown }) => {
        const { pros, cons } = generateProsCons(car, requirements, breakdown);
        const explanation = await this.explainer.generate(car, requirements, pros, cons);
        return { car, matchScore: score, pros, cons, explanation, breakdown };
      })
    );

    try {
      await this.historyRepo.save(query, requirements);
    } catch (error) {
      logger.warn("Failed to save search history", {
        error: error instanceof Error ? error.message : String(error),
      });
    }

    const budgetSuggestion = suggestBudgetFlexibility(
      cars,
      requirements,
      recommendations[0]?.matchScore ?? 0
    );

    return {
      recommendations,
      parsedRequirements: requirements,
      totalCarsEvaluated: cars.length,
      budgetSuggestion,
    };
  }
}

export class SearchError extends Error {
  constructor(
    message: string,
    public code: string,
    public suggestion?: string
  ) {
    super(message);
    this.name = "SearchError";
  }
}
