import type { Car } from "../types/car";
import type { ParsedRequirements } from "../types/requirements";
import type { ScoreBreakdown, ScoredCar } from "../types/recommendation";

const WEIGHTS = {
  budget: 30,
  safety: 25,
  mileage: 20,
  reviews: 10,
  transmission: 10,
  fuel: 5,
  bodyType: 0, // included in transmission+fuel weight allocation; body type gets implicit boost via budget
} as const;

const BODY_TYPE_WEIGHT = 10;

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 100;
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

function scoreBudget(car: Car, requirements: ParsedRequirements): number {
  if (!requirements.budgetMax) return 80;

  const budget = requirements.budgetMax;
  if (car.price <= budget) {
    const utilization = car.price / budget;
    return 60 + utilization * 40;
  }

  const overage = (car.price - budget) / budget;
  if (overage <= 0.1) return 50;
  if (overage <= 0.2) return 25;
  return 0;
}

function scoreSafety(car: Car, requirements: ParsedRequirements): number {
  const base = normalize(car.safetyRating, 0, 5);
  if (requirements.priority.includes("Safety")) {
    return Math.min(100, base * 1.1);
  }
  return base;
}

function scoreMileage(car: Car, requirements: ParsedRequirements): number {
  const base = normalize(car.mileage, 10, 30);
  if (requirements.priority.includes("Mileage")) {
    return Math.min(100, base * 1.1);
  }
  return base;
}

function scoreReviews(car: Car): number {
  return normalize(car.reviewScore, 0, 5);
}

function scoreTransmission(car: Car, requirements: ParsedRequirements): number {
  if (!requirements.transmission) return 70;
  return car.transmission.toLowerCase() === requirements.transmission.toLowerCase()
    ? 100
    : 20;
}

function scoreFuel(car: Car, requirements: ParsedRequirements): number {
  if (!requirements.fuelType) return 70;
  return car.fuelType.toLowerCase() === requirements.fuelType.toLowerCase() ? 100 : 30;
}

function scoreBodyType(car: Car, requirements: ParsedRequirements): number {
  if (!requirements.bodyType) return 70;
  const req = requirements.bodyType.toLowerCase();
  const carBody = car.bodyType.toLowerCase();
  if (carBody === req) return 100;
  if (req === "suv" && carBody === "compact suv") return 85;
  if (req === "compact suv" && carBody === "suv") return 75;
  return 20;
}

function computeBreakdown(car: Car, requirements: ParsedRequirements): ScoreBreakdown {
  return {
    budget: scoreBudget(car, requirements),
    safety: scoreSafety(car, requirements),
    mileage: scoreMileage(car, requirements),
    reviews: scoreReviews(car),
    transmission: scoreTransmission(car, requirements),
    fuel: scoreFuel(car, requirements),
    bodyType: scoreBodyType(car, requirements),
  };
}

function weightedTotal(breakdown: ScoreBreakdown): number {
  const total =
    breakdown.budget * (WEIGHTS.budget / 100) +
    breakdown.safety * (WEIGHTS.safety / 100) +
    breakdown.mileage * (WEIGHTS.mileage / 100) +
    breakdown.reviews * (WEIGHTS.reviews / 100) +
    breakdown.transmission * (WEIGHTS.transmission / 100) +
    breakdown.fuel * (WEIGHTS.fuel / 100) +
    breakdown.bodyType * (BODY_TYPE_WEIGHT / 100);

  return Math.round(Math.min(100, Math.max(0, total)));
}

function brandModelBonus(car: Car, requirements: ParsedRequirements): number {
  let bonus = 0;
  const makes = requirements.preferredMakes ?? [];
  const models = requirements.preferredModels ?? [];

  if (makes.some((m) => car.make.toLowerCase().includes(m.toLowerCase()))) bonus += 12;
  if (models.some((m) => car.model.toLowerCase().includes(m.toLowerCase()))) bonus += 18;
  return bonus;
}

export function rankCars(
  cars: Car[],
  requirements: ParsedRequirements,
  limit = 5
): ScoredCar[] {
  const scored = cars
    .map((car) => {
      const breakdown = computeBreakdown(car, requirements);
      const score = Math.min(100, weightedTotal(breakdown) + brandModelBonus(car, requirements));
      return { car, score, breakdown };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}

export function generateProsCons(
  car: Car,
  requirements: ParsedRequirements,
  breakdown: ScoreBreakdown
): { pros: string[]; cons: string[] } {
  const pros: string[] = [];
  const cons: string[] = [];

  if (breakdown.budget >= 70) {
    pros.push(
      requirements.budgetMax
        ? `Fits your ₹${(requirements.budgetMax / 100000).toFixed(1)}L budget`
        : "Competitive pricing"
    );
  } else if (requirements.budgetMax && car.price > requirements.budgetMax) {
    cons.push(`Exceeds budget by ₹${Math.round((car.price - requirements.budgetMax) / 1000)}K`);
  }

  if (breakdown.safety >= 75) pros.push(`Strong ${car.safetyRating}/5 safety rating`);
  else if (breakdown.safety < 50) cons.push("Below-average safety rating");

  if (breakdown.mileage >= 75) pros.push(`Excellent ${car.mileage} km/l mileage`);
  else if (breakdown.mileage < 40) cons.push(`Lower mileage at ${car.mileage} km/l`);

  if (breakdown.transmission === 100) pros.push(`${car.transmission} transmission as requested`);
  else if (requirements.transmission) cons.push(`${car.transmission} — you preferred ${requirements.transmission}`);

  if (breakdown.bodyType >= 85) pros.push(`${car.bodyType} body style matches your need`);
  if (breakdown.reviews >= 75) pros.push(`Highly rated (${car.reviewScore}/5 reviews)`);

  if (requirements.preferredModels?.some((m) => car.model.toLowerCase().includes(m.toLowerCase()))) {
    pros.unshift(`You asked about the ${car.model} — strong match`);
  }

  if (pros.length === 0) pros.push("Balanced overall package");
  if (cons.length === 0 && breakdown.budget < 60) cons.push("Consider if budget allows");

  return { pros: pros.slice(0, 4), cons: cons.slice(0, 3) };
}

export function suggestBudgetFlexibility(
  allCars: Car[],
  requirements: ParsedRequirements,
  topScore: number
): string | undefined {
  if (!requirements.budgetMax || topScore >= 60) return undefined;

  const budget = requirements.budgetMax;
  const saferOptions = allCars.filter(
    (c) => c.price > budget && c.price <= budget * 1.15 && c.safetyRating >= 4
  );

  if (saferOptions.length === 0) return undefined;

  const cheapest = saferOptions.sort((a, b) => a.price - b.price)[0];
  const increase = cheapest.price - budget;

  return `Increase budget by ₹${Math.round(increase / 1000)}K to unlock ${cheapest.make} ${cheapest.model} with better safety (${cheapest.safetyRating}/5).`;
}

export { WEIGHTS, BODY_TYPE_WEIGHT };
