import { NextResponse } from "next/server";
import { PrismaSearchHistoryRepository } from "@/infrastructure/database/search-history-repository";
import { logger } from "@/infrastructure/logging/logger";

export async function GET() {
  try {
    const repo = new PrismaSearchHistoryRepository();
    const history = await repo.findRecent(10);
    return NextResponse.json({ history });
  } catch (error) {
    logger.error("Failed to fetch history", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ history: [] });
  }
}

export async function DELETE() {
  try {
    const repo = new PrismaSearchHistoryRepository();
    const deleted = await repo.deleteAll();
    return NextResponse.json({ success: true, deleted });
  } catch (error) {
    logger.error("Failed to clear history", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: "Failed to clear search history." },
      { status: 500 }
    );
  }
}
