import { NextResponse } from "next/server";
import { PrismaSearchHistoryRepository } from "@/infrastructure/database/search-history-repository";
import { logger } from "@/infrastructure/logging/logger";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Missing history id." }, { status: 400 });
    }

    const repo = new PrismaSearchHistoryRepository();
    const deleted = await repo.deleteById(id);

    if (!deleted) {
      return NextResponse.json({ error: "History entry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Failed to delete history entry", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: "Failed to delete search history entry." },
      { status: 500 }
    );
  }
}
