import OpenAI from "openai";
import type { RequirementParser, ParseResult } from "@/application/ports";
import { parseRequirementsFallback, validateParsedRequirements } from "@/domain/services/fallback-parser";
import { logger } from "@/infrastructure/logging/logger";

const SYSTEM_PROMPT = `You are a car requirement parser for the Indian automotive market.
Extract user requirements from natural language and return ONLY valid JSON with this schema:
{
  "budgetMax": number | null (in INR, e.g. 1500000 for 15 lakh),
  "budgetMin": number | null,
  "bodyType": "Hatchback" | "Sedan" | "SUV" | "Compact SUV" | null,
  "transmission": "Manual" | "Automatic" | null,
  "fuelType": "Petrol" | "Diesel" | "CNG" | "Electric" | "Hybrid" | null,
  "familySize": number | null,
  "usage": string | null (city/highway/offroad),
  "priority": ["Safety" | "Mileage" | "Performance" | "Space" | "Value"],
  "preferredMakes": string[] (e.g. ["Hyundai", "Kia"] if user mentions brands),
  "preferredModels": string[] (e.g. ["Creta", "Seltos"] — fix typos like "creata" → "Creta")
}
For comparison queries ("X vs Y", "confused between"), extract ALL mentioned models into preferredModels.
Convert lakh/lac to full INR amounts. Return JSON only, no markdown.`;

export class OpenAIRequirementParser implements RequirementParser {
  private client: OpenAI | null;
  private model: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    this.client =
      apiKey && apiKey.length > 20 && !apiKey.startsWith("sk-your") ? new OpenAI({ apiKey }) : null;
    this.model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  }

  async parse(query: string): Promise<ParseResult> {
    if (!query.trim()) {
      return { requirements: { ...parseRequirementsFallback(""), rawQuery: query }, usedAI: false };
    }

    if (!this.client) {
      logger.warn("OpenAI not configured, using fallback parser");
      return { requirements: parseRequirementsFallback(query), usedAI: false };
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: query },
        ],
        temperature: 0.1,
        max_tokens: 500,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      logger.info("GPT parsed requirements", { query, response: content });

      if (!content) throw new Error("Empty AI response");

      const parsed = JSON.parse(content);
      const validated = validateParsedRequirements({ ...parsed, rawQuery: query });
      return { requirements: validated, usedAI: true };
    } catch (error) {
      logger.error("AI parsing failed, using fallback", {
        error: error instanceof Error ? error.message : String(error),
      });
      return { requirements: parseRequirementsFallback(query), usedAI: false };
    }
  }
}
