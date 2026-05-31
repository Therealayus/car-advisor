import { NextResponse } from "next/server";
import { PrismaCarRepository } from "@/infrastructure/database/car-repository";
import { logger } from "@/infrastructure/logging/logger";
import type { Car } from "@/domain/types/car";

function groupByModel(cars: Car[]): Record<string, Car[]> {
  return cars.reduce<Record<string, Car[]>>((acc, car) => {
    if (!acc[car.model]) acc[car.model] = [];
    acc[car.model].push(car);
    return acc;
  }, {});
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const modelsParam = searchParams.get("models") ?? "";
    const models = modelsParam
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    if (models.length === 0) {
      return NextResponse.json(
        { error: "Missing models query parameter.", code: "MISSING_MODELS" },
        { status: 400 }
      );
    }

    const repo = new PrismaCarRepository();
    const cars = await repo.findByModels(models);

    return NextResponse.json({
      cars,
      variants: groupByModel(cars),
      models,
    });
  } catch (error) {
    logger.error("Failed to fetch car variants", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: "Failed to load car variants." },
      { status: 500 }
    );
  }
}
