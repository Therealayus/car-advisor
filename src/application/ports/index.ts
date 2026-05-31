import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";

export interface CarRepository {
  findAll(): Promise<Car[]>;
}

export interface SearchHistoryRepository {
  save(query: string, parsedRequirements: ParsedRequirements): Promise<void>;
  findRecent(limit?: number): Promise<SearchHistoryEntry[]>;
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  parsedRequirements: ParsedRequirements;
  createdAt: Date;
}

export interface RequirementParser {
  parse(query: string): Promise<ParsedRequirements>;
}

export interface ExplanationGenerator {
  generate(
    car: Car,
    requirements: ParsedRequirements,
    pros: string[],
    cons: string[]
  ): Promise<string>;
}
