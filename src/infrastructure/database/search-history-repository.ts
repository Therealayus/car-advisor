import type { ParsedRequirements } from "@/domain/types/requirements";
import type { SearchHistoryRepository, SearchHistoryEntry } from "@/application/ports";
import { prisma } from "./prisma-client";

export class PrismaSearchHistoryRepository implements SearchHistoryRepository {
  async save(query: string, parsedRequirements: ParsedRequirements): Promise<void> {
    await prisma.searchHistory.create({
      data: {
        query,
        parsedRequirements: JSON.stringify(parsedRequirements),
      },
    });
  }

  async findRecent(limit = 10): Promise<SearchHistoryEntry[]> {
    const entries = await prisma.searchHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return entries.map((e) => ({
      id: e.id,
      query: e.query,
      parsedRequirements: JSON.parse(e.parsedRequirements) as ParsedRequirements,
      createdAt: e.createdAt,
    }));
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await prisma.searchHistory.deleteMany({ where: { id } });
    return result.count > 0;
  }

  async deleteAll(): Promise<number> {
    const result = await prisma.searchHistory.deleteMany();
    return result.count;
  }
}
