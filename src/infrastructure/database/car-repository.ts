import type { Car } from "@/domain/types/car";
import type { CarRepository } from "@/application/ports";
import { prisma } from "./prisma-client";

export class PrismaCarRepository implements CarRepository {
  async findAll(): Promise<Car[]> {
    return prisma.car.findMany({ orderBy: { price: "asc" } });
  }

  async findByModels(models: string[]): Promise<Car[]> {
    if (models.length === 0) return [];

    const cars = await prisma.car.findMany({
      where: {
        OR: models.map((model) => ({
          model: { equals: model, mode: "insensitive" },
        })),
      },
      orderBy: [{ model: "asc" }, { price: "asc" }],
    });

    return cars;
  }
}
