import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";

export interface CarRepository {
  findAll(): Promise<Car[]>;
  findByModels(models: string[]): Promise<Car[]>;
}

export interface SearchHistoryRepository {
  save(query: string, parsedRequirements: ParsedRequirements): Promise<void>;
  findRecent(limit?: number): Promise<SearchHistoryEntry[]>;
  deleteById(id: string): Promise<boolean>;
  deleteAll(): Promise<number>;
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  parsedRequirements: ParsedRequirements;
  createdAt: Date;
}

export interface ParseResult {
  requirements: ParsedRequirements;
  usedAI: boolean;
}

export interface RequirementParser {
  parse(query: string): Promise<ParseResult>;
}

export interface ExplanationGenerator {
  generate(
    car: Car,
    requirements: ParsedRequirements,
    pros: string[],
    cons: string[]
  ): Promise<string>;
}
