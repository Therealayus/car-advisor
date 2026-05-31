import type { Car } from "@/domain/types/car";
import type { CarRepository } from "@/application/ports";
import { prisma } from "./prisma-client";

export class PrismaCarRepository implements CarRepository {
  async findAll(): Promise<Car[]> {
    return prisma.car.findMany({ orderBy: { price: "asc" } });
  }
}
