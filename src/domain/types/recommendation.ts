import type { Car } from "./car";
import type { ParsedRequirements } from "./requirements";
import type { ModelComparison } from "./model-comparison";

export interface ScoredCar {
  car: Car;
  score: number;
  breakdown: ScoreBreakdown;
}

export interface ScoreBreakdown {
  budget: number;
  safety: number;
  mileage: number;
  reviews: number;
  transmission: number;
  fuel: number;
  bodyType: number;
}

export interface Recommendation {
  car: Car;
  matchScore: number;
  pros: string[];
  cons: string[];
  explanation: string;
  breakdown: ScoreBreakdown;
}

export interface SearchResult {
  recommendations: Recommendation[];
  parsedRequirements: ParsedRequirements;
  totalCarsEvaluated: number;
  budgetSuggestion?: string;
  aiPowered: boolean;
  modelComparisons?: ModelComparison[];
  searchMode: "general" | "model_comparison";
}
