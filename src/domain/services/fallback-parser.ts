import type { ParsedRequirements, BodyType, Transmission, FuelType, Priority } from "../types/requirements";
import { DEFAULT_REQUIREMENTS } from "../types/requirements";

const LAKH_PATTERN = /(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/gi;
const CRORE_PATTERN = /(\d+(?:\.\d+)?)\s*(?:crore|cr)\b/gi;
const RUPEE_PATTERN = /(?:₹|rs\.?|inr)\s*(\d[\d,]*)/gi;

const BODY_TYPES: BodyType[] = ["Hatchback", "Sedan", "SUV", "Compact SUV"];
const TRANSMISSIONS: Transmission[] = ["Manual", "Automatic"];
const FUEL_TYPES: FuelType[] = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const PRIORITIES: Priority[] = ["Safety", "Mileage", "Performance", "Space", "Value"];

function parseBudget(text: string): { min: number | null; max: number | null } {
  let max: number | null = null;
  let min: number | null = null;

  const underMatch = text.match(/(?:under|below|upto|up to|max|maximum|within)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)/i);
  if (underMatch) {
    max = parseFloat(underMatch[1]) * 100000;
  }

  const croreMatch = text.match(
    new RegExp(`(?:under|below|upto|up to|max|within)\\s*(?:₹|rs\\.?|inr)?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:crore|cr)`, "i")
  );
  if (croreMatch) {
    max = parseFloat(croreMatch[1]) * 10000000;
  }

  if (!max) {
    let match: RegExpExecArray | null;
    const croreRegex = new RegExp(CRORE_PATTERN.source, "gi");
    const croreAmounts: number[] = [];
    while ((match = croreRegex.exec(text)) !== null) {
      croreAmounts.push(parseFloat(match[1]) * 10000000);
    }
    if (croreAmounts.length > 0) {
      max = Math.max(...croreAmounts);
    }
  }

  if (!max) {
    let match: RegExpExecArray | null;
    const lakhRegex = new RegExp(LAKH_PATTERN.source, "gi");
    const amounts: number[] = [];
    while ((match = lakhRegex.exec(text)) !== null) {
      amounts.push(parseFloat(match[1]) * 100000);
    }
    if (amounts.length > 0) {
      max = Math.max(...amounts);
    }
  }

  const rangeMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:to|-)\s*(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)/i);
  if (rangeMatch) {
    min = parseFloat(rangeMatch[1]) * 100000;
    max = parseFloat(rangeMatch[2]) * 100000;
  }

  const rupeeRegex = new RegExp(RUPEE_PATTERN.source, "gi");
  let rupeeMatch: RegExpExecArray | null;
  const rupeeAmounts: number[] = [];
  while ((rupeeMatch = rupeeRegex.exec(text)) !== null) {
    rupeeAmounts.push(parseInt(rupeeMatch[1].replace(/,/g, ""), 10));
  }
  if (rupeeAmounts.length > 0 && !max) {
    max = Math.max(...rupeeAmounts);
  }

  return { min, max };
}

function parseBodyType(text: string): BodyType | null {
  const lower = text.toLowerCase();
  if (/\bsuv\b/.test(lower) && !/compact\s+suv/.test(lower)) return "SUV";
  if (/compact\s+suv/.test(lower)) return "Compact SUV";
  if (/hatchback|hatch/.test(lower)) return "Hatchback";
  if (/sedan/.test(lower)) return "Sedan";
  return null;
}

function parseTransmission(text: string): Transmission | null {
  const lower = text.toLowerCase();
  if (/automatic|auto\b|amt|cvt|dct|torque converter/.test(lower)) return "Automatic";
  if (/manual\b|mt\b/.test(lower)) return "Manual";
  return null;
}

function parseFuelType(text: string): FuelType | null {
  const lower = text.toLowerCase();
  if (/electric|ev\b/.test(lower)) return "Electric";
  if (/hybrid/.test(lower)) return "Hybrid";
  if (/cng/.test(lower)) return "CNG";
  if (/diesel/.test(lower)) return "Diesel";
  if (/petrol|gasoline/.test(lower)) return "Petrol";
  return null;
}

function parseFamilySize(text: string): number | null {
  const match = text.match(/family\s+of\s+(\d+)/i) ?? text.match(/(\d+)\s*(?:member|people|seater|seats)/i);
  if (match) return parseInt(match[1], 10);
  return null;
}

function parsePriorities(text: string): Priority[] {
  const found: Priority[] = [];
  const lower = text.toLowerCase();

  if (/safe|safety|secure|ncap|airbag/.test(lower)) found.push("Safety");
  if (/mileage|fuel efficiency|kmpl|km\/l|economical/.test(lower)) found.push("Mileage");
  if (/performance|power|speed|turbo/.test(lower)) found.push("Performance");
  if (/space|spacious|room|family|7 seater|7-seater/.test(lower)) found.push("Space");
  if (/value|affordable|budget|cheap|economy/.test(lower)) found.push("Value");

  return [...new Set(found)];
}

function parseUsage(text: string): string | null {
  const lower = text.toLowerCase();
  if (/daily commute|city driving|city drive|drive \d+km daily|km daily/.test(lower)) return "city";
  if (/highway|long drive|touring/.test(lower)) return "highway";
  if (/off.?road|adventure/.test(lower)) return "offroad";
  return null;
}

const KNOWN_MAKES = ["Maruti", "Hyundai", "Tata", "Mahindra", "Toyota", "Honda", "Kia", "Skoda"];
const KNOWN_MODELS = [
  "Swift", "Baleno", "Brezza", "Grand Vitara", "Ertiga", "Fronx", "Ciaz",
  "i20", "Venue", "Creta", "Verna", "Exter", "Alcazar",
  "Punch", "Nexon", "Harrier", "Safari", "Altroz", "Tiago",
  "XUV300", "XUV700", "Scorpio-N", "Thar", "Bolero Neo",
  "Glanza", "Hyryder", "Innova Crysta", "Fortuner",
  "Amaze", "City", "Elevate", "WR-V",
  "Sonet", "Seltos", "Carens", "EV6",
  "Slavia", "Kushaq", "Kodiaq", "Kylaq",
];

function parsePreferredBrands(text: string): { makes: string[]; models: string[] } {
  const lower = text.toLowerCase();
  const makes = KNOWN_MAKES.filter((m) => lower.includes(m.toLowerCase()));
  const models = KNOWN_MODELS.filter((m) => lower.includes(m.toLowerCase()));

  // Handle common typos
  if (/creta|creata/.test(lower) && !models.includes("Creta")) models.push("Creta");
  if (/seltos/.test(lower) && !models.includes("Seltos")) models.push("Seltos");
  if (/nexon/.test(lower) && !models.includes("Nexon")) models.push("Nexon");
  if (/brezza/.test(lower) && !models.includes("Brezza")) models.push("Brezza");

  return { makes: [...new Set(makes)], models: [...new Set(models)] };
}

export function getModelsFromQuery(query: string): string[] {
  return parsePreferredBrands(query.trim()).models;
}

export function parseRequirementsFallback(query: string): ParsedRequirements {
  const trimmed = query.trim();
  if (!trimmed) return { ...DEFAULT_REQUIREMENTS, rawQuery: query };

  const budget = parseBudget(trimmed);
  const brands = parsePreferredBrands(trimmed);

  return {
    budgetMax: budget.max,
    budgetMin: budget.min,
    bodyType: parseBodyType(trimmed),
    transmission: parseTransmission(trimmed),
    fuelType: parseFuelType(trimmed),
    familySize: parseFamilySize(trimmed),
    usage: parseUsage(trimmed),
    priority: parsePriorities(trimmed),
    preferredMakes: brands.makes,
    preferredModels: brands.models,
    rawQuery: trimmed,
  };
}

export function validateParsedRequirements(data: unknown): ParsedRequirements {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid parsed requirements");
  }

  const obj = data as Record<string, unknown>;

  const bodyType =
    typeof obj.bodyType === "string" && BODY_TYPES.includes(obj.bodyType as BodyType)
      ? (obj.bodyType as BodyType)
      : null;

  const transmission =
    typeof obj.transmission === "string" &&
    TRANSMISSIONS.includes(obj.transmission as Transmission)
      ? (obj.transmission as Transmission)
      : null;

  const fuelType =
    typeof obj.fuelType === "string" && FUEL_TYPES.includes(obj.fuelType as FuelType)
      ? (obj.fuelType as FuelType)
      : null;

  const priority = Array.isArray(obj.priority)
    ? obj.priority.filter((p): p is Priority => typeof p === "string" && PRIORITIES.includes(p as Priority))
    : [];

  const preferredMakes = Array.isArray(obj.preferredMakes)
    ? obj.preferredMakes.filter((m): m is string => typeof m === "string")
    : [];

  const preferredModels = Array.isArray(obj.preferredModels)
    ? obj.preferredModels.filter((m): m is string => typeof m === "string")
    : [];

  return {
    budgetMax: typeof obj.budgetMax === "number" ? obj.budgetMax : null,
    budgetMin: typeof obj.budgetMin === "number" ? obj.budgetMin : null,
    bodyType,
    transmission,
    fuelType,
    familySize: typeof obj.familySize === "number" ? obj.familySize : null,
    usage: typeof obj.usage === "string" ? obj.usage : null,
    priority,
    preferredMakes,
    preferredModels,
    rawQuery: typeof obj.rawQuery === "string" ? obj.rawQuery : "",
  };
}
