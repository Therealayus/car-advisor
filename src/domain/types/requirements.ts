export type BodyType = "Hatchback" | "Sedan" | "SUV" | "Compact SUV";
export type Transmission = "Manual" | "Automatic";
export type FuelType = "Petrol" | "Diesel" | "CNG" | "Electric" | "Hybrid";
export type Priority = "Safety" | "Mileage" | "Performance" | "Space" | "Value";

export interface ParsedRequirements {
  budgetMax: number | null;
  budgetMin: number | null;
  bodyType: BodyType | null;
  transmission: Transmission | null;
  fuelType: FuelType | null;
  familySize: number | null;
  usage: string | null;
  priority: Priority[];
  preferredMakes: string[];
  preferredModels: string[];
  rawQuery: string;
}

export const DEFAULT_REQUIREMENTS: ParsedRequirements = {
  budgetMax: null,
  budgetMin: null,
  bodyType: null,
  transmission: null,
  fuelType: null,
  familySize: null,
  usage: null,
  priority: [],
  preferredMakes: [],
  preferredModels: [],
  rawQuery: "",
};
