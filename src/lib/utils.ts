import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(price / 100000).toFixed(2)} L`;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export const SUGGESTED_PROMPTS = [
  "I need a safe automatic SUV under 15 lakh for a family of 5",
  "I drive 50km daily, need great mileage, budget 10 lakh, automatic preferred",
  "Looking for a spacious 7-seater diesel SUV under 25 lakh",
  "Best hatchback under 8 lakh with good safety rating",
  "Electric or hybrid car for city commute, budget 20 lakh",
];
