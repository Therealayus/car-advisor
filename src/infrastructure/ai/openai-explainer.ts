import OpenAI from "openai";
import type { ExplanationGenerator } from "@/application/ports";
import type { Car } from "@/domain/types/car";
import type { ParsedRequirements } from "@/domain/types/requirements";
import { logger } from "@/infrastructure/logging/logger";

export function generateTemplateExplanation(
  car: Car,
  requirements: ParsedRequirements,
  pros: string[]
): string {
  const parts: string[] = [];

  parts.push(
    `The ${car.make} ${car.model} ${car.variant} is a solid choice for your needs.`
  );

  if (requirements.budgetMax && car.price <= requirements.budgetMax) {
    parts.push(
      `At ₹${(car.price / 100000).toFixed(2)}L, it fits comfortably within your budget.`
    );
  }

  if (pros.length > 0) {
    parts.push(pros.slice(0, 2).join(". ") + ".");
  }

  parts.push(
    `With ${car.mileage} km/l mileage and a ${car.safetyRating}/5 safety rating, it balances efficiency and safety well.`
  );

  return parts.join(" ");
}

export class OpenAIExplanationGenerator implements ExplanationGenerator {
  private client: OpenAI | null;
  private model: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.client = apiKey && !apiKey.startsWith("sk-your") ? new OpenAI({ apiKey }) : null;
    this.model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  }

  async generate(
    car: Car,
    requirements: ParsedRequirements,
    pros: string[],
    cons: string[]
  ): Promise<string> {
    if (!this.client) {
      return generateTemplateExplanation(car, requirements, pros);
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are a friendly car advisor for the Indian market. Write a 2-3 sentence explanation of why this car matches the user's needs. If the user is comparing models (e.g. Creta vs Seltos), explain how this specific car fits their comparison. Be specific and helpful. No bullet points.",
          },
          {
            role: "user",
            content: JSON.stringify({
              userNeeds: requirements,
              car: {
                make: car.make,
                model: car.model,
                variant: car.variant,
                price: car.price,
                mileage: car.mileage,
                safetyRating: car.safetyRating,
              },
              pros,
              cons,
            }),
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      const content = response.choices[0]?.message?.content?.trim();
      logger.aiResponse("explain", content);

      if (!content) throw new Error("Empty explanation");
      return content;
    } catch (error) {
      logger.error("Explanation generation failed, using template", {
        error: error instanceof Error ? error.message : String(error),
      });
      return generateTemplateExplanation(car, requirements, pros);
    }
  }
}
